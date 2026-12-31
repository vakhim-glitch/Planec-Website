import test from 'node:test';
import assert from 'node:assert/strict';

import {
  applyCustomerVatRequest,
  applyQuotationVatDecision,
  buildTelegramQuotationMessage,
  filterQuotationOrders,
  loadStoredQuotations,
  removeStoredQuotation,
  resolveUserVatEnabled,
  saveStoredQuotations,
  setUserVatPolicy,
} from './quotationOrders.js';
import {
  formatInternalSalesTelegramHtml,
  formatInternalSalesVatRequestHtml,
  validateVatRequestPayload,
} from './telegramGroupDispatch.js';
import { buildVatRequestDispatchPayload } from './dispatchNotifications.js';

function installMemoryLocalStorage() {
  const map = new Map();
  globalThis.localStorage = {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    clear: () => map.clear(),
  };
  return map;
}

test('removeStoredQuotation deletes exactly one quotation by id or dbId while keeping others', () => {
  installMemoryLocalStorage();
  saveStoredQuotations([
    { id: 'QT-2026-000101', dbId: 'db-1', customerName: 'Alice', total: 100, items: [] },
    { id: 'QT-2026-000102', dbId: 'db-2', customerName: 'Bob', total: 200, items: [] },
    { id: 'QT-2026-000103', dbId: 'db-3', customerName: 'Chan', total: 300, items: [] },
  ]);

  const afterFirst = removeStoredQuotation('QT-2026-000102');
  assert.equal(afterFirst.length, 2);
  assert.deepEqual(
    afterFirst.map((q) => q.id),
    ['QT-2026-000101', 'QT-2026-000103']
  );

  const afterByDbId = removeStoredQuotation('db-1');
  assert.equal(afterByDbId.length, 1);
  assert.equal(afterByDbId[0].id, 'QT-2026-000103');
  assert.equal(loadStoredQuotations().length, 1);
});

test('per-user VAT policy persists by user id and email and defaults to false', () => {
  installMemoryLocalStorage();
  const user = { id: 'u-55', email: 'buyer@company.com.kh', role: 'customer' };

  assert.equal(resolveUserVatEnabled(user), false);

  setUserVatPolicy(user, true);
  assert.equal(resolveUserVatEnabled(user), true);
  assert.equal(resolveUserVatEnabled({ email: 'BUYER@COMPANY.COM.KH' }), true);

  setUserVatPolicy(user, false);
  assert.equal(resolveUserVatEnabled(user), false);
});

test('customer VAT request and Admin/Staff approval/removal recalculate VAT accurately', () => {
  const baseOrder = {
    id: 'QT-2026-000777',
    customerName: 'Dara Sok',
    company: 'Angkor Tech',
    subtotal: 200,
    vatAmount: 0,
    total: 200,
    includeVat: false,
    vatRequestStatus: 'none',
    items: [
      { partNumber: 'N100.614', qty: 2, unitPrice: 100, lineTotal: 200 },
    ],
  };

  const requested = applyCustomerVatRequest(baseOrder, {
    vatTin: 'K001-901234567',
    note: 'Need official tax invoice',
  });
  assert.equal(requested.vatRequestStatus, 'requested');
  assert.equal(requested.vatTin, 'K001-901234567');
  assert.equal(requested.vatRequestNote, 'Need official tax invoice');
  assert.equal(requested.includeVat, false);
  assert.equal(requested.total, 200);

  const approved = applyQuotationVatDecision(requested, { includeVat: true, managedBy: 'Admin' });
  assert.equal(approved.includeVat, true);
  assert.equal(approved.vatRequestStatus, 'approved');
  assert.equal(approved.vatAmount, 20);
  assert.equal(approved.total, 220);
  assert.equal(approved.vatManagedBy, 'Admin');

  const removed = applyQuotationVatDecision(approved, { includeVat: false, managedBy: 'Sales Staff' });
  assert.equal(removed.includeVat, false);
  assert.equal(removed.vatRequestStatus, 'none');
  assert.equal(removed.vatAmount, 0);
  assert.equal(removed.total, 200);

  const filtered = filterQuotationOrders([requested, approved, removed], { vatFilter: 'requested' });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].vatRequestStatus, 'requested');

  const tgMsg = buildTelegramQuotationMessage(approved, { eventType: 'vat_approved' });
  assert.ok(tgMsg.includes('VAT (10%) APPLIED BY STAFF'));
});

test('validateVatRequestPayload and formatInternalSalesVatRequestHtml escape HTML and never leak group invite link', () => {
  assert.equal(validateVatRequestPayload(null).ok, false);
  assert.equal(validateVatRequestPayload({ id: '' }).ok, false);

  const parsed = validateVatRequestPayload({
    id: 'QT-2026-000888',
    customerName: 'Sok <script>x</script>',
    company: 'Phnom Penh & Co',
    telegram: '@sokpp',
    email: 'sok@pp.kh',
    subtotal: 250,
    vatTin: 'K002-111222',
    note: 'Please issue VAT 10%',
    itemsCount: 3,
  });
  assert.equal(parsed.ok, true);
  assert.equal(parsed.data.estimatedVat, 25);
  assert.equal(parsed.data.estimatedTotalWithVat, 275);

  const html = formatInternalSalesVatRequestHtml(parsed.data);
  assert.equal(html.includes('<script>'), false);
  assert.ok(html.includes('&lt;script&gt;x&lt;/script&gt;'));
  assert.ok(html.includes('K002-111222'));
  assert.ok(html.includes('$25.00'));
  assert.ok(html.includes('$275.00'));
  assert.equal(html.includes('t.me/+kfp5NJ6pR-QwMTI1'), false);

  const noVatOrderHtml = formatInternalSalesTelegramHtml({
    id: 'QT-2026-000889',
    customerName: 'Nita',
    company: 'End User',
    telegram: '@nita',
    email: 'nita@example.com',
    address: 'Phnom Penh',
    subtotal: 100,
    vatAmount: 0,
    total: 100,
    items: [{ partNumber: 'N100.614', qty: 1, unitPrice: 100, lineTotal: 100 }],
  });
  assert.ok(noVatOrderHtml.includes('Not included (0%'));
});

test('buildVatRequestDispatchPayload produces Notification Bell payload with customer VAT details', () => {
  const payload = buildVatRequestDispatchPayload(
    {
      id: 'QT-2026-000900',
      customerName: 'Vanna',
      company: 'Khmer Net',
      email: 'vanna@khmernet.kh',
      telegram: '@vannanet',
      subtotal: 120,
      items: [{ partNumber: 'N100.614', qty: 1, unitPrice: 120 }],
    },
    { vatTin: 'K009-888777', note: 'Tax invoice needed' }
  );
  assert.equal(payload.referenceCode, 'QT-2026-000900');
  assert.equal(payload.kind, 'vat_request');
  assert.ok(payload.titleEn.includes('VAT (10%) Request'));
  assert.ok(payload.summaryText.includes('K009-888777'));
  assert.ok(payload.summaryText.includes('Requested VAT (10%): $12.00'));
});
