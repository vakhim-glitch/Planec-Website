const STAFF_ROLES = new Set(['admin', 'sales', 'accountant']);

/**
 * Only authenticated staff accounts (Admin, Sales, Accountant) may see or open the Admin Dashboard.
 * Regular customers (N-user / Reseller) and unauthenticated guests MUST NEVER see the dashboard link.
 */
export function isStaffRole(role) {
  if (!role) return false;
  return STAFF_ROLES.has(String(role).toLowerCase());
}

export function isAdminUser(user, isAuthenticated = false) {
  if (!isAuthenticated || !user) return false;
  if (user.id === 'guest' || String(user.id || '').startsWith('guest_')) return false;
  return String(user.role || '').toLowerCase() === 'admin';
}

export function canViewAdminDashboard(user, isAuthenticated = false) {
  if (!isAuthenticated || !user) return false;
  if (user.id === 'guest' || String(user.id || '').startsWith('guest_')) return false;
  return isStaffRole(user.role);
}

/**
 * Normalize explicit accountType ('n-user' | 'reseller') and boolean isReseller / is_reseller flags.
 */
export function normalizeAccountType(accountType, isReseller) {
  const normalizedStr = typeof accountType === 'string' ? accountType.trim().toLowerCase() : '';
  if (normalizedStr === 'reseller' || normalizedStr === 're-seller') {
    return { accountType: 'reseller', isReseller: true };
  }
  if (normalizedStr === 'n-user' || normalizedStr === 'nuser' || normalizedStr === 'end user' || normalizedStr === 'end-user' || normalizedStr === 'end_user') {
    return { accountType: 'n-user', isReseller: false };
  }
  if (isReseller === true || isReseller === 1 || isReseller === '1') {
    return { accountType: 'reseller', isReseller: true };
  }
  return { accountType: 'n-user', isReseller: false };
}

/**
 * Determine whether the current session receives Reseller Price instead of List Price.
 * Guests and N-user accounts receive List Price; verified Reseller accounts receive Reseller Price.
 */
export function isResellerPriceUser(user, isAuthenticated = false) {
  if (!isAuthenticated || !user) return false;
  if (user.id === 'guest' || String(user.id || '').startsWith('guest_')) return false;
  const status = String(user.resellerStatus ?? user.reseller_status ?? '').trim().toLowerCase();
  if (status === 'pending' || status === 'rejected' || status === 'none') return false;
  const flag = user.isReseller ?? user.is_reseller;
  return normalizeAccountType(user.accountType ?? user.account_type, flag).isReseller;
}

export function isPricePending(product) {
  if (!product) return false;
  if (product.pricePending === true || product.price_pending === true) return true;
  const avail = String(product.availability || '').trim().toLowerCase();
  if (avail === 'wait for update' || avail === 'price preparing' || avail === 'tbd') return true;
  const listRaw = Number(product.listPrice ?? product.list_price ?? 0);
  const resellerRaw = Number(product.resellerPrice ?? product.reseller_price ?? 0);
  return listRaw <= 0 && resellerRaw <= 0;
}

/**
 * Effective unit price for displaying on product cards, calculating cart subtotals, and generating quotes.
 */
export function getEffectiveUnitPrice(product, user, isAuthenticated = false) {
  if (isPricePending(product)) return 0;
  const listRaw = Number(product?.listPrice ?? product?.list_price ?? 0);
  const resellerRaw = product?.resellerPrice ?? product?.reseller_price;
  const useReseller = isResellerPriceUser(user, isAuthenticated);
  if (useReseller && resellerRaw !== null && resellerRaw !== undefined && Number.isFinite(Number(resellerRaw))) {
    return Math.round(Number(resellerRaw) * 100) / 100;
  }
  return Math.round(listRaw * 100) / 100;
}

/**
 * Structured price display metadata for UI cards, detail views, 3D modals, and cart drawers.
 */
export function getDisplayPriceInfo(product, user, isAuthenticated = false) {
  const pending = isPricePending(product);
  const listPrice = Math.round(Number(product?.listPrice ?? product?.list_price ?? 0) * 100) / 100;
  const resellerRaw = product?.resellerPrice ?? product?.reseller_price;
  const resellerPrice =
    resellerRaw !== null && resellerRaw !== undefined && Number.isFinite(Number(resellerRaw))
      ? Math.round(Number(resellerRaw) * 100) / 100
      : listPrice;
  const isResellerPrice = isResellerPriceUser(user, isAuthenticated);
  const activePrice = pending ? 0 : isResellerPrice ? resellerPrice : listPrice;

  const rawDiscount = product?.discountPct ?? product?.discount_pct;
  const computedDiscount =
    typeof rawDiscount === 'number' && Number.isFinite(rawDiscount)
      ? rawDiscount
      : listPrice > 0
      ? Math.round(((listPrice - resellerPrice) / listPrice) * 100)
      : 0;

  return {
    activePrice,
    listPrice,
    resellerPrice,
    discountPct: Math.max(0, computedDiscount),
    isResellerPrice,
    isPricePending: pending,
    labelEn: pending
      ? 'Price Preparing'
      : isResellerPrice
        ? 'Reseller Price (USD)'
        : 'List Price (USD)',
    labelKh: pending
      ? 'កំពុងរៀបចំតម្លៃ'
      : isResellerPrice
        ? 'តម្លៃអ្នកចែកចាយ (USD)'
        : 'តម្លៃផ្លូវការ (USD)',
    shortLabelEn: pending ? 'Wait for Update' : isResellerPrice ? 'Reseller Price' : 'List Price',
    shortLabelKh: pending ? 'រង់ចាំការធ្វើបច្ចុប្បន្នភាព' : isResellerPrice ? 'តម្លៃអ្នកចែកចាយ' : 'តម្លៃផ្លូវការ',
  };
}

/**
 * Resolve the direct Telegram group link for an authenticated user based on their account tier:
 * - Reseller (or staff with reseller access) -> Reseller Telegram Group
 * - N-user -> N-User Telegram Group
 * - Unauthenticated guest -> prompt with TelegramGroupModal chooser
 */
export function getTelegramGroupTarget(user, isAuthenticated = false, urls = {}) {
  const resellerUrl = urls.resellerUrl || 'https://t.me/+DfRMhXqbLeY4ZmE9';
  const nUserUrl = urls.nUserUrl || 'https://t.me/+YTObFOSIdHdlMDU1';

  if (!isAuthenticated || !user || user.id === 'guest' || String(user.id || '').startsWith('guest_')) {
    return {
      shouldPrompt: true,
      groupKey: 'choose',
      url: null,
      labelEn: 'Contact PLANEC on Telegram',
      labelKh: 'ទាក់ទង PLANEC តាម Telegram',
    };
  }

  if (isResellerPriceUser(user, true)) {
    return {
      shouldPrompt: false,
      groupKey: 'reseller',
      url: resellerUrl,
      labelEn: 'Reseller Telegram Group',
      labelKh: 'ក្រុម Telegram អ្នកលក់បន្ត (Reseller)',
    };
  }

  return {
    shouldPrompt: false,
    groupKey: 'n-user',
    url: nUserUrl,
    labelEn: 'End User Telegram Group',
    labelKh: 'ក្រុម Telegram អតិថិជនទូទៅ (End User)',
  };
}

