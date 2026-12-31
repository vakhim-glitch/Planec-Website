import test from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORIES_LIST, FALLBACK_CATALOG } from '../data/planecData.js';
import {
  auditCatalogCategoryFit,
  fitCatalogProductsToCategories,
  fitProductToCategories,
  getDefaultProductImageForCategory,
  inferCategoryFromProduct,
  resolveCategoryBySlug,
  resolveCategoryName,
  resolveSubCategory,
} from './categoryFit.js';

test('Every single product in FALLBACK_CATALOG fits its Category, Subcategory, and matching image cleanly', () => {
  const report = auditCatalogCategoryFit(FALLBACK_CATALOG, CATEGORIES_LIST);

  assert.equal(report.orphanedProducts.length, 0, `Orphaned products: ${JSON.stringify(report.orphanedProducts)}`);
  assert.equal(
    report.unlistedSubcategories.length,
    0,
    `Unlisted subcategories: ${JSON.stringify(report.unlistedSubcategories)}`
  );
  assert.equal(
    report.imageMismatches.length,
    0,
    `Image mismatches: ${JSON.stringify(report.imageMismatches)}`
  );
  assert.equal(
    report.emptySubcategories.length,
    0,
    `Empty listed subcategories: ${JSON.stringify(report.emptySubcategories)}`
  );
  assert.equal(report.isClean, true);

  // Sum of products per category must equal 100% of catalog products
  const sum = CATEGORIES_LIST.reduce(
    (acc, cat) => acc + FALLBACK_CATALOG.filter((p) => p.category === cat.name).length,
    0
  );
  assert.equal(sum, FALLBACK_CATALOG.length);
});

test('Specific previously misclassified SKUs and combined-category SKUs fit their exact category, subcategory, and image', () => {
  const bySku = new Map(FALLBACK_CATALOG.map((p) => [p.partNumber, p]));

  // Network Switches (combined LAN Switches + Network Management)
  assert.equal(bySku.get('FSD-604HP').category, 'Network Switches');
  assert.equal(bySku.get('FSD-604HP').subCategory, 'Unmanaged PoE+ Switches');
  assert.equal(bySku.get('FSD-1008HP').subCategory, 'Unmanaged PoE+ Switches');
  assert.equal(bySku.get('GSW-2401').subCategory, 'Unmanaged Desktop Switches');
  assert.equal(bySku.get('NMS-500').category, 'Network Switches');
  assert.equal(bySku.get('NMS-500').subCategory, 'NMS Controllers');
  assert.equal(bySku.get('VR-100').category, 'Network Switches');
  assert.equal(bySku.get('VR-100').subCategory, 'VPN Security Gateways');
  assert.equal(bySku.get('VR-100').image, '/assets/catalog/switch.jpg');
  assert.equal(bySku.get('VR-300P').category, 'Network Switches');
  assert.equal(bySku.get('VR-300P').image, '/assets/catalog/switch.jpg');

  // Industrial Switches (combined Industrial + WGS wall-mount switches)
  assert.equal(bySku.get('WGS-814HP-EU').category, 'Industrial Switches');
  assert.equal(bySku.get('WGS-814HP-EU').subCategory, 'Industrial Wall-Mount Switches');
  assert.equal(bySku.get('WGS-814HP-EU').image, '/assets/catalog/cat-industrial.jpg');
  assert.equal(bySku.get('WGS-4215-8P2S').category, 'Industrial Switches');
  assert.equal(bySku.get('WGS-4215-16P2S').category, 'Industrial Switches');

  // Peripherals (combined Peripherals + Wireless LAN + IP Telephony + POE-163)
  assert.equal(bySku.get('POE-163').category, 'Peripherals');
  assert.equal(bySku.get('POE-163').subCategory, 'PoE Injectors & Splitters');
  assert.equal(bySku.get('POE-163').image, '/assets/catalog/cat-peripherals.jpg');
  assert.equal(bySku.get('WDAP-W3600BE').category, 'Peripherals');
  assert.equal(bySku.get('WDAP-W3600BE').subCategory, 'In-Wall APs');
  assert.equal(bySku.get('WDAP-W3600BE').image, '/assets/catalog/wireless.jpg');
  assert.equal(bySku.get('WDAP-W3000AX').subCategory, 'In-Wall APs');
  assert.equal(bySku.get('WDAP-C5100BE').subCategory, 'Ceiling Mount APs');
  assert.equal(bySku.get('WNRT-300').subCategory, 'Wireless Routers');
  assert.equal(bySku.get('WDRT-1800AX').subCategory, 'WiFi 6 Routers');
  assert.equal(bySku.get('IPX-1100').category, 'Peripherals');
  assert.equal(bySku.get('IPX-1100').subCategory, 'IP PBX');
  assert.equal(bySku.get('IPX-1100').image, '/assets/catalog/telephony.jpg');
  assert.equal(bySku.get('IPX-1102').image, '/assets/catalog/telephony.jpg');

  // Hybrid DVRs use listed subcategory
  assert.equal(bySku.get('HDVR-1635').subCategory, 'Hybrid DVR Recorders');
  assert.equal(bySku.get('HDVR-435').subCategory, 'Hybrid DVR Recorders');

  // Copper cabling items use cabling.jpg (not fiber.jpg)
  for (const sku of ['N500.206CH', 'N420.660', 'N116.P1A020OK', 'N116.P1A030OK', 'N420.66A', 'N11A.U1F020OK']) {
    assert.equal(bySku.get(sku).image, '/assets/catalog/cabling.jpg', `${sku} should use cabling.jpg`);
  }

  // Fiber pigtails share Fiber Optic Patch Cords subcategory
  assert.equal(bySku.get('P1B-LCUL-01H').subCategory, 'Fiber Optic Patch Cords');
  assert.equal(bySku.get('P1B-LC5L-01AH').subCategory, 'Fiber Optic Patch Cords');

  // Tester license, access control power/SPI, and VMS hardware have category-accurate images
  assert.equal(bySku.get('NX_XG_LIC_1ST').image, '/assets/catalog/tester.jpg');
  assert.equal(bySku.get('TR16100-240V').image, '/assets/catalog/access-control.jpg');
  assert.equal(bySku.get('KT-MOD-SPI-16').image, '/assets/catalog/access-control.jpg');
  assert.equal(bySku.get('HSD-0402S').image, '/assets/catalog/security-cam.jpg');
  assert.equal(bySku.get('HSC-2000').image, '/assets/catalog/security-cam.jpg');
});

test('fitProductToCategories resolves aliases, casing, missing categories, stale subcategories, and mismatched images', () => {
  // Legacy / alias category names map cleanly to the 9 combined categories
  assert.equal(resolveCategoryName('cctv', null, CATEGORIES_LIST), 'Network Security & Access Control');
  assert.equal(resolveCategoryName('switches', null, CATEGORIES_LIST), 'Network Switches');
  assert.equal(resolveCategoryName('LAN Switches', null, CATEGORIES_LIST), 'Network Switches');
  assert.equal(resolveCategoryName('Network Management', null, CATEGORIES_LIST), 'Network Switches');
  assert.equal(resolveCategoryName('  wireless lan  ', null, CATEGORIES_LIST), 'Peripherals');
  assert.equal(resolveCategoryName('IP Telephony', null, CATEGORIES_LIST), 'Peripherals');
  assert.equal(resolveCategoryName('network-rack', null, CATEGORIES_LIST), 'Rack Cabinet');
  assert.equal(resolveCategoryName('Fire Alarm', null, CATEGORIES_LIST), 'Fire Alarm Systems');
  assert.equal(resolveCategoryName('Industrial', null, CATEGORIES_LIST), 'Industrial Switches');

  // Unknown category inferred from hardware description
  const inferred = inferCategoryFromProduct(
    { partNumber: 'NEW-SW-24P', description: '24-Port Managed PoE+ Gigabit Switch' },
    CATEGORIES_LIST
  );
  assert.equal(inferred, 'Network Switches');

  // Imported product with wrong category, stale subcategory, and wrong generic image gets auto-fitted
  const fitted = fitProductToCategories(
    {
      partNumber: 'TEST-CAM-4K',
      brand: 'TYCO',
      description: 'H.265 4MP IP Dome Camera PoE',
      category: 'Unassigned',
      subCategory: 'Copper Cable',
      image: '/assets/catalog/cabling.jpg',
    },
    CATEGORIES_LIST
  );
  assert.equal(fitted.category, 'Network Security & Access Control');
  assert.equal(fitted.subCategory, 'IP Cameras');
  assert.equal(fitted.image, '/assets/catalog/security-cam.jpg');

  // Custom uploaded data-URL or unique image is preserved untouched
  const withCustomPhoto = fitProductToCategories(
    {
      partNumber: 'CUSTOM-01',
      description: '42U Server Rack',
      category: 'Rack Cabinet',
      subCategory: 'Floor-Standing Racks',
      image: 'data:image/webp;base64,AAAA',
    },
    CATEGORIES_LIST
  );
  assert.equal(withCustomPhoto.image, 'data:image/webp;base64,AAAA');

  // Missing image receives appropriate smart Peripherals default
  assert.equal(
    getDefaultProductImageForCategory('Peripherals', { description: 'SIP VoIP Phone' }),
    '/assets/catalog/telephony.jpg'
  );
  assert.equal(
    getDefaultProductImageForCategory('Peripherals', { description: 'Wi-Fi 7 Ceiling Access Point' }),
    '/assets/catalog/wireless.jpg'
  );

  // Batch fit when a category is deleted reassigns orphaned items cleanly
  const reducedCategories = CATEGORIES_LIST.filter((c) => c.name !== 'Network Switches');
  const refitted = fitCatalogProductsToCategories(
    [
      {
        partNumber: 'VR-100',
        description: '5-Port VPN Security Router',
        category: 'Network Switches',
        subCategory: 'VPN Security Gateways',
        image: '/assets/catalog/switch.jpg',
      },
    ],
    reducedCategories
  );
  assert.ok(reducedCategories.some((c) => c.name === refitted[0].category));
  assert.ok(
    resolveSubCategory(
      refitted[0].subCategory,
      refitted[0],
      reducedCategories.find((c) => c.name === refitted[0].category)
    )
  );
});

test('Our Product has the exact 9 categories in order with populated products and accurate inference', () => {
  assert.deepEqual(
    CATEGORIES_LIST.map((c) => c.name),
    [
      'Structured Cabling Systems',
      'Rack Cabinet',
      'Network Security & Access Control',
      'Fire Alarm Systems',
      'Professional Tools Tester',
      'Media Conversion',
      'Network Switches',
      'Industrial Switches',
      'Peripherals',
    ]
  );

  const fireCat = CATEGORIES_LIST.find((c) => c.slug === 'fire-alarm');
  const switchesCat = CATEGORIES_LIST.find((c) => c.slug === 'network-switches');
  const indCat = CATEGORIES_LIST.find((c) => c.slug === 'industrial-switches');
  const periphCat = CATEGORIES_LIST.find((c) => c.slug === 'peripherals');

  assert.ok(fireCat && fireCat.count >= 8, 'Fire Alarm Systems should have populated products');
  assert.ok(switchesCat && switchesCat.count >= 20, 'Network Switches should combine LAN Switches + Network Management');
  assert.ok(indCat && indCat.count >= 10, 'Industrial Switches should combine Industrial + WGS wall-mount switches');
  assert.ok(periphCat && periphCat.count >= 15, 'Peripherals should combine Peripherals + IP Telephony + Wireless LAN');

  const fireBrands = new Set(
    FALLBACK_CATALOG.filter((p) => p.category === 'Fire Alarm Systems').map((p) => p.brand)
  );
  assert.equal(fireBrands.has('Simplex'), true);
  assert.equal(fireBrands.has('NITTAN'), true);

  assert.equal(resolveCategoryName('fire detection', null, CATEGORIES_LIST), 'Fire Alarm Systems');
  assert.equal(resolveCategoryName('network peripherals', null, CATEGORIES_LIST), 'Peripherals');
  assert.equal(resolveCategoryName('industrial ethernet', null, CATEGORIES_LIST), 'Industrial Switches');

  const fittedFire = fitProductToCategories(
    {
      partNumber: '4098-9714',
      brand: 'Simplex',
      description: 'Simplex TrueAlarm Photoelectric Smoke Sensor',
      category: 'Unknown',
      image: '/assets/catalog/cabling.jpg',
    },
    CATEGORIES_LIST
  );
  assert.equal(fittedFire.category, 'Fire Alarm Systems');
  assert.equal(fittedFire.subCategory, 'Smoke & Heat Detectors');
  assert.equal(fittedFire.image, '/assets/catalog/cat-fire-alarm.jpg');

  const fittedPeriph = fitProductToCategories(
    {
      partNumber: 'KVM-210-08M',
      brand: 'PLANET',
      description: 'PLANET 8-Port 1U Rackmount KVM Switch',
      category: 'Unknown',
      image: '/assets/catalog/cabling.jpg',
    },
    CATEGORIES_LIST
  );
  assert.equal(fittedPeriph.category, 'Peripherals');
  assert.equal(fittedPeriph.subCategory, 'KVM & Console Switches');
  assert.equal(fittedPeriph.image, '/assets/catalog/cat-peripherals.jpg');

  const fittedInd = fitProductToCategories(
    {
      partNumber: 'ICG-2515W-NR',
      brand: 'PLANET',
      description: 'PLANET Industrial 5G NR Dual-SIM Cellular Gateway',
      category: 'Unknown',
      image: '/assets/catalog/cabling.jpg',
    },
    CATEGORIES_LIST
  );
  assert.equal(fittedInd.category, 'Industrial Switches');
  assert.equal(fittedInd.subCategory, 'Industrial Cellular & IoT Gateways');
  assert.equal(fittedInd.image, '/assets/catalog/cat-industrial.jpg');
});

test('resolveCategoryBySlug resolves exact 9 slugs, legacy combined aliases, and returns null for unknown slugs', () => {
  // Exact official category slugs
  assert.equal(resolveCategoryBySlug(CATEGORIES_LIST, 'structured-cabling')?.name, 'Structured Cabling Systems');
  assert.equal(resolveCategoryBySlug(CATEGORIES_LIST, 'rack-cabinet')?.name, 'Rack Cabinet');
  assert.equal(resolveCategoryBySlug(CATEGORIES_LIST, 'access-control')?.name, 'Network Security & Access Control');
  assert.equal(resolveCategoryBySlug(CATEGORIES_LIST, 'fire-alarm')?.name, 'Fire Alarm Systems');
  assert.equal(resolveCategoryBySlug(CATEGORIES_LIST, 'professional-tools')?.name, 'Professional Tools Tester');
  assert.equal(resolveCategoryBySlug(CATEGORIES_LIST, 'media-conversion')?.name, 'Media Conversion');
  assert.equal(resolveCategoryBySlug(CATEGORIES_LIST, 'network-switches')?.name, 'Network Switches');
  assert.equal(resolveCategoryBySlug(CATEGORIES_LIST, 'industrial-switches')?.name, 'Industrial Switches');
  assert.equal(resolveCategoryBySlug(CATEGORIES_LIST, 'peripherals')?.name, 'Peripherals');

  // Legacy / shorthand slug aliases
  assert.equal(resolveCategoryBySlug(CATEGORIES_LIST, 'copper-cabling')?.name, 'Structured Cabling Systems');
  assert.equal(resolveCategoryBySlug(CATEGORIES_LIST, 'fiber-optics')?.name, 'Structured Cabling Systems');
  assert.equal(resolveCategoryBySlug(CATEGORIES_LIST, 'network-rack')?.name, 'Rack Cabinet');
  assert.equal(resolveCategoryBySlug(CATEGORIES_LIST, 'server-racks-enclosures')?.name, 'Rack Cabinet');
  assert.equal(resolveCategoryBySlug(CATEGORIES_LIST, 'lan-switches')?.name, 'Network Switches');
  assert.equal(resolveCategoryBySlug(CATEGORIES_LIST, 'network-management')?.name, 'Network Switches');
  assert.equal(resolveCategoryBySlug(CATEGORIES_LIST, 'wireless-lan')?.name, 'Peripherals');
  assert.equal(resolveCategoryBySlug(CATEGORIES_LIST, 'wireless-solutions')?.name, 'Peripherals');
  assert.equal(resolveCategoryBySlug(CATEGORIES_LIST, 'ip-telephony')?.name, 'Peripherals');
  assert.equal(resolveCategoryBySlug(CATEGORIES_LIST, 'fire-detection')?.name, 'Fire Alarm Systems');
  assert.equal(resolveCategoryBySlug(CATEGORIES_LIST, 'industrial')?.name, 'Industrial Switches');
  assert.equal(resolveCategoryBySlug(CATEGORIES_LIST, 'industrial-networking')?.name, 'Industrial Switches');

  // Unknown slugs return null instead of dumping all catalog products
  assert.equal(resolveCategoryBySlug(CATEGORIES_LIST, 'does-not-exist'), null);
  assert.equal(resolveCategoryBySlug(CATEGORIES_LIST, ''), null);
});
