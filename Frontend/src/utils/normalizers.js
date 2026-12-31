import { normalizeAccountType } from './pricing.js';
import { inferModel3DType, normalizeQuotationStatus } from './quotation.js';
import { normalizeChannelFlags } from './catalogSeparation.js';
import { normalizeResellerStatus } from './resellerApproval.js';

/**
 * Normalizes a Laravel User record (or fallback user object) into a consistent camelCase UI model.
 */
export function normalizeUser(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const parsedType = normalizeAccountType(
    raw.accountType ?? raw.account_type,
    raw.isReseller ?? raw.is_reseller
  );
  const { resellerStatus, isReseller } = normalizeResellerStatus(
    raw.resellerStatus ?? raw.reseller_status,
    parsedType.isReseller
  );
  const accountType = isReseller ? 'reseller' : 'n-user';
  const company = raw.company ?? raw.company_name ?? '';
  return {
    id: String(raw.id ?? ''),
    name: String(raw.name || ''),
    email: String(raw.email || ''),
    role: String(raw.role || 'customer').toLowerCase(),
    position: String(raw.position || ''),
    accountType,
    isReseller,
    resellerStatus,
    resellerRequestedAt: raw.resellerRequestedAt || raw.reseller_requested_at || null,
    resellerReviewedAt: raw.resellerReviewedAt || raw.reseller_reviewed_at || null,
    resellerReviewedBy: String(raw.resellerReviewedBy || raw.reseller_reviewed_by || ''),
    resellerNote: String(raw.resellerNote || raw.reseller_note || ''),
    company,
    company_name: company,
    phone: String(raw.phone || ''),
    telegram: String(raw.telegram || raw.telegram_username || raw.telegram_phone || ''),
    telegram_username: String(raw.telegram_username || raw.telegram || ''),
    telegram_phone: String(raw.telegram_phone || raw.phone || ''),
    address: String(raw.address || ''),
    avatar: raw.avatar || raw.profile_image || '/assets/avatar-default.svg',
    vatEnabled: Boolean(raw.vatEnabled ?? raw.vat_enabled ?? false),
    createdAt: raw.createdAt || raw.created_at || null,
  };
}

/**
 * Normalizes a Laravel Product record (MySQL snake_case) or fallback catalog item into a uniform UI model.
 */
export function normalizeProduct(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const partNumber = String(raw.partNumber || raw.part_number || '').trim();
  const listPrice = Number(raw.listPrice ?? raw.list_price ?? 0);
  const resellerRaw = raw.resellerPrice ?? raw.reseller_price;
  const resellerPrice =
    resellerRaw !== null && resellerRaw !== undefined && Number.isFinite(Number(resellerRaw))
      ? Number(resellerRaw)
      : listPrice;
  const rawAvail = String(raw.availability || '').trim();
  const pricePending =
    raw.pricePending === true ||
    raw.price_pending === true ||
    /^(wait for update|price preparing|tbd)$/i.test(rawAvail) ||
    (listPrice <= 0 && resellerPrice <= 0);
  const stockQty = Number(raw.stockQty ?? raw.stock_qty ?? (pricePending || raw.inStock === false ? 0 : 12));
  const availability =
    rawAvail || (pricePending ? 'Wait for Update' : stockQty > 0 ? 'In Stock (Phnom Penh)' : 'By Order');
  const inStock = pricePending
    ? false
    : typeof raw.inStock === 'boolean'
      ? raw.inStock
      : stockQty > 0 && !/out of stock|by order|wait for update/i.test(availability);

  let parsedSpecs = {};
  if (raw.specs && typeof raw.specs === 'object') {
    parsedSpecs = raw.specs;
  } else if (typeof raw.specs === 'string' && raw.specs.trim()) {
    try {
      parsedSpecs = JSON.parse(raw.specs);
    } catch {
      parsedSpecs = { Details: raw.specs };
    }
  }

  const channels = normalizeChannelFlags(raw);

  const normalized = {
    id: raw.id ?? partNumber,
    partNumber,
    description: String(raw.description || raw.name || ''),
    category: String(raw.category || raw.category_name || raw.category?.name || 'Structured Cabling Systems'),
    subCategory: String(raw.subCategory || raw.sub_category || ''),
    brand: String(raw.brand || raw.brand_name || raw.brand?.name || 'PLANEC'),
    unit: String(raw.unit || 'pcs'),
    moq: Math.max(1, Number(raw.moq || 1)),
    listPrice: pricePending ? 0 : Math.round(listPrice * 100) / 100,
    resellerPrice: pricePending ? 0 : Math.round(resellerPrice * 100) / 100,
    pricePending,
    discountPct:
      typeof raw.discountPct === 'number'
        ? raw.discountPct
        : listPrice > 0
        ? Math.max(0, Math.round(((listPrice - resellerPrice) / listPrice) * 100))
        : 0,
    availability,
    stockQty,
    inStock,
    image: raw.image || raw.image_url || '/assets/catalog/cabling.jpg',
    has3D: Boolean(raw.has3D ?? raw.has_3d ?? true),
    model3DType: raw.model3DType || raw.model_3d_type || raw.modelType || null,
    model3DUrl: String(raw.model3DUrl || raw.model_3d_url || '').trim(),
    model3DName: String(raw.model3DName || raw.model_3d_name || '').trim(),
    model3DSize: Math.max(0, Number(raw.model3DSize ?? raw.model_3d_size ?? 0) || 0),
    model3DUpdatedAt: raw.model3DUpdatedAt || raw.model_3d_updated_at || '',
    featured: Boolean(raw.featured ?? false),
    isActive: raw.is_active === undefined ? true : Boolean(raw.is_active),
    showInProducts: channels.showInProducts,
    showInShop: channels.showInShop,
    showPrice: channels.showPrice,
    allowCart: channels.allowCart,
    specs: parsedSpecs,
  };

  normalized.model3DType = inferModel3DType(normalized);
  return normalized;
}

/**
 * Normalizes a Laravel Quotation record (with items & order) into the official PLANEC quotation UI shape.
 */
export function normalizeQuotation(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const rawItems = Array.isArray(raw.items) ? raw.items : [];
  const items = rawItems.map((it) => {
    const qty = Math.max(1, Number(it.qty ?? it.quantity ?? 1));
    const unitPrice = Number(it.unitPrice ?? it.unit_price ?? 0);
    const lineTotal = Number(it.lineTotal ?? it.line_total ?? unitPrice * qty);
    return {
      partNumber: String(it.partNumber || it.part_number || ''),
      description: String(it.description || ''),
      brand: String(it.brand || 'PLANEC'),
      unit: String(it.unit || 'pcs'),
      qty,
      unitPrice: Math.round(unitPrice * 100) / 100,
      lineTotal: Math.round(lineTotal * 100) / 100,
      pricePending: Boolean(it.pricePending ?? it.price_pending ?? false),
    };
  });

  const subtotal = Number(raw.subtotal ?? items.reduce((s, i) => s + i.lineTotal, 0));
  const discount = Number(raw.discount ?? 0);
  const vatAmount = Math.round(Math.max(0, Number(raw.vat_amount ?? raw.vatAmount ?? 0)) * 100) / 100;
  const includeVat =
    typeof raw.includeVat === 'boolean'
      ? raw.includeVat
      : typeof raw.include_vat === 'boolean'
        ? raw.include_vat
        : vatAmount > 0;
  const total = Number(raw.total ?? Math.max(0, subtotal - discount + vatAmount));
  const createdStr = raw.created_at || raw.dateStr || new Date().toISOString();
  const createdAtMs = raw.createdAt || new Date(createdStr).getTime() || Date.now();
  const rawVatReqStatus = String(raw.vatRequestStatus ?? raw.vat_request_status ?? 'none').trim().toLowerCase();
  const vatRequestStatus = ['none', 'requested', 'approved', 'declined'].includes(rawVatReqStatus)
    ? rawVatReqStatus
    : 'none';

  return {
    dbId: raw.dbId ?? raw.id,
    id: String(raw.quotation_number || raw.id || ''),
    userId: String(raw.user_id ?? raw.userId ?? ''),
    customerName: String(raw.customer_name || raw.customerName || 'Walk In Customer'),
    company: String(raw.company_name || raw.company || ''),
    phone: String(raw.phone || ''),
    telegram: String(raw.telegram_contact || raw.telegram || ''),
    email: String(raw.email || ''),
    address: String(raw.address || 'Phnom Penh, Cambodia'),
    notes: String(raw.notes || ''),
    status: normalizeQuotationStatus(raw.status),
    paymentStatus: String(raw.payment_status || raw.paymentStatus || 'Unpaid'),
    subtotal: Math.round(subtotal * 100) / 100,
    discount: Math.round(discount * 100) / 100,
    vatAmount,
    includeVat,
    vatRequestStatus,
    vatRequestNote: String(raw.vatRequestNote ?? raw.vat_request_note ?? '').trim(),
    vatTin: String(raw.vatTin ?? raw.vat_tin ?? '').trim(),
    vatRequestedAt: raw.vatRequestedAt ?? raw.vat_requested_at ?? null,
    vatManagedBy: String(raw.vatManagedBy ?? raw.vat_managed_by ?? '').trim(),
    vatUpdatedAt: raw.vatUpdatedAt ?? raw.vat_updated_at ?? null,
    total: Math.round(total * 100) / 100,
    telegramSent: Boolean(raw.telegram_sent ?? raw.telegramSent ?? false),
    order: raw.order || null,
    items,
    dateStr: createdStr,
    createdAt: createdAtMs,
    deliveryLat:
      raw.deliveryLat !== undefined && raw.deliveryLat !== null && Number.isFinite(Number(raw.deliveryLat))
        ? Number(raw.deliveryLat)
        : raw.delivery_lat !== undefined && raw.delivery_lat !== null && Number.isFinite(Number(raw.delivery_lat))
        ? Number(raw.delivery_lat)
        : null,
    deliveryLng:
      raw.deliveryLng !== undefined && raw.deliveryLng !== null && Number.isFinite(Number(raw.deliveryLng))
        ? Number(raw.deliveryLng)
        : raw.delivery_lng !== undefined && raw.delivery_lng !== null && Number.isFinite(Number(raw.delivery_lng))
        ? Number(raw.delivery_lng)
        : null,
    deliveryMapUrl: String(raw.deliveryMapUrl || raw.delivery_map_url || '').trim(),
    statusHistory: Array.isArray(raw.statusHistory) ? raw.statusHistory : [],
  };
}

const OFFICIAL_PARTNER_LOGO_MAP = {
  '/assets/brands/nexans.svg': '/assets/aistudio/Group_320_c5a13b7c.png',
  '/assets/brands/siemon.svg': '/assets/aistudio/Group_310__1__8606f8a7.png',
  '/assets/brands/dist-siemon.svg': '/assets/aistudio/Group_310__1__8606f8a7.png',
  '/assets/brands/planet.svg': '/assets/aistudio/Group_321_8dc53770.png',
  '/assets/brands/dist-planet.svg': '/assets/aistudio/Group_321_8dc53770.png',
  '/assets/brands/finen.svg': '/assets/aistudio/Group_319_a53267fe.png',
  '/assets/brands/dist-finen.svg': '/assets/aistudio/Group_319_a53267fe.png',
  '/assets/brands/tyco.svg': '/assets/aistudio/Group_322_ca03899f.png',
  '/assets/brands/dist-tyco.svg': '/assets/aistudio/Group_322_ca03899f.png',
  '/assets/brands/softing.svg': '/assets/aistudio/Group_323_32a9d1a3.png',
  '/assets/brands/dist-softing.svg': '/assets/aistudio/Group_323_32a9d1a3.png',
  '/assets/brands/dist-aginode.svg': '/assets/aistudio/image_c6f57fcb.png',
  '/assets/brands/dist-johnson-controls.svg': '/assets/aistudio/image_ac8d751d.png',
};

function resolvePartnerLogo(rawLogo, partnerName = '') {
  const candidate = String(rawLogo || '').trim();
  if (candidate.startsWith('data:image/') || candidate.startsWith('/storage/') || /^https?:\/\//i.test(candidate)) {
    return candidate;
  }
  if (OFFICIAL_PARTNER_LOGO_MAP[candidate]) {
    return OFFICIAL_PARTNER_LOGO_MAP[candidate];
  }
  if (candidate && (candidate.startsWith('/assets/aistudio/') || candidate.startsWith('/assets/brands/'))) {
    return candidate;
  }
  const lower = String(partnerName || '').toLowerCase();
  if (lower.includes('nexans')) return '/assets/aistudio/Group_320_c5a13b7c.png';
  if (lower.includes('aginode')) return '/assets/aistudio/image_c6f57fcb.png';
  if (lower.includes('siemon')) return '/assets/aistudio/Group_310__1__8606f8a7.png';
  if (lower.includes('planet')) return '/assets/aistudio/Group_321_8dc53770.png';
  if (lower.includes('finen')) return '/assets/aistudio/Group_319_a53267fe.png';
  if (lower.includes('tyco') || lower.includes('exacq') || lower.includes('software house')) {
    return '/assets/aistudio/Group_322_ca03899f.png';
  }
  if (lower.includes('johnson') || lower.includes('simplex')) return '/assets/aistudio/image_ac8d751d.png';
  if (lower.includes('softing') || lower.includes('linkxpert')) return '/assets/aistudio/Group_323_32a9d1a3.png';
  if (lower.includes('link')) return '/assets/brands/link.svg';
  if (lower.includes('hid')) return '/assets/brands/hid.svg';
  return candidate;
}

export function normalizePartner(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const name = String(raw.name || '');
  return {
    id: String(raw.id ?? ''),
    name,
    tagline: String(raw.tagline || ''),
    country: String(raw.country || ''),
    badge: String(raw.badge || 'Authorized Distributor'),
    category: String(raw.category || 'Global Vendor Partner'),
    logo: resolvePartnerLogo(raw.logo_url || raw.logo || '', name),
    website: String(raw.website || ''),
    description: String(raw.description || ''),
    updatedAt: raw.updated_at || raw.updatedAt || '',
  };
}

export function normalizeDocument(raw) {
  if (!raw || typeof raw !== 'object') return null;
  return {
    id: String(raw.id ?? ''),
    title: String(raw.title || ''),
    category: String(raw.category || 'Product Datasheet'),
    brand: String(raw.brand || 'PLANEC'),
    fileType: String(raw.file_type || raw.fileType || 'PDF'),
    fileSize: String(raw.file_size || raw.fileSize || ''),
    fileUrl: raw.file_url || raw.fileUrl || '',
    description: String(raw.description || ''),
    isPublic: raw.is_public === undefined ? true : Boolean(raw.is_public),
    updatedAt: raw.updated_at || raw.updatedAt || '',
  };
}
