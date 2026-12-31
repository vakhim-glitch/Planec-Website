import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
import {
  INTERNAL_SALES_GROUP_NAME,
  INTERNAL_SALES_GROUP_URL,
  escapeTelegramHtml,
  formatInternalSalesOrderSummaryHtml,
  formatInternalSalesTelegramHtml,
  isValidTelegramGroupChatId,
  maskTelegramChatId,
  matchInternalSalesChatFromUpdates,
  sanitizeTelegramGroupUrl,
  validateOrderDispatchPayload,
} from './telegramGroupDispatch.js';

test('sanitizeTelegramGroupUrl allows PLANEC group invite link and rejects unsafe URLs', () => {
  assert.equal(
    sanitizeTelegramGroupUrl('https://t.me/+kfp5NJ6pR-QwMTI1'),
    'https://t.me/+kfp5NJ6pR-QwMTI1'
  );
  assert.equal(sanitizeTelegramGroupUrl('https://t.me/Vaakhimm'), 'https://t.me/Vaakhimm');
  assert.equal(sanitizeTelegramGroupUrl('javascript:alert(1)'), INTERNAL_SALES_GROUP_URL);
  assert.equal(sanitizeTelegramGroupUrl('http://t.me/+kfp5NJ6pR-QwMTI1'), INTERNAL_SALES_GROUP_URL);
  assert.equal(sanitizeTelegramGroupUrl('https://evil.example/+kfp5NJ6pR-QwMTI1'), INTERNAL_SALES_GROUP_URL);
});

test('isValidTelegramGroupChatId accepts negative numeric IDs and rejects bot handles', () => {
  assert.equal(isValidTelegramGroupChatId('-1001987654321'), true);
  assert.equal(isValidTelegramGroupChatId('-5391437207'), true);
  assert.equal(isValidTelegramGroupChatId('@PLANEC_Cambodia_Bot'), false);
  assert.equal(isValidTelegramGroupChatId('123456789'), false);
  assert.equal(isValidTelegramGroupChatId(''), false);
  assert.equal(maskTelegramChatId('-1001987654321'), '**********4321');
});

test('validateOrderDispatchPayload enforces required fields and normalizes items', () => {
  assert.equal(validateOrderDispatchPayload(null).ok, false);
  assert.equal(validateOrderDispatchPayload({ customerName: '', items: [] }).ok, false);
  assert.equal(validateOrderDispatchPayload({ customerName: 'Dara', items: [] }).ok, false);

  const valid = validateOrderDispatchPayload({
    id: 'PLQ-2026-888',
    customerName: 'Dara Sok',
    company: 'Angkor Fiber Co.',
    telegram: '@darasok',
    email: 'dara@angkorfiber.kh',
    address: 'Sen Sok, Phnom Penh',
    deliveryLat: 11.5564,
    deliveryLng: 104.9282,
    items: [
      { partNumber: 'N100.614', brand: 'Nexans', description: 'Cat6 Cable', qty: 2, unit: 'Box', unitPrice: 120 },
    ],
  });

  assert.equal(valid.ok, true);
  assert.equal(valid.data.subtotal, 240);
  assert.equal(valid.data.vatAmount, 24);
  assert.equal(valid.data.total, 264);
  assert.equal(valid.data.deliveryLat, 11.5564);
  assert.equal(valid.data.deliveryLng, 104.9282);
});

test('formatInternalSalesTelegramHtml escapes untrusted HTML and formats priced + pending items cleanly', () => {
  const html = formatInternalSalesTelegramHtml({
    id: 'PLQ-2026-901',
    customerName: 'Sok <script>alert(1)</script> & Co',
    company: 'Mekong "Tech" Group',
    telegram: '@soktech',
    email: 'sok@mekong.kh',
    address: 'Russian Blvd, Phnom Penh',
    deliveryLat: 11.5621,
    deliveryLng: 104.8885,
    notes: 'Deliver before 5PM <urgent>',
    subtotal: 150,
    vatAmount: 15,
    total: 165,
    items: [
      {
        partNumber: 'N100.614',
        brand: 'Nexans',
        description: 'Cat6 UTP Cable',
        qty: 1,
        unit: 'Box',
        unitPrice: 150,
        lineTotal: 150,
      },
      {
        partNumber: '4007-9201',
        brand: 'Simplex',
        description: 'Fire Alarm Panel',
        qty: 1,
        unit: 'Unit',
        unitPrice: 0,
        lineTotal: 0,
        pricePending: true,
      },
    ],
  });

  assert.equal(html.includes('<script>'), false);
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt; &amp; Co'));
  assert.ok(html.includes('Mekong &quot;Tech&quot; Group'));
  assert.ok(html.includes('&lt;urgent&gt;'));
  assert.ok(html.includes('PLQ-2026-901'));
  assert.ok(html.includes('Wait for Update'));
  assert.ok(html.includes('$165.00 (+ Pending Items)'));
  assert.ok(html.includes('https://www.google.com/maps/search/?api=1&amp;query=11.5621%2C104.8885'));
  assert.ok(html.includes(escapeTelegramHtml(INTERNAL_SALES_GROUP_NAME)));
});

test('matchInternalSalesChatFromUpdates discovers PLANEC | Internal Sales & Orders chat ID', () => {
  const updates = [
    {
      update_id: 1,
      message: { chat: { id: 123456, type: 'private', first_name: 'Someone' } },
    },
    {
      update_id: 2,
      message: { chat: { id: -100111222333, type: 'supergroup', title: 'Random Group' } },
    },
    {
      update_id: 3,
      my_chat_member: {
        chat: { id: -1002987654321, type: 'supergroup', title: 'PLANEC | Internal Sales & Orders' },
      },
    },
  ];

  const match = matchInternalSalesChatFromUpdates(updates);
  assert.deepEqual(match, {
    id: '-1002987654321',
    title: 'PLANEC | Internal Sales & Orders',
    type: 'supergroup',
  });
  assert.equal(matchInternalSalesChatFromUpdates([]), null);
});

test('customer-facing checkout & dispatch modal hide private staff Telegram group while auto-sending server-side', () => {
  const modalSrc = fs.readFileSync(path.resolve(__dirname, '../components/SubmissionDispatchModal.vue'), 'utf8');
  const cartDrawerSrc = fs.readFileSync(path.resolve(__dirname, '../components/CartDrawer.vue'), 'utf8');
  const cartStoreSrc = fs.readFileSync(path.resolve(__dirname, '../stores/cart.js'), 'utf8');

  // Private staff invite link & group-join UI must never appear in customer-facing components
  for (const src of [modalSrc, cartDrawerSrc]) {
    assert.equal(src.includes('t.me/+kfp5NJ6pR-QwMTI1'), false);
    assert.equal(src.includes('Copy Order & Open Telegram Group'), false);
    assert.equal(src.includes('dispatch-telegram-group-card'), false);
    assert.equal(src.includes('cart-confirmation-telegram-group-link'), false);
    assert.equal(src.includes('Target Group:'), false);
    assert.equal(src.includes('INTERNAL_SALES_GROUP_URL'), false);
  }

  // Automatic server-side dispatch to the internal Telegram group remains wired on checkout
  assert.ok(cartStoreSrc.includes("fetch('/api/telegram/send-order'"));

  // Order submission must not auto-open the dispatch modal over CartDrawer Step 3 confirmation
  const notifStoreSrc = fs.readFileSync(path.resolve(__dirname, '../stores/notifications.js'), 'utf8');
  assert.ok(notifStoreSrc.includes('function notifyProductOrder(quotation, { openModal = false } = {})'));
});

test('formatInternalSalesOrderSummaryHtml fits Telegram sendPhoto caption limit and escapes HTML', () => {
  const caption = formatInternalSalesOrderSummaryHtml({
    id: 'PLQ-TEST-001',
    customerName: '<Sok Dara>',
    company: 'Cambodia Net Solutions',
    telegram: '@sokdara',
    address: 'Phnom Penh, Cambodia',
    total: 250.5,
    items: [{ partNumber: 'N100.614', description: 'Cat6A Cable', qty: 2, unit: 'box', unitPrice: 125.25, lineTotal: 250.5 }],
  });
  assert.ok(caption.length <= 1024);
  assert.ok(caption.includes('&lt;Sok Dara&gt;'));
  assert.ok(caption.includes('$250.50'));
});

