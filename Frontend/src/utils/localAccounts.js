/**
 * Local account persistence and authentication fallback for standalone/preview mode.
 * Mirrors Backend/database/seeders/PlanecUsersSeeder.php so all corporate staff,
 * N-user, and Re-seller flows work seamlessly when the Laravel API is offline.
 */

import { normalizeUser } from './normalizers.js';

export const LOCAL_ACCOUNTS_STORAGE_KEY = 'planec_local_accounts_v1';

export const SEEDED_PLANEC_ACCOUNTS = [
  {
    id: 1,
    name: 'Sunly.Sieng',
    email: 'sunly.sieng@planec.com.kh',
    role: 'admin',
    position: 'CEO',
    password: 'sunly.sieng@planec123',
    phone: '+855 16 400 330',
    telegram_phone: '+855 16 400 330',
    telegram_username: '',
    company: 'PLANEC CO., LTD',
    address: '#B28, Chamkadong, Dangkao, Phnom Penh',
    is_reseller: false,
    avatar: '',
  },
  {
    id: 2,
    name: 'Chhayleang.Iv',
    email: 'chhayleang.iv@planec.com.kh',
    role: 'sales',
    position: 'Product Manager',
    password: 'chhayleang.iv@planec123',
    phone: '+855 10 602 278',
    telegram_phone: '+855 10 602 278',
    telegram_username: '',
    company: 'PLANEC CO., LTD',
    address: '#B28, Chamkadong, Dangkao, Phnom Penh',
    is_reseller: false,
    avatar: '',
  },
  {
    id: 3,
    name: 'Sona.Sing',
    email: 'accountant@planec.com.kh',
    role: 'accountant',
    position: 'Accountant',
    password: 'accountant@planec123',
    phone: '+855 11 585 478',
    telegram_phone: '+855 11 585 478',
    telegram_username: '',
    company: 'PLANEC CO., LTD',
    address: '#B28, Chamkadong, Dangkao, Phnom Penh',
    is_reseller: false,
    avatar: '',
  },
  {
    id: 4,
    name: 'Sophorn.Keam',
    email: 'sales1@planec.com.kh',
    role: 'sales',
    position: 'Sales Partner',
    password: 'sales1@planec123',
    phone: '+855 87 323 888',
    telegram_phone: '+855 87 323 888',
    telegram_username: '',
    company: 'PLANEC CO., LTD',
    address: '#B28, Chamkadong, Dangkao, Phnom Penh',
    is_reseller: false,
    avatar: '',
  },
  {
    id: 5,
    name: 'Vakhim.Krean',
    email: 'sales2@planec.com.kh',
    role: 'sales',
    position: 'Sales supporter',
    password: 'sales2@planec123',
    phone: '+855 68 311 918',
    telegram_phone: '+855 68 311 918',
    telegram_username: '',
    company: 'PLANEC CO., LTD',
    address: '#B28, Chamkadong, Dangkao, Phnom Penh',
    is_reseller: false,
    avatar: '',
  },
  {
    id: 6,
    name: 'Vakhim Krean',
    email: 'kreanvakhim34@gmail.com',
    role: 'customer',
    position: '',
    password: 'vakhim123',
    phone: '+855 96 699 9078',
    telegram_phone: '+855 96 699 9078',
    telegram_username: '@vaakhimm',
    company: '',
    address: 'Phnom Penh, Cambodia',
    is_reseller: false,
    avatar: '',
  },
  {
    id: 7,
    name: 'Sokha Dara',
    email: 'reseller@planec.com.kh',
    role: 'customer',
    position: 'System Integrator Partner',
    password: 'reseller123',
    phone: '+855 12 654 321',
    telegram_phone: '+855 12 654 321',
    telegram_username: '@sokhafiber',
    company: 'Angkor Fiber Systems',
    address: 'Toul Kork, Phnom Penh',
    is_reseller: true,
    reseller_status: 'approved',
    avatar: '',
  },
];

function cloneSeededAccounts() {
  return SEEDED_PLANEC_ACCOUNTS.map((acct) => ({ ...acct }));
}

function toPublicAccount(record) {
  if (!record) return null;
  const { password: _password, ...safe } = record;
  return normalizeUser(safe);
}

export function loadLocalAccounts(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return cloneSeededAccounts();
  try {
    const raw = storage.getItem(LOCAL_ACCOUNTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fall back to seeded accounts
  }
  const seeded = cloneSeededAccounts();
  saveLocalAccounts(seeded, storage);
  return seeded;
}

export function saveLocalAccounts(accounts, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return;
  try {
    storage.setItem(LOCAL_ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota errors
  }
}

export function authenticateLocalAccount(email, password, storage) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPass = String(password || '');
  if (!cleanEmail || !cleanPass) {
    return { ok: false, error: 'Email and password are required.' };
  }
  const accounts = loadLocalAccounts(storage);
  const found = accounts.find((a) => String(a.email || '').trim().toLowerCase() === cleanEmail);
  if (!found || found.password !== cleanPass) {
    return { ok: false, error: 'Invalid email or password.' };
  }
  return {
    ok: true,
    token: `local_token_${found.id}_${Date.now()}`,
    user: toPublicAccount(found),
  };
}

export function registerLocalAccount(payload, storage) {
  const cleanEmail = String(payload?.email || '').trim().toLowerCase();
  const cleanName = String(payload?.name || '').trim();
  const cleanPass = String(payload?.password || '');

  if (!cleanName) return { ok: false, error: 'Full name is required.' };
  if (!cleanEmail || !cleanEmail.includes('@')) return { ok: false, error: 'A valid email address is required.' };
  if (cleanPass.length < 6) return { ok: false, error: 'Password must be at least 6 characters.' };

  const accounts = loadLocalAccounts(storage);
  if (accounts.some((a) => String(a.email || '').trim().toLowerCase() === cleanEmail)) {
    return { ok: false, error: 'An account with this email already exists.' };
  }

  const nextId = accounts.reduce((max, a) => Math.max(max, Number(a.id) || 0), 100) + 1;
  const requestedReseller = Boolean(
    payload?.is_reseller || payload?.isReseller || payload?.accountType === 'reseller'
  );
  const nowIso = new Date().toISOString();
  const record = {
    id: nextId,
    name: cleanName,
    email: cleanEmail,
    role: 'customer',
    position: '',
    password: cleanPass,
    phone: String(payload?.phone || '').trim(),
    telegram_phone: String(payload?.telegram_phone || payload?.phone || '').trim(),
    telegram_username: String(payload?.telegram_username || payload?.telegram || '').trim(),
    company: String(payload?.company || '').trim(),
    address: String(payload?.address || 'Phnom Penh, Cambodia').trim(),
    // Re-seller registrations require Admin or Staff approval before reseller pricing activates
    is_reseller: false,
    reseller_status: requestedReseller ? 'pending' : 'none',
    reseller_requested_at: requestedReseller ? nowIso : null,
    reseller_reviewed_at: null,
    reseller_reviewed_by: '',
    reseller_note: '',
    created_at: nowIso,
    avatar: '',
  };

  const next = [...accounts, record];
  saveLocalAccounts(next, storage);

  return {
    ok: true,
    pendingApproval: requestedReseller,
    token: `local_token_${record.id}_${Date.now()}`,
    user: toPublicAccount(record),
  };
}

export function findLocalAccountByIdOrEmail(id, email, storage) {
  const accounts = loadLocalAccounts(storage);
  const found = accounts.find(
    (a) =>
      (id !== undefined && id !== null && String(a.id) === String(id)) ||
      (email && String(a.email || '').toLowerCase() === String(email).toLowerCase())
  );
  return toPublicAccount(found);
}

export function updateLocalAccountProfile(userId, email, patch, storage) {
  const accounts = loadLocalAccounts(storage);
  const idx = accounts.findIndex(
    (a) =>
      (userId !== undefined && userId !== null && String(a.id) === String(userId)) ||
      (email && String(a.email || '').toLowerCase() === String(email).toLowerCase())
  );
  if (idx === -1) {
    return { ok: false, error: 'Account not found.' };
  }

  const current = accounts[idx];
  const next = {
    ...current,
    name: patch.name !== undefined ? String(patch.name).trim() || current.name : current.name,
    company: patch.company !== undefined ? String(patch.company).trim() : current.company,
    phone: patch.phone !== undefined ? String(patch.phone).trim() : current.phone,
    telegram_username:
      patch.telegram_username !== undefined ? String(patch.telegram_username).trim() : current.telegram_username,
    telegram_phone:
      patch.telegram_phone !== undefined ? String(patch.telegram_phone).trim() : current.telegram_phone,
    address: patch.address !== undefined ? String(patch.address).trim() : current.address,
    avatar: patch.avatar !== undefined ? String(patch.avatar) : current.avatar,
  };

  accounts.splice(idx, 1, next);
  saveLocalAccounts(accounts, storage);
  return { ok: true, user: toPublicAccount(next) };
}

export function changeLocalAccountPassword(userId, email, { current_password, password, password_confirmation }, storage) {
  const accounts = loadLocalAccounts(storage);
  const idx = accounts.findIndex(
    (a) =>
      (userId !== undefined && userId !== null && String(a.id) === String(userId)) ||
      (email && String(a.email || '').toLowerCase() === String(email).toLowerCase())
  );
  if (idx === -1) {
    return { ok: false, error: 'Account not found.' };
  }
  const current = accounts[idx];
  if (current.password !== String(current_password || '')) {
    return { ok: false, error: 'Current password is incorrect.' };
  }
  const nextPass = String(password || '');
  if (nextPass.length < 6) {
    return { ok: false, error: 'New password must be at least 6 characters.' };
  }
  if (password_confirmation !== undefined && nextPass !== String(password_confirmation)) {
    return { ok: false, error: 'New password confirmation does not match.' };
  }

  accounts[idx] = { ...current, password: nextPass };
  saveLocalAccounts(accounts, storage);
  return { ok: true, message: 'Password updated successfully.' };
}

export function listLocalAdminUsers(storage) {
  return loadLocalAccounts(storage).map(toPublicAccount).filter(Boolean);
}

export function createLocalAdminUser(payload, storage) {
  const cleanEmail = String(payload?.email || '').trim().toLowerCase();
  const cleanName = String(payload?.name || '').trim();
  const cleanPass = String(payload?.password || '');

  if (!cleanName || !cleanEmail) return { ok: false, error: 'Name and email are required.' };
  if (cleanPass.length < 6) return { ok: false, error: 'Password must be at least 6 characters.' };

  const accounts = loadLocalAccounts(storage);
  if (accounts.some((a) => String(a.email || '').toLowerCase() === cleanEmail)) {
    return { ok: false, error: 'Email is already registered.' };
  }

  const nextId = accounts.reduce((max, a) => Math.max(max, Number(a.id) || 0), 100) + 1;
  const isReseller = Boolean(payload.is_reseller);
  const record = {
    id: nextId,
    name: cleanName,
    email: cleanEmail,
    role: payload.role || 'customer',
    position: String(payload.position || '').trim(),
    password: cleanPass,
    phone: String(payload.phone || '').trim(),
    telegram_phone: String(payload.telegram_phone || payload.phone || '').trim(),
    telegram_username: String(payload.telegram_username || '').trim(),
    company: String(payload.company || '').trim(),
    address: String(payload.address || 'Phnom Penh, Cambodia').trim(),
    is_reseller: isReseller,
    reseller_status: payload.reseller_status || (isReseller ? 'approved' : 'none'),
    reseller_requested_at: null,
    reseller_reviewed_at: isReseller ? new Date().toISOString() : null,
    reseller_reviewed_by: isReseller ? 'Administrator' : '',
    reseller_note: '',
    created_at: new Date().toISOString(),
    avatar: '',
  };

  saveLocalAccounts([...accounts, record], storage);
  return { ok: true, user: toPublicAccount(record) };
}

export function updateLocalAdminUser(id, payload, storage) {
  const accounts = loadLocalAccounts(storage);
  const idx = accounts.findIndex((a) => String(a.id) === String(id));
  if (idx === -1) return { ok: false, error: 'User not found.' };

  const current = accounts[idx];
  const nextEmail = payload.email !== undefined ? String(payload.email).trim().toLowerCase() : current.email;
  if (
    nextEmail !== current.email &&
    accounts.some((a, i) => i !== idx && String(a.email || '').toLowerCase() === nextEmail)
  ) {
    return { ok: false, error: 'Another account already uses this email.' };
  }

  let nextIsReseller = payload.is_reseller !== undefined ? Boolean(payload.is_reseller) : Boolean(current.is_reseller);
  let nextResellerStatus =
    payload.reseller_status !== undefined
      ? String(payload.reseller_status)
      : payload.is_reseller !== undefined
        ? nextIsReseller
          ? 'approved'
          : 'none'
        : current.reseller_status || (current.is_reseller ? 'approved' : 'none');

  if (nextResellerStatus === 'pending' || nextResellerStatus === 'rejected') {
    nextIsReseller = false;
  } else if (nextResellerStatus === 'approved') {
    nextIsReseller = true;
  }

  const updated = {
    ...current,
    name: payload.name !== undefined ? String(payload.name).trim() || current.name : current.name,
    email: nextEmail,
    role: payload.role !== undefined ? payload.role : current.role,
    position: payload.position !== undefined ? String(payload.position).trim() : current.position,
    is_reseller: nextIsReseller,
    reseller_status: nextResellerStatus,
    reseller_reviewed_at:
      payload.reseller_reviewed_at !== undefined ? payload.reseller_reviewed_at : current.reseller_reviewed_at || null,
    reseller_reviewed_by:
      payload.reseller_reviewed_by !== undefined ? payload.reseller_reviewed_by : current.reseller_reviewed_by || '',
    reseller_note: payload.reseller_note !== undefined ? payload.reseller_note : current.reseller_note || '',
    phone: payload.phone !== undefined ? String(payload.phone).trim() : current.phone,
    telegram_phone:
      payload.telegram_phone !== undefined
        ? String(payload.telegram_phone).trim()
        : payload.phone !== undefined
          ? String(payload.phone).trim()
          : current.telegram_phone,
    company: payload.company !== undefined ? String(payload.company).trim() : current.company,
    password: payload.password ? String(payload.password) : current.password,
  };

  accounts.splice(idx, 1, updated);
  saveLocalAccounts(accounts, storage);
  return { ok: true, user: toPublicAccount(updated) };
}

export function requestLocalResellerUpgrade(userId, email, details = {}, storage) {
  const accounts = loadLocalAccounts(storage);
  const idx = accounts.findIndex(
    (a) =>
      (userId !== undefined && userId !== null && String(a.id) === String(userId)) ||
      (email && String(a.email || '').toLowerCase() === String(email).toLowerCase())
  );
  if (idx === -1) return { ok: false, error: 'Account not found.' };

  const current = accounts[idx];
  if (current.is_reseller && current.reseller_status !== 'pending' && current.reseller_status !== 'rejected') {
    return { ok: false, error: 'This account is already an approved Re-seller.' };
  }

  const next = {
    ...current,
    company: details.company !== undefined ? String(details.company).trim() || current.company : current.company,
    phone: details.phone !== undefined ? String(details.phone).trim() || current.phone : current.phone,
    is_reseller: false,
    reseller_status: 'pending',
    reseller_requested_at: new Date().toISOString(),
    reseller_reviewed_at: null,
    reseller_reviewed_by: '',
    reseller_note: '',
  };

  accounts.splice(idx, 1, next);
  saveLocalAccounts(accounts, storage);
  return { ok: true, user: toPublicAccount(next) };
}

export function reviewLocalResellerRequest(id, decision, { reviewerName = 'PLANEC Staff', note = '' } = {}, storage) {
  const action = String(decision || '').trim().toLowerCase();
  if (action !== 'approve' && action !== 'reject') {
    return { ok: false, error: 'Invalid review decision. Use approve or reject.' };
  }
  const nowIso = new Date().toISOString();
  const isApprove = action === 'approve';
  return updateLocalAdminUser(
    id,
    {
      is_reseller: isApprove,
      reseller_status: isApprove ? 'approved' : 'rejected',
      reseller_reviewed_at: nowIso,
      reseller_reviewed_by: String(reviewerName || 'PLANEC Staff').trim(),
      reseller_note: String(note || '').trim(),
    },
    storage
  );
}

export function getLocalPendingResellerCount(storage) {
  return loadLocalAccounts(storage).filter((a) => String(a.reseller_status || '').toLowerCase() === 'pending').length;
}

export function deleteLocalAdminUser(id, storage) {
  const accounts = loadLocalAccounts(storage);
  const next = accounts.filter((a) => String(a.id) !== String(id));
  if (next.length === accounts.length) return { ok: false, error: 'User not found.' };
  saveLocalAccounts(next, storage);
  return { ok: true };
}
