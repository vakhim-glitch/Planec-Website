/**
 * Pure helpers separating the informational Products catalog (/products, /product/:partNumber)
 * from the commercial Shop storefront (/shop, /shop/:partNumber).
 */

function parseBooleanFlag(value, defaultValue) {
  if (typeof value === 'boolean') return value;
  if (value === 1 || value === '1' || value === 'true') return true;
  if (value === 0 || value === '0' || value === 'false') return false;
  return defaultValue;
}

/**
 * Normalizes channel & display visibility flags for a product record.
 * Defaults preserve backward compatibility for existing catalog SKUs while allowing
 * Admin/Staff to manage Products and Shop independently.
 */
export function normalizeChannelFlags(raw = {}) {
  const showInProducts = parseBooleanFlag(
    raw?.showInProducts ?? raw?.show_in_products,
    true
  );
  const showInShop = parseBooleanFlag(
    raw?.showInShop ?? raw?.show_in_shop,
    true
  );
  const showPrice = parseBooleanFlag(
    raw?.showPrice ?? raw?.show_price,
    showInShop
  );
  const allowCart = parseBooleanFlag(
    raw?.allowCart ?? raw?.allow_cart,
    showInShop
  );

  return {
    showInProducts,
    showInShop,
    showPrice,
    allowCart,
  };
}

/**
 * Returns products published to the informational Products catalog.
 */
export function getCatalogProducts(products = []) {
  return (Array.isArray(products) ? products : []).filter(
    (p) => p && p.showInProducts !== false
  );
}

/**
 * Returns products listed in the commercial Shop storefront.
 */
export function getShopProducts(products = []) {
  return (Array.isArray(products) ? products : []).filter(
    (p) => p && p.showInShop !== false
  );
}

/**
 * Resolves whether price and Add-to-Cart controls should render for a product
 * in the given view mode ('catalog' vs 'shop').
 *
 * In 'catalog' mode (Products pages), prices and Add-to-Cart are ALWAYS hidden
 * so users browse product specifications without commercial clutter.
 */
export function shouldShowCommerceUI(product, mode = 'shop') {
  if (!product || mode === 'catalog') {
    return {
      showPrice: false,
      allowCart: false,
    };
  }
  return {
    showPrice: product.showPrice !== false,
    allowCart: product.allowCart !== false,
  };
}

/**
 * Resolves the appropriate product detail route path for a given mode.
 */
export function getProductDetailPath(product, mode = 'shop') {
  const sku = encodeURIComponent(String(product?.partNumber || product?.id || ''));
  if (mode === 'catalog' || product?.showInShop === false) {
    return `/product/${sku}`;
  }
  return `/shop/${sku}`;
}
