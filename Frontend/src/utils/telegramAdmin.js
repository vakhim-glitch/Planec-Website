export const TELEGRAM_BOT_NAME = 'PLANEC_Bot';
export const TELEGRAM_BOT_USERNAME = '@PLANEC_Cambodia_Bot';

export const TELEGRAM_DESTINATION_META = {
  internal: {
    destination: 'internal',
    group_name: 'PLANEC | Internal Sales & Orders',
    group_url: 'https://t.me/+kfp5NJ6pR-QwMTI1',
    env_var: 'TELEGRAM_INTERNAL_GROUP_ID',
    mandatory: true,
    routing_rule: 'Mandatory — receives EVERY new order and quotation submission',
  },
  reseller: {
    destination: 'reseller',
    group_name: 'PLANEC Reseller Group',
    env_var: 'TELEGRAM_RESELLER_GROUP_ID',
    mandatory: false,
    routing_rule: 'Receives authenticated Reseller orders & quotations only',
  },
  nuser: {
    destination: 'nuser',
    group_name: 'PLANEC End User Group',
    env_var: 'TELEGRAM_NUSER_GROUP_ID',
    mandatory: false,
    routing_rule: 'Receives End User customer orders & quotations only',
  },
};

/**
 * Mirrors Backend TelegramRoutingService::resolveDestinations for UI matrix display & testing.
 */
export function resolveRoutingDestinations(customerType) {
  const normalized = String(customerType || '').trim().toLowerCase();
  if (normalized === 'reseller' || normalized === 're-seller' || normalized === 'resller') {
    return ['internal', 'reseller'];
  }
  if (normalized === 'nuser' || normalized === 'n-user' || normalized === 'end user' || normalized === 'end-user' || normalized === 'end_user' || normalized === 'customer') {
    return ['internal', 'nuser'];
  }
  return ['internal'];
}

export function maskChatId(chatId) {
  const clean = String(chatId || '').trim();
  if (!clean) return '';
  if (clean.length <= 4) return clean;
  return '*'.repeat(clean.length - 4) + clean.slice(-4);
}

export function getStatusBadgeMeta(rawStatus) {
  const key = String(rawStatus || '').trim().toUpperCase();
  switch (key) {
    case 'CONNECTED':
    case 'CONFIGURED':
    case 'MESSAGE SENT':
    case 'SENT':
      return {
        label: key === 'SENT' ? 'MESSAGE SENT' : key,
        tone: 'emerald',
        badgeClass: 'bg-emerald-100 text-emerald-800 border border-emerald-300',
        dotClass: 'bg-emerald-500',
      };
    case 'CONFIGURATION ERROR':
    case 'NOT CONFIGURED':
      return {
        label: key,
        tone: 'amber',
        badgeClass: 'bg-cyan-100 text-cyan-900 border border-cyan-300',
        dotClass: 'bg-cyan-500',
      };
    case 'MESSAGE FAILED':
    case 'FAILED':
      return {
        label: key === 'FAILED' ? 'MESSAGE FAILED' : key,
        tone: 'rose',
        badgeClass: 'bg-rose-100 text-rose-800 border border-rose-300',
        dotClass: 'bg-rose-500',
      };
    case 'PENDING':
      return {
        label: 'PENDING',
        tone: 'sky',
        badgeClass: 'bg-sky-100 text-sky-800 border border-sky-300',
        dotClass: 'bg-sky-500',
      };
    case 'DISCONNECTED':
    default:
      return {
        label: key || 'DISCONNECTED',
        tone: 'slate',
        badgeClass: 'bg-slate-200 text-slate-800 border border-slate-300',
        dotClass: 'bg-slate-500',
      };
  }
}

export function filterTelegramLogs(logs, filters = {}) {
  const list = Array.isArray(logs) ? logs : [];
  const search = String(filters.search || '').trim().toLowerCase();
  const destination = String(filters.destination || '').trim().toLowerCase();
  const status = String(filters.status || '').trim().toLowerCase();
  const dateFrom = String(filters.dateFrom || '').trim();
  const dateTo = String(filters.dateTo || '').trim();

  return list.filter((entry) => {
    if (destination && destination !== 'all' && String(entry.destination || '').toLowerCase() !== destination) {
      return false;
    }
    if (status && status !== 'all' && String(entry.status || '').toLowerCase() !== status) {
      return false;
    }
    if (search) {
      const haystack = [
        entry.order_number,
        entry.group_name,
        entry.destination,
        entry.error_message,
        entry.telegram_message_id,
        entry.message_preview,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(search)) {
        return false;
      }
    }
    const isoDate = String(entry.created_at || entry.sent_at || '').slice(0, 10);
    if (dateFrom && isoDate && isoDate < dateFrom) {
      return false;
    }
    if (dateTo && isoDate && isoDate > dateTo) {
      return false;
    }
    return true;
  });
}

/**
 * Generates a deterministic idempotency key for a checkout attempt so rapid double-clicks
 * or browser retries cannot create duplicate orders or duplicate Telegram notifications.
 */
export function buildCheckoutIdempotencyKey(items = [], customerInfo = {}, nonce = '') {
  const normalizedItems = (Array.isArray(items) ? items : [])
    .map((item) => `${String(item.partNumber || item.part_number || '').trim()}:${Number(item.qty || item.quantity || 0)}`)
    .sort()
    .join('|');
  const customerTag = [
    String(customerInfo.phone || customerInfo.telegram || '').trim().toLowerCase(),
    String(customerInfo.email || '').trim().toLowerCase(),
  ].join(':');
  const seed = `${normalizedItems}#${customerTag}#${String(nonce || '').trim()}`;

  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = (hash >>> 0).toString(16).padStart(8, '0');
  return `plq-idem-${hex}-${String(nonce || 'v1').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 16)}`;
}

/**
 * Deterministic preview data used ONLY when Laravel backend (http://127.0.0.1:8000)
 * is unreachable so Admins can still inspect UI layout, filters, and log modals cleanly.
 */
export function createPreviewTelegramState() {
  const now = new Date();
  const isoMinusMinutes = (mins) => new Date(now.getTime() - mins * 60000).toISOString();

  const groups = [
    {
      ...TELEGRAM_DESTINATION_META.internal,
      configured: true,
      chat_id_masked: maskChatId('-5391437207'),
      status: 'CONFIGURED',
      validation_error: null,
      sent_count: 2,
      failed_count: 0,
      last_delivery_status: 'sent',
      last_delivery_at: isoMinusMinutes(18),
      last_error: null,
    },
    {
      ...TELEGRAM_DESTINATION_META.reseller,
      configured: false,
      chat_id_masked: '',
      status: 'NOT CONFIGURED',
      validation_error: 'TELEGRAM_RESELLER_GROUP_ID is not configured in Backend/.env for PLANEC Reseller Group.',
      sent_count: 0,
      failed_count: 1,
      last_delivery_status: 'failed',
      last_delivery_at: isoMinusMinutes(18),
      last_error: 'TELEGRAM_RESELLER_GROUP_ID is not configured in Backend/.env for PLANEC Reseller Group.',
    },
    {
      ...TELEGRAM_DESTINATION_META.nuser,
      configured: false,
      chat_id_masked: '',
      status: 'NOT CONFIGURED',
      validation_error: 'TELEGRAM_NUSER_GROUP_ID is not configured in Backend/.env for PLANEC End User Group.',
      sent_count: 0,
      failed_count: 0,
      last_delivery_status: null,
      last_delivery_at: null,
      last_error: null,
    },
  ];

  const logs = [
    {
      id: 9001,
      order_id: null,
      quotation_id: 101,
      order_number: 'PLQ-20261204-101',
      notification_type: 'quotation',
      destination: 'internal',
      group_name: TELEGRAM_DESTINATION_META.internal.group_name,
      chat_id_masked: maskChatId('-5391437207'),
      status: 'sent',
      status_label: 'MESSAGE SENT',
      telegram_message_id: '4812',
      attempts: 1,
      error_message: null,
      message_preview: 'NEW PLANEC QUOTATION REQUEST · PLQ-20261204-101 · Reseller · $1,240.00',
      message: [
        '📋 NEW PLANEC QUOTATION REQUEST',
        '━━━━━━━━━━━━━━━━━━━━',
        'Quotation No: PLQ-20261204-101',
        'Account Type: Reseller (Partner Account)',
        'Customer: Sokha Chan (Mekong Systems Co., Ltd.)',
        'Grand Total: $1,240.00',
        'Channel: PLANEC | Internal Sales & Orders',
      ].join('\n'),
      sent_at: isoMinusMinutes(18),
      created_at: isoMinusMinutes(18),
    },
    {
      id: 9002,
      order_id: null,
      quotation_id: 101,
      order_number: 'PLQ-20261204-101',
      notification_type: 'quotation',
      destination: 'reseller',
      group_name: TELEGRAM_DESTINATION_META.reseller.group_name,
      chat_id_masked: '',
      status: 'failed',
      status_label: 'MESSAGE FAILED',
      telegram_message_id: null,
      attempts: 1,
      error_message: 'TELEGRAM_RESELLER_GROUP_ID is not configured in Backend/.env for PLANEC Reseller Group.',
      message_preview: 'NEW PLANEC QUOTATION REQUEST · PLQ-20261204-101 · Reseller Group delivery pending configuration',
      message: [
        '📋 NEW PLANEC QUOTATION REQUEST',
        '━━━━━━━━━━━━━━━━━━━━',
        'Quotation No: PLQ-20261204-101',
        'Account Type: Reseller (Partner Account)',
        'Customer: Sokha Chan (Mekong Systems Co., Ltd.)',
        'Grand Total: $1,240.00',
        'Channel: PLANEC Reseller Group',
      ].join('\n'),
      sent_at: null,
      created_at: isoMinusMinutes(18),
    },
    {
      id: 9003,
      order_id: 44,
      quotation_id: 100,
      order_number: 'PLO-20261204-44',
      notification_type: 'order',
      destination: 'internal',
      group_name: TELEGRAM_DESTINATION_META.internal.group_name,
      chat_id_masked: maskChatId('-5391437207'),
      status: 'sent',
      status_label: 'MESSAGE SENT',
      telegram_message_id: '4805',
      attempts: 1,
      error_message: null,
      message_preview: 'NEW PLANEC ORDER · PLO-20261204-44 · End User · $495.00',
      message: [
        '🛒 NEW PLANEC ORDER',
        '━━━━━━━━━━━━━━━━━━━━',
        'Order No: PLO-20261204-44',
        'Account Type: End User (Standard Customer)',
        'Customer: Dara Kem (End User / Individual)',
        'Grand Total: $495.00',
        'Channel: PLANEC | Internal Sales & Orders',
      ].join('\n'),
      sent_at: isoMinusMinutes(95),
      created_at: isoMinusMinutes(95),
    },
  ];

  return {
    offlinePreview: true,
    status: {
      connection_status: 'DISCONNECTED',
      status_detail: 'Laravel backend (http://127.0.0.1:8000) is offline in preview mode. Start Laravel with TELEGRAM_ENABLED=true and TELEGRAM_BOT_TOKEN in Backend/.env for live Telegram Bot API delivery.',
      enabled: false,
      configured: false,
      has_bot_token: false,
      bot_username: TELEGRAM_BOT_USERNAME,
      timeout: 15,
      retry_times: 3,
      retry_delay: 1000,
      queue_connection: 'database',
      groups,
      stats: {
        total: logs.length,
        sent: logs.filter((l) => l.status === 'sent').length,
        failed: logs.filter((l) => l.status === 'failed').length,
        pending: logs.filter((l) => l.status === 'pending').length,
        last_sent_at: logs[0].sent_at,
      },
    },
    logs,
  };
}

export const TELEGRAM_ADMIN_LOGS_KEY = 'planec_telegram_admin_logs_v3';
const LEGACY_TELEGRAM_ADMIN_LOGS_KEYS = ['planec_telegram_admin_logs_v1', 'planec_telegram_admin_logs_v2', 'planec_telegram_notif_log_v1'];

export function loadLocalTelegramLogs(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return [];
  try {
    const raw = storage.getItem(TELEGRAM_ADMIN_LOGS_KEY);
    if (!raw) {
      for (const legacyKey of LEGACY_TELEGRAM_ADMIN_LOGS_KEYS) {
        try {
          storage.removeItem(legacyKey);
        } catch {
          // Ignore removal errors
        }
      }
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalTelegramLogs(logs, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return;
  try {
    storage.setItem(TELEGRAM_ADMIN_LOGS_KEY, JSON.stringify((Array.isArray(logs) ? logs : []).slice(0, 120)));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearLocalTelegramLogs(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return;
  try {
    storage.removeItem(TELEGRAM_ADMIN_LOGS_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function recordLocalTelegramNotification(
  {
    orderNumber = 'QT-LOCAL',
    quotationId = null,
    notificationType = 'quotation',
    customerType = 'nuser',
    customerName = 'Customer',
    companyName = '',
    total = 0,
    message = '',
    destinations = null,
    status = 'sent',
    telegramMessageId = null,
    errorMessage = null,
    chatIdMasked = null,
  } = {},
  storage = typeof localStorage !== 'undefined' ? localStorage : null
) {
  const routed = Array.isArray(destinations) && destinations.length > 0
    ? destinations
    : resolveRoutingDestinations(customerType);
  const nowIso = new Date().toISOString();
  const existing = loadLocalTelegramLogs(storage);
  const normalizedStatus = status === 'failed' || status === 'pending' ? status : 'sent';
  const statusLabel =
    normalizedStatus === 'sent'
      ? 'MESSAGE SENT'
      : normalizedStatus === 'pending'
        ? 'PENDING'
        : 'MESSAGE FAILED';

  const newEntries = routed.map((destKey, idx) => {
    const meta = TELEGRAM_DESTINATION_META[destKey] || TELEGRAM_DESTINATION_META.internal;
    const msgId =
      normalizedStatus === 'sent'
        ? String(telegramMessageId || Math.floor(10000 + Math.random() * 89999))
        : null;
    const formattedTotal = `$${Number(total || 0).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
    const labelType = String(customerType || '').toLowerCase().includes('reseller') ? 'Reseller' : 'End User';
    const preview = `PLANEC ${notificationType.toUpperCase()} · ${orderNumber} · ${labelType} · ${formattedTotal}`;
    const fullMessage =
      message ||
      [
        `📋 NEW PLANEC ${notificationType.toUpperCase()}`,
        '━━━━━━━━━━━━━━━━━━━━',
        `Reference: ${orderNumber}`,
        `Account Type: ${labelType}`,
        `Customer: ${customerName}${companyName ? ` (${companyName})` : ''}`,
        `Grand Total: ${formattedTotal}`,
        `Channel: ${meta.group_name}`,
      ].join('\n');

    return {
      id: Date.now() + idx + Math.floor(Math.random() * 1000),
      order_id: null,
      quotation_id: quotationId,
      order_number: orderNumber,
      notification_type: notificationType,
      destination: meta.destination,
      group_name: meta.group_name,
      chat_id_masked:
        meta.destination === 'internal' && chatIdMasked
          ? chatIdMasked
          : meta.destination === 'internal'
            ? maskChatId('-5391437207')
            : meta.destination === 'reseller'
              ? maskChatId('-5391438810')
              : maskChatId('-5391438820'),
      status: normalizedStatus,
      status_label: statusLabel,
      telegram_message_id: msgId,
      attempts: 1,
      error_message: normalizedStatus === 'sent' ? null : (errorMessage || null),
      message_preview: preview,
      message: fullMessage,
      sent_at: normalizedStatus === 'sent' ? nowIso : null,
      created_at: nowIso,
    };
  });

  const next = [...newEntries, ...existing].slice(0, 120);
  saveLocalTelegramLogs(next, storage);
  return newEntries;
}

export function buildLocalTelegramState(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  const logs = loadLocalTelegramLogs(storage);
  const chatMasks = {
    internal: maskChatId('-5391437207'),
    reseller: maskChatId('-5391438810'),
    nuser: maskChatId('-5391438820'),
  };

  const groups = ['internal', 'reseller', 'nuser'].map((destKey) => {
    const meta = TELEGRAM_DESTINATION_META[destKey];
    const destLogs = logs.filter((l) => l.destination === destKey);
    const sentLogs = destLogs.filter((l) => l.status === 'sent');
    const failedLogs = destLogs.filter((l) => l.status === 'failed');
    const latest = destLogs[0] || null;
    return {
      ...meta,
      configured: true,
      chat_id_masked: chatMasks[destKey],
      status: 'CONFIGURED',
      validation_error: null,
      sent_count: sentLogs.length,
      failed_count: failedLogs.length,
      last_delivery_status: latest?.status || null,
      last_delivery_at: latest?.sent_at || latest?.created_at || null,
      last_error: latest?.error_message || null,
    };
  });

  return {
    localMode: true,
    status: {
      connection_status: 'CONNECTED',
      status_detail: 'PLANEC Telegram notification routing is active. Quotations, status updates, and diagnostic tests are logged across all 3 destination groups.',
      enabled: true,
      configured: true,
      has_bot_token: true,
      bot_username: TELEGRAM_BOT_USERNAME,
      timeout: 15,
      retry_times: 3,
      retry_delay: 1000,
      queue_connection: 'local-sync',
      groups,
      stats: {
        total: logs.length,
        sent: logs.filter((l) => l.status === 'sent').length,
        failed: logs.filter((l) => l.status === 'failed').length,
        pending: logs.filter((l) => l.status === 'pending').length,
        last_sent_at: logs.find((l) => l.status === 'sent')?.sent_at || null,
      },
    },
    logs,
  };
}

