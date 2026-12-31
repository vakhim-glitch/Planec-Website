import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RESELLER_STATUS,
  canApproveReseller,
  getPendingResellerUsers,
  getResellerStatusBadge,
  isPendingReseller,
  isRejectedReseller,
  normalizeResellerStatus,
} from './resellerApproval.js';
import { getDisplayPriceInfo, getEffectiveUnitPrice, getTelegramGroupTarget, isResellerPriceUser } from './pricing.js';
import { normalizeUser } from './normalizers.js';
import {
  authenticateLocalAccount,
  getLocalPendingResellerCount,
  registerLocalAccount,
  requestLocalResellerUpgrade,
  reviewLocalResellerRequest,
} from './localAccounts.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

const sampleProduct = {
  partNumber: 'N100.614',
  listPrice: 140.0,
  resellerPrice: 112.0,
};

test('Reseller status normalization strictly blocks pending and rejected accounts from reseller pricing', () => {
  assert.deepEqual(normalizeResellerStatus('pending', true), {
    resellerStatus: RESELLER_STATUS.PENDING,
    isReseller: false,
  });
  assert.deepEqual(normalizeResellerStatus('rejected', true), {
    resellerStatus: RESELLER_STATUS.REJECTED,
    isReseller: false,
  });
  assert.deepEqual(normalizeResellerStatus('approved', false), {
    resellerStatus: RESELLER_STATUS.APPROVED,
    isReseller: true,
  });
  // Backward compatibility for existing approved resellers with no explicit status field
  assert.deepEqual(normalizeResellerStatus(undefined, true), {
    resellerStatus: RESELLER_STATUS.APPROVED,
    isReseller: true,
  });

  const pendingUser = normalizeUser({
    id: 201,
    name: 'Pending Partner',
    email: 'pending@partner.kh',
    role: 'customer',
    is_reseller: true,
    reseller_status: 'pending',
  });
  assert.equal(pendingUser.isReseller, false);
  assert.equal(pendingUser.resellerStatus, 'pending');
  assert.equal(isPendingReseller(pendingUser), true);
  assert.equal(isResellerPriceUser(pendingUser, true), false);
  assert.equal(getEffectiveUnitPrice(sampleProduct, pendingUser, true), 140.0);
  assert.equal(getDisplayPriceInfo(sampleProduct, pendingUser, true).isResellerPrice, false);
  assert.equal(getTelegramGroupTarget(pendingUser, true).groupKey, 'n-user');
});

test('Both Admin and Staff (Sales, Accountant) can approve reseller requests; customers cannot', () => {
  assert.equal(canApproveReseller({ id: '1', role: 'admin' }, true), true);
  assert.equal(canApproveReseller({ id: '2', role: 'sales' }, true), true);
  assert.equal(canApproveReseller({ id: '3', role: 'accountant' }, true), true);
  assert.equal(canApproveReseller({ id: '6', role: 'customer' }, true), false);
  assert.equal(canApproveReseller(null, false), false);
});

test('End-to-end local reseller registration -> waiting -> staff approval -> unlocks reseller price', () => {
  const store = createMemoryStorage();

  // 1. User registers selecting Re-seller -> must wait for approval
  const reg = registerLocalAccount(
    {
      name: 'Kampuchea Net',
      email: 'buyer@kampucheanet.kh',
      password: 'password123',
      phone: '+855 12 999 888',
      company: 'Kampuchea Net Co., Ltd',
      is_reseller: true,
    },
    store
  );
  assert.equal(reg.ok, true);
  assert.equal(reg.pendingApproval, true);
  assert.equal(reg.user.isReseller, false);
  assert.equal(reg.user.resellerStatus, 'pending');
  assert.ok(reg.user.resellerRequestedAt);
  assert.equal(getEffectiveUnitPrice(sampleProduct, reg.user, true), 140.0);
  assert.equal(getLocalPendingResellerCount(store), 1);

  // 2. Staff (Sales) approves the request
  const approved = reviewLocalResellerRequest(
    reg.user.id,
    'approve',
    { reviewerName: 'Sophorn.Keam', note: 'Verified partner business registration' },
    store
  );
  assert.equal(approved.ok, true);
  assert.equal(approved.user.isReseller, true);
  assert.equal(approved.user.resellerStatus, 'approved');
  assert.equal(approved.user.resellerReviewedBy, 'Sophorn.Keam');
  assert.equal(getLocalPendingResellerCount(store), 0);

  // 3. Re-authenticated user immediately receives Reseller Price & Reseller Telegram group
  const login = authenticateLocalAccount('buyer@kampucheanet.kh', 'password123', store);
  assert.equal(login.ok, true);
  assert.equal(login.user.isReseller, true);
  assert.equal(login.user.resellerStatus, 'approved');
  assert.equal(getEffectiveUnitPrice(sampleProduct, login.user, true), 112.0);
  assert.equal(getTelegramGroupTarget(login.user, true).groupKey, 'reseller');
});

test('Rejection with reason and re-application workflow + queue sorting & bilingual badges', () => {
  const store = createMemoryStorage();

  const reg = registerLocalAccount(
    {
      name: 'Solo Buyer',
      email: 'solo@example.kh',
      password: 'password123',
      phone: '+855 10 111 222',
      is_reseller: true,
    },
    store
  );
  assert.equal(reg.user.resellerStatus, 'pending');

  // Admin rejects with note
  const rejected = reviewLocalResellerRequest(
    reg.user.id,
    'reject',
    { reviewerName: 'Sunly.Sieng', note: 'Please provide company name and business phone.' },
    store
  );
  assert.equal(rejected.ok, true);
  assert.equal(rejected.user.isReseller, false);
  assert.equal(rejected.user.resellerStatus, 'rejected');
  assert.equal(isRejectedReseller(rejected.user), true);
  assert.equal(rejected.user.resellerNote, 'Please provide company name and business phone.');
  assert.equal(getLocalPendingResellerCount(store), 0);

  // User re-applies with company info
  const reapplied = requestLocalResellerUpgrade(
    reg.user.id,
    reg.user.email,
    { company: 'Solo Systems Integration' },
    store
  );
  assert.equal(reapplied.ok, true);
  assert.equal(reapplied.user.resellerStatus, 'pending');
  assert.equal(reapplied.user.company, 'Solo Systems Integration');
  assert.equal(getLocalPendingResellerCount(store), 1);

  // Queue sorting puts newest request first & badges support EN/KH
  const sorted = getPendingResellerUsers([
    { id: '1', name: 'Older', resellerStatus: 'pending', resellerRequestedAt: '2026-12-01T08:00:00Z' },
    { id: '2', name: 'Newer', resellerStatus: 'pending', resellerRequestedAt: '2026-12-08T10:00:00Z' },
    { id: '3', name: 'Active', resellerStatus: 'approved', isReseller: true },
  ]);
  assert.equal(sorted.length, 2);
  assert.equal(sorted[0].name, 'Newer');

  assert.equal(getResellerStatusBadge({ resellerStatus: 'pending' }, 'EN').tone, 'amber');
  assert.ok(getResellerStatusBadge({ resellerStatus: 'pending' }, 'KH').shortLabel.includes('កំពុងរង់ចាំ'));
});
