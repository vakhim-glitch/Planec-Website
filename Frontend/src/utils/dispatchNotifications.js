/**
 * Pure notification, Gmail (`sales@planec.com.kh`), and Telegram (`https://t.me/Vaakhimm`)
 * dispatch builders and local persistence helpers for PLANEC Co., Ltd.
 * Unit-tested via node:test in dispatchNotifications.test.mjs.
 */

export const DISPATCH_GMAIL_TO = 'sales@planec.com.kh';
export const DISPATCH_TELEGRAM_URL = 'https://t.me/Vaakhimm';
export const DISPATCH_TELEGRAM_HANDLE = '@Vaakhimm';

export const LIVE_NOTIFICATIONS_STORAGE_KEY = 'planec_live_notifications_v1';
export const RESET_VERSION_STORAGE_KEY = 'planec_activity_reset_version_v1';
export const CURRENT_RESET_VERSION = '2026-reset-00-v1';

const ALL_ACTIVITY_KEYS_TO_CLEAR = [
  'planec_contact_inquiries_v1',
  'planec_contact_inquiries_v2',
  'planec_quotation_orders_v1',
  'planec_quotation_orders_v2',
  'planec_quotation_orders_v3',
  'planec_last_quotation_v1',
  'planec_telegram_notif_log_v1',
  'planec_telegram_admin_logs_v1',
  'planec_telegram_admin_logs_v2',
  'planec_telegram_admin_logs_v3',
  LIVE_NOTIFICATIONS_STORAGE_KEY,
];

function cleanLine(value, maxLen = 240) {
  return String(value ?? '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function cleanMultiline(value, maxLen = 1400) {
  return String(value ?? '')
    .replace(/\r\n/g, '\n')
    .trim()
    .slice(0, maxLen);
}

function formatMoney(amount) {
  const num = Number(amount);
  const safe = Number.isFinite(num) ? num : 0;
  return `$${safe.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Formats non-negative integers as zero-padded 2-digit counters (`00`, `01`, `09`, `12`).
 */
export function formatTwoDigitCount(count) {
  const n = Math.max(0, Math.floor(Number(count) || 0));
  return String(n).padStart(2, '0');
}

/**
 * Validates that a Telegram base URL belongs strictly to https://t.me/.
 */
export function sanitizeTelegramBaseUrl(url = DISPATCH_TELEGRAM_URL) {
  const raw = String(url || '').trim();
  if (/^https:\/\/t\.me\/(\+[A-Za-z0-9_-]{6,64}|[A-Za-z0-9_]{3,64})$/.test(raw)) {
    return raw;
  }
  return DISPATCH_TELEGRAM_URL;
}

/**
 * Validates recipient email address, falling back to official PLANEC sales email.
 */
export function sanitizeEmailRecipient(email = DISPATCH_GMAIL_TO) {
  const raw = String(email || '').trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)) {
    return raw;
  }
  return DISPATCH_GMAIL_TO;
}

/**
 * Builds a safe Gmail Web Compose URL targeting sales@planec.com.kh.
 */
export function buildGmailComposeUrl({ to = DISPATCH_GMAIL_TO, subject = '', body = '' } = {}) {
  const recipient = sanitizeEmailRecipient(to);
  const safeSubject = cleanLine(subject, 180);
  const safeBody = cleanMultiline(body, 1800);
  const params = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to: recipient,
    su: safeSubject,
    body: safeBody,
  });
  return `https://mail.google.com/mail/?${params.toString()}`;
}

/**
 * Builds a safe RFC-6068 mailto: URL targeting sales@planec.com.kh.
 */
export function buildMailtoUrl({ to = DISPATCH_GMAIL_TO, subject = '', body = '' } = {}) {
  const recipient = sanitizeEmailRecipient(to);
  const safeSubject = encodeURIComponent(cleanLine(subject, 180));
  const safeBody = encodeURIComponent(cleanMultiline(body, 1500));
  return `mailto:${recipient}?subject=${safeSubject}&body=${safeBody}`;
}

/**
 * Builds a pre-filled Telegram deep link targeting https://t.me/Vaakhimm.
 */
export function buildTelegramDispatchUrl(text = '', baseUrl = DISPATCH_TELEGRAM_URL) {
  const safeBase = sanitizeTelegramBaseUrl(baseUrl);
  const safeText = cleanMultiline(text, 1400);
  if (!safeText) return safeBase;
  return `${safeBase}?text=${encodeURIComponent(safeText)}`;
}

/**
 * Builds structured Gmail + Telegram dispatch payload when a customer buys / requests a quotation.
 */
export function buildOrderDispatchPayload(quotation = {}) {
  const refId = cleanLine(quotation.id || quotation.quotation_number || 'PLQ-NEW', 64);
  const customerName = cleanLine(quotation.customerName || quotation.customer_name || 'Customer', 120);
  const company = cleanLine(quotation.company || quotation.company_name || 'End User', 140);
  const phone = cleanLine(quotation.phone || quotation.telegram || quotation.telegram_contact || 'N/A', 80);
  const telegram = cleanLine(quotation.telegram || quotation.telegram_contact || phone, 80);
  const email = cleanLine(quotation.email || 'N/A', 140);
  const address = cleanLine(quotation.address || 'Phnom Penh, Cambodia', 240);
  const notes = cleanLine(quotation.notes || '', 300);
  const items = Array.isArray(quotation.items) ? quotation.items : [];
  const total = Number(quotation.total ?? quotation.grandTotal ?? 0) || 0;
  const subtotal = Number(quotation.subtotal ?? total) || 0;
  const vatAmount = Number(quotation.vatAmount ?? quotation.vat_amount ?? 0) || 0;

  const isPendingItem = (item) =>
    Boolean(item?.pricePending || item?.price_pending) ||
    !(Number(item?.unitPrice ?? item?.unit_price ?? 0) > 0);
  const hasPendingItems = items.some(isPendingItem);
  const allPendingItems = items.length > 0 && items.every(isPendingItem);

  const itemLines = items.slice(0, 8).map((item, idx) => {
    const sku = cleanLine(item.partNumber || item.part_number || 'SKU', 64);
    const desc = cleanLine(item.description || 'Product', 90);
    const qty = Math.max(1, Number(item.qty ?? item.quantity ?? 1) || 1);
    const unit = cleanLine(item.unit || 'pcs', 24);
    if (isPendingItem(item)) {
      return `${idx + 1}. ${sku} (${desc}) x ${qty} ${unit} = Wait for Update`;
    }
    const lineTotal = Number(item.lineTotal ?? item.line_total ?? (Number(item.unitPrice ?? item.unit_price ?? 0) * qty)) || 0;
    return `${idx + 1}. ${sku} (${desc}) x ${qty} ${unit} = ${formatMoney(lineTotal)}`;
  });
  if (items.length > 8) {
    itemLines.push(`... +${items.length - 8} more item(s)`);
  }

  const totalDisplay =
    allPendingItems && total <= 0
      ? 'To Be Quoted'
      : hasPendingItems
        ? `${formatMoney(total)} (+ Pending Items)`
        : formatMoney(total);
  const subtotalDisplay = allPendingItems && subtotal <= 0 ? 'To Be Quoted' : formatMoney(subtotal);

  const subject = `[PLANEC Order / Quotation ${refId}] ${customerName} (${company}) — ${totalDisplay}`;
  const summaryLines = [
    'PLANEC CO., LTD — NEW PRODUCT ORDER / QUOTATION',
    `Reference: ${refId}`,
    `Customer: ${customerName}`,
    `Company: ${company}`,
    `Phone / Telegram: ${telegram}`,
    `Email: ${email}`,
    `Delivery Address: ${address}`,
    '',
    `Items (${items.length}):`,
    ...(itemLines.length ? itemLines : ['(No itemized lines attached)']),
    '',
    `Subtotal: ${subtotalDisplay}`,
    ...(vatAmount > 0 ? [`VAT (10%): ${formatMoney(vatAmount)}`] : []),
    `Grand Total: ${totalDisplay}`,
    ...(hasPendingItems ? ['Pricing Note: One or more items are marked "Wait for Update" — sales team will confirm official pricing.'] : []),
    ...(notes ? [`Notes: ${notes}`] : []),
  ];
  const summaryText = summaryLines.join('\n');

  return {
    id: `notif_order_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    kind: 'order',
    referenceCode: refId,
    titleEn: 'Product Purchase / Quotation Submitted',
    titleKh: 'បានបញ្ជូនការបញ្ជាទិញ / សម្រង់តម្លៃផលិតផល',
    subtitle: `${customerName} · ${company} · ${items.length} SKU(s) · ${totalDisplay}`,
    customerName,
    company,
    phone: telegram,
    email,
    address,
    totalFormatted: totalDisplay,
    itemCount: items.length,
    itemsPreview: items.slice(0, 4).map((it) => ({
      partNumber: cleanLine(it.partNumber || it.part_number || 'SKU', 64),
      description: cleanLine(it.description || '', 120),
      qty: Math.max(1, Number(it.qty ?? it.quantity ?? 1) || 1),
      unit: cleanLine(it.unit || 'pcs', 24),
      lineTotal: isPendingItem(it) ? 'Wait for Update' : formatMoney(it.lineTotal ?? it.line_total ?? 0),
    })),
    gmailTo: DISPATCH_GMAIL_TO,
    telegramUrlBase: DISPATCH_TELEGRAM_URL,
    telegramHandle: DISPATCH_TELEGRAM_HANDLE,
    telegramGroupDelivered: Boolean(quotation.telegramGroupDelivered ?? quotation.telegramSent),
    subject,
    summaryText,
    gmailComposeUrl: buildGmailComposeUrl({ to: DISPATCH_GMAIL_TO, subject, body: summaryText }),
    mailtoUrl: buildMailtoUrl({ to: DISPATCH_GMAIL_TO, subject, body: summaryText }),
    telegramDispatchUrl: buildTelegramDispatchUrl(summaryText, DISPATCH_TELEGRAM_URL),
    quotation,
    read: false,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Builds structured Gmail + Telegram dispatch payload when a customer asks about a product or submits an inquiry.
 */
export function buildInquiryDispatchPayload(inquiry = {}) {
  const refId = cleanLine(inquiry.referenceCode || inquiry.reference_code || 'INQ-NEW', 64);
  const fullName = cleanLine(inquiry.fullName || inquiry.full_name || inquiry.name || 'Customer', 120);
  const company = cleanLine(inquiry.companyName || inquiry.company_name || inquiry.company || 'Individual / End User', 140);
  const email = cleanLine(inquiry.email || 'N/A', 140);
  const phone = cleanLine(inquiry.phone || 'N/A', 80);
  const inquiryType = cleanLine(inquiry.inquiryType || inquiry.inquiry_type || 'Product Inquiry', 80);
  const partNumber = cleanLine(inquiry.relatedPartNumber || inquiry.related_part_number || '', 80);
  const topicSubject = cleanLine(inquiry.subject || 'Product Question', 160);
  const message = cleanMultiline(inquiry.message || '', 800);

  const subject = `[PLANEC ${inquiryType} ${refId}] ${partNumber ? `${partNumber} — ` : ''}${topicSubject}`;
  const summaryLines = [
    `PLANEC CO., LTD — ${inquiryType.toUpperCase()}`,
    `Reference: ${refId}`,
    `Customer: ${fullName}`,
    `Company: ${company}`,
    `Email: ${email}`,
    `Phone / Telegram: ${phone}`,
    ...(partNumber ? [`Product / SKU: ${partNumber}`] : []),
    `Subject: ${topicSubject}`,
    '',
    'Message:',
    message || '(No message body)',
  ];
  const summaryText = summaryLines.join('\n');

  return {
    id: `notif_ask_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    kind: 'inquiry',
    referenceCode: refId,
    titleEn: partNumber ? `Product Inquiry Sent (${partNumber})` : 'Customer Inquiry Submitted',
    titleKh: partNumber ? `បានផ្ញើសំណួរផលិតផល (${partNumber})` : 'បានបញ្ជូនសំណួរអតិថិជន',
    subtitle: `${fullName} · ${topicSubject}`,
    customerName: fullName,
    company,
    phone,
    email,
    inquiryType,
    relatedPartNumber: partNumber,
    topicSubject,
    messagePreview: cleanLine(message, 200),
    gmailTo: DISPATCH_GMAIL_TO,
    telegramUrlBase: DISPATCH_TELEGRAM_URL,
    telegramHandle: DISPATCH_TELEGRAM_HANDLE,
    subject,
    summaryText,
    gmailComposeUrl: buildGmailComposeUrl({ to: DISPATCH_GMAIL_TO, subject, body: summaryText }),
    mailtoUrl: buildMailtoUrl({ to: DISPATCH_GMAIL_TO, subject, body: summaryText }),
    telegramDispatchUrl: buildTelegramDispatchUrl(summaryText, DISPATCH_TELEGRAM_URL),
    inquiry,
    read: false,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Builds structured notification + Gmail/Telegram dispatch payload when a customer requests VAT (10%)
 * from Admin/Staff after submitting a quotation.
 */
export function buildVatRequestDispatchPayload(quotation = {}, { vatTin = '', note = '' } = {}) {
  const refId = cleanLine(quotation.id || quotation.quotation_number || 'PLQ-NEW', 64);
  const customerName = cleanLine(quotation.customerName || quotation.customer_name || 'Customer', 120);
  const company = cleanLine(quotation.company || quotation.company_name || 'End User', 140);
  const phone = cleanLine(quotation.telegram || quotation.telegram_contact || quotation.phone || 'N/A', 80);
  const email = cleanLine(quotation.email || 'N/A', 140);
  const cleanTin = cleanLine(vatTin || quotation.vatTin || '', 80);
  const cleanNote = cleanLine(note || quotation.vatRequestNote || '', 300);
  const subtotal = Number(quotation.subtotal ?? 0) || 0;
  const discount = Number(quotation.discount ?? 0) || 0;
  const net = Math.max(0, subtotal - discount);
  const estVat = Math.round(net * 0.1 * 100) / 100;
  const estTotal = Math.round((net + estVat) * 100) / 100;

  const subject = `[PLANEC VAT 10% Request ${refId}] ${customerName} (${company})`;
  const summaryLines = [
    'PLANEC CO., LTD — CUSTOMER VAT (10%) REQUEST',
    `Quotation Reference: ${refId}`,
    `Customer: ${customerName}`,
    `Company: ${company}`,
    `Telegram / Phone: ${phone}`,
    `Email: ${email}`,
    ...(cleanTin ? [`VAT TIN: ${cleanTin}`] : []),
    `Subtotal: ${formatMoney(subtotal)}`,
    `Requested VAT (10%): ${formatMoney(estVat)}`,
    `Estimated Total (Incl. VAT): ${formatMoney(estTotal)}`,
    ...(cleanNote ? [`Note: ${cleanNote}`] : []),
  ];
  const summaryText = summaryLines.join('\n');

  return {
    id: `notif_vat_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    kind: 'vat_request',
    referenceCode: refId,
    titleEn: 'VAT (10%) Request Submitted',
    titleKh: 'សំណើសុំបញ្ចូលពន្ធ VAT (10%)',
    subtitle: `${customerName} · ${company}${cleanTin ? ` · TIN: ${cleanTin}` : ''} · Est. Total ${formatMoney(estTotal)}`,
    customerName,
    company,
    phone,
    email,
    totalFormatted: formatMoney(estTotal),
    gmailTo: DISPATCH_GMAIL_TO,
    telegramUrlBase: DISPATCH_TELEGRAM_URL,
    telegramHandle: DISPATCH_TELEGRAM_HANDLE,
    subject,
    summaryText,
    gmailComposeUrl: buildGmailComposeUrl({ to: DISPATCH_GMAIL_TO, subject, body: summaryText }),
    mailtoUrl: buildMailtoUrl({ to: DISPATCH_GMAIL_TO, subject, body: summaryText }),
    telegramDispatchUrl: buildTelegramDispatchUrl(summaryText, DISPATCH_TELEGRAM_URL),
    quotation,
    read: false,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Ensures one-time clean reset to `00` for any browser carrying legacy seeded messages,
 * notifications, quotations, or Telegram logs from earlier sessions.
 */
export function ensureActivityResetApplied(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return false;
  try {
    if (storage.getItem(RESET_VERSION_STORAGE_KEY) === CURRENT_RESET_VERSION) {
      return false;
    }
    for (const key of ALL_ACTIVITY_KEYS_TO_CLEAR) {
      try {
        storage.removeItem(key);
      } catch {
        // Ignore individual key errors
      }
    }
    storage.setItem(RESET_VERSION_STORAGE_KEY, CURRENT_RESET_VERSION);
    return true;
  } catch {
    return false;
  }
}

export function loadLiveNotifications(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return [];
  ensureActivityResetApplied(storage);
  try {
    const raw = storage.getItem(LIVE_NOTIFICATIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLiveNotifications(list, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return;
  try {
    storage.setItem(
      LIVE_NOTIFICATIONS_STORAGE_KEY,
      JSON.stringify((Array.isArray(list) ? list : []).slice(0, 60))
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function pushLiveNotification(entry, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!entry) return loadLiveNotifications(storage);
  const current = loadLiveNotifications(storage);
  const deduped = current.filter((item) => item.id !== entry.id);
  const next = [entry, ...deduped].slice(0, 60);
  saveLiveNotifications(next, storage);
  return next;
}

export function markLiveNotificationRead(
  notificationId,
  storage = typeof localStorage !== 'undefined' ? localStorage : null
) {
  const targetId = String(notificationId || '').trim();
  const current = loadLiveNotifications(storage);
  if (!targetId) return current;
  const next = current.map((item) =>
    item.id === targetId ? { ...item, read: true } : item
  );
  saveLiveNotifications(next, storage);
  return next;
}

export function markAllLiveNotificationsRead(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  const current = loadLiveNotifications(storage);
  const next = current.map((item) => ({ ...item, read: true }));
  saveLiveNotifications(next, storage);
  return next;
}

/**
 * Merges notifications fetched from the backend API with locally stored notifications
 * without duplicating by referenceCode/id or overwriting existing read/unread status.
 */
export function mergeRemoteNotifications(
  remoteEntries = [],
  storage = typeof localStorage !== 'undefined' ? localStorage : null
) {
  const existing = loadLiveNotifications(storage);
  const byKey = new Map();

  for (const item of existing) {
    const key = String(item.referenceCode || item.id || '').trim().toUpperCase();
    if (key) byKey.set(key, item);
  }

  for (const raw of Array.isArray(remoteEntries) ? remoteEntries : []) {
    if (!raw) continue;
    const key = String(raw.referenceCode || raw.id || '').trim().toUpperCase();
    if (!key) continue;
    const prev = byKey.get(key);
    if (prev) {
      byKey.set(key, {
        ...raw,
        id: prev.id,
        read: Boolean(prev.read),
        createdAt: prev.createdAt || raw.createdAt,
      });
    } else {
      byKey.set(key, raw);
    }
  }

  const merged = Array.from(byKey.values())
    .sort((a, b) => {
      const ta = new Date(a.createdAt || 0).getTime() || 0;
      const tb = new Date(b.createdAt || 0).getTime() || 0;
      return tb - ta;
    })
    .slice(0, 60);

  saveLiveNotifications(merged, storage);
  return merged;
}

export function clearLiveNotifications(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  saveLiveNotifications([], storage);
  return [];
}

/**
 * Resets all stored messages, notifications, quotations, and Telegram logs back to 00.
 */
export function resetAllActivityStorage(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return;
  for (const key of ALL_ACTIVITY_KEYS_TO_CLEAR) {
    try {
      storage.removeItem(key);
    } catch {
      // Ignore storage errors
    }
  }
  try {
    storage.setItem(RESET_VERSION_STORAGE_KEY, CURRENT_RESET_VERSION);
    storage.setItem(LIVE_NOTIFICATIONS_STORAGE_KEY, JSON.stringify([]));
  } catch {
    // Ignore storage quota errors
  }
}
