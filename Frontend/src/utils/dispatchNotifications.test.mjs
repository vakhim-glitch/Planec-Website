import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CURRENT_RESET_VERSION,
  DISPATCH_GMAIL_TO,
  DISPATCH_TELEGRAM_URL,
  LIVE_NOTIFICATIONS_STORAGE_KEY,
  RESET_VERSION_STORAGE_KEY,
  buildGmailComposeUrl,
  buildInquiryDispatchPayload,
  buildMailtoUrl,
  buildOrderDispatchPayload,
  buildTelegramDispatchUrl,
  clearLiveNotifications,
  ensureActivityResetApplied,
  formatTwoDigitCount,
  loadLiveNotifications,
  markAllLiveNotificationsRead,
  markLiveNotificationRead,
  mergeRemoteNotifications,
  pushLiveNotification,
  resetAllActivityStorage,
  sanitizeEmailRecipient,
  sanitizeTelegramBaseUrl,
} from './dispatchNotifications.js';
import { loadStoredQuotations } from './quotationOrders.js';
import { loadLocalTelegramLogs } from './telegramAdmin.js';

function createMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    has: (k) => map.has(k),
  };
}

test('formatTwoDigitCount pads single digits with leading zero', () => {
  assert.equal(formatTwoDigitCount(0), '00');
  assert.equal(formatTwoDigitCount(-5), '00');
  assert.equal(formatTwoDigitCount(1), '01');
  assert.equal(formatTwoDigitCount(9), '09');
  assert.equal(formatTwoDigitCount(12), '12');
});

test('sanitize helpers enforce sales@planec.com.kh and https://t.me/Vaakhimm safely', () => {
  assert.equal(sanitizeEmailRecipient('sales@planec.com.kh'), 'sales@planec.com.kh');
  assert.equal(sanitizeEmailRecipient('javascript:alert(1)'), DISPATCH_GMAIL_TO);
  assert.equal(sanitizeTelegramBaseUrl('https://t.me/Vaakhimm'), 'https://t.me/Vaakhimm');
  assert.equal(sanitizeTelegramBaseUrl('https://evil.example.com/phish'), DISPATCH_TELEGRAM_URL);
  assert.equal(sanitizeTelegramBaseUrl('javascript:alert(1)'), DISPATCH_TELEGRAM_URL);
});

test('buildGmailComposeUrl, buildMailtoUrl, and buildTelegramDispatchUrl encode payloads cleanly', () => {
  const gmailUrl = buildGmailComposeUrl({
    to: DISPATCH_GMAIL_TO,
    subject: 'Order PLQ-001',
    body: 'Line 1\nLine 2',
  });
  assert.ok(gmailUrl.startsWith('https://mail.google.com/mail/?'));
  assert.ok(gmailUrl.includes('to=sales%40planec.com.kh'));
  assert.ok(gmailUrl.includes('su=Order+PLQ-001'));

  const mailto = buildMailtoUrl({ to: DISPATCH_GMAIL_TO, subject: 'Hello', body: 'World' });
  assert.equal(mailto, 'mailto:sales@planec.com.kh?subject=Hello&body=World');

  const tgUrl = buildTelegramDispatchUrl('Hello PLANEC');
  assert.equal(tgUrl, 'https://t.me/Vaakhimm?text=Hello%20PLANEC');
});

test('buildOrderDispatchPayload builds order notification targeting sales@planec.com.kh and https://t.me/Vaakhimm', () => {
  const payload = buildOrderDispatchPayload({
    id: 'PLQ-2026-001',
    customerName: 'Dara Sok',
    company: 'Angkor Tech',
    phone: '+855 12 345 678',
    telegram: '@darasok',
    email: 'dara@angkortech.kh',
    address: 'Phnom Penh',
    subtotal: 200,
    vatAmount: 20,
    total: 220,
    items: [
      {
        partNumber: 'N100.614',
        description: 'Cat6 UTP Cable',
        qty: 2,
        unit: 'Box',
        unitPrice: 100,
        lineTotal: 200,
      },
    ],
  });

  assert.equal(payload.kind, 'order');
  assert.equal(payload.referenceCode, 'PLQ-2026-001');
  assert.equal(payload.gmailTo, 'sales@planec.com.kh');
  assert.equal(payload.telegramUrlBase, 'https://t.me/Vaakhimm');
  assert.equal(payload.totalFormatted, '$220.00');
  assert.equal(payload.itemCount, 1);
  assert.ok(payload.gmailComposeUrl.includes('sales%40planec.com.kh'));
  assert.ok(payload.telegramDispatchUrl.startsWith('https://t.me/Vaakhimm?text='));
  assert.ok(payload.summaryText.includes('N100.614'));
  assert.ok(payload.summaryText.includes('$220.00'));
});

test('buildInquiryDispatchPayload builds ask notification targeting sales@planec.com.kh and https://t.me/Vaakhimm', () => {
  const payload = buildInquiryDispatchPayload({
    referenceCode: 'INQ-2026-999',
    fullName: 'Sophea Lin',
    companyName: 'Mekong Build',
    email: 'sophea@mekong.kh',
    phone: '+855 98 111 222',
    inquiryType: 'Product Inquiry',
    relatedPartNumber: 'IGS-10020PT',
    subject: 'Stock check for IGS-10020PT',
    message: 'Do you have 10 units available in Phnom Penh?',
  });

  assert.equal(payload.kind, 'inquiry');
  assert.equal(payload.referenceCode, 'INQ-2026-999');
  assert.equal(payload.gmailTo, 'sales@planec.com.kh');
  assert.equal(payload.telegramUrlBase, 'https://t.me/Vaakhimm');
  assert.equal(payload.relatedPartNumber, 'IGS-10020PT');
  assert.ok(payload.gmailComposeUrl.includes('sales%40planec.com.kh'));
  assert.ok(payload.telegramDispatchUrl.startsWith('https://t.me/Vaakhimm?text='));
  assert.ok(payload.summaryText.includes('IGS-10020PT'));
});

test('ensureActivityResetApplied clears legacy messages, quotations, notifications, and logs to 00', () => {
  const storage = createMemoryStorage({
    planec_contact_inquiries_v1: JSON.stringify([{ id: 1 }]),
    planec_quotation_orders_v2: JSON.stringify([{ id: 'QT-1' }]),
    planec_telegram_admin_logs_v2: JSON.stringify([{ id: 99 }]),
    planec_last_quotation_v1: JSON.stringify({ id: 'QT-1' }),
    [LIVE_NOTIFICATIONS_STORAGE_KEY]: JSON.stringify([{ id: 'old' }]),
  });

  const appliedFirst = ensureActivityResetApplied(storage);
  assert.equal(appliedFirst, true);
  assert.equal(storage.getItem(RESET_VERSION_STORAGE_KEY), CURRENT_RESET_VERSION);
  assert.equal(storage.has('planec_contact_inquiries_v1'), false);
  assert.equal(storage.has('planec_quotation_orders_v2'), false);
  assert.equal(storage.has('planec_telegram_admin_logs_v2'), false);
  assert.equal(storage.has('planec_last_quotation_v1'), false);
  assert.equal(loadLiveNotifications(storage).length, 0);
  assert.equal(loadStoredQuotations(storage).length, 0);
  assert.equal(loadLocalTelegramLogs(storage).length, 0);

  // Second call is a no-op so new user submissions persist normally
  const appliedSecond = ensureActivityResetApplied(storage);
  assert.equal(appliedSecond, false);
});

test('push, mark read, clear, and resetAllActivityStorage lifecycle works cleanly', () => {
  const storage = createMemoryStorage();
  const entry = buildInquiryDispatchPayload({
    referenceCode: 'INQ-01',
    fullName: 'Test User',
    email: 'test@example.com',
    subject: 'Pricing question',
    message: 'Requesting price list for Cat6 cable.',
  });

  const afterPush = pushLiveNotification(entry, storage);
  assert.equal(afterPush.length, 1);
  assert.equal(afterPush[0].read, false);

  const afterRead = markAllLiveNotificationsRead(storage);
  assert.equal(afterRead[0].read, true);

  const afterClear = clearLiveNotifications(storage);
  assert.equal(afterClear.length, 0);

  pushLiveNotification(entry, storage);
  storage.setItem('planec_contact_inquiries_v2', JSON.stringify([{ id: 'm1' }]));
  storage.setItem('planec_quotation_orders_v3', JSON.stringify([{ id: 'q1' }]));
  resetAllActivityStorage(storage);

  assert.equal(loadLiveNotifications(storage).length, 0);
  assert.equal(storage.has('planec_contact_inquiries_v2'), false);
  assert.equal(storage.has('planec_quotation_orders_v3'), false);
});

test('buildOrderDispatchPayload renders Wait for Update / To Be Quoted instead of $0.00 for pending items', () => {
  const pendingOnly = buildOrderDispatchPayload({
    id: 'PLQ-2026-WAIT-1',
    customerName: 'Rithy Chan',
    company: 'Phnom Penh Tower',
    phone: '+855 12 000 111',
    address: 'Phnom Penh',
    subtotal: 0,
    vatAmount: 0,
    total: 0,
    items: [
      {
        partNumber: '4007-9201',
        description: 'Simplex 4007ES Fire Alarm Control Panel',
        qty: 1,
        unit: 'Unit',
        unitPrice: 0,
        lineTotal: 0,
        pricePending: true,
      },
    ],
  });

  assert.equal(pendingOnly.totalFormatted, 'To Be Quoted');
  assert.ok(pendingOnly.summaryText.includes('Wait for Update'));
  assert.ok(pendingOnly.summaryText.includes('To Be Quoted'));
  assert.equal(pendingOnly.summaryText.includes('$0.00'), false);

  const mixed = buildOrderDispatchPayload({
    id: 'PLQ-2026-MIX-1',
    customerName: 'Rithy Chan',
    company: 'Phnom Penh Tower',
    phone: '+855 12 000 111',
    address: 'Phnom Penh',
    subtotal: 200,
    vatAmount: 20,
    total: 220,
    items: [
      {
        partNumber: 'N100.614',
        description: 'Cat6 UTP Cable',
        qty: 1,
        unit: 'Box',
        unitPrice: 200,
        lineTotal: 200,
      },
      {
        partNumber: '4007-9201',
        description: 'Simplex 4007ES Panel',
        qty: 1,
        unit: 'Unit',
        unitPrice: 0,
        lineTotal: 0,
        pricePending: true,
      },
    ],
  });

  assert.equal(mixed.totalFormatted, '$220.00 (+ Pending Items)');
  assert.ok(mixed.summaryText.includes('Wait for Update'));
  assert.equal(mixed.summaryText.includes('$0.00'), false);
});

test('markLiveNotificationRead marks only the selected item read and persists to storage', () => {
  const storage = createMemoryStorage();
  const first = buildOrderDispatchPayload({
    id: 'QT-2026-000911',
    customerName: 'ChhayLeang Iv',
    company: 'PLANEC CO., LTD',
    total: 154,
    items: [{ partNumber: 'N100.614', qty: 1, unitPrice: 140, lineTotal: 140 }],
  });
  const second = buildInquiryDispatchPayload({
    referenceCode: 'INQ-2026-000912',
    fullName: 'Sophea Lin',
    subject: 'Stock availability',
  });

  pushLiveNotification(first, storage);
  pushLiveNotification(second, storage);

  const afterSingleRead = markLiveNotificationRead(first.id, storage);
  const firstAfter = afterSingleRead.find((item) => item.id === first.id);
  const secondAfter = afterSingleRead.find((item) => item.id === second.id);

  assert.equal(firstAfter.read, true);
  assert.equal(secondAfter.read, false);

  const reloaded = loadLiveNotifications(storage);
  assert.equal(reloaded.find((item) => item.id === first.id).read, true);
  assert.equal(reloaded.find((item) => item.id === second.id).read, false);
});

test('mergeRemoteNotifications deduplicates by referenceCode and preserves existing read status', () => {
  const storage = createMemoryStorage();
  const localItem = buildOrderDispatchPayload({
    id: 'QT-2026-000911',
    customerName: 'ChhayLeang Iv',
    company: 'PLANEC CO., LTD',
    total: 154,
    items: [{ partNumber: 'N100.614', qty: 1, unitPrice: 140, lineTotal: 140 }],
  });
  pushLiveNotification(localItem, storage);
  markLiveNotificationRead(localItem.id, storage);

  const remoteDuplicate = buildOrderDispatchPayload({
    id: 'QT-2026-000911',
    customerName: 'ChhayLeang Iv',
    company: 'PLANEC CO., LTD',
    total: 154,
    items: [{ partNumber: 'N100.614', qty: 1, unitPrice: 140, lineTotal: 140 }],
  });
  const remoteNew = buildInquiryDispatchPayload({
    referenceCode: 'INQ-2026-000950',
    fullName: 'Vichea Sok',
    subject: 'Switch quote',
  });

  const merged = mergeRemoteNotifications([remoteDuplicate, remoteNew], storage);
  assert.equal(merged.length, 2);
  assert.equal(merged.find((i) => i.referenceCode === 'QT-2026-000911').read, true);
  assert.equal(merged.find((i) => i.referenceCode === 'INQ-2026-000950').read, false);
});


