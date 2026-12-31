export const ALL_QUOTATION_STATUSES = [
  'Pending',
  'Reviewing',
  'Quoted',
  'Approved',
  'Rejected',
  'Completed',
];

export const QUOTATION_STATUS_CONFIG = {
  Pending: {
    label: 'Pending',
    description: 'Waiting for PLANEC to review.',
    badgeClass: 'bg-cyan-50 text-cyan-800 border-cyan-200',
    dotClass: 'bg-cyan-500',
  },
  Reviewing: {
    label: 'Reviewing',
    description: 'PLANEC is reviewing the request.',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    dotClass: 'bg-sky-500',
  },
  Quoted: {
    label: 'Quoted',
    description: 'PLANEC has prepared and sent the quotation.',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    dotClass: 'bg-indigo-600',
  },
  Approved: {
    label: 'Approved',
    description: 'Customer has accepted the quotation.',
    badgeClass: 'bg-teal-50 text-teal-800 border-teal-200',
    dotClass: 'bg-teal-600',
  },
  Rejected: {
    label: 'Rejected',
    description: 'Quotation has been declined.',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
    dotClass: 'bg-rose-500',
  },
  Completed: {
    label: 'Completed',
    description: 'Order has been completed.',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dotClass: 'bg-emerald-600',
  },
};

export function normalizeQuotationStatus(rawStatus) {
  const s = String(rawStatus || '').trim();
  if (ALL_QUOTATION_STATUSES.includes(s)) return s;
  switch (s) {
    case 'New':
      return 'Pending';
    case 'Confirmed':
      return 'Reviewing';
    case 'Paid':
    case 'Delivered':
      return 'Completed';
    case 'Cancelled':
      return 'Rejected';
    default:
      return 'Pending';
  }
}

export function formatUSD(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(Number(amount)) ? Number(amount) : 0);
}

export function formatOfficialUSD(amount) {
  const num = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(Number(amount)) ? Number(amount) : 0);
  return `$ ${num}`;
}

const OFFICIAL_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function parseQuotationDate(dateStr, createdAt) {
  if (typeof createdAt === 'number' && Number.isFinite(createdAt) && createdAt > 0) {
    const d = new Date(createdAt);
    if (!Number.isNaN(d.getTime())) return d;
  }
  if (dateStr) {
    const parsed = new Date(dateStr);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return new Date();
}

function formatDDMMMYYYY(d) {
  const day = String(d.getUTCDate()).padStart(2, '0');
  const mon = OFFICIAL_MONTHS[d.getUTCMonth()];
  const yr = d.getUTCFullYear();
  return `${day}-${mon}-${yr}`;
}

export function formatOfficialQuoteDate(dateStr, createdAt) {
  return formatDDMMMYYYY(parseQuotationDate(dateStr, createdAt));
}

export function formatOfficialValidityDate(dateStr, createdAt, validDays = 14) {
  const base = parseQuotationDate(dateStr, createdAt);
  const validDate = new Date(base.getTime() + validDays * 24 * 60 * 60 * 1000);
  return formatDDMMMYYYY(validDate);
}

export function formatCustomerIdCode(userId, quotationId) {
  const rawUser = String(userId ?? '').trim();
  if (rawUser && rawUser.toLowerCase() !== 'guest' && rawUser !== '0') {
    if (/^\d+$/.test(rawUser)) {
      return rawUser.padStart(8, '0').slice(-8);
    }
    const prefixedNum = rawUser.match(/^(?:usr|user|cust)[_-]?(\d+)$/i);
    if (prefixedNum) {
      return prefixedNum[1].padStart(8, '0').slice(-8);
    }
    return rawUser.toUpperCase();
  }
  const quoteDigits = String(quotationId || '').match(/(\d{4,6})$/);
  return quoteDigits ? `GUEST-${quoteDigits[1]}` : 'GUEST';
}

export function computeOfficialQuotationSummary(subtotal, discount = 0, includeVat = true) {
  const safeSub = Math.round(Math.max(0, Number(subtotal) || 0) * 100) / 100;
  const safeDisc = Math.round(Math.max(0, Number(discount) || 0) * 100) / 100;
  const netSubtotal = Math.round(Math.max(0, safeSub - safeDisc) * 100) / 100;
  const vatAmount = includeVat ? Math.round(netSubtotal * 0.1 * 100) / 100 : 0;
  const grandTotal = Math.round((netSubtotal + vatAmount) * 100) / 100;
  return {
    subtotal: safeSub,
    discount: safeDisc,
    netSubtotal,
    vatAmount,
    grandTotal,
  };
}

export function validateMOQ(qty, moq = 1) {
  const minQty = Math.max(1, Number(moq) || 1);
  const numQty = Number(qty) || 0;
  if (numQty < minQty) return minQty;
  if (minQty > 1 && numQty % minQty !== 0) {
    return Math.ceil(numQty / minQty) * minQty;
  }
  return Math.max(minQty, Math.floor(numQty));
}

export function calculateTotals(items, discountPercentage = 0) {
  const subtotal = (items || []).reduce((acc, item) => acc + Number(item.unitPrice || 0) * Number(item.qty || 0), 0);
  const discount = (subtotal * Number(discountPercentage || 0)) / 100;
  const total = Math.max(0, subtotal - discount);

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    discount: Math.round(discount * 100) / 100,
    total: Math.round(total * 100) / 100,
    formattedSubtotal: formatUSD(subtotal),
    formattedDiscount: formatUSD(discount),
    formattedTotal: formatUSD(total),
  };
}

export function generateQuotationId(counter = 123) {
  const year = new Date().getFullYear();
  const padded = String(counter).padStart(6, '0');
  return `QT-${year}-${padded}`;
}

export function filterProducts(
  products,
  query = '',
  brandFilter = 'All',
  categoryFilter = 'All',
  inStockOnly = false,
  only3D = false,
  maxPrice = undefined,
  useResellerPrice = false
) {
  const cleanQ = String(query || '').trim().toLowerCase();

  return (products || []).filter((p) => {
    if (brandFilter && brandFilter !== 'All' && p.brand !== brandFilter) return false;
    if (categoryFilter && categoryFilter !== 'All' && p.category !== categoryFilter) return false;
    if (inStockOnly && !p.inStock) return false;
    if (only3D && !p.has3D) return false;
    const effectivePrice =
      useResellerPrice && typeof p.resellerPrice === 'number' ? p.resellerPrice : p.listPrice;
    if (maxPrice && effectivePrice > maxPrice) return false;
    if (cleanQ) {
      const matchPartNumber = String(p.partNumber || '').toLowerCase().includes(cleanQ);
      const matchDesc = String(p.description || '').toLowerCase().includes(cleanQ);
      const matchBrand = String(p.brand || '').toLowerCase().includes(cleanQ);
      const matchSub = String(p.subCategory || '').toLowerCase().includes(cleanQ);
      const matchSpecs = p.specs
        ? Object.values(p.specs).some((v) => String(v || '').toLowerCase().includes(cleanQ))
        : false;
      if (!matchPartNumber && !matchDesc && !matchBrand && !matchSub && !matchSpecs) return false;
    }
    return true;
  });
}

export function inferModel3DType(product) {
  if (product?.model3DType) return product.model3DType;
  const text = `${product?.partNumber || ''} ${product?.description || ''} ${product?.category || ''}`.toLowerCase();
  if (/pdu/.test(text)) return 'pdu-strip';
  if (/42u|27u|floor/.test(text)) return 'rack-floor';
  if (/open rack/.test(text)) return 'rack-open';
  if (/wall.*rack|6u|9u|12u|15u|18u|cabinet/.test(text)) return 'rack-wall';
  if (/poe.*switch|gs-.*p|fgs/.test(text)) return 'switch-poe';
  if (/switch|nms|gateway|router/.test(text)) return 'switch-core';
  if (/sfp|gbic/.test(text)) return 'sfp-transceiver';
  if (/media converter|gt-|ft-/.test(text)) return 'media-converter';
  if (/patch panel/.test(text)) return 'patch-panel';
  if (/patch cord/.test(text)) return 'patch-cord';
  if (/fiber|om3|os2|reel/.test(text)) return 'cable-reel';
  if (/cat6|cat5|cable/.test(text)) return 'cable-box';
  if (/faceplate/.test(text)) return 'faceplate';
  if (/jack|connector|keystone/.test(text)) return 'connector';
  if (/tester|linkxpert|netxpert|wirexpert|cablemaster/.test(text)) return 'tester-handheld';
  if (/crimp|tool|punch/.test(text)) return 'crimp-tool';
  if (/wifi|wireless|wdap|wdrt/.test(text)) return 'router-ap';
  if (/voip|phone|vip-|pbx/.test(text)) return 'voip-phone';
  if (/nvr/.test(text)) return 'nvr-recorder';
  if (/ptz/.test(text)) return 'camera-ptz';
  if (/bullet/.test(text)) return 'camera-bullet';
  if (/dome|camera/.test(text)) return 'camera-dome';
  if (/kt-|controller/.test(text)) return 'access-controller';
  if (/reader|proxpoint|biometric/.test(text)) return 'card-reader';
  if (/card|proxcard/.test(text)) return 'access-card';
  return 'switch-core';
}
