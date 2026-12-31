/**
 * Pure business logic for PLANEC Quotation Orders Management & Telegram Notifications.
 * Shared across Admin & Staff dashboard views and unit-tested via node:test.
 */

import { ALL_QUOTATION_STATUSES, computeOfficialQuotationSummary, normalizeQuotationStatus } from './quotation.js';
import { normalizeQuotation } from './normalizers.js';

export const QUOTATION_STORAGE_KEY = 'planec_quotation_orders_v3';
const LEGACY_QUOTATION_STORAGE_KEYS = [
  'planec_quotation_orders_v1',
  'planec_quotation_orders_v2',
  'planec_last_quotation_v1',
];
export const TELEGRAM_LOG_STORAGE_KEY = 'planec_telegram_notif_log_v1';

export function saveStoredQuotations(list, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return;
  try {
    storage.setItem(QUOTATION_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadStoredQuotations(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (storage) {
    try {
      const raw = storage.getItem(QUOTATION_STORAGE_KEY);
      if (raw !== null) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.map(normalizeQuotation).filter(Boolean);
      }
      // One-time migration from legacy seeded v1 storage: reset back to 0 cleanly
      for (const legacyKey of LEGACY_QUOTATION_STORAGE_KEYS) {
        try {
          storage.removeItem(legacyKey);
        } catch {
          // Ignore storage removal errors
        }
      }
    } catch {
      // Fall through to clean empty state
    }
  }
  const empty = [];
  saveStoredQuotations(empty, storage);
  return empty;
}

export function prependStoredQuotation(quotation, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  const normalized = normalizeQuotation(quotation);
  if (!normalized) return [];
  const current = loadStoredQuotations(storage);
  const filtered = current.filter(
    (q) =>
      String(q.id) !== String(normalized.id) &&
      (normalized.dbId === null || String(q.dbId) !== String(normalized.dbId))
  );
  const next = [normalized, ...filtered];
  saveStoredQuotations(next, storage);
  return next;
}

export const USER_VAT_POLICY_STORAGE_KEY = 'planec_user_vat_policy_v1';

export function removeStoredQuotation(idOrDbId, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  const target = String(idOrDbId || '').trim();
  const current = loadStoredQuotations(storage);
  if (!target) return current;
  const next = current.filter(
    (q) => String(q.id) !== target && String(q.dbId ?? '') !== target
  );
  saveStoredQuotations(next, storage);
  return next;
}

export function updateStoredQuotation(
  idOrDbId,
  patchOrUpdater,
  storage = typeof localStorage !== 'undefined' ? localStorage : null
) {
  const target = String(idOrDbId || '').trim();
  const current = loadStoredQuotations(storage);
  if (!target) return { quotation: null, list: current };
  let updatedItem = null;
  const next = current.map((q) => {
    if (String(q.id) !== target && String(q.dbId ?? '') !== target) return q;
    const patch = typeof patchOrUpdater === 'function' ? patchOrUpdater(q) : patchOrUpdater;
    updatedItem = normalizeQuotation({ ...q, ...(patch || {}) });
    return updatedItem || q;
  });
  saveStoredQuotations(next, storage);
  return { quotation: updatedItem, list: next };
}

export function normalizeUserVatKey(userOrKey) {
  if (!userOrKey) return '';
  if (typeof userOrKey === 'string' || typeof userOrKey === 'number') {
    const clean = String(userOrKey).trim().toLowerCase();
    return clean;
  }
  const email = String(userOrKey.email || '').trim().toLowerCase();
  if (email) return email;
  const id = String(userOrKey.id ?? '').trim();
  return id ? `id:${id}` : '';
}

export function loadUserVatPolicies(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return {};
  try {
    const raw = storage.getItem(USER_VAT_POLICY_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function saveUserVatPolicies(policies, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return;
  try {
    storage.setItem(USER_VAT_POLICY_STORAGE_KEY, JSON.stringify(policies || {}));
  } catch {
    // Ignore storage quota errors
  }
}

export function setUserVatPolicy(
  userOrKey,
  enabled,
  { managedBy = 'PLANEC Staff', storage = typeof localStorage !== 'undefined' ? localStorage : null } = {}
) {
  const policies = loadUserVatPolicies(storage);
  const entry = {
    enabled: Boolean(enabled),
    managedBy: String(managedBy || 'PLANEC Staff').trim(),
    updatedAt: new Date().toISOString(),
  };
  if (userOrKey && typeof userOrKey === 'object') {
    const email = String(userOrKey.email || '').trim().toLowerCase();
    const id = String(userOrKey.id ?? '').trim();
    if (email) policies[email] = entry;
    if (id) policies[`id:${id}`] = entry;
  } else {
    const key = normalizeUserVatKey(userOrKey);
    if (key) policies[key] = entry;
  }
  saveUserVatPolicies(policies, storage);
  return policies;
}

export function resolveUserVatEnabled(
  user,
  storage = typeof localStorage !== 'undefined' ? localStorage : null
) {
  if (!user) return false;
  const policies = loadUserVatPolicies(storage);
  const email = String(user.email || '').trim().toLowerCase();
  if (email && Object.prototype.hasOwnProperty.call(policies, email)) {
    return Boolean(policies[email]?.enabled);
  }
  const idKey = user.id !== undefined && user.id !== null && String(user.id).trim() ? `id:${String(user.id).trim()}` : '';
  if (idKey && Object.prototype.hasOwnProperty.call(policies, idKey)) {
    return Boolean(policies[idKey]?.enabled);
  }
  return Boolean(user.vatEnabled ?? user.vat_enabled ?? false);
}

/**
 * Applies a customer VAT request on an existing quotation after submission.
 */
export function applyCustomerVatRequest(quotation, { vatTin = '', note = '' } = {}) {
  const base = normalizeQuotation(quotation);
  if (!base) return null;
  return normalizeQuotation({
    ...base,
    vatRequestStatus: base.includeVat ? 'approved' : 'requested',
    vatTin: String(vatTin || base.vatTin || '').trim().slice(0, 80),
    vatRequestNote: String(note || base.vatRequestNote || '').trim().slice(0, 400),
    vatRequestedAt: new Date().toISOString(),
  });
}

/**
 * Applies an Admin/Staff VAT decision (enable 10% VAT or remove VAT 0%) and recalculates totals.
 */
export function applyQuotationVatDecision(
  quotation,
  { includeVat = true, decision = null, managedBy = 'PLANEC Staff' } = {}
) {
  const base = normalizeQuotation(quotation);
  if (!base) return null;
  const nextIncludeVat = Boolean(includeVat);
  const summary = computeOfficialQuotationSummary(base.subtotal, base.discount, nextIncludeVat);
  let nextReqStatus = base.vatRequestStatus || 'none';
  if (decision === 'approve' || (nextIncludeVat && nextReqStatus === 'requested')) {
    nextReqStatus = 'approved';
  } else if (decision === 'decline' || (!nextIncludeVat && nextReqStatus === 'requested')) {
    nextReqStatus = 'declined';
  } else if (nextIncludeVat) {
    nextReqStatus = 'approved';
  } else if (nextReqStatus === 'approved') {
    nextReqStatus = 'none';
  }

  return normalizeQuotation({
    ...base,
    subtotal: summary.subtotal,
    discount: summary.discount,
    vatAmount: summary.vatAmount,
    includeVat: nextIncludeVat,
    total: summary.grandTotal,
    vatRequestStatus: nextReqStatus,
    vatManagedBy: String(managedBy || 'PLANEC Staff').trim(),
    vatUpdatedAt: new Date().toISOString(),
  });
}

export function findStoredQuotation(idOrDbId, fallbackLastQuote = null, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  const target = String(idOrDbId || '').trim();
  if (!target) return null;
  const list = loadStoredQuotations(storage);
  const match = list.find((q) => String(q.id) === target || String(q.dbId) === target);
  if (match) return match;
  if (
    fallbackLastQuote &&
    (String(fallbackLastQuote.id) === target || String(fallbackLastQuote.dbId) === target)
  ) {
    return normalizeQuotation(fallbackLastQuote);
  }
  return null;
}

export function filterQuotationsForUser(orders, user, fallbackLastQuote = null) {
  const list = Array.isArray(orders) ? orders : [];
  const isStaff = ['admin', 'sales', 'accountant'].includes(String(user?.role || '').toLowerCase());
  const userIdStr = user?.id !== undefined && user?.id !== null ? String(user.id) : '';
  const userEmail = String(user?.email || '').trim().toLowerCase();

  let matched = isStaff
    ? [...list]
    : list.filter((q) => {
        if (!q) return false;
        if (userIdStr && String(q.userId || '') === userIdStr) return true;
        if (userEmail && String(q.email || '').trim().toLowerCase() === userEmail) return true;
        return false;
      });

  if (fallbackLastQuote) {
    const exists = matched.some((q) => String(q.id) === String(fallbackLastQuote.id));
    const belongsToUser =
      isStaff ||
      (userIdStr && String(fallbackLastQuote.userId || '') === userIdStr) ||
      (userEmail && String(fallbackLastQuote.email || '').trim().toLowerCase() === userEmail);
    if (!exists && belongsToUser) {
      matched = [fallbackLastQuote, ...matched];
    }
  }

  return matched;
}

export const SEED_QUOTATION_ORDERS = [
  {
    dbId: 1001,
    id: 'QT-2026-83182794',
    userId: 'usr_nuser_01',
    customerName: 'Vakhim Krean',
    company: 'End User',
    phone: '+855 89 223 344',
    telegram: '@vaakhimm',
    email: 'vakhim.krean@gmail.com',
    address: 'Phnom Penh, Cambodia',
    notes: 'Urgent project cabling quote for office renovation.',
    status: 'Pending',
    paymentStatus: 'Unpaid',
    subtotal: 844.36,
    discount: 0,
    vatAmount: 84.44,
    total: 928.8,
    telegramSent: true,
    dateStr: '2026-11-30T08:58:00.000Z',
    createdAt: new Date('2026-11-30T08:58:00.000Z').getTime(),
    items: [
      {
        partNumber: 'N100.614',
        description: 'LANmark-6 U/UTP AWG23 Cat 6 350MHz PVC Grey 305m reel in box',
        brand: 'Nexans',
        unit: 'Box',
        qty: 6,
        unitPrice: 140.73,
        lineTotal: 844.36,
      },
    ],
  },
  {
    dbId: 1002,
    id: 'PLN-Q261119-0001',
    userId: 'usr_reseller_02',
    customerName: 'Test Buyer',
    company: 'Test Co',
    phone: '+855 12 889 900',
    telegram: '@testbuyer',
    email: 'buyer@testco.com.kh',
    address: 'Chroy Changvar, Phnom Penh',
    notes: 'Reseller tier pricing verification requested.',
    status: 'Reviewing',
    paymentStatus: 'Unpaid',
    subtotal: 935.82,
    discount: 0,
    vatAmount: 93.58,
    total: 1029.4,
    telegramSent: true,
    dateStr: '2026-11-19T01:23:34.000Z',
    createdAt: new Date('2026-11-19T01:23:34.000Z').getTime(),
    items: [
      {
        partNumber: 'GS-4210-24P4C',
        description: '24-Port 10/100/1000T 802.3at PoE+ + 4-Port Combo Managed Switch',
        brand: 'PLANET',
        unit: 'Unit',
        qty: 2,
        unitPrice: 380.0,
        lineTotal: 760.0,
      },
      {
        partNumber: 'N500.206CH',
        description: 'Essential-6 PCB Patch Panel Unscreened 24 RJ45 Cat 6',
        brand: 'Nexans',
        unit: 'pcs',
        qty: 2,
        unitPrice: 87.91,
        lineTotal: 175.82,
      },
    ],
  },
  {
    dbId: 1003,
    id: 'PLN-Q261120-0001',
    userId: 'usr_staff_03',
    customerName: 'VA KHIM KREAN',
    company: 'Planec',
    phone: '+855 16 400 330',
    telegram: '@ivchhayleang',
    email: 'vakhim@planec.com.kh',
    address: '#B28, Chamkadong, Phnom Penh',
    notes: 'Prepared formal PDF quotation with 14-day validity.',
    status: 'Quoted',
    paymentStatus: 'Unpaid',
    subtotal: 140.0,
    discount: 0,
    vatAmount: 0,
    total: 140.0,
    telegramSent: true,
    dateStr: '2026-11-19T21:20:36.000Z',
    createdAt: new Date('2026-11-19T21:20:36.000Z').getTime(),
    items: [
      {
        partNumber: 'N100.614',
        description: 'LANmark-6 U/UTP AWG23 Cat 6 350MHz PVC Grey 305m reel in box',
        brand: 'Nexans',
        unit: 'Box',
        qty: 1,
        unitPrice: 140.0,
        lineTotal: 140.0,
      },
    ],
  },
  {
    dbId: 1004,
    id: 'PLN-Q261120-0002',
    userId: 'usr_staff_03',
    customerName: 'VA KHIM KREAN',
    company: 'Planec',
    phone: '+855 16 400 330',
    telegram: '@ivchhayleang',
    email: 'vakhim@planec.com.kh',
    address: '#B28, Chamkadong, Phnom Penh',
    notes: 'Customer approved via Telegram.',
    status: 'Approved',
    paymentStatus: 'Paid',
    subtotal: 133.3,
    discount: 0,
    vatAmount: 0,
    total: 133.3,
    telegramSent: true,
    dateStr: '2026-11-19T22:13:05.000Z',
    createdAt: new Date('2026-11-19T22:13:05.000Z').getTime(),
    items: [
      {
        partNumber: 'N100.166',
        description: 'Essential-6 U/UTP AWG24 Cat 6 PVC Light Grey 305m /reelex box',
        brand: 'Nexans',
        unit: 'Box',
        qty: 1,
        unitPrice: 133.3,
        lineTotal: 133.3,
      },
    ],
  },
  {
    dbId: 1005,
    id: 'QT-2026-000124',
    userId: 'usr_nuser_05',
    customerName: 'Vakhim Krean',
    company: 'End User',
    phone: '+855 89 223 344',
    telegram: '+855 89 223 344',
    email: 'vakhim.krean@gmail.com',
    address: 'Sen Sok, Phnom Penh',
    notes: 'Project scope revised by customer.',
    status: 'Rejected',
    paymentStatus: 'Unpaid',
    subtotal: 3719.18,
    discount: 0,
    vatAmount: 371.92,
    total: 4091.1,
    telegramSent: true,
    dateStr: '2026-11-20T02:38:00.000Z',
    createdAt: new Date('2026-11-20T02:38:00.000Z').getTime(),
    items: [
      {
        partNumber: 'WX500-M',
        description: 'Softing WireXpert MP Cable Certifier Kit',
        brand: 'Softing',
        unit: 'Set',
        qty: 1,
        unitPrice: 3200.0,
        lineTotal: 3200.0,
      },
      {
        partNumber: 'FS-42U-8010',
        description: 'Finen 42U Floor-Standing Server Cabinet 800x1000mm',
        brand: 'Finen',
        unit: 'Unit',
        qty: 1,
        unitPrice: 519.18,
        lineTotal: 519.18,
      },
    ],
  },
  {
    dbId: 1006,
    id: 'PLN-Q261125-0008',
    userId: 'usr_reseller_06',
    customerName: 'Sokha Dara',
    company: 'Angkor Fiber Systems',
    phone: '+855 12 654 321',
    telegram: '@sokhafiber',
    email: 'procurement@angkorfiber.kh',
    address: 'Toul Kork, Phnom Penh',
    notes: 'Delivered and signed off by site engineer.',
    status: 'Completed',
    paymentStatus: 'Paid',
    subtotal: 2150.0,
    discount: 150.0,
    vatAmount: 200.0,
    total: 2200.0,
    telegramSent: true,
    dateStr: '2026-11-25T09:15:00.000Z',
    createdAt: new Date('2026-11-25T09:15:00.000Z').getTime(),
    items: [
      {
        partNumber: '9C604-E2-01-R1A',
        description: 'CAT6 Outdoor 4-pair 23 AWG, UTP, PE jacket, Black, 305m Reel',
        brand: 'Siemon',
        unit: 'Box',
        qty: 5,
        unitPrice: 244.0,
        lineTotal: 1220.0,
      },
      {
        partNumber: 'N100.604',
        description: 'LANmark-6 U/UTP AWG23 Cat 6 350MHz LSZH Orange 305m reel in box',
        brand: 'Nexans',
        unit: 'Box',
        qty: 6,
        unitPrice: 155.0,
        lineTotal: 930.0,
      },
    ],
  },
];

/**
 * Color-coded 6-stage status select/pill styles supporting both dark and light themes.
 */
export function getStatusPillClasses(status, isDark = false) {
  const normalized = normalizeQuotationStatus(status);
  if (isDark) {
    switch (normalized) {
      case 'Pending':
        return 'bg-[#0C273D] text-cyan-200 border-cyan-400/60 hover:bg-[#103552]';
      case 'Reviewing':
        return 'bg-[#0F2B46] text-sky-200 border-sky-400/60 hover:bg-[#153A5E]';
      case 'Quoted':
        return 'bg-[#1D2252] text-indigo-200 border-indigo-400/60 hover:bg-[#262D6B]';
      case 'Approved':
        return 'bg-[#0D3236] text-emerald-200 border-teal-400/60 hover:bg-[#134449]';
      case 'Rejected':
        return 'bg-[#381626] text-rose-200 border-rose-400/60 hover:bg-[#4B1D33]';
      case 'Completed':
        return 'bg-[#0E3526] text-emerald-200 border-emerald-400/65 hover:bg-[#144834]';
      default:
        return 'bg-[#172840] text-slate-100 border-slate-500/60';
    }
  }
  switch (normalized) {
    case 'Pending':
      return 'bg-cyan-50 text-cyan-900 border-cyan-400 hover:bg-cyan-100';
    case 'Reviewing':
      return 'bg-sky-50 text-sky-900 border-sky-400 hover:bg-sky-100';
    case 'Quoted':
      return 'bg-indigo-50 text-indigo-900 border-indigo-400 hover:bg-indigo-100';
    case 'Approved':
      return 'bg-teal-50 text-teal-900 border-teal-400 hover:bg-teal-100';
    case 'Rejected':
      return 'bg-rose-50 text-rose-900 border-rose-400 hover:bg-rose-100';
    case 'Completed':
      return 'bg-emerald-50 text-emerald-900 border-emerald-400 hover:bg-emerald-100';
    default:
      return 'bg-slate-100 text-slate-900 border-slate-300';
  }
}

/**
 * Filters quotation orders by search text, 6-stage status pill, and inclusive date range.
 */
export function filterQuotationOrders(
  orders,
  { search = '', status = 'All', dateFrom = '', dateTo = '', vatFilter = 'all' } = {}
) {
  const list = Array.isArray(orders) ? orders : [];
  const q = String(search || '').trim().toLowerCase();
  const targetStatus = String(status || 'All').trim();
  const targetVat = String(vatFilter || 'all').trim().toLowerCase();

  const fromMs = dateFrom ? new Date(`${dateFrom}T00:00:00.000Z`).getTime() : null;
  const toMs = dateTo ? new Date(`${dateTo}T23:59:59.999Z`).getTime() : null;

  return list.filter((order) => {
    if (!order) return false;

    if (targetStatus && targetStatus !== 'All') {
      if (normalizeQuotationStatus(order.status) !== targetStatus) return false;
    }

    const hasVat = Boolean(order.includeVat ?? Number(order.vatAmount || 0) > 0);
    if (targetVat === 'requested' && order.vatRequestStatus !== 'requested') return false;
    if (targetVat === 'with_vat' && !hasVat) return false;
    if (targetVat === 'no_vat' && hasVat) return false;

    if (fromMs !== null || toMs !== null) {
      const orderTs = Number.isFinite(Number(order.createdAt))
        ? Number(order.createdAt)
        : new Date(order.dateStr || 0).getTime();
      if (!Number.isFinite(orderTs)) return false;
      if (fromMs !== null && orderTs < fromMs) return false;
      if (toMs !== null && orderTs > toMs) return false;
    }

    if (q) {
      const haystack = [
        order.id,
        order.customerName,
        order.company,
        order.email,
        order.phone,
        order.telegram,
        order.status,
        order.vatRequestStatus,
        order.vatTin,
      ]
        .map((v) => String(v || '').toLowerCase())
        .join(' ');
      if (!haystack.includes(q)) return false;
    }

    return true;
  });
}

/**
 * Computes stage counts for the 6-stage filter pills.
 */
export function computeQuotationStageCounts(orders = []) {
  const list = Array.isArray(orders) ? orders : [];
  const counts = { All: list.length };
  for (const st of ALL_QUOTATION_STATUSES) counts[st] = 0;
  for (const order of list) {
    const st = normalizeQuotationStatus(order?.status);
    counts[st] = (counts[st] || 0) + 1;
  }
  return counts;
}

/**
 * Recalculates line totals, subtotal, discount (% or flat), VAT 10%, and grand total.
 */
export function recalculateQuotationOrder(items = [], { discountMode = 'flat', discountValue = 0, includeVat = true } = {}) {
  const normalizedItems = (Array.isArray(items) ? items : []).map((item) => {
    const qty = Math.max(1, Math.floor(Number(item.qty ?? item.quantity ?? 1) || 1));
    const unitPrice = Math.max(0, Math.round((Number(item.unitPrice ?? item.unit_price ?? 0) || 0) * 100) / 100);
    const lineTotal = Math.round(qty * unitPrice * 100) / 100;
    return {
      partNumber: String(item.partNumber || item.part_number || 'CUSTOM-SKU').trim(),
      description: String(item.description || 'Custom Hardware Line Item').trim(),
      brand: String(item.brand || 'PLANEC').trim(),
      unit: String(item.unit || 'pcs').trim(),
      qty,
      unitPrice,
      lineTotal,
    };
  });

  const subtotal = Math.round(normalizedItems.reduce((acc, it) => acc + it.lineTotal, 0) * 100) / 100;
  const rawDiscVal = Math.max(0, Number(discountValue) || 0);
  const flatDiscount =
    discountMode === 'percent'
      ? Math.round(subtotal * (Math.min(100, rawDiscVal) / 100) * 100) / 100
      : Math.min(subtotal, Math.round(rawDiscVal * 100) / 100);

  const summary = computeOfficialQuotationSummary(subtotal, flatDiscount, Boolean(includeVat));
  return {
    items: normalizedItems,
    subtotal: summary.subtotal,
    discount: summary.discount,
    vatAmount: summary.vatAmount,
    total: summary.grandTotal,
  };
}

/**
 * Formats date/time cleanly for the Quotation Orders table.
 */
export function formatOrderDateCell(dateStr, createdAt) {
  const d =
    typeof createdAt === 'number' && Number.isFinite(createdAt) && createdAt > 0
      ? new Date(createdAt)
      : new Date(dateStr || Date.now());
  if (Number.isNaN(d.getTime())) return String(dateStr || '—');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = String(d.getDate()).padStart(2, '0');
  const mon = months[d.getMonth()];
  const year = d.getFullYear();
  let hours = d.getHours();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  const mins = String(d.getMinutes()).padStart(2, '0');
  return `${day} ${mon} ${year} ${String(hours).padStart(2, '0')}:${mins} ${ampm}`;
}

/**
 * Formats a Telegram notification message for Quotation status changes, price/discount edits, or manual resends.
 */
export function buildTelegramQuotationMessage(
  order,
  { eventType = 'resend', previousStatus = null, actorName = 'PLANEC Staff', note = '' } = {}
) {
  const headerMap = {
    status: 'PLANEC CO., LTD — QUOTATION STATUS UPDATED',
    edit: 'PLANEC CO., LTD — QUOTATION REVISED (PRICE / DISCOUNT)',
    vat_approved: 'PLANEC CO., LTD — VAT (10%) APPLIED BY STAFF',
    vat_removed: 'PLANEC CO., LTD — VAT REMOVED (0%) BY STAFF',
    vat_request: 'PLANEC CO., LTD — CUSTOMER VAT (10%) REQUEST',
    resend: 'PLANEC CO., LTD — QUOTATION RESENT TO TELEGRAM',
  };
  const header = headerMap[eventType] || headerMap.resend;
  const stageLine =
    previousStatus && previousStatus !== order.status
      ? `${previousStatus} → ${order.status}`
      : order.status || 'Pending';

  const itemsCount = Array.isArray(order.items) ? order.items.length : 0;
  const lines = [
    header,
    `Quotation ID: ${order.id}`,
    `Stage Status: ${stageLine}`,
    `Payment: ${order.paymentStatus || 'Unpaid'}`,
    `Customer: ${order.customerName}${order.company ? ` (${order.company})` : ''}`,
    `Telegram / Phone: ${order.telegram || order.phone || 'N/A'}`,
    `Items: ${itemsCount} SKU(s)`,
  ];

  if (Array.isArray(order.items) && order.items.length > 0) {
    order.items.slice(0, 5).forEach((item, idx) => {
      lines.push(
        `  ${idx + 1}. ${item.partNumber} × ${item.qty} ${item.unit || 'pcs'} @ $${Number(item.unitPrice || 0).toFixed(2)} = $${Number(item.lineTotal || 0).toFixed(2)}`
      );
    });
    if (order.items.length > 5) {
      lines.push(`  ... +${order.items.length - 5} more item(s)`);
    }
  }

  lines.push(`Subtotal: $${Number(order.subtotal || 0).toFixed(2)}`);
  if (Number(order.discount || 0) > 0) {
    lines.push(`Discount: -$${Number(order.discount).toFixed(2)}`);
  }
  if (Number(order.vatAmount || 0) > 0) {
    lines.push(`VAT (10%): $${Number(order.vatAmount).toFixed(2)}`);
  }
  lines.push(`Total USD: $${Number(order.total || 0).toFixed(2)}`);
  lines.push(`Updated By: ${actorName}`);
  if (note && String(note).trim()) {
    lines.push(`Note: ${String(note).trim()}`);
  }

  return lines.join('\n');
}
