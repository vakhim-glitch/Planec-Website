import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getCatalogProducts,
  getProductDetailPath,
  getShopProducts,
  normalizeChannelFlags,
  shouldShowCommerceUI,
} from './catalogSeparation.js';

test('normalizeChannelFlags preserves backward-compatible defaults and explicit overrides', () => {
  assert.deepEqual(normalizeChannelFlags({}), {
    showInProducts: true,
    showInShop: true,
    showPrice: true,
    allowCart: true,
  });

  assert.deepEqual(
    normalizeChannelFlags({
      show_in_products: true,
      show_in_shop: false,
    }),
    {
      showInProducts: true,
      showInShop: false,
      showPrice: false,
      allowCart: false,
    }
  );

  assert.deepEqual(
    normalizeChannelFlags({
      showInProducts: false,
      showInShop: true,
      showPrice: false,
      allowCart: false,
    }),
    {
      showInProducts: false,
      showInShop: true,
      showPrice: false,
      allowCart: false,
    }
  );
});

test('getCatalogProducts and getShopProducts filter independently', () => {
  const sample = [
    { partNumber: 'ONLY-PROD', showInProducts: true, showInShop: false },
    { partNumber: 'ONLY-SHOP', showInProducts: false, showInShop: true },
    { partNumber: 'BOTH-SKU', showInProducts: true, showInShop: true },
  ];

  assert.deepEqual(
    getCatalogProducts(sample).map((p) => p.partNumber),
    ['ONLY-PROD', 'BOTH-SKU']
  );
  assert.deepEqual(
    getShopProducts(sample).map((p) => p.partNumber),
    ['ONLY-SHOP', 'BOTH-SKU']
  );
});

test('shouldShowCommerceUI always hides price and cart in catalog mode and respects flags in shop mode', () => {
  const fullShopProduct = {
    partNumber: 'N100.614',
    showInProducts: true,
    showInShop: true,
    showPrice: true,
    allowCart: true,
  };

  assert.deepEqual(shouldShowCommerceUI(fullShopProduct, 'catalog'), {
    showPrice: false,
    allowCart: false,
  });
  assert.deepEqual(shouldShowCommerceUI(fullShopProduct, 'shop'), {
    showPrice: true,
    allowCart: true,
  });

  const infoOnlyShopProduct = {
    partNumber: 'INFO-01',
    showInShop: true,
    showPrice: false,
    allowCart: false,
  };
  assert.deepEqual(shouldShowCommerceUI(infoOnlyShopProduct, 'shop'), {
    showPrice: false,
    allowCart: false,
  });
});

test('getProductDetailPath routes catalog items to /product/:sku and shop items to /shop/:sku', () => {
  const prod = { partNumber: 'N100.614', showInShop: true };
  assert.equal(getProductDetailPath(prod, 'catalog'), '/product/N100.614');
  assert.equal(getProductDetailPath(prod, 'shop'), '/shop/N100.614');

  const catalogOnly = { partNumber: 'CAT/01', showInShop: false };
  assert.equal(getProductDetailPath(catalogOnly, 'shop'), '/product/CAT%2F01');
});
