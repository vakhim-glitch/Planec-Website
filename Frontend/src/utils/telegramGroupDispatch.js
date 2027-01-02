/**
 * Pure Telegram Group dispatch formatting, validation, and discovery helpers
 * for PLANEC | Internal Sales & Orders (https://t.me/+kfp5NJ6pR-QwMTI1).
 *
 * Shared cleanly between the Vite Node server middleware (`Frontend/vite.config.js`),
 * frontend checkout/notification UI, and `node:test` unit tests.
 */

export const INTERNAL_SALES_GROUP_NAME = 'PLANEC | Internal Sales & Orders';
export const INTERNAL_SALES_GROUP_URL = 'https://t.me/+kfp5NJ6pR-QwMTI1';
export const INTERNAL_SALES_BOT_USERNAME = '@PLANEC_Cambodia_Bot';

export function escapeTelegramHtml(value, fallback = 'N/A') {
  const str = String(value ?? '').trim();
  const safe = str || fallback;
  return safe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanText(value, maxLen = 240) {
  return String(value ?? '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function cleanMultilineText(value, maxLen = 600) {
  return String(value ?? '')
    .replace(/\r\n/g, '\n')
    .trim()
    .slice(0, maxLen);
}

function formatMoney(value) {
  const num = Number(value);
  const safe = Number.isFinite(num) ? num : 0;
  return `$${safe.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Validates Telegram group invite links (`https://t.me/+<hash>`) and handle links
 * (`https://t.me/<username>`), blocking javascript:, data:, or non-Telegram origins.
 */
export function sanitizeTelegramGroupUrl(url = INTERNAL_SALES_GROUP_URL) {
  const raw = String(url || '').trim();
  if (/^https:\/\/t\.me\/(\+[A-Za-z0-9_-]{6,64}|[A-Za-z0-9_]{3,64})$/.test(raw)) {
    return raw;
  }
  return INTERNAL_SALES_GROUP_URL;
}

/**
 * Checks whether a value is a valid Telegram numeric group/supergroup chat ID (e.g. -100xxxxxxxxxx or -5391437207).
 */
export function isValidTelegramGroupChatId(chatId) {
  return /^-\d{5,20}$/.test(String(chatId ?? '').trim());
}

/**
 * Masks a numeric chat ID for safe display in API status responses and UI logs.
 */
export function maskTelegramChatId(chatId) {
  const clean = String(chatId ?? '').trim();
  if (!clean) return '';
  if (clean.length <= 4) return clean;
  return '*'.repeat(clean.length - 4) + clean.slice(-4);
}

/**
 * Validates and normalizes an incoming POST /api/telegram/send-order payload.
 */
export function validateOrderDispatchPayload(raw = {}) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Order payload must be a JSON object.' };
  }

  const customerName = cleanText(raw.customerName || raw.customer_name, 120);
  if (!customerName) {
    return { ok: false, error: 'Customer name is required.' };
  }

  const rawItems = Array.isArray(raw.items) ? raw.items : [];
  if (rawItems.length === 0) {
    return { ok: false, error: 'At least one product item is required.' };
  }

  const items = rawItems.slice(0, 50).map((item) => {
    const qty = Math.max(1, Math.min(99999, Math.floor(Number(item?.qty ?? item?.quantity ?? 1) || 1)));
    const unitPriceRaw = Number(item?.unitPrice ?? item?.unit_price ?? 0);
    const unitPrice = Number.isFinite(unitPriceRaw) && unitPriceRaw > 0 ? Math.round(unitPriceRaw * 100) / 100 : 0;
    const pricePending = Boolean(item?.pricePending || item?.price_pending) || unitPrice <= 0;
    const lineTotalRaw = Number(item?.lineTotal ?? item?.line_total ?? unitPrice * qty);
    const lineTotal = pricePending
      ? 0
      : Number.isFinite(lineTotalRaw) && lineTotalRaw >= 0
        ? Math.round(lineTotalRaw * 100) / 100
        : Math.round(unitPrice * qty * 100) / 100;

    return {
      partNumber: cleanText(item?.partNumber || item?.part_number || 'SKU', 64) || 'SKU',
      brand: cleanText(item?.brand || '', 64),
      description: cleanText(item?.description || 'PLANEC Product', 140),
      unit: cleanText(item?.unit || 'pcs', 24) || 'pcs',
      qty,
      unitPrice,
      lineTotal,
      pricePending,
      imageUrl: cleanText(item?.imageUrl || item?.image_url || item?.image || '', 500),
    };
  });

  const computedSubtotal = Math.round(items.reduce((sum, i) => sum + i.lineTotal, 0) * 100) / 100;
  const subtotalNum = Number(raw.subtotal);
  const subtotal = Number.isFinite(subtotalNum) && subtotalNum >= 0 ? subtotalNum : computedSubtotal;
  const vatNum = Number(raw.vatAmount ?? raw.vat_amount);
  const vatAmount = Number.isFinite(vatNum) && vatNum >= 0 ? vatNum : Math.round(subtotal * 0.1 * 100) / 100;
  const totalNum = Number(raw.total ?? raw.grandTotal);
  const total = Number.isFinite(totalNum) && totalNum >= 0 ? totalNum : Math.round((subtotal + vatAmount) * 100) / 100;

  const lat = Number(raw.deliveryLat ?? raw.delivery_lat);
  const lng = Number(raw.deliveryLng ?? raw.delivery_lng);
  const hasCoords =
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180;

  return {
    ok: true,
    data: {
      id: cleanText(raw.id || raw.quotation_number || `PLQ-${Date.now().toString().slice(-6)}`, 64),
      accountType: cleanText(raw.accountType || raw.account_type || 'End User', 60),
      customerName,
      company: cleanText(raw.company || raw.company_name || 'End User', 140) || 'End User',
      phone: cleanText(raw.phone || raw.telegram || raw.telegram_contact || 'N/A', 80),
      telegram: cleanText(raw.telegram || raw.telegram_contact || raw.phone || 'N/A', 80),
      email: cleanText(raw.email || 'Not provided', 140),
      address: cleanText(raw.address || 'Phnom Penh, Cambodia', 260),
      notes: cleanMultilineText(raw.notes || '', 500),
      deliveryLat: hasCoords ? Math.round(lat * 1000000) / 1000000 : null,
      deliveryLng: hasCoords ? Math.round(lng * 1000000) / 1000000 : null,
      subtotal,
      vatAmount,
      total,
      status: cleanText(raw.status || 'Pending', 40) || 'Pending',
      createdAt: cleanText(raw.dateStr || raw.createdAt || new Date().toISOString(), 64),
      items,
    },
  };
}

/**
 * Formats an official HTML message for Telegram Bot API (`parse_mode: 'HTML'`)
 * targeting `PLANEC | Internal Sales & Orders`.
 */
export function formatInternalSalesTelegramHtml(quotation = {}, groupName = INTERNAL_SALES_GROUP_NAME) {
  const validated = validateOrderDispatchPayload(quotation);
  const q = validated.ok
    ? validated.data
    : {
        id: cleanText(quotation.id || 'PLQ-NEW', 64),
        accountType: cleanText(quotation.accountType || 'End User', 60),
        customerName: cleanText(quotation.customerName || 'Customer', 120),
        company: cleanText(quotation.company || 'End User', 140),
        phone: cleanText(quotation.phone || 'N/A', 80),
        telegram: cleanText(quotation.telegram || quotation.phone || 'N/A', 80),
        email: cleanText(quotation.email || 'Not provided', 140),
        address: cleanText(quotation.address || 'Phnom Penh, Cambodia', 260),
        notes: cleanMultilineText(quotation.notes || '', 500),
        deliveryLat: null,
        deliveryLng: null,
        subtotal: Number(quotation.subtotal || 0) || 0,
        vatAmount: Number(quotation.vatAmount || 0) || 0,
        total: Number(quotation.total || 0) || 0,
        status: cleanText(quotation.status || 'Pending', 40),
        createdAt: new Date().toISOString(),
        items: [],
      };

  const hasPendingItems = q.items.some((i) => i.pricePending);
  const allPendingItems = q.items.length > 0 && q.items.every((i) => i.pricePending);

  const subtotalText = allPendingItems && q.subtotal <= 0 ? 'To Be Quoted' : formatMoney(q.subtotal);
  const totalText =
    allPendingItems && q.total <= 0
      ? 'To Be Quoted'
      : hasPendingItems
        ? `${formatMoney(q.total)} (+ Pending Items)`
        : formatMoney(q.total);

  const timestamp = (() => {
    const parsed = new Date(q.createdAt);
    if (Number.isNaN(parsed.getTime())) {
      return new Date().toISOString().replace('T', ' ').slice(0, 19);
    }
    return parsed.toISOString().replace('T', ' ').slice(0, 19);
  })();

  const lines = [
    '📋 <b>NEW PLANEC ORDER / QUOTATION REQUEST</b>',
    '━━━━━━━━━━━━━━━━━━━━',
    '<b>Request Information</b>',
    `• <b>Reference No:</b> <code>${escapeTelegramHtml(q.id)}</code>`,
    `• <b>Date &amp; Time (UTC):</b> ${escapeTelegramHtml(timestamp)}`,
    `• <b>Status:</b> ${escapeTelegramHtml(q.status)}`,
    '',
    '<b>Customer Information</b>',
    `• <b>Account Type:</b> ${escapeTelegramHtml(q.accountType)}`,
    `• <b>Full Name:</b> ${escapeTelegramHtml(q.customerName)}`,
    `• <b>Company:</b> ${escapeTelegramHtml(q.company)}`,
    `• <b>Telegram / Phone:</b> ${escapeTelegramHtml(q.telegram)}`,
  ];

  if (q.phone && q.phone !== q.telegram && q.phone !== 'N/A') {
    lines.push(`• <b>Phone:</b> ${escapeTelegramHtml(q.phone)}`);
  }

  lines.push(`• <b>Email:</b> ${escapeTelegramHtml(q.email)}`);
  lines.push(`• <b>Delivery Address:</b> ${escapeTelegramHtml(q.address)}`);

  if (q.deliveryLat !== null && q.deliveryLng !== null) {
    const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${q.deliveryLat},${q.deliveryLng}`
    )}`;
    lines.push(
      `• <b>Map Pin:</b> <a href="${escapeTelegramHtml(mapHref)}">${q.deliveryLat.toFixed(6)}, ${q.deliveryLng.toFixed(6)}</a>`
    );
  }

  lines.push('');
  lines.push(`<b>Items Summary (${q.items.length} SKU)</b>`);

  const maxRenderedItems = 15;
  q.items.slice(0, maxRenderedItems).forEach((item, idx) => {
    const brandTag = item.brand ? ` [${escapeTelegramHtml(item.brand)}]` : '';
    const priceLine = item.pricePending
      ? `Qty: ${item.qty} ${escapeTelegramHtml(item.unit)} · <b>Wait for Update</b>`
      : `Qty: ${item.qty} ${escapeTelegramHtml(item.unit)} × ${formatMoney(item.unitPrice)} = <b>${formatMoney(item.lineTotal)}</b>`;
    lines.push(
      `${idx + 1}. <b>${escapeTelegramHtml(item.partNumber)}</b>${brandTag}\n` +
        `   ${escapeTelegramHtml(item.description)}\n` +
        `   ${priceLine}`
    );
  });

  if (q.items.length > maxRenderedItems) {
    lines.push(`<i>… and ${q.items.length - maxRenderedItems} additional SKU(s)</i>`);
  }

  lines.push('');
  lines.push('<b>Totals</b>');
  lines.push(`• <b>Subtotal:</b> ${escapeTelegramHtml(subtotalText)}`);
  if (q.vatAmount > 0 && !(allPendingItems && q.total <= 0)) {
    lines.push(`• <b>VAT (10%):</b> ${formatMoney(q.vatAmount)}`);
  } else if (!(allPendingItems && q.total <= 0)) {
    lines.push('• <b>VAT:</b> Not included (0% — Managed by Admin/Staff)');
  }
  lines.push(`• <b>Grand Total:</b> <b>${escapeTelegramHtml(totalText)}</b>`);

  if (hasPendingItems) {
    lines.push('• <i>Note: One or more items are marked "Wait for Update" — sales desk to confirm pricing.</i>');
  }

  if (q.notes) {
    lines.push('');
    lines.push('<b>Customer Notes</b>');
    lines.push(escapeTelegramHtml(q.notes));
  }

  lines.push('');
  lines.push(`<i>Channel: ${escapeTelegramHtml(groupName || INTERNAL_SALES_GROUP_NAME)}</i>`);

  // Telegram sendMessage hard limit is 4096 characters.
  const joined = lines.join('\n');
  return joined.length <= 4000 ? joined : `${joined.slice(0, 3960)}\n<i>… (truncated)</i>`;
}

/**
 * Short HTML caption (<= 1024 characters) attached to the primary product photo
 * when the full order message exceeds Telegram's sendPhoto caption limit.
 */
export function formatInternalSalesOrderSummaryHtml(quotation = {}) {
  const q = validateOrderDispatchPayload(quotation).ok
    ? validateOrderDispatchPayload(quotation).data
    : quotation;
  const lines = [
    '🛒 <b>NEW PLANEC ORDER / QUOTATION REQUEST</b>',
    `• <b>Reference No:</b> <code>${escapeTelegramHtml(q.id || 'PLQ-NEW', 'PLQ-NEW')}</code>`,
    `• <b>Customer:</b> ${escapeTelegramHtml(cleanText(q.customerName, 80))}`,
    `• <b>Company:</b> ${escapeTelegramHtml(cleanText(q.company, 80))}`,
    `• <b>Phone/Telegram:</b> ${escapeTelegramHtml(cleanText(q.telegram || q.phone, 60))}`,
    `• <b>Address:</b> ${escapeTelegramHtml(cleanText(q.address, 140))}`,
    `• <b>Items:</b> ${Array.isArray(q.items) ? q.items.length : 0} SKU(s)`,
    `• <b>Grand Total:</b> <b>${formatMoney(q.total)}</b>`,
    '',
    '<i>Full itemized order details follow.</i>',
  ];
  const joined = lines.join('\n');
  return joined.length <= 1000 ? joined : `${joined.slice(0, 980)}…`;
}

/**
 * Inspects Telegram Bot API `getUpdates` results to locate the numeric group `chat_id`
 * for `PLANEC | Internal Sales & Orders` (or the most recent group/supergroup chat).
 */
export function matchInternalSalesChatFromUpdates(updates = [], targetTitle = INTERNAL_SALES_GROUP_NAME) {
  if (!Array.isArray(updates) || updates.length === 0) return null;
  const normalizedTarget = String(targetTitle || INTERNAL_SALES_GROUP_NAME).trim().toLowerCase();
  const groupChats = [];

  for (const update of updates) {
    const chat =
      update?.message?.chat ||
      update?.edited_message?.chat ||
      update?.channel_post?.chat ||
      update?.my_chat_member?.chat ||
      update?.chat_member?.chat ||
      update?.callback_query?.message?.chat;
    if (!chat || !isValidTelegramGroupChatId(chat.id)) continue;
    const type = String(chat.type || '').toLowerCase();
    if (type !== 'group' && type !== 'supergroup' && type !== 'channel') continue;
    groupChats.push({
      id: String(chat.id),
      title: String(chat.title || '').trim(),
      type,
    });
  }

  if (groupChats.length === 0) return null;

  // 1. Exact or normalized match on "PLANEC | Internal Sales & Orders"
  const exact = [...groupChats]
    .reverse()
    .find((c) => c.title.toLowerCase() === normalizedTarget);
  if (exact) return exact;

  // 2. Partial match containing "internal sales" or "planec"
  const partial = [...groupChats]
    .reverse()
    .find((c) => {
      const t = c.title.toLowerCase();
      return t.includes('internal sales') || (t.includes('planec') && t.includes('orders'));
    });
  if (partial) return partial;

  // 3. Fallback to most recent group chat the bot received an update from
  return groupChats[groupChats.length - 1];
}

/**
 * Validates and normalizes an incoming POST /api/telegram/send-vat-request payload.
 */
export function validateVatRequestPayload(raw = {}) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'VAT request payload must be a JSON object.' };
  }
  const id = cleanText(raw.id || raw.quotation_number, 64);
  if (!id) {
    return { ok: false, error: 'Quotation reference number is required.' };
  }
  const customerName = cleanText(raw.customerName || raw.customer_name || 'Customer', 120);
  const subtotalNum = Number(raw.subtotal ?? 0);
  const subtotal = Number.isFinite(subtotalNum) && subtotalNum >= 0 ? Math.round(subtotalNum * 100) / 100 : 0;
  const discountNum = Number(raw.discount ?? 0);
  const discount = Number.isFinite(discountNum) && discountNum >= 0 ? Math.round(discountNum * 100) / 100 : 0;
  const net = Math.max(0, Math.round((subtotal - discount) * 100) / 100);
  const estimatedVat = Math.round(net * 0.1 * 100) / 100;
  const estimatedTotalWithVat = Math.round((net + estimatedVat) * 100) / 100;

  return {
    ok: true,
    data: {
      id,
      customerName: customerName || 'Customer',
      company: cleanText(raw.company || raw.company_name || 'End User', 140) || 'End User',
      phone: cleanText(raw.phone || raw.telegram || raw.telegram_contact || 'N/A', 80),
      telegram: cleanText(raw.telegram || raw.telegram_contact || raw.phone || 'N/A', 80),
      email: cleanText(raw.email || 'Not provided', 140),
      vatTin: cleanText(raw.vatTin || raw.vat_tin || '', 80),
      note: cleanMultilineText(raw.note || raw.vatRequestNote || raw.vat_request_note || '', 400),
      subtotal,
      discount,
      estimatedVat,
      estimatedTotalWithVat,
      requestedAt: cleanText(raw.requestedAt || new Date().toISOString(), 64),
    },
  };
}

/**
 * Formats an official HTML Telegram notification when a customer requests VAT (10%)
 * from PLANEC Admin or Staff after submitting an order.
 */
export function formatInternalSalesVatRequestHtml(payload = {}, groupName = INTERNAL_SALES_GROUP_NAME) {
  const validated = validateVatRequestPayload(payload);
  const data = validated.ok
    ? validated.data
    : {
        id: cleanText(payload.id || 'PLQ-VAT', 64),
        customerName: cleanText(payload.customerName || 'Customer', 120),
        company: cleanText(payload.company || 'End User', 140),
        phone: cleanText(payload.phone || 'N/A', 80),
        telegram: cleanText(payload.telegram || payload.phone || 'N/A', 80),
        email: cleanText(payload.email || 'Not provided', 140),
        vatTin: cleanText(payload.vatTin || '', 80),
        note: cleanMultilineText(payload.note || '', 400),
        subtotal: Number(payload.subtotal || 0) || 0,
        discount: Number(payload.discount || 0) || 0,
        estimatedVat: Math.round((Number(payload.subtotal || 0) || 0) * 0.1 * 100) / 100,
        estimatedTotalWithVat: Math.round((Number(payload.subtotal || 0) || 0) * 1.1 * 100) / 100,
        requestedAt: new Date().toISOString(),
      };

  const lines = [
    '🧾 <b>CUSTOMER VAT (10%) REQUEST — ADMIN / STAFF ACTION REQUIRED</b>',
    '━━━━━━━━━━━━━━━━━━━━',
    `• <b>Quotation Ref:</b> <code>${escapeTelegramHtml(data.id)}</code>`,
    `• <b>Customer:</b> ${escapeTelegramHtml(data.customerName)}`,
    `• <b>Company:</b> ${escapeTelegramHtml(data.company)}`,
    `• <b>Telegram / Phone:</b> ${escapeTelegramHtml(data.telegram)}`,
    `• <b>Email:</b> ${escapeTelegramHtml(data.email)}`,
  ];

  if (data.vatTin) {
    lines.push(`• <b>Company Tax ID / VAT TIN:</b> <code>${escapeTelegramHtml(data.vatTin)}</code>`);
  }

  lines.push('');
  lines.push('<b>Estimated VAT Recalculation</b>');
  lines.push(`• <b>Subtotal (Excl. VAT):</b> ${formatMoney(data.subtotal)}`);
  if (data.discount > 0) {
    lines.push(`• <b>Discount:</b> -${formatMoney(data.discount)}`);
  }
  lines.push(`• <b>Requested VAT (10%):</b> ${formatMoney(data.estimatedVat)}`);
  lines.push(`• <b>New Total (Incl. VAT):</b> <b>${formatMoney(data.estimatedTotalWithVat)}</b>`);

  if (data.note) {
    lines.push('');
    lines.push('<b>Customer VAT Note</b>');
    lines.push(escapeTelegramHtml(data.note));
  }

  lines.push('');
  lines.push('<i>Action: Open PLANEC Admin Dashboard → Quotations Management to approve or update VAT for this customer.</i>');
  lines.push(`<i>Channel: ${escapeTelegramHtml(groupName || INTERNAL_SALES_GROUP_NAME)}</i>`);

  return lines.join('\n');
}
