export const LOW_STOCK_THRESHOLD = 5;

export const ALLOWED_PRODUCT_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
export const MAX_PRODUCT_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB

export const AVAILABILITY_OPTIONS = [
  'In Stock (Phnom Penh)',
  'Low Stock (Phnom Penh)',
  'Out of Stock',
  'By Order (7-14 Days)',
];

/**
 * Classifies a product's inventory status based on stockQty and availability text.
 */
export function getStockStatus(stockQty, availability = '') {
  const qty = Math.max(0, Number.isFinite(Number(stockQty)) ? Math.floor(Number(stockQty)) : 0);
  const availText = String(availability || '');

  if (qty <= 0 || /out of stock/i.test(availText)) {
    return {
      code: 'out_of_stock',
      label: 'Out of Stock',
      badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
      dotClass: 'bg-rose-500',
    };
  }

  if (qty <= LOW_STOCK_THRESHOLD) {
    return {
      code: 'low_stock',
      label: 'Low Stock',
      badgeClass: 'bg-cyan-50 text-cyan-800 border-cyan-200',
      dotClass: 'bg-cyan-500',
    };
  }

  return {
    code: 'in_stock',
    label: 'In Stock',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dotClass: 'bg-emerald-500',
  };
}

/**
 * Keeps availability string aligned with numeric stock quantity unless user chose a custom "By Order" lead time.
 */
export function deriveAvailabilityFromStock(stockQty, currentAvailability = '') {
  const qty = Math.max(0, Math.floor(Number(stockQty) || 0));
  const current = String(currentAvailability || '').trim();
  if (qty === 0) {
    return /by order/i.test(current) ? current : 'Out of Stock';
  }
  if (qty <= LOW_STOCK_THRESHOLD) {
    return 'Low Stock (Phnom Penh)';
  }
  return 'In Stock (Phnom Penh)';
}

/**
 * Pure stock adjustment calculation for Stock In (+), Stock Out (-), or Set Exact (=).
 */
export function applyStockAdjustment(currentQty, mode, amount, currentAvailability = '') {
  const prev = Math.max(0, Math.floor(Number(currentQty) || 0));
  const cleanAmount = Math.max(0, Math.floor(Number(amount) || 0));

  let nextQty = prev;
  if (mode === 'in') {
    nextQty = prev + cleanAmount;
  } else if (mode === 'out') {
    nextQty = Math.max(0, prev - cleanAmount);
  } else if (mode === 'set') {
    nextQty = cleanAmount;
  } else {
    throw new Error(`Unsupported stock adjustment mode: ${mode}`);
  }

  const availability = deriveAvailabilityFromStock(nextQty, currentAvailability);
  const status = getStockStatus(nextQty, availability);

  return {
    previousQty: prev,
    nextQty,
    delta: nextQty - prev,
    availability,
    inStock: nextQty > 0,
    status,
  };
}

/**
 * Aggregates KPI metrics across the entire product catalog.
 */
export function computeInventorySummary(products = []) {
  const list = Array.isArray(products) ? products : [];
  let totalUnits = 0;
  let inStockCount = 0;
  let lowStockCount = 0;
  let outOfStockCount = 0;
  let totalInventoryValue = 0;

  for (const p of list) {
    const qty = Math.max(0, Math.floor(Number(p?.stockQty ?? p?.stock_qty ?? 0) || 0));
    const status = getStockStatus(qty, p?.availability);
    totalUnits += qty;
    totalInventoryValue += qty * (Number(p?.listPrice ?? p?.list_price ?? 0) || 0);
    if (status.code === 'out_of_stock') outOfStockCount += 1;
    else if (status.code === 'low_stock') lowStockCount += 1;
    else inStockCount += 1;
  }

  return {
    totalSkus: list.length,
    totalUnits,
    inStockCount,
    lowStockCount,
    outOfStockCount,
    totalInventoryValue: Math.round(totalInventoryValue * 100) / 100,
  };
}

/**
 * Filters products by search query, stock status bucket, and category.
 */
export function filterInventoryProducts(products = [], { search = '', stockFilter = 'all', category = 'All' } = {}) {
  const q = String(search || '').trim().toLowerCase();
  const cat = String(category || 'All');
  const stock = String(stockFilter || 'all');

  return (Array.isArray(products) ? products : []).filter((p) => {
    if (cat && cat !== 'All' && p.category !== cat) return false;
    if (stock && stock !== 'all') {
      const status = getStockStatus(p.stockQty, p.availability);
      if (status.code !== stock) return false;
    }
    if (!q) return true;
    return (
      String(p.partNumber || '').toLowerCase().includes(q) ||
      String(p.description || '').toLowerCase().includes(q) ||
      String(p.brand || '').toLowerCase().includes(q) ||
      String(p.category || '').toLowerCase().includes(q)
    );
  });
}

/**
 * Validates an uploaded product image file (type and max size).
 */
export function validateProductImageFile(file) {
  if (!file) {
    return { ok: false, error: 'Please select an image file.' };
  }
  const type = String(file.type || '').toLowerCase();
  const name = String(file.name || '').toLowerCase();
  const validMime = ALLOWED_PRODUCT_IMAGE_TYPES.includes(type);
  const validExt = /\.(png|jpe?g|webp)$/i.test(name);

  if (!validMime && !validExt) {
    return { ok: false, error: 'Invalid file type. Upload PNG, JPG, JPEG, or WEBP only.' };
  }
  if (Number(file.size || 0) > MAX_PRODUCT_IMAGE_BYTES) {
    return { ok: false, error: 'Image exceeds 5MB limit. Please choose a smaller file.' };
  }
  return { ok: true, error: '' };
}

/**
 * Validates an image URL to block unsafe schemes (e.g. javascript:).
 */
export function isSafeProductImageUrl(url) {
  const clean = String(url || '').trim();
  if (!clean) return true;
  if (clean.startsWith('/') && !clean.startsWith('//')) return true;
  if (/^https?:\/\//i.test(clean)) return true;
  if (/^data:image\/(png|jpeg|jpg|webp);base64,/i.test(clean)) return true;
  return false;
}
