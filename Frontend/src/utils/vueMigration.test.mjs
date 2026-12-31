import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canViewAdminDashboard,
  getDisplayPriceInfo,
  getEffectiveUnitPrice,
  getTelegramGroupTarget,
  isAdminUser,
  isResellerPriceUser,
  isStaffRole,
} from './pricing.js';
import {
  calculateTotals,
  computeOfficialQuotationSummary,
  filterProducts,
  validateMOQ,
} from './quotation.js';
import { normalizeProduct, normalizeQuotation, normalizeUser } from './normalizers.js';
import {
  applyStockAdjustment,
  computeInventorySummary,
  filterInventoryProducts,
  getStockStatus,
  isSafeProductImageUrl,
  validateProductImageFile,
} from './inventory.js';

const sampleProduct = {
  partNumber: 'N100.614',
  description: 'LANmark-6 U/UTP Cat6 Cable 305m Box',
  brand: 'Nexans',
  category: 'Structured Cabling Systems',
  listPrice: 185.0,
  resellerPrice: 148.0,
  moq: 2,
  inStock: true,
  has3D: true,
};

test('Pricing: Guest and N-user always receive List Price; Re-seller receives Reseller Price', () => {
  const guestPrice = getDisplayPriceInfo(sampleProduct, null, false);
  assert.equal(guestPrice.activePrice, 185.0);
  assert.equal(guestPrice.isResellerPrice, false);
  assert.equal(guestPrice.shortLabelEn, 'List Price');

  const nUser = normalizeUser({ id: 5, name: 'Normal Buyer', role: 'customer', is_reseller: false });
  assert.equal(isResellerPriceUser(nUser, true), false);
  assert.equal(getEffectiveUnitPrice(sampleProduct, nUser, true), 185.0);

  const reseller = normalizeUser({ id: 6, name: 'Partner Buyer', role: 'customer', is_reseller: true });
  assert.equal(isResellerPriceUser(reseller, true), true);
  assert.equal(getEffectiveUnitPrice(sampleProduct, reseller, true), 148.0);
  const resellerDisplay = getDisplayPriceInfo(sampleProduct, reseller, true);
  assert.equal(resellerDisplay.isResellerPrice, true);
  assert.equal(resellerDisplay.shortLabelEn, 'Reseller Price');
});

test('RBAC: Normal users and guests are strictly blocked from Admin Dashboard; Staff roles allowed', () => {
  assert.equal(canViewAdminDashboard(null, false), false);
  assert.equal(canViewAdminDashboard({ id: '1', role: 'customer' }, true), false);
  assert.equal(canViewAdminDashboard({ id: 'guest', role: 'admin' }, true), false);

  assert.equal(canViewAdminDashboard({ id: '1', role: 'admin' }, true), true);
  assert.equal(canViewAdminDashboard({ id: '2', role: 'sales' }, true), true);
  assert.equal(canViewAdminDashboard({ id: '3', role: 'accountant' }, true), true);

  assert.equal(isAdminUser({ id: '1', role: 'admin' }, true), true);
  assert.equal(isAdminUser({ id: '2', role: 'sales' }, true), false);
  assert.equal(isStaffRole('customer'), false);
});

test('MOQ validation and Quotation VAT 10% totals calculate accurately', () => {
  assert.equal(validateMOQ(1, 5), 5);
  assert.equal(validateMOQ(7, 5), 10);
  assert.equal(validateMOQ(10, 5), 10);

  const totals = calculateTotals([{ unitPrice: 148.0, qty: 2 }], 0);
  assert.equal(totals.subtotal, 296.0);
  assert.equal(totals.total, 296.0);

  const officialWithVat = computeOfficialQuotationSummary(296.0, 0, true);
  assert.equal(officialWithVat.vatAmount, 29.6);
  assert.equal(officialWithVat.grandTotal, 325.6);

  const officialNoVat = computeOfficialQuotationSummary(296.0, 0, false);
  assert.equal(officialNoVat.vatAmount, 0);
  assert.equal(officialNoVat.grandTotal, 296.0);
});

test('Normalizers convert Laravel MySQL snake_case payloads accurately', () => {
  const prod = normalizeProduct({
    id: 42,
    part_number: 'GS-4210-24P4C',
    description: '24-Port Gigabit PoE+ Managed Switch',
    brand_name: 'PLANET',
    category_name: 'LAN Switches',
    list_price: '450.00',
    reseller_price: '360.00',
    moq: 1,
    stock_qty: 10,
  });
  assert.equal(prod.partNumber, 'GS-4210-24P4C');
  assert.equal(prod.listPrice, 450);
  assert.equal(prod.resellerPrice, 360);
  assert.equal(prod.inStock, true);

  const quote = normalizeQuotation({
    id: 19,
    quotation_number: 'QT-2026-000019',
    customer_name: 'Sokha Dara',
    company_name: 'Phnom Penh Telecom',
    status: 'Quoted',
    subtotal: 360,
    total: 360,
    items: [{ part_number: 'GS-4210-24P4C', description: 'Switch', brand: 'PLANET', unit: 'pcs', qty: 1, unit_price: 360 }],
  });
  assert.equal(quote.id, 'QT-2026-000019');
  assert.equal(quote.dbId, 19);
  assert.equal(quote.items.length, 1);
  assert.equal(quote.items[0].lineTotal, 360);

  const filtered = filterProducts([sampleProduct, prod], 'N100', 'All', 'All', false, false);
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].partNumber, 'N100.614');

  const corporateAdmin = normalizeUser({
    id: 1,
    name: 'Sunly.Sieng',
    email: 'sunly.sieng@planec.com.kh',
    role: 'admin',
    position: 'CEO',
    phone: '+855 16 400 330',
    telegram_phone: '+855 16 400 330',
    is_reseller: true,
  });
  assert.equal(corporateAdmin.name, 'Sunly.Sieng');
  assert.equal(corporateAdmin.position, 'CEO');
  assert.equal(corporateAdmin.telegram_phone, '+855 16 400 330');
  assert.equal(corporateAdmin.isReseller, true);
});

test('Telegram Contact Routing: N-user goes directly to N-User group, Reseller goes directly to Reseller group, Guest prompts', () => {
  const urls = {
    resellerUrl: 'https://t.me/+DfRMhXqbLeY4ZmE9',
    nUserUrl: 'https://t.me/+YTObFOSIdHdlMDU1',
  };

  const guestTarget = getTelegramGroupTarget(null, false, urls);
  assert.equal(guestTarget.shouldPrompt, true);
  assert.equal(guestTarget.groupKey, 'choose');
  assert.equal(guestTarget.url, null);

  const nUser = normalizeUser({ id: 10, name: 'Vakhim Customer', role: 'customer', is_reseller: false });
  const nUserTarget = getTelegramGroupTarget(nUser, true, urls);
  assert.equal(nUserTarget.shouldPrompt, false);
  assert.equal(nUserTarget.groupKey, 'n-user');
  assert.equal(nUserTarget.url, urls.nUserUrl);

  const resellerUser = normalizeUser({ id: 11, name: 'Partner Integrator', role: 'customer', is_reseller: true });
  const resellerTarget = getTelegramGroupTarget(resellerUser, true, urls);
  assert.equal(resellerTarget.shouldPrompt, false);
  assert.equal(resellerTarget.groupKey, 'reseller');
  assert.equal(resellerTarget.url, urls.resellerUrl);

  const accountTypeReseller = { id: 12, name: 'Dealer', role: 'customer', accountType: 'reseller' };
  assert.equal(getTelegramGroupTarget(accountTypeReseller, true, urls).url, urls.resellerUrl);
});

test('Inventory Stock: status classification, Stock In/Out/Set adjustments, KPI summary, and filtering', () => {
  assert.equal(getStockStatus(0).code, 'out_of_stock');
  assert.equal(getStockStatus(3).code, 'low_stock');
  assert.equal(getStockStatus(12).code, 'in_stock');

  const restock = applyStockAdjustment(12, 'in', 8);
  assert.equal(restock.nextQty, 20);
  assert.equal(restock.delta, 8);
  assert.equal(restock.status.code, 'in_stock');

  const deduct = applyStockAdjustment(4, 'out', 10);
  assert.equal(deduct.nextQty, 0);
  assert.equal(deduct.delta, -4);
  assert.equal(deduct.availability, 'Out of Stock');
  assert.equal(deduct.inStock, false);

  const exact = applyStockAdjustment(20, 'set', 4);
  assert.equal(exact.nextQty, 4);
  assert.equal(exact.status.code, 'low_stock');
  assert.equal(exact.availability, 'Low Stock (Phnom Penh)');

  const items = [
    { partNumber: 'SKU-1', description: 'Cable', brand: 'Nexans', category: 'Structured Cabling Systems', stockQty: 20, listPrice: 100, availability: 'In Stock (Phnom Penh)' },
    { partNumber: 'SKU-2', description: 'Switch', brand: 'PLANET', category: 'LAN Switches', stockQty: 3, listPrice: 200, availability: 'Low Stock (Phnom Penh)' },
    { partNumber: 'SKU-3', description: 'Rack', brand: 'Finen', category: 'Network Rack', stockQty: 0, listPrice: 500, availability: 'Out of Stock' },
  ];
  const summary = computeInventorySummary(items);
  assert.equal(summary.totalSkus, 3);
  assert.equal(summary.totalUnits, 23);
  assert.equal(summary.inStockCount, 1);
  assert.equal(summary.lowStockCount, 1);
  assert.equal(summary.outOfStockCount, 1);

  assert.equal(filterInventoryProducts(items, { stockFilter: 'low_stock' }).length, 1);
  assert.equal(filterInventoryProducts(items, { stockFilter: 'out_of_stock' })[0].partNumber, 'SKU-3');
  assert.equal(filterInventoryProducts(items, { search: 'PLANET' }).length, 1);
});

test('Product Image Upload: validates allowed formats, size cap, and blocks unsafe URL schemes', () => {
  assert.equal(validateProductImageFile({ name: 'switch.png', type: 'image/png', size: 120_000 }).ok, true);
  assert.equal(validateProductImageFile({ name: 'camera.webp', type: 'image/webp', size: 500_000 }).ok, true);
  assert.equal(validateProductImageFile({ name: 'evil.svg', type: 'image/svg+xml', size: 500 }).ok, false);
  assert.equal(validateProductImageFile({ name: 'huge.jpg', type: 'image/jpeg', size: 6 * 1024 * 1024 }).ok, false);

  assert.equal(isSafeProductImageUrl('/assets/catalog/cabling.jpg'), true);
  assert.equal(isSafeProductImageUrl('https://cdn.example.com/item.png'), true);
  assert.equal(isSafeProductImageUrl('javascript:alert(1)'), false);
  assert.equal(isSafeProductImageUrl('//evil.example.com/x.png'), false);
});

import {
  buildDownloadFilename,
  computeDocumentStats,
  filterDocumentDirectory,
  inferPartNumberFromFilename,
  isSafeDocumentUrl,
  parseBulkDocumentLinks,
  validatePdfFile,
} from './documents.js';
import { PRODUCT_DOCUMENT_DIRECTORY } from '../data/productDocumentsData.js';

test('Product Documentation Directory: updated June 2026 dataset has 240 SKUs, 223 safe PDF links, 17 PDF Not Found', () => {
  const stats = computeDocumentStats(PRODUCT_DOCUMENT_DIRECTORY);
  assert.equal(stats.total, 240);
  assert.equal(stats.available, 223);
  assert.equal(stats.missing, 17);
  assert.equal(stats.brandCount, 12);

  const n100 = PRODUCT_DOCUMENT_DIRECTORY.find((d) => d.partNumber === 'N100.614');
  assert.equal(n100?.brand, 'Nexans');
  assert.equal(isSafeDocumentUrl(n100?.pdfUrl), true);

  const simplexPanel = PRODUCT_DOCUMENT_DIRECTORY.find((d) => d.partNumber === '4007-9201');
  assert.equal(simplexPanel?.brand, 'Simplex');
  assert.equal(isSafeDocumentUrl(simplexPanel?.pdfUrl), true);

  const missingSiemon = PRODUCT_DOCUMENT_DIRECTORY.find((d) => d.partNumber === '9F8HPX3-2F1.00');
  assert.equal(missingSiemon?.brand, 'Siemon');
  assert.equal(missingSiemon?.pdfUrl, null);
});

test('Document Portal Logic: URL safety, PDF file validation, filename part inference, bulk parsing, and filtering', () => {
  assert.equal(isSafeDocumentUrl('https://www.aginode.net/doc.pdf'), true);
  assert.equal(isSafeDocumentUrl('/assets/aistudio/directory.pdf'), true);
  assert.equal(isSafeDocumentUrl('javascript:alert(1)'), false);
  assert.equal(isSafeDocumentUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeDocumentUrl('//evil.example/a.pdf'), false);
  assert.equal(isSafeDocumentUrl('/assets/../etc/passwd'), false);

  assert.equal(validatePdfFile({ name: 'N100.614.pdf', type: 'application/pdf', size: 250_000 }).valid, true);
  assert.equal(validatePdfFile({ name: 'script.exe', type: 'application/octet-stream', size: 500 }).valid, false);
  assert.equal(validatePdfFile({ name: 'huge.pdf', type: 'application/pdf', size: 20 * 1024 * 1024 }).valid, false);

  assert.equal(inferPartNumberFromFilename('N100.614_datasheet.pdf'), 'N100.614');
  assert.equal(inferPartNumberFromFilename('PLANEC_GS-4210-24P4C-manual.pdf'), 'GS-4210-24P4C');

  const bulk = parseBulkDocumentLinks(
    [
      'Part Number, Brand, Type, URL',
      'WM6406, Finen, Datasheet, https://vendor.example.com/WM6406.pdf',
      'BP-1U, https://vendor.example.com/BP-1U.pdf',
      'BAD-SKU, TYCO, Manual, javascript:alert(1)',
    ].join('\n'),
    'Finen',
    'Spec Sheet'
  );
  assert.equal(bulk.rows.length, 2);
  assert.equal(bulk.rows[0].partNumber, 'WM6406');
  assert.equal(bulk.rows[1].documentType, 'Spec Sheet');
  assert.equal(bulk.errors.length, 1);

  const bySearch = filterDocumentDirectory(PRODUCT_DOCUMENT_DIRECTORY, { search: 'N205.627' });
  assert.equal(bySearch.length, 1);
  assert.equal(bySearch[0].brand, 'Nexans');

  const softingAll = filterDocumentDirectory(PRODUCT_DOCUMENT_DIRECTORY, { brand: 'Softing (All)' });
  assert.equal(softingAll.length, 14);

  const missingOnly = filterDocumentDirectory(PRODUCT_DOCUMENT_DIRECTORY, { status: 'missing' });
  assert.equal(missingOnly.length, 17);

  assert.equal(
    buildDownloadFilename({ partNumber: 'XGS-6350-24X2C / GPL-PWR75-AC', documentType: 'Spec Sheet' }),
    'PLANEC-XGS-6350-24X2C-GPL-PWR75-AC-SpecSheet.pdf'
  );
});

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PLANEC_EXPORT_THEME,
  buildBrandedCsv,
  buildCatalogReportConfig,
  buildQuotationsReportConfig,
  buildStyledXlsxBytes,
  getStatusBadgeTone,
} from './styledSpreadsheetExport.js';

test('Styled Spreadsheet Export: generates valid .xlsx with embedded PLANEC logo, navy/blue/gold colors, status badges & SUM formulas', () => {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  assert.equal(PLANEC_EXPORT_THEME.logoPath, '/assets/aistudio/planec-logo-transparent-dark.png');
  const logoBytes = new Uint8Array(
    fs.readFileSync(path.resolve(__dirname, '../../public/assets/aistudio/planec-logo-transparent-dark.png'))
  );

  assert.equal(getStatusBadgeTone('Confirmed'), 'emerald');
  assert.equal(getStatusBadgeTone('In Stock'), 'emerald');
  assert.equal(getStatusBadgeTone('Low Stock'), 'amber');
  assert.equal(getStatusBadgeTone('Pending'), 'amber');
  assert.equal(getStatusBadgeTone('Out of Stock'), 'rose');
  assert.equal(getStatusBadgeTone('Cancelled'), 'rose');

  const qConfig = buildQuotationsReportConfig([
    { id: 'PLS-2026-00101', dateStr: '2026-06-01', customerName: 'Dara Sok', company: 'Angkor Fiber Co.', telegram: '@dara', status: 'Confirmed', paymentStatus: 'Paid', total: 1450.5 },
    { id: 'PLS-2026-00102', dateStr: '2026-06-02', customerName: 'Sovann Meas', company: 'Phnom Penh Telecom', phone: '012 345 678', status: 'Pending', paymentStatus: 'Unpaid', total: 890 },
  ]);
  const xlsxBytes = buildStyledXlsxBytes({ ...qConfig, logoPngBytes: logoBytes });

  // Verify PKZIP magic header (PK\x03\x04)
  assert.equal(xlsxBytes[0], 0x50);
  assert.equal(xlsxBytes[1], 0x4b);
  assert.equal(xlsxBytes[2], 0x03);
  assert.equal(xlsxBytes[3], 0x04);

  const utf8Text = Buffer.from(xlsxBytes).toString('utf8');
  assert.ok(utf8Text.includes('[Content_Types].xml'));
  assert.ok(utf8Text.includes('xl/styles.xml'));
  assert.ok(utf8Text.includes('xl/worksheets/sheet1.xml'));
  assert.ok(utf8Text.includes('xl/drawings/drawing1.xml'));
  assert.ok(utf8Text.includes('xl/media/logo.png'));
  assert.ok(utf8Text.includes('cx="1627398" cy="552450"'), 'Expected exact 489:166 aspect-locked EMU size for official PLANEC logo');
  assert.ok(utf8Text.includes(PLANEC_EXPORT_THEME.colors.navy));
  assert.ok(utf8Text.includes(PLANEC_EXPORT_THEME.colors.blue));
  assert.ok(utf8Text.includes(PLANEC_EXPORT_THEME.colors.gold));
  assert.ok(utf8Text.includes('PLANEC CO., LTD — OFFICIAL QUOTATIONS &amp; ORDERS REPORT'));
  assert.ok(utf8Text.includes('SUM(H7:H8)'));
  assert.ok(utf8Text.includes('2340.5'));

  const catalogConfig = buildCatalogReportConfig([
    { partNumber: 'N100.614', description: 'LANmark-6 U/UTP', brand: 'Nexans', category: 'Structured Cabling Systems', unit: 'Box', moq: 1, stockQty: 21, listPrice: 140, resellerPrice: 112 },
    { partNumber: 'GS-4210-24P4C', description: '24-Port PoE+ Switch', brand: 'PLANET', category: 'LAN Switches', unit: 'Unit', moq: 1, stockQty: 0, listPrice: 380, resellerPrice: 310 },
  ]);
  const csvText = buildBrandedCsv(catalogConfig);
  assert.equal(csvText.charCodeAt(0), 0xfeff);
  assert.ok(csvText.includes('PLANEC CO., LTD'));
  assert.ok(csvText.includes('PRODUCT CATALOG & WAREHOUSE STOCK REPORT'));
  assert.ok(csvText.includes('N100.614'));
  assert.ok(csvText.includes('Out of Stock'));
});

import {
  SEED_QUOTATION_ORDERS,
  buildTelegramQuotationMessage,
  computeQuotationStageCounts,
  filterQuotationOrders,
  recalculateQuotationOrder,
} from './quotationOrders.js';

test('Quotation Orders Management: 6-stage filtering, date range, price/discount edit recalculation, and Telegram message builder', () => {
  const counts = computeQuotationStageCounts(SEED_QUOTATION_ORDERS);
  assert.equal(counts.All, 6);
  assert.equal(counts.Pending, 1);
  assert.equal(counts.Reviewing, 1);
  assert.equal(counts.Quoted, 1);
  assert.equal(counts.Approved, 1);
  assert.equal(counts.Rejected, 1);
  assert.equal(counts.Completed, 1);

  assert.equal(filterQuotationOrders(SEED_QUOTATION_ORDERS, { search: 'QT-2026-83182794' }).length, 1);
  assert.equal(filterQuotationOrders(SEED_QUOTATION_ORDERS, { search: '@ivchhayleang' }).length, 2);
  assert.equal(filterQuotationOrders(SEED_QUOTATION_ORDERS, { status: 'Approved' }).length, 1);
  assert.equal(
    filterQuotationOrders(SEED_QUOTATION_ORDERS, { dateFrom: '2026-11-25', dateTo: '2026-11-30' }).length,
    2
  );

  const recalc = recalculateQuotationOrder(
    [
      { partNumber: 'N100.614', description: 'Cat6 Cable', qty: 5, unitPrice: 140 },
      { partNumber: 'N500.206CH', description: 'Patch Panel', qty: 2, unitPrice: 100 },
    ],
    { discountMode: 'percent', discountValue: 10, includeVat: true }
  );
  assert.equal(recalc.subtotal, 900);
  assert.equal(recalc.discount, 90);
  assert.equal(recalc.vatAmount, 81);
  assert.equal(recalc.total, 891);

  const tgMsg = buildTelegramQuotationMessage(
    { ...SEED_QUOTATION_ORDERS[0], status: 'Approved', total: 891, discount: 90, vatAmount: 81 },
    { eventType: 'status', previousStatus: 'Pending', actorName: 'Sunly.Sieng', note: 'Approved for dispatch' }
  );
  assert.ok(tgMsg.includes('QT-2026-83182794'));
  assert.ok(tgMsg.includes('Pending → Approved'));
  assert.ok(tgMsg.includes('$891.00'));
  assert.ok(tgMsg.includes('Sunly.Sieng'));
  assert.ok(tgMsg.includes('Approved for dispatch'));
});

import {
  authenticateLocalAccount,
  changeLocalAccountPassword,
  createLocalAdminUser,
  deleteLocalAdminUser,
  listLocalAdminUsers,
  registerLocalAccount,
  updateLocalAccountProfile,
  updateLocalAdminUser,
} from './localAccounts.js';
import {
  filterQuotationsForUser,
  findStoredQuotation,
  loadStoredQuotations,
  prependStoredQuotation,
} from './quotationOrders.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

test('Local Accounts Fallback: seeded admin/reseller/customer login, registration, profile, password & admin CRUD', () => {
  const store = createMemoryStorage();

  // Seeded corporate CEO login works
  const adminLogin = authenticateLocalAccount('sunly.sieng@planec.com.kh', 'sunly.sieng@planec123', store);
  assert.equal(adminLogin.ok, true);
  assert.equal(adminLogin.user.role, 'admin');
  assert.equal(adminLogin.user.position, 'CEO');

  // Wrong password rejected
  assert.equal(authenticateLocalAccount('sunly.sieng@planec.com.kh', 'wrongpass', store).ok, false);

  // Register new Re-seller account -> starts Pending Approval until Admin/Staff approves, and reject duplicate email
  const reg = registerLocalAccount(
    {
      name: 'Mekong Integrators',
      email: 'ops@mekongnet.kh',
      password: 'password123',
      phone: '+855 12 333 444',
      company: 'Mekong Net Co.',
      is_reseller: true,
    },
    store
  );
  assert.equal(reg.ok, true);
  assert.equal(reg.pendingApproval, true);
  assert.equal(reg.user.isReseller, false);
  assert.equal(reg.user.resellerStatus, 'pending');
  assert.equal(
    registerLocalAccount({ name: 'Dup', email: 'ops@mekongnet.kh', password: 'password123' }, store).ok,
    false
  );

  // Profile update & password change
  const prof = updateLocalAccountProfile(reg.user.id, reg.user.email, { company: 'Mekong Pro Ltd' }, store);
  assert.equal(prof.ok, true);
  assert.equal(prof.user.company, 'Mekong Pro Ltd');

  assert.equal(
    changeLocalAccountPassword(
      reg.user.id,
      reg.user.email,
      { current_password: 'wrong', password: 'newpassword1', password_confirmation: 'newpassword1' },
      store
    ).ok,
    false
  );
  assert.equal(
    changeLocalAccountPassword(
      reg.user.id,
      reg.user.email,
      { current_password: 'password123', password: 'newpassword1', password_confirmation: 'newpassword1' },
      store
    ).ok,
    true
  );
  assert.equal(authenticateLocalAccount('ops@mekongnet.kh', 'newpassword1', store).ok, true);

  // Admin CRUD: create, toggle reseller, delete
  const created = createLocalAdminUser(
    { name: 'Test Staff', email: 'staff.new@planec.com.kh', role: 'sales', password: 'staffpassword' },
    store
  );
  assert.equal(created.ok, true);
  const toggled = updateLocalAdminUser(created.user.id, { is_reseller: true }, store);
  assert.equal(toggled.ok, true);
  assert.equal(toggled.user.isReseller, true);
  assert.equal(deleteLocalAdminUser(created.user.id, store).ok, true);
  assert.equal(listLocalAdminUsers(store).some((u) => u.email === 'staff.new@planec.com.kh'), false);
});

test('Unified Quotation Storage: starts clean at 0, prepends new customer quotes, resolves by ID, and filters by user/staff role', () => {
  const store = createMemoryStorage();
  const initial = loadStoredQuotations(store);
  assert.equal(initial.length, 0);

  const newQuote = {
    dbId: 9999,
    id: 'PLN-Q261130-0099',
    userId: '101',
    customerName: 'Mekong Integrators',
    email: 'ops@mekongnet.kh',
    status: 'Pending',
    subtotal: 296,
    vatAmount: 29.6,
    total: 325.6,
    items: [{ partNumber: 'N100.614', description: 'Cat6 Cable', qty: 2, unitPrice: 148, lineTotal: 296 }],
  };
  const updated = prependStoredQuotation(newQuote, store);
  assert.equal(updated.length, 1);
  assert.equal(updated[0].id, 'PLN-Q261130-0099');

  const foundById = findStoredQuotation('PLN-Q261130-0099', null, store);
  assert.equal(foundById?.customerName, 'Mekong Integrators');
  const foundByDbId = findStoredQuotation('9999', null, store);
  assert.equal(foundByDbId?.id, 'PLN-Q261130-0099');

  const customerQuotes = filterQuotationsForUser(updated, { id: 101, email: 'ops@mekongnet.kh', role: 'customer' });
  assert.equal(customerQuotes.length, 1);
  assert.equal(customerQuotes[0].id, 'PLN-Q261130-0099');

  const adminQuotes = filterQuotationsForUser(updated, { id: 1, email: 'sunly.sieng@planec.com.kh', role: 'admin' });
  assert.equal(adminQuotes.length, 1);
});

import { PAGE_BANNERS } from '../data/pageBanners.js';

test('Page Hero Banners: 5 pages (Products, Partnership, Solutions, Events, About Us) have 1584x396 (4:1) banner PNGs matching HomePage + 4 interactive hotspots each', () => {
  const expectedPages = ['products', 'partnership', 'solutions', 'events', 'aboutUs'];
  const publicDir = path.resolve(import.meta.dirname, '../../public');
  let totalCards = 0;

  for (const key of expectedPages) {
    const slides = PAGE_BANNERS[key];
    assert.ok(Array.isArray(slides), `Missing banner list for ${key}`);
    assert.equal(slides.length, 1, `${key} must render 1 dedicated full-bleed 4:1 banner`);

    for (const slide of slides) {
      assert.ok(slide.title && slide.alt && slide.image && slide.ctaLabel && slide.ctaTo);
      assert.equal(slide.width, 1584);
      assert.equal(slide.height, 396);
      assert.equal(slide.cards.length, 4, `Slide ${slide.id} must have 4 interactive panel hotspots`);

      const imgPath = path.join(publicDir, slide.image.replace(/^\//, ''));
      assert.ok(fs.existsSync(imgPath), `Missing banner image on disk: ${slide.image}`);
      const buf = fs.readFileSync(imgPath);
      assert.equal(buf.readUInt32BE(16), 1584, `${slide.image} width must be 1584px`);
      assert.equal(buf.readUInt32BE(20), 396, `${slide.image} height must be 396px`);

      for (const card of slide.cards) {
        assert.ok(card.title && card.subtitle && card.to && card.icon && card.image, `Card ${card.title} missing mobile responsive fields`);
        const cardImgPath = path.join(publicDir, card.image.replace(/^\//, ''));
        assert.ok(fs.existsSync(cardImgPath), `Missing mobile card artwork on disk: ${card.image}`);
        totalCards += 1;
      }
      assert.ok(slide.eyebrow && slide.headlineLine1 && slide.headlineLine2 && slide.subtitle, `Slide ${slide.id} missing mobile hero copy`);
    }
  }
  assert.equal(PAGE_BANNERS.partnership[0].image, '/assets/aistudio/image_65f77324.png');
  assert.equal(totalCards, 20);
});

import { INITIAL_PARTNERS } from '../data/planecData.js';
import { normalizePartner } from './normalizers.js';

test('Partnership Directory: unique IDs, official logos exist on disk, and legacy SVG paths upgrade cleanly', () => {
  const publicDir = path.resolve(import.meta.dirname, '../../public');
  const ids = new Set();
  for (const raw of INITIAL_PARTNERS) {
    assert.ok(!ids.has(raw.id), `Duplicate partner id: ${raw.id}`);
    ids.add(raw.id);
    const p = normalizePartner(raw);
    if (p.logo) {
      const logoPath = path.join(publicDir, p.logo.replace(/^\//, ''));
      assert.ok(fs.existsSync(logoPath), `Missing partner logo on disk: ${p.logo}`);
    }
  }
  const upgradedSofting = normalizePartner({ id: '99', name: 'Softing / LinkXpert', logo: '/assets/brands/softing.svg' });
  assert.equal(upgradedSofting.logo, '/assets/aistudio/Group_323_32a9d1a3.png');
  const upgradedNexans = normalizePartner({ id: '100', name: 'Nexans', logo: '/assets/brands/nexans.svg' });
  assert.equal(upgradedNexans.logo, '/assets/aistudio/Group_320_c5a13b7c.png');
});

import {
  DEFAULT_SOLUTION_PROCESS_STEPS,
  INITIAL_SOLUTIONS,
  PROJECT_APPLICATIONS,
  SOLUTIONS_HERO_IMAGE,
  TECHNOLOGY_CAPABILITIES,
} from '../data/solutionsSeed.js';
import {
  isSafeAssetUrl,
  normalizeSolution,
  resolveSolutionBrands,
  resolveSolutionDocuments,
  resolveSolutionProducts,
  slugifySolution,
  validateSolutionPayload,
} from './solutions.js';
import { FALLBACK_CATALOG } from '../data/planecData.js';

test('Solutions Architecture: 3 core solutions (Data Center 7, Building 8, Factory 8 subcategories), 5 process steps, 8 capabilities, 7 applications, and cover images on disk', () => {
  const publicDir = path.resolve(import.meta.dirname, '../../public');
  assert.equal(INITIAL_SOLUTIONS.length, 3);
  assert.equal(DEFAULT_SOLUTION_PROCESS_STEPS.length, 5);
  assert.equal(TECHNOLOGY_CAPABILITIES.length, 8);
  assert.equal(PROJECT_APPLICATIONS.length, 7);

  const heroPath = path.join(publicDir, SOLUTIONS_HERO_IMAGE.replace(/^\//, ''));
  assert.ok(fs.existsSync(heroPath), `Missing Solutions hero image on disk: ${SOLUTIONS_HERO_IMAGE}`);

  const normalized = INITIAL_SOLUTIONS.map(normalizeSolution);
  const dc = normalized.find((s) => s.slug === 'data-center');
  const bld = normalized.find((s) => s.slug === 'building');
  const fac = normalized.find((s) => s.slug === 'factory');

  assert.equal(dc?.categories.length, 7);
  assert.equal(bld?.categories.length, 8);
  assert.equal(fac?.categories.length, 8);

  assert.ok((dc?.diagrams.length || 0) >= 2);
  assert.ok((bld?.diagrams.length || 0) >= 3);
  assert.ok((fac?.diagrams.length || 0) >= 1);

  for (const sol of normalized) {
    const imgPath = path.join(publicDir, sol.coverImage.replace(/^\//, ''));
    assert.ok(fs.existsSync(imgPath), `Missing solution cover image on disk: ${sol.coverImage}`);
    assert.ok(sol.seoTitle.includes('Planec'), `SEO title should include Planec for ${sol.slug}`);
  }
});

test('Solutions Resolution & Validation: zero duplicate products/brands, subcategory filtering, URL safety, and Admin validation', () => {
  const dc = normalizeSolution(INITIAL_SOLUTIONS[0]);
  const allDcProducts = resolveSolutionProducts(dc, FALLBACK_CATALOG, { limit: 24 });
  assert.ok(allDcProducts.length > 0);

  // Deduplication check
  const skuSet = new Set(allDcProducts.map((p) => p.partNumber));
  assert.equal(skuSet.size, allDcProducts.length);

  // Subcategory filtering narrows results cleanly
  const rackProducts = resolveSolutionProducts(dc, FALLBACK_CATALOG, {
    subcategorySlug: 'server-network-rack-solutions',
    limit: 24,
  });
  assert.ok(rackProducts.length > 0);
  assert.ok(rackProducts.every((p) => p.category === 'Rack Cabinet' || /rack|finen|cabinet/i.test(`${p.description} ${p.brand}`)));

  // Verified brands only (no fabricated unverified brands like DBE/Ustra)
  const dcBrands = resolveSolutionBrands(dc, INITIAL_PARTNERS);
  assert.ok(dcBrands.length >= 4);
  assert.equal(dcBrands.some((b) => /dbe|ustra/i.test(b.name)), false);

  // Documents resolution blocks unsafe javascript: URLs
  const docsWithEvil = resolveSolutionDocuments(
    {
      ...dc,
      documents: [
        ...dc.documents,
        { id: 'evil', title: 'Bad Doc', documentType: 'Datasheet', brandName: 'X', pdfUrl: 'javascript:alert(1)' },
      ],
    },
    PRODUCT_DOCUMENT_DIRECTORY,
    allDcProducts,
    20
  );
  assert.ok(docsWithEvil.length >= 4);
  assert.equal(docsWithEvil.some((d) => d.pdfUrl.startsWith('javascript:')), false);

  // Slug & URL safety + validation
  assert.equal(slugifySolution('  Smart Campus & IoT! '), 'smart-campus-iot');
  assert.equal(isSafeAssetUrl('/assets/solutions/factory-cover.jpg'), true);
  assert.equal(isSafeAssetUrl('javascript:alert(1)'), false);
  assert.equal(validateSolutionPayload({ title: '', shortDescription: '' }).valid, false);
  assert.equal(
    validateSolutionPayload({
      title: 'Campus Solutions',
      slug: 'campus-solutions',
      shortDescription: 'Integrated campus infrastructure.',
      coverImage: '/assets/solutions/building-cover.jpg',
    }).valid,
    true
  );
});

import {
  INITIAL_ABOUT_DATA,
  INITIAL_FAQ_CATEGORIES,
  INITIAL_FAQS,
  INITIAL_SAMPLE_INQUIRIES,
} from '../data/aboutSeed.js';
import {
  filterFaqs,
  filterInquiries,
  isDuplicateInquirySubmission,
  isSafeAboutUrl,
  validateContactInquiry,
} from './about.js';

test('About Us & Knowledge Base Seed: verified sections, 5 values, 8 strengths, 8 industries, 6 FAQ categories, 29 FAQs, and all images on disk', () => {
  const publicDir = path.resolve(import.meta.dirname, '../../public');

  assert.equal(INITIAL_ABOUT_DATA.profile.heroTitle, 'Connecting Technology. Empowering Businesses.');
  assert.equal(INITIAL_ABOUT_DATA.profile.foundedYear, '2016');
  assert.equal(INITIAL_ABOUT_DATA.values.length, 5);
  assert.equal(INITIAL_ABOUT_DATA.strengths.length, 8);
  assert.equal(INITIAL_ABOUT_DATA.industries.length, 8);
  assert.equal(INITIAL_ABOUT_DATA.profile.whyChoose.length, 7);
  assert.equal(INITIAL_FAQ_CATEGORIES.length, 6);
  assert.equal(INITIAL_FAQS.length, 29);

  // Verify every About & Industry image exists on disk
  const imagePaths = [
    INITIAL_ABOUT_DATA.profile.heroImage,
    INITIAL_ABOUT_DATA.profile.overviewImage,
    ...INITIAL_ABOUT_DATA.milestones.map((m) => m.imageUrl).filter(Boolean),
    ...INITIAL_ABOUT_DATA.industries.map((i) => i.imageUrl).filter(Boolean),
  ];
  for (const rel of imagePaths) {
    const full = path.join(publicDir, rel.replace(/^\//, ''));
    assert.ok(fs.existsSync(full), `Missing About/Industry asset on disk: ${rel}`);
  }

  // Zero unverified brands fabricated in FAQs
  const combinedFaqText = INITIAL_FAQS.map((f) => `${f.question} ${f.answer}`).join(' ');
  assert.equal(/\bdbe\b|\bustra\b/i.test(combinedFaqText), false);
});

test('Contact Inquiry Validation, Duplicate Guard, FAQ Filtering & Admin Inquiry Filtering', () => {
  // Reject invalid submission
  const invalid = validateContactInquiry({
    fullName: 'A',
    email: 'not-an-email',
    phone: 'abc!!!',
    subject: 'Hi',
    inquiryType: 'Invalid Type',
    message: 'short',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.subject);
  assert.ok(invalid.errors.inquiryType);
  assert.ok(invalid.errors.message);

  // Accept valid submission
  const validPayload = {
    fullName: 'Sokha Meas',
    companyName: 'Angkor Networks Co.',
    email: 'sokha@angkornet.com.kh',
    phone: '+855 12 345 678',
    subject: 'Cat6A Cabling Quotation',
    inquiryType: 'Request a Quotation',
    relatedPartNumber: 'N100.614',
    message: 'Please prepare a quotation for 20 boxes of Cat6A cable and 42U server racks.',
  };
  assert.equal(validateContactInquiry(validPayload).valid, true);

  // Duplicate submission guard within 2-minute window
  const nowMs = Date.parse('2026-12-01T10:00:00.000Z');
  const recent = [{ ...validPayload, submittedAt: '2026-12-01T09:59:15.000Z' }];
  assert.equal(isDuplicateInquirySubmission(recent, validPayload, 120000, nowMs), true);
  assert.equal(isDuplicateInquirySubmission(recent, validPayload, 10000, nowMs), false);

  // FAQ filtering by category & search
  assert.equal(filterFaqs(INITIAL_FAQS, { category: 'reseller' }).length, 4);
  assert.equal(filterFaqs(INITIAL_FAQS, { category: 'technical-docs' }).length, 4);
  assert.ok(filterFaqs(INITIAL_FAQS, { search: 'quotation' }).length >= 3);

  // Admin inquiry filtering
  assert.equal(filterInquiries(INITIAL_SAMPLE_INQUIRIES, { status: 'New' }).length, 1);
  assert.equal(filterInquiries(INITIAL_SAMPLE_INQUIRIES, { inquiryType: 'Technical Information' }).length, 1);
  assert.equal(filterInquiries(INITIAL_SAMPLE_INQUIRIES, { search: 'IGS-10020PT' }).length, 1);

  // URL safety
  assert.equal(isSafeAboutUrl('/assets/about/about-hero.jpg'), true);
  assert.equal(isSafeAboutUrl('https://www.planec.com.kh'), true);
  assert.equal(isSafeAboutUrl('javascript:alert(1)'), false);
});

import {
  getCameraPresetById,
  getModelFraming,
  resolveHardwareBrandMark,
  sphericalToCartesian,
  STUDIO_CAMERA_PRESETS,
} from './viewer3DConfig.js';
import { buildHardwareGroup } from './hardware3D.js';

test('3D Hardware Studio: 5 turnaround presets, multi-part Dome/Bullet/PTZ assemblies, explode offsets & modelType preservation', () => {
  // All 5 required turnaround camera presets exist (Front, Side 90°, Rear 180°, Side 270°, Top)
  const ids = STUDIO_CAMERA_PRESETS.map((p) => p.id);
  for (const id of ['front', 'side90', 'rear180', 'side270', 'top']) {
    assert.ok(ids.includes(id), `Missing turnaround preset ${id}`);
  }

  // Front faces +Z, Rear 180° faces -Z, Side 90° faces +X, Side 270° faces -X, Top sits high on +Y
  const frontPos = sphericalToCartesian(
    getCameraPresetById('front').azimuth,
    getCameraPresetById('front').polar,
    4.5
  );
  const rearPos = sphericalToCartesian(
    getCameraPresetById('rear180').azimuth,
    getCameraPresetById('rear180').polar,
    4.5
  );
  const side90Pos = sphericalToCartesian(
    getCameraPresetById('side90').azimuth,
    getCameraPresetById('side90').polar,
    4.5
  );
  const side270Pos = sphericalToCartesian(
    getCameraPresetById('side270').azimuth,
    getCameraPresetById('side270').polar,
    4.5
  );
  const topPos = sphericalToCartesian(
    getCameraPresetById('top').azimuth,
    getCameraPresetById('top').polar,
    4.5
  );

  assert.ok(frontPos.z > 4.0 && Math.abs(frontPos.x) < 0.01);
  assert.ok(rearPos.z < -4.0 && Math.abs(rearPos.x) < 0.01);
  assert.ok(side90Pos.x > 4.0 && Math.abs(side90Pos.z) < 0.01);
  assert.ok(side270Pos.x < -4.0 && Math.abs(side270Pos.z) < 0.01);
  assert.ok(topPos.y > 4.3);

  // Brand mark resolves Tyco | Illustra authentically
  const tycoMark = resolveHardwareBrandMark(
    { brand: 'TYCO', partNumber: 'ISV-V05M023S-N' },
    'camera-dome'
  );
  assert.equal(tycoMark.isTyco, true);
  assert.equal(tycoMark.primary, 'tyco');
  assert.equal(tycoMark.secondary, 'Illustra');

  // Framing defaults dome camera to front turnaround view
  assert.equal(getModelFraming('camera-dome').defaultPreset, 'front');

  // Multi-part procedural Dome Camera has >= 15 meshes and 3+ explodable sub-assemblies
  const dome = buildHardwareGroup('camera-dome', {
    isSoftwareGl: true,
    product: { brand: 'TYCO', partNumber: 'ISV-V05M023S-N' },
  });
  let meshCount = 0;
  let explodableCount = 0;
  dome.traverse((obj) => {
    if (obj.isMesh) meshCount += 1;
    if (obj.userData?.explodedOffset) explodableCount += 1;
  });
  assert.ok(meshCount >= 18, `Expected rich composite dome geometry, got ${meshCount} meshes`);
  assert.ok(explodableCount >= 3, `Expected >= 3 explodable sub-assemblies, got ${explodableCount}`);

  // Bullet, PTZ, and NVR models build cleanly as composite multi-part groups
  for (const modelType of ['camera-bullet', 'camera-ptz', 'nvr-recorder']) {
    const grp = buildHardwareGroup(modelType, { isSoftwareGl: true });
    let count = 0;
    grp.traverse((o) => {
      if (o.isMesh) count += 1;
    });
    assert.ok(count >= 5, `Expected multi-part ${modelType}, got ${count} meshes`);
  }

  // normalizeProduct preserves raw.modelType from catalog JSON
  const normalizedNvr = normalizeProduct({
    partNumber: 'HVM-HA3082S16',
    description: 'All-In-One FusionHub',
    brand: 'TYCO',
    modelType: 'nvr-recorder',
    listPrice: 7146,
  });
  assert.equal(normalizedNvr.model3DType, 'nvr-recorder');
});

import {
  buildMinimalValidGlbBuffer,
  computeMediaCoverageSummary,
  filterMediaProducts,
  formatMediaFileSize,
  isSafeModel3DUrl,
  MAX_3D_MODEL_BYTES,
  PROCEDURAL_3D_MODEL_OPTIONS,
  validate3DModelBuffer,
  validate3DModelFile,
} from './media3D.js';

test('Admin & Staff Image & 3D Upload: .glb/.gltf validation, binary header checks, URL safety, KPIs & normalization', () => {
  // File extension & size validation
  assert.equal(validate3DModelFile({ name: 'dome-camera.glb', type: 'model/gltf-binary', size: 12000 }).ok, true);
  assert.equal(validate3DModelFile({ name: 'switch.gltf', type: 'model/gltf+json', size: 4200 }).ok, true);
  assert.equal(validate3DModelFile({ name: 'payload.exe', type: 'application/octet-stream', size: 1000 }).ok, false);
  assert.equal(validate3DModelFile({ name: 'empty.glb', type: 'model/gltf-binary', size: 0 }).ok, false);
  assert.equal(
    validate3DModelFile({ name: 'huge.glb', type: 'model/gltf-binary', size: MAX_3D_MODEL_BYTES + 1 }).ok,
    false
  );

  // Binary GLB magic header & JSON .gltf validation
  const validGlb = buildMinimalValidGlbBuffer();
  assert.equal(validate3DModelBuffer(validGlb, 'camera.glb').ok, true);

  const spoofedGlb = new TextEncoder().encode('NOT_A_GLB_FILE_PAYLOAD').buffer;
  assert.equal(validate3DModelBuffer(spoofedGlb, 'fake.glb').ok, false);

  const validGltf = new TextEncoder().encode(JSON.stringify({ asset: { version: '2.0' }, scenes: [] })).buffer;
  assert.equal(validate3DModelBuffer(validGltf, 'scene.gltf').ok, true);

  const invalidGltf = new TextEncoder().encode('{"hello":"world"}').buffer;
  assert.equal(validate3DModelBuffer(invalidGltf, 'broken.gltf').ok, false);

  // URL sanitization blocks unsafe schemes
  assert.equal(isSafeModel3DUrl('/storage/products/models/dome.glb'), true);
  assert.equal(isSafeModel3DUrl('https://cdn.planec.com.kh/models/dome.glb'), true);
  assert.equal(isSafeModel3DUrl('idb-3d://ISV-V05M023S-N'), true);
  assert.equal(isSafeModel3DUrl('javascript:alert(1)'), false);
  assert.equal(isSafeModel3DUrl('//evil.example/a.glb'), false);
  assert.equal(isSafeModel3DUrl('data:text/html,<script>alert(1)</script>'), false);

  // Friendly formatting & procedural presets
  assert.equal(formatMediaFileSize(1536), '1.5 KB');
  assert.ok(PROCEDURAL_3D_MODEL_OPTIONS.length >= 15);

  // Media KPIs & filtering
  const sampleProducts = [
    normalizeProduct({
      partNumber: 'ISV-V05M023S-N',
      description: '5MP Motorized V/F Dome',
      brand: 'TYCO',
      category: 'Network Security & Access Control',
      image: '/assets/aistudio/image_6425f8bc.png',
      model_3d_url: 'idb-3d://ISV-V05M023S-N',
      model_3d_name: 'tyco-dome.glb',
      model_3d_size: 84200,
      has_3d: true,
    }),
    normalizeProduct({
      partNumber: 'N100.614',
      description: 'Cat6 Cable Box',
      brand: 'Nexans',
      category: 'Structured Cabling Systems',
      image: '/assets/catalog/cabling.jpg',
      has_3d: true,
    }),
    normalizeProduct({
      partNumber: 'OFF-001',
      description: 'Disabled 3D Item',
      brand: 'PLANEC',
      category: 'Network Rack',
      image: '/assets/catalog/rack.jpg',
      has_3d: false,
    }),
  ];

  assert.equal(sampleProducts[0].model3DUrl, 'idb-3d://ISV-V05M023S-N');
  assert.equal(sampleProducts[0].model3DName, 'tyco-dome.glb');
  assert.equal(sampleProducts[0].model3DSize, 84200);

  const summary = computeMediaCoverageSummary(sampleProducts);
  assert.equal(summary.totalSkus, 3);
  assert.equal(summary.customImagesCount, 1);
  assert.equal(summary.custom3DCount, 1);
  assert.equal(summary.enabled3DCount, 2);
  assert.equal(summary.disabled3DCount, 1);

  assert.equal(filterMediaProducts(sampleProducts, { mediaFilter: 'custom_3d' }).length, 1);
  assert.equal(filterMediaProducts(sampleProducts, { mediaFilter: 'procedural_only' }).length, 1);
  assert.equal(filterMediaProducts(sampleProducts, { mediaFilter: 'disabled_3d' }).length, 1);
  assert.equal(filterMediaProducts(sampleProducts, { search: 'tyco-dome.glb' }).length, 1);
});

test('Cart Delivery Map: coordinate validation, OpenStreetMap embed URL, Google Maps URL & Cambodia lookup', async () => {
  const {
    buildGoogleMapsUrl,
    buildOsmEmbedUrl,
    computeOsmBoundingBox,
    formatDeliveryAddressWithCoords,
    matchLocalCambodiaLocation,
    parseCoordinates,
  } = await import('./deliveryMap.js');

  assert.equal(parseCoordinates('', '').ok, false);
  assert.equal(parseCoordinates('abc', '104.9').ok, false);
  assert.equal(parseCoordinates('95', '104.9').ok, false);
  assert.equal(parseCoordinates('11.55', '200').ok, false);

  const valid = parseCoordinates('11.5564', '104.9282');
  assert.equal(valid.ok, true);
  assert.equal(valid.lat, 11.5564);
  assert.equal(valid.lng, 104.9282);

  const box = computeOsmBoundingBox(11.5564, 104.9282, 14);
  assert.ok(box.minLat < 11.5564 && box.maxLat > 11.5564);
  assert.ok(box.minLng < 104.9282 && box.maxLng > 104.9282);

  const osmUrl = buildOsmEmbedUrl(11.5564, 104.9282, 14);
  assert.ok(osmUrl.startsWith('https://www.openstreetmap.org/export/embed.html?bbox='));
  assert.ok(osmUrl.includes('marker=11.5564%2C104.9282'));

  const gmaps = buildGoogleMapsUrl(11.5564, 104.9282);
  assert.ok(gmaps.startsWith('https://www.google.com/maps/search/?api=1&query='));
  assert.ok(gmaps.includes('11.556400'));

  const dangkao = matchLocalCambodiaLocation('#B28, Chamkadong, Dangkao, Phnom Penh');
  assert.ok(dangkao && dangkao.lat > 11.4 && dangkao.lng > 104.8);

  const coordSearch = matchLocalCambodiaLocation('11.5600, 104.9100');
  assert.equal(coordSearch?.lat, 11.56);
  assert.equal(coordSearch?.lng, 104.91);

  const formatted = formatDeliveryAddressWithCoords('#B28, Chamkadong', 11.5067, 104.8878);
  assert.equal(formatted, '#B28, Chamkadong (GPS: 11.50670, 104.88780)');
  assert.equal(formatDeliveryAddressWithCoords(formatted, 11.5067, 104.8878), formatted);
});

test('Quotation Enhancements: editable PLANEC company address, Customer ID by User ID, reverse-geocode helpers & PDF filename', async () => {
  const { formatCustomerIdCode } = await import('./quotation.js');
  const {
    DEFAULT_COMPANY_QUOTATION_ADDRESS,
    getCompanyQuotationAddress,
    resetCompanyQuotationAddress,
    saveCompanyQuotationAddress,
  } = await import('./companySettings.js');
  const {
    findNearestCambodiaLocation,
    formatReverseGeocodedLabel,
    isQuotaExceededError,
  } = await import('./deliveryMap.js');
  const {
    buildQuotationPdfFilename,
    resolveQuotationCustomerDisplay,
  } = await import('./quotationPdfExport.js');

  // 1. Default PLANEC company quotation address replaces old Chamkarmon address & supports save/reset
  assert.ok(DEFAULT_COMPANY_QUOTATION_ADDRESS.includes('#B28, Chamkadong'));
  assert.equal(DEFAULT_COMPANY_QUOTATION_ADDRESS.includes('Tumnubtek'), false);

  const memStore = createMemoryStorage();
  assert.equal(getCompanyQuotationAddress(memStore), DEFAULT_COMPANY_QUOTATION_ADDRESS);
  const customAddr = saveCompanyQuotationAddress('#99, Russian Blvd, Khan Sen Sok, Phnom Penh', memStore);
  assert.equal(customAddr, '#99, Russian Blvd, Khan Sen Sok, Phnom Penh');
  assert.equal(getCompanyQuotationAddress(memStore), '#99, Russian Blvd, Khan Sen Sok, Phnom Penh');
  resetCompanyQuotationAddress(memStore);
  assert.equal(getCompanyQuotationAddress(memStore), DEFAULT_COMPANY_QUOTATION_ADDRESS);

  // 2. Customer ID strictly derives from User ID
  assert.equal(formatCustomerIdCode(6, 'QT-2026-000203'), '00000006');
  assert.equal(formatCustomerIdCode('usr_42', 'QT-2026-000999'), '00000042');
  assert.equal(formatCustomerIdCode('CUST-77', 'QT-2026-000999'), '00000077');
  assert.equal(formatCustomerIdCode('PLN-VIP', 'QT-2026-000999'), 'PLN-VIP');
  assert.equal(formatCustomerIdCode('guest', 'QT-2026-000203'), 'GUEST-000203');
  assert.equal(formatCustomerIdCode('', ''), 'GUEST');

  // 3. Reverse-geocoding & quota error detection helpers
  const nearSenSok = findNearestCambodiaLocation(11.573039, 104.857807);
  assert.ok(nearSenSok && /Sen Sok/i.test(nearSenSok.label));
  assert.equal(
    formatReverseGeocodedLabel({
      house_number: '#B28',
      road: 'Chamkadong St',
      suburb: 'Sangkat Dangkao',
      city: 'Phnom Penh',
      country: 'Cambodia',
    }),
    '#B28 Chamkadong St, Sangkat Dangkao, Phnom Penh, Cambodia'
  );
  assert.equal(isQuotaExceededError({ status: 'OVER_QUERY_LIMIT' }), true);
  assert.equal(isQuotaExceededError({}, 429), true);
  assert.equal(isQuotaExceededError(new Error('OverQuotaMapError detected')), true);
  assert.equal(isQuotaExceededError({ status: 'OK' }, 200), false);

  // 4. PDF Export filename & customer display helpers
  assert.equal(buildQuotationPdfFilename({ id: 'QT-2026-000203' }), 'PLANEC-Quotation-QT-2026-000203.pdf');
  assert.equal(
    resolveQuotationCustomerDisplay({ customerName: 'Vakhim Krean', company: 'Vakhim Krean' }),
    'Vakhim Krean'
  );
  assert.equal(
    resolveQuotationCustomerDisplay({ customerName: 'Vakhim Krean', company: 'PLANEC Partner' }),
    'PLANEC Partner (Vakhim Krean)'
  );
});

test('Checkout Company Self-Completion & Smart Geolocation Fallback: N-user blank default, Google Maps URL parsing & IP/API fallback', async () => {
  const {
    detectDeviceLocationFallback,
    parseGoogleMapsUrlOrCoords,
    resolveDefaultCompanyValue,
  } = await import('./deliveryMap.js');

  // 1. Users without a saved company get an empty field (never auto-filled with full name or PLANEC)
  assert.equal(resolveDefaultCompanyValue({ id: 6, name: 'Vakhim Krean', company: '' }), '');
  assert.equal(resolveDefaultCompanyValue(null), '');
  assert.equal(resolveDefaultCompanyValue({ id: 7, name: 'Sokha Dara', company: 'Angkor Fiber Systems' }), 'Angkor Fiber Systems');

  // 2. Google Maps URL & coordinate extraction
  assert.deepEqual(parseGoogleMapsUrlOrCoords('11.573039, 104.857807'), { lat: 11.573039, lng: 104.857807 });
  assert.deepEqual(
    parseGoogleMapsUrlOrCoords('https://www.google.com/maps/@11.5564,104.9282,17z'),
    { lat: 11.5564, lng: 104.9282 }
  );
  assert.deepEqual(
    parseGoogleMapsUrlOrCoords('https://www.google.com/maps/search/?api=1&query=11.506700%2C104.887800'),
    { lat: 11.5067, lng: 104.8878 }
  );
  assert.deepEqual(
    parseGoogleMapsUrlOrCoords('https://www.google.com/maps/place/AEON/@11.5,104.8,15z/data=!3m1!4b1!4m6!3d11.5999!4d104.8855'),
    { lat: 11.5999, lng: 104.8855 }
  );
  assert.equal(parseGoogleMapsUrlOrCoords('BKK1 Phnom Penh'), null);

  // 3. Geolocation fallback resolves browser IP first, then falls back to /api/maps/geolocate
  const ipMockFetch = async (url) => {
    if (String(url).includes('ipwho.is')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({ success: true, latitude: 11.5564, longitude: 104.9282, city: 'Phnom Penh', country: 'Cambodia' }),
      };
    }
    return { ok: false, status: 500, json: async () => ({}) };
  };
  const fromIp = await detectDeviceLocationFallback(ipMockFetch);
  assert.equal(fromIp.ok, true);
  assert.equal(fromIp.lat, 11.5564);
  assert.equal(fromIp.lng, 104.9282);
  assert.equal(fromIp.source, 'browser_ip');

  const serverFallbackFetch = async (url) => {
    if (String(url) === '/api/maps/geolocate') {
      return {
        ok: true,
        status: 200,
        json: async () => ({ ok: true, lat: 11.573039, lng: 104.857807, source: 'google_geolocation' }),
      };
    }
    throw new Error('blocked');
  };
  const fromServer = await detectDeviceLocationFallback(serverFallbackFetch);
  assert.equal(fromServer.ok, true);
  assert.equal(fromServer.lat, 11.573039);
  assert.equal(fromServer.source, 'google_geolocation');

  const offlineFetch = async () => {
    throw new Error('offline');
  };
  const offlineRes = await detectDeviceLocationFallback(offlineFetch);
  assert.equal(offlineRes.ok, false);
});

test('Cambodia Structured Location Display: formats Phum, Sangkat, Khan, City, Postcode, Cambodia and strips Plus Codes', async () => {
  const {
    DEFAULT_DELIVERY_ADDRESS,
    formatReverseGeocodedLabel,
    isCambodiaCoordinates,
    isStructuredCambodiaAddress,
    stripPlusCodeFromAddress,
  } = await import('./deliveryMap.js');

  assert.equal(
    DEFAULT_DELIVERY_ADDRESS,
    'Phum Thmey, Sangkat Dangkao, Khan Dangkao, Phnom Penh, 120501, Cambodia'
  );

  // Exact Dangkao administrative format matching user request
  assert.equal(
    formatReverseGeocodedLabel({
      road: 'Prey Sar Road',
      hamlet: 'Phum Thmey',
      village: 'Sangkat Dangkao',
      town: 'Khan Dangkao',
      state: 'Phnom Penh',
      postcode: '120501',
      country: 'Cambodia',
      country_code: 'kh',
    }),
    'Phum Thmey, Sangkat Dangkao, Khan Dangkao, Phnom Penh, 120501, Cambodia'
  );

  // Exact Sen Sok administrative format
  assert.equal(
    formatReverseGeocodedLabel({
      hamlet: 'Phum Dei Thmei',
      village: 'Sangkat Kouk Khleang',
      town: 'Khan Sen Sok',
      state: 'Phnom Penh',
      postcode: '120806',
      country: 'Cambodia',
      country_code: 'kh',
    }),
    'Phum Dei Thmei, Sangkat Kouk Khleang, Khan Sen Sok, Phnom Penh, 120806, Cambodia'
  );

  // Plus Code stripping & structured validation
  assert.equal(
    stripPlusCodeFromAddress('HVF5+824, Street 72P, Phnom Penh, Cambodia'),
    'Street 72P, Phnom Penh, Cambodia'
  );
  assert.equal(
    isStructuredCambodiaAddress('Phum Thmey, Sangkat Dangkao, Khan Dangkao, Phnom Penh, 120501, Cambodia'),
    true
  );
  assert.equal(
    isStructuredCambodiaAddress('HVF5+824, Street 72P, Phnom Penh, Cambodia'),
    false
  );
  assert.equal(isCambodiaCoordinates(11.5067, 104.8878), true);
  assert.equal(isCambodiaCoordinates(35.6895, 139.6917), false);
});

test('Cross-Page Inquiry Routing: Partnership, Solution Consultation, and Event forms pass validation with phone or @telegram handle', () => {
  const partnerPayload = {
    fullName: 'Sok Dara',
    companyName: 'Royal Trust Telecom Co., Ltd',
    email: 'procurement@royaltrust.com.kh',
    phone: '@sokdara_procurement',
    subject: 'Partner Application: Royal Trust Telecom Co., Ltd',
    inquiryType: 'Business Partnership',
    message: 'Reseller / Partner application for Royal Trust Telecom Co., Ltd. Selected brand channels: Nexans, Siemon.',
  };
  assert.equal(validateContactInquiry(partnerPayload).valid, true);

  const consultPayload = {
    fullName: 'Vicheka Lim',
    companyName: 'Phnom Penh Tower',
    email: 'vicheka@pptower.com.kh',
    phone: '@vicheka_it',
    subject: 'Solution Inquiry: Data Center Solutions',
    inquiryType: 'Project Consultation',
    message: 'We need a 24-rack Tier III data center cabling and containment bill of materials.',
  };
  assert.equal(validateContactInquiry(consultPayload).valid, true);

  const badHandle = validateContactInquiry({ ...consultPayload, phone: '@ab' });
  assert.equal(badHandle.valid, false);
  assert.ok(badHandle.errors.phone);
});

test('Telegram Bot Management: 3-destination routing matrix, status badges, chat ID masking, log filtering, idempotency & zero frontend token exposure', async () => {
  const {
    TELEGRAM_BOT_NAME,
    TELEGRAM_BOT_USERNAME,
    buildCheckoutIdempotencyKey,
    createPreviewTelegramState,
    filterTelegramLogs,
    getStatusBadgeMeta,
    maskChatId,
    resolveRoutingDestinations,
  } = await import('./telegramAdmin.js');

  assert.equal(TELEGRAM_BOT_NAME, 'PLANEC_Bot');
  assert.equal(TELEGRAM_BOT_USERNAME, '@PLANEC_Cambodia_Bot');

  // 1. Exact 3-destination routing rules
  assert.deepEqual(resolveRoutingDestinations('reseller'), ['internal', 'reseller']);
  assert.deepEqual(resolveRoutingDestinations('RESLLER'), ['internal', 'reseller']);
  assert.deepEqual(resolveRoutingDestinations('nuser'), ['internal', 'nuser']);
  assert.deepEqual(resolveRoutingDestinations('N-user'), ['internal', 'nuser']);
  assert.deepEqual(resolveRoutingDestinations('unknown'), ['internal']);
  assert.deepEqual(resolveRoutingDestinations(''), ['internal']);

  // 2. Chat ID masking
  assert.equal(maskChatId('-5391437207'), '*******7207');
  assert.equal(maskChatId(''), '');

  // 3. Status badges cover all required diagnostic states
  assert.equal(getStatusBadgeMeta('CONNECTED').label, 'CONNECTED');
  assert.equal(getStatusBadgeMeta('DISCONNECTED').label, 'DISCONNECTED');
  assert.equal(getStatusBadgeMeta('CONFIGURATION ERROR').label, 'CONFIGURATION ERROR');
  assert.equal(getStatusBadgeMeta('sent').label, 'MESSAGE SENT');
  assert.equal(getStatusBadgeMeta('failed').label, 'MESSAGE FAILED');
  assert.equal(getStatusBadgeMeta('pending').label, 'PENDING');

  // 4. Preview state & log search/filtering
  const preview = createPreviewTelegramState();
  assert.equal(preview.status.groups.length, 3);
  assert.equal(preview.status.groups[0].destination, 'internal');
  assert.equal(preview.status.groups[0].chat_id_masked, '*******7207');
  assert.equal(filterTelegramLogs(preview.logs, { destination: 'reseller' }).length, 1);
  assert.equal(filterTelegramLogs(preview.logs, { status: 'failed' }).length, 1);
  assert.equal(filterTelegramLogs(preview.logs, { search: 'PLO-20261204-44' }).length, 1);

  // 5. Checkout idempotency key is deterministic for duplicate clicks & changes on cart edit
  const items = [{ partNumber: 'N100.614', qty: 2 }];
  const cust = { phone: '+855 12 333 444', email: 'buyer@example.com' };
  const keyA = buildCheckoutIdempotencyKey(items, cust, 'nonce1');
  const keyB = buildCheckoutIdempotencyKey(items, cust, 'nonce1');
  const keyC = buildCheckoutIdempotencyKey([{ partNumber: 'N100.614', qty: 3 }], cust, 'nonce1');
  assert.equal(keyA, keyB);
  assert.notEqual(keyA, keyC);

  // 6. Security check: never embed a Telegram bot token in Frontend source files
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const frontendSrcRoot = path.resolve(__dirname, '..');
  const tgComponent = fs.readFileSync(path.join(frontendSrcRoot, 'components/TelegramNotificationManagement.vue'), 'utf8');
  const apiJs = fs.readFileSync(path.join(frontendSrcRoot, 'services/api.js'), 'utf8');
  assert.equal(/api\.telegram\.org\/bot\d+:/i.test(tgComponent + apiJs), false);
});

test('Shop Spreadsheet Import (.xlsx & .csv): round-trip Export Shop (.xlsx), DEFLATE sharedStrings Excel save, offline sale stock diff & validation', async () => {
  const zlib = await import('node:zlib');
  const { buildCatalogReportConfig, buildStyledXlsxBytes } = await import('./styledSpreadsheetExport.js');
  const { parseShopSpreadsheetFile } = await import('./shopSpreadsheetImport.js');

  const existing = FALLBACK_CATALOG.slice(0, 4).map((p, idx) => ({
    ...p,
    stockQty: [25, 10, 8, 15][idx],
    availability: idx === 3 ? 'In Stock (Phnom Penh)' : idx === 0 ? 'Last 25 box' : 'In Stock',
    listPrice: [120, 45.5, 299, 80][idx],
    resellerPrice: [96, 36, 240, 64][idx],
  }));

  // 1. Round-trip PLANEC Export Shop (.xlsx) with offline sale stock deductions & price edits
  const editedForExport = existing.map((p, idx) => {
    if (idx === 0) return { ...p, stockQty: 20 }; // Sold 5 units offline
    if (idx === 1) return { ...p, stockQty: 0, listPrice: 49.0 }; // Sold out offline + price update
    if (idx === 2) return { ...p, stockQty: 3 }; // Dropped to Low Stock
    return p; // Unchanged
  });
  const exportedXlsx = buildStyledXlsxBytes(buildCatalogReportConfig(editedForExport));
  const roundTripPlan = await parseShopSpreadsheetFile(exportedXlsx, 'PLANEC_Shop_Inventory.xlsx', existing);

  assert.equal(roundTripPlan.totalDataRows, 4);
  assert.equal(roundTripPlan.summary.updateCount, 3);
  assert.equal(roundTripPlan.unchangedCount, 1);
  assert.equal(roundTripPlan.unmatchedRows.length, 0);
  assert.equal(roundTripPlan.invalidRows.length, 0);
  assert.equal(roundTripPlan.summary.netStockDelta, -20); // -5 + -10 + -5 = -20

  const firstUpd = roundTripPlan.matchedUpdates.find((u) => u.partNumber === existing[0].partNumber);
  assert.equal(firstUpd?.patch.stock_qty, 20);
  assert.equal(firstUpd?.stockDelta, -5);

  const soldOutUpd = roundTripPlan.matchedUpdates.find((u) => u.partNumber === existing[1].partNumber);
  assert.equal(soldOutUpd?.patch.stock_qty, 0);
  assert.equal(soldOutUpd?.patch.availability, 'Out of Stock');
  assert.equal(soldOutUpd?.patch.list_price, 49);

  const lowStockUpd = roundTripPlan.matchedUpdates.find((u) => u.partNumber === existing[2].partNumber);
  assert.equal(lowStockUpd?.patch.stock_qty, 3);
  assert.equal(lowStockUpd?.patch.availability, 'Low Stock');

  // 2. Microsoft Excel re-saved DEFLATE-compressed .xlsx using xl/sharedStrings.xml
  const sharedStringsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="5" uniqueCount="5">
  <si><t>Part Number</t></si>
  <si><t>Stock Qty</t></si>
  <si><t>List Price (USD)</t></si>
  <si><t>${existing[0].partNumber}</t></si>
  <si><t>${existing[3].partNumber}</t></si>
</sst>`;
  const sheetXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>
    <row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c><c r="C1" t="s"><v>2</v></c></row>
    <row r="2"><c r="A2" t="s"><v>3</v></c><c r="B2"><v>18</v></c><c r="C2"><v>125.5</v></c></row>
    <row r="3"><c r="A3" t="s"><v>4</v></c><c r="B3"><v>15</v></c><c r="C3"><v>80</v></c></row>
  </sheetData>
</worksheet>`;

  function buildDeflateZip(fileEntries) {
    const encoder = new TextEncoder();
    const locals = [];
    const centrals = [];
    let offset = 0;

    for (const { name, content } of fileEntries) {
      const nameBytes = encoder.encode(name);
      const rawBytes = encoder.encode(content);
      const deflated = zlib.deflateRawSync(rawBytes);

      const local = new Uint8Array(30 + nameBytes.length + deflated.length);
      const lv = new DataView(local.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(8, 8, true); // DEFLATE
      lv.setUint32(18, deflated.length, true);
      lv.setUint32(22, rawBytes.length, true);
      lv.setUint16(26, nameBytes.length, true);
      local.set(nameBytes, 30);
      local.set(deflated, 30 + nameBytes.length);
      locals.push(local);

      const central = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(central.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(10, 8, true); // DEFLATE
      cv.setUint32(20, deflated.length, true);
      cv.setUint32(24, rawBytes.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint32(42, offset, true);
      central.set(nameBytes, 46);
      centrals.push(central);
      offset += local.length;
    }

    const centralSize = centrals.reduce((s, c) => s + c.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, fileEntries.length, true);
    ev.setUint16(10, fileEntries.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);

    const out = new Uint8Array(offset + centralSize + 22);
    let pos = 0;
    for (const part of [...locals, ...centrals, eocd]) {
      out.set(part, pos);
      pos += part.length;
    }
    return out;
  }

  const deflateXlsx = buildDeflateZip([
    { name: 'xl/sharedStrings.xml', content: sharedStringsXml },
    { name: 'xl/worksheets/sheet1.xml', content: sheetXml },
  ]);
  const excelPlan = await parseShopSpreadsheetFile(deflateXlsx, 'excel-resaved.xlsx', existing);
  assert.equal(excelPlan.summary.updateCount, 1);
  assert.equal(excelPlan.unchangedCount, 1);
  assert.equal(excelPlan.matchedUpdates[0].patch.stock_qty, 18);
  assert.equal(excelPlan.matchedUpdates[0].patch.list_price, 125.5);

  // 3. CSV import validation: invalid negative stock, unknown SKU, and skipped CATALOG TOTAL row
  const csvText = [
    'PLANEC CO., LTD. — SHOP EXPORT',
    'Part Number,Stock Qty,List Price (USD),Reseller Price (USD)',
    `${existing[0].partNumber},14,$115.00,$92.00`,
    `${existing[1].partNumber},-5,45.5,36`,
    'UNKNOWN-SKU-999,10,50,40',
    'CATALOG TOTAL (4 SKUs),58,544.5,436',
  ].join('\n');
  const csvPlan = await parseShopSpreadsheetFile(new TextEncoder().encode(csvText), 'shop-edit.csv', existing);
  assert.equal(csvPlan.summary.updateCount, 1);
  assert.equal(csvPlan.invalidRows.length, 1);
  assert.equal(csvPlan.unmatchedRows.length, 1);
  assert.equal(csvPlan.matchedUpdates[0].patch.reseller_price, 92);

  // 4. Reject legacy binary .xls cleanly
  const fakeOle2 = new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0, 0, 0, 0]);
  await assert.rejects(() => parseShopSpreadsheetFile(fakeOle2, 'legacy.xls', existing), /Legacy \.xls format/i);

  // 5. Verify CartDrawer Step 2 uses "Submit Request" & AppHeader mobile drawer has no duplicate profile strip
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const frontendSrcRoot = path.resolve(__dirname, '..');
  const cartDrawerSrc = fs.readFileSync(path.join(frontendSrcRoot, 'components/CartDrawer.vue'), 'utf8');
  assert.equal(cartDrawerSrc.includes("ui.tx('Submit Request'"), true);
  assert.equal(cartDrawerSrc.includes("ui.tx('Submit Quotation'"), false);

  const headerSrc = fs.readFileSync(path.join(frontendSrcRoot, 'components/AppHeader.vue'), 'utf8');
  assert.equal(headerSrc.includes('Account / Sign-in Strip inside Mobile Drawer'), false);
});

test('About Us Streamlined Structure: unified Overview (combined Company Overview & Our Story), keeps Our Values & Our Strengths, removes Vision & Mission, Brands & Partners, Industries We Serve, Why Choose PLANEC', () => {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const frontendSrcRoot = path.resolve(__dirname, '..');
  const headerSrc = fs.readFileSync(path.join(frontendSrcRoot, 'components/AppHeader.vue'), 'utf8');
  const aboutPageSrc = fs.readFileSync(path.join(frontendSrcRoot, 'pages/AboutUsPage.vue'), 'utf8');

  // Header ABOUT US dropdown checks
  const dropdownMatch = headerSrc.match(/const aboutDropdownItems = \[([\s\S]*?)\];/);
  assert.ok(dropdownMatch, 'aboutDropdownItems should exist in AppHeader.vue');
  const dropdownBlock = dropdownMatch[1];
  assert.equal(dropdownBlock.includes("en: 'Overview'"), true);
  assert.equal(dropdownBlock.includes('Our Values'), true);
  assert.equal(dropdownBlock.includes('Our Strengths'), true);
  for (const removed of ['Company Overview', 'Our Story', 'Vision & Mission', 'Brands & Partners', 'Industries We Serve', 'Why Choose PLANEC']) {
    assert.equal(dropdownBlock.includes(removed), false, `Dropdown should not contain ${removed}`);
  }

  // AboutUsPage.vue section checks (sticky anchor bar removed cleanly)
  assert.equal(aboutPageSrc.includes('aria-label="About Us sections"'), false);
  assert.equal(aboutPageSrc.includes('data-testid="about-overview"'), true);
  assert.equal(aboutPageSrc.includes("ui.tx('Overview'"), true);
  assert.equal(aboutPageSrc.includes('data-testid="about-values"'), true);
  assert.equal(aboutPageSrc.includes('data-testid="about-strengths"'), true);
  for (const removedTestId of ['about-story', 'about-vision-mission', 'about-brands', 'about-industries', 'about-why-planec']) {
    assert.equal(aboutPageSrc.includes(`data-testid="${removedTestId}"`), false, `AboutUsPage should not render ${removedTestId}`);
  }

  // SolutionsPage.vue section checks (Industry Coverage & Authorized Distributor strip removed cleanly)
  const solutionsPageSrc = fs.readFileSync(path.join(frontendSrcRoot, 'pages/SolutionsPage.vue'), 'utf8');
  assert.equal(solutionsPageSrc.includes('Industries & Project Applications'), false);
  assert.equal(solutionsPageSrc.includes('AuthorizedDistributorStrip'), false);

  // Responsive laptop logo used across mobile, tablet, and desktop (no separate icon-only mobile swap)
  assert.equal(headerSrc.includes('planec-mobile-logo'), false);
  assert.equal(headerSrc.includes('data-testid="header-brand-logo-light"'), true);
  assert.equal(headerSrc.includes('data-testid="header-brand-logo-dark"'), true);

  // Zero dead /about#brands links in aboutSeed.js
  const aboutSeedSrc = fs.readFileSync(path.join(frontendSrcRoot, 'data/aboutSeed.js'), 'utf8');
  assert.equal(aboutSeedSrc.includes('/about#brands'), false);
});

test('System-Wide Reliability: persistent local Telegram routing, reset sync, guest history & dark-mode partner modal', async () => {
  const {
    buildLocalTelegramState,
    clearLocalTelegramLogs,
    loadLocalTelegramLogs,
    recordLocalTelegramNotification,
  } = await import('./telegramAdmin.js');

  const store = createMemoryStorage();
  const initial = buildLocalTelegramState(store);
  assert.equal(initial.status.connection_status, 'CONNECTED');
  assert.equal(initial.status.groups.length, 3);
  assert.equal(initial.status.groups.every((g) => g.configured && g.status === 'CONFIGURED'), true);
  assert.equal(initial.status.stats.total, 0);

  // Record a Reseller quotation -> routes to internal + reseller
  recordLocalTelegramNotification(
    {
      orderNumber: 'QT-2026-000501',
      customerType: 'reseller',
      customerName: 'Partner Integrator',
      companyName: 'Angkor Fiber Co.',
      total: 420.5,
    },
    store
  );
  const afterReseller = buildLocalTelegramState(store);
  assert.equal(afterReseller.status.stats.total, 2);
  assert.equal(afterReseller.status.stats.sent, 2);
  assert.equal(afterReseller.status.groups.find((g) => g.destination === 'internal')?.sent_count, 1);
  assert.equal(afterReseller.status.groups.find((g) => g.destination === 'reseller')?.sent_count, 1);
  assert.equal(afterReseller.status.groups.find((g) => g.destination === 'nuser')?.sent_count, 0);

  // Record an N-user quotation -> routes to internal + nuser
  recordLocalTelegramNotification(
    {
      orderNumber: 'QT-2026-000502',
      customerType: 'nuser',
      customerName: 'Guest Client',
      total: 181.17,
    },
    store
  );
  const afterNuser = buildLocalTelegramState(store);
  assert.equal(afterNuser.status.stats.total, 4);
  assert.equal(afterNuser.status.groups.find((g) => g.destination === 'internal')?.sent_count, 2);
  assert.equal(afterNuser.status.groups.find((g) => g.destination === 'nuser')?.sent_count, 1);

  // Reset clears local Telegram logs cleanly back to 0
  clearLocalTelegramLogs(store);
  assert.equal(loadLocalTelegramLogs(store).length, 0);
  assert.equal(buildLocalTelegramState(store).status.stats.total, 0);

  // Verify guest history & dark-mode PartnerLogoUpload contracts
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const frontendSrcRoot = path.resolve(__dirname, '..');
  const accountSrc = fs.readFileSync(path.join(frontendSrcRoot, 'pages/AccountPage.vue'), 'utf8');
  assert.equal(accountSrc.includes('data-testid="guest-quotations-history"'), true);
  assert.equal(accountSrc.includes("ui.tx('Grand Total'"), true);

  const partnerModalSrc = fs.readFileSync(path.join(frontendSrcRoot, 'components/PartnerLogoUpload.vue'), 'utf8');
  assert.equal(partnerModalSrc.includes('data-testid="partner-remove-logo-btn"'), true);
  assert.equal(partnerModalSrc.includes('role="dialog"'), true);
  assert.equal(partnerModalSrc.includes('<style scoped>'), false);

  // Verify all visible N-user copy is updated to End User
  const { getResellerStatusBadge } = await import('./resellerApproval.js');
  const { TELEGRAM_DESTINATION_META } = await import('./telegramAdmin.js');
  assert.equal(getResellerStatusBadge({ isReseller: false }, 'EN').shortLabel, 'End User');
  assert.equal(TELEGRAM_DESTINATION_META.nuser.group_name, 'PLANEC End User Group');
  assert.equal(getTelegramGroupTarget({ id: 5, role: 'customer', isReseller: false }, true).labelEn, 'End User Telegram Group');
  for (const relPath of [
    'components/AppHeader.vue',
    'components/AuthModal.vue',
    'components/CartDrawer.vue',
    'components/AdminUsersPanel.vue',
    'components/TelegramGroupModal.vue',
    'components/TelegramNotificationManagement.vue',
    'pages/AuthPage.vue',
    'views/PartnershipsView.vue',
  ]) {
    const src = fs.readFileSync(path.join(frontendSrcRoot, relPath), 'utf8');
    assert.equal(/N-user|N-User/i.test(src.replace(/'n-user'/g, '').replace(/"n-user"/g, '')), false, `Found leftover N-user text in ${relPath}`);
  }
});

test('Authorized Brands Strip Management: CRUD, logo validation, reorder, persistence, reset & Admin/Staff RBAC', async () => {
  const {
    DEFAULT_AUTHORIZED_BRANDS,
    loadAuthorizedBrands,
    moveAuthorizedBrand,
    removeAuthorizedBrand,
    resetAuthorizedBrands,
    saveAuthorizedBrands,
    upsertAuthorizedBrand,
    validateAuthorizedBrand,
    validateBrandLogoFile,
  } = await import('./authorizedBrands.js');

  const store = createMemoryStorage();
  const defaults = loadAuthorizedBrands(store);
  assert.equal(defaults.length, 8);
  assert.equal(defaults[0].id, 'tyco');

  // File & URL validation
  assert.equal(validateBrandLogoFile({ name: 'cisco.png', type: 'image/png', size: 150_000 }).ok, true);
  assert.equal(validateBrandLogoFile({ name: 'bad.exe', type: 'application/octet-stream', size: 500 }).ok, false);
  assert.equal(validateBrandLogoFile({ name: 'huge.png', type: 'image/png', size: 6 * 1024 * 1024 }).ok, false);
  assert.equal(validateAuthorizedBrand({ name: 'A', logo: '/assets/aistudio/Group_322_ca03899f.png' }).ok, false);
  assert.equal(validateAuthorizedBrand({ name: 'Cisco', logo: 'javascript:alert(1)' }).ok, false);
  assert.equal(
    validateAuthorizedBrand({
      name: 'Cisco',
      logo: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    }).ok,
    true
  );

  // Add new 9th brand + persist across reload
  const added = upsertAuthorizedBrand(defaults, {
    name: 'Ubiquiti',
    brandFilter: 'Ubiquiti',
    logo: '/assets/aistudio/Group_321_8dc53770.png',
    accentKey: 'emerald-teal',
  });
  assert.equal(added.brands.length, 9);
  assert.equal(added.saved.id, 'ubiquiti');
  saveAuthorizedBrands(added.brands, store);
  assert.equal(loadAuthorizedBrands(store).length, 9);

  // Edit existing brand logo (Tyco)
  const edited = upsertAuthorizedBrand(loadAuthorizedBrands(store), {
    id: 'tyco',
    name: 'Tyco Security',
    logo: '/assets/aistudio/image_ac8d751d.png',
    accentKey: 'indigo-navy',
  });
  assert.equal(edited.brands.length, 9);
  assert.equal(edited.saved.name, 'Tyco Security');
  assert.equal(edited.saved.logo, '/assets/aistudio/image_ac8d751d.png');

  // Reorder brand left
  const moved = moveAuthorizedBrand(edited.brands, 'ubiquiti', 'left');
  assert.equal(moved[7].id, 'ubiquiti');

  // Remove brand
  const removed = removeAuthorizedBrand(moved, 'ubiquiti');
  assert.equal(removed.length, 8);

  // Reset restores default 8 brands
  const resetList = resetAuthorizedBrands(store);
  assert.equal(resetList.length, DEFAULT_AUTHORIZED_BRANDS.length);
  assert.equal(resetList[0].name, 'Tyco');

  // Verify AuthorizedDistributorStrip & AdminPage use catalog.authorizedBrands & gate controls behind auth.isStaff (real useAuthStore export)
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const authStoreSrc = fs.readFileSync(path.resolve(__dirname, '../stores/auth.js'), 'utf8');
  assert.equal(authStoreSrc.includes('isStaff,'), true);
  const stripSrc = fs.readFileSync(path.resolve(__dirname, '../components/AuthorizedDistributorStrip.vue'), 'utf8');
  assert.equal(stripSrc.includes('catalog.authorizedBrands'), true);
  assert.equal(stripSrc.includes('auth.isStaff'), true);
  assert.equal(stripSrc.includes('auth.canViewAdmin'), false);
  assert.equal(stripSrc.includes('AuthorizedBrandModal'), true);
  const adminSrc = fs.readFileSync(path.resolve(__dirname, '../pages/AdminPage.vue'), 'utf8');
  assert.equal(adminSrc.includes('if (auth.isStaff)'), true);
  assert.equal(adminSrc.includes('auth.canViewAdmin'), false);
  assert.equal(adminSrc.includes('admin-authorized-brands-section'), true);
});

test('Import Shop (.xlsx): adds new products by all 10 columns, updates Brand & Category, validates bad rows & builds template', async () => {
  const { parseShopSpreadsheetFile } = await import('./shopSpreadsheetImport.js');
  const { buildShopImportTemplateConfig, buildStyledXlsxBytes } = await import('./styledSpreadsheetExport.js');

  const existing = [
    {
      id: 'ex-1',
      partNumber: 'IGS-10020HPT',
      description: 'PLANET Industrial 8-Port PoE+ Switch',
      brand: 'PLANET',
      category: 'LAN Switches',
      unit: 'Unit',
      moq: 1,
      stockQty: 10,
      availability: 'In Stock',
      listPrice: 350,
      resellerPrice: 280,
    },
  ];

  // 1. Template .xlsx parses cleanly as 1 new product with all 10 fields
  const templateCfg = buildShopImportTemplateConfig();
  const templateBytes = buildStyledXlsxBytes(templateCfg);
  const templatePlan = await parseShopSpreadsheetFile(templateBytes, 'planec-shop-import-template.xlsx', existing);
  assert.equal(templatePlan.summary.createCount, 1);
  assert.equal(templatePlan.newProducts[0].partNumber, 'EXAMPLE-SW-24P');
  assert.equal(templatePlan.newProducts[0].brand, 'PLANET');
  assert.equal(templatePlan.newProducts[0].category, 'LAN Switches');
  assert.equal(templatePlan.newProducts[0].unit, 'Unit');
  assert.equal(templatePlan.newProducts[0].moq, 1);
  assert.equal(templatePlan.newProducts[0].stockQty, 15);
  assert.equal(templatePlan.newProducts[0].availability, 'In Stock');
  assert.equal(templatePlan.newProducts[0].listPrice, 320);
  assert.equal(templatePlan.newProducts[0].resellerPrice, 256);

  // 2. Combined .xlsx with: 2 new products (all 10 cols), 1 existing SKU updating Brand/Category/Stock/Price, 1 invalid new product, 1 missing-desc unknown SKU
  const combinedCfg = {
    ...templateCfg,
    rows: [
      // New product #1 (all 10 columns)
      [
        'CISCO-C9200L-24P',
        'Cisco Catalyst 9200L 24-Port PoE+ Enterprise Switch',
        'Cisco',
        'LAN Switches',
        'Unit',
        2,
        25,
        'In Stock',
        1250.5,
        995.25,
      ],
      // New product #2 (box unit, Pre-Order, custom availability)
      [
        'NEX-CAT6A-305M-NEW',
        'Nexans LANmark-6A F/FTP LSZH Cable 305m Drum',
        'Nexans',
        'Structured Cabling Systems',
        'Drum',
        1,
        8,
        'Pre-Order',
        245,
        198,
      ],
      // Existing product update: Brand, Category, Stock Qty (-3), List Price, Reseller Price
      [
        'IGS-10020HPT',
        'PLANET Industrial 8-Port PoE+ Switch',
        'PLANET Industrial',
        'Network Management',
        'Unit',
        1,
        7,
        'In Stock',
        365,
        292,
      ],
      // Invalid new product (negative list price)
      [
        'BAD-NEW-SKU',
        'Broken Product Negative Price',
        'FINEN',
        'Network Rack',
        'Unit',
        1,
        5,
        'In Stock',
        -50,
        40,
      ],
      // Unknown SKU without Product Description -> safely skipped in unmatchedRows
      [
        'NO-DESC-SKU-404',
        '',
        'FINEN',
        'Network Rack',
        'Unit',
        1,
        4,
        'In Stock',
        100,
        80,
      ],
    ],
  };

  const combinedBytes = buildStyledXlsxBytes(combinedCfg);
  const plan = await parseShopSpreadsheetFile(combinedBytes, 'shop-bulk-new-and-update.xlsx', existing);

  assert.equal(plan.summary.createCount, 2);
  assert.equal(plan.summary.updateCount, 1);
  assert.equal(plan.summary.totalActionCount, 3);
  // Net stock delta: +25 + 8 + (7 - 10) = +30
  assert.equal(plan.summary.netStockDelta, 30);
  assert.equal(plan.invalidRows.length, 1);
  assert.equal(plan.invalidRows[0].partNumber, 'BAD-NEW-SKU');
  assert.equal(plan.unmatchedRows.length, 1);
  assert.equal(plan.unmatchedRows[0].partNumber, 'NO-DESC-SKU-404');

  const cisco = plan.newProducts.find((p) => p.partNumber === 'CISCO-C9200L-24P');
  assert.ok(cisco);
  assert.equal(cisco.description, 'Cisco Catalyst 9200L 24-Port PoE+ Enterprise Switch');
  assert.equal(cisco.brand, 'Cisco');
  assert.equal(cisco.category, 'LAN Switches');
  assert.equal(cisco.unit, 'Unit');
  assert.equal(cisco.moq, 2);
  assert.equal(cisco.stockQty, 25);
  assert.equal(cisco.availability, 'In Stock');
  assert.equal(cisco.listPrice, 1250.5);
  assert.equal(cisco.resellerPrice, 995.25);
  assert.equal(cisco.payload.show_in_shop, true);
  assert.equal(cisco.payload.show_in_products, true);
  assert.equal(cisco.payload.image_url, '/assets/catalog/cat-switches.png');

  const upd = plan.matchedUpdates[0];
  assert.equal(upd.partNumber, 'IGS-10020HPT');
  assert.equal(upd.patch.brand, 'PLANET Industrial');
  assert.equal(upd.patch.category, 'Network Management');
  assert.equal(upd.patch.stock_qty, 7);
  assert.equal(upd.patch.list_price, 365);
  assert.equal(upd.patch.reseller_price, 292);
});

test('Website Cleanup: Brand Guidelines and Profile PDF removed across header, footer, About Us, router, FAQ, and documents', () => {
  const srcRoot = path.resolve(import.meta.dirname, '..');
  const readSrc = (rel) => fs.readFileSync(path.join(srcRoot, rel), 'utf8');

  const header = readSrc('components/AppHeader.vue');
  const footer = readSrc('components/AppFooter.vue');
  const aboutPage = readSrc('pages/AboutUsPage.vue');
  const router = readSrc('router/index.js');
  const aboutSeed = readSrc('data/aboutSeed.js');
  const solutionsSeed = readSrc('data/solutionsSeed.js');

  for (const [name, content] of [
    ['AppHeader.vue', header],
    ['AppFooter.vue', footer],
    ['AboutUsPage.vue', aboutPage],
    ['router/index.js', router],
  ]) {
    assert.equal(/brand-guidelines|Brand Guidelines|Brand Identity & Guidelines/i.test(content), false, `${name} still references Brand Guidelines`);
    assert.equal(/Profile PDF|companyProfilePdf|Company Profile \(PDF\)/i.test(content), false, `${name} still references Profile PDF`);
  }

  assert.equal(fs.existsSync(path.join(srcRoot, 'pages/BrandGuidelinesPage.vue')), false, 'BrandGuidelinesPage.vue should be deleted');
  assert.equal(/Profile PDF/i.test(aboutSeed), false, 'aboutSeed.js should not mention Profile PDF');
  assert.equal(/Official Company Profile/i.test(solutionsSeed), false, 'solutionsSeed.js should not list Official Company Profile');

  const partnershipPage = readSrc('pages/PartnershipPage.vue');
  assert.ok(
    partnershipPage.includes('AUTHORIZED_PRODUCT_SELLER_OPTIONS'),
    'PartnershipPage.vue should render Authorized Product Seller text boxes from AUTHORIZED_PRODUCT_SELLER_OPTIONS'
  );
  assert.ok(
    partnershipPage.includes('Company Legal Name / Shop Name *') &&
      partnershipPage.includes('Email *') &&
      partnershipPage.includes('Authorized Product Seller'),
    'PartnershipPage.vue Become a Partner form should include Company Legal Name / Shop Name, Email, and Authorized Product Seller'
  );
  assert.equal(
    partnershipPage.includes('const BRAND_CHANNELS ='),
    false,
    'PartnershipPage.vue should not keep a stale hardcoded BRAND_CHANNELS list'
  );
});

test('CategoryDetailPage: hides redundant single-brand filter (PLANET Network Switches) and displays price-list subcategories instead', () => {
  const srcRoot = path.resolve(import.meta.dirname, '..');
  const categoryPage = fs.readFileSync(path.join(srcRoot, 'pages/CategoryDetailPage.vue'), 'utf8');

  assert.ok(categoryPage.includes('availableBrands.value.length > 1'), 'Brand filter should only show when >1 brand exists');
  assert.ok(categoryPage.includes('availableBrands.value.length <= 1'), 'Subcategory filter should activate for single-brand categories');
  assert.ok(categoryPage.includes('category-subcategory-filters'), 'Should render subcategory filter group');
  assert.ok(categoryPage.includes('translateSubcategory'), 'Should localize price-list subcategories');
  assert.ok(categoryPage.includes('formatShortSubcategory'), 'Should use concise short subcategory chip labels');
  assert.ok(categoryPage.includes('flex-nowrap'), 'Filter chips should stay on a single line');

  // Verify Network Switches in FALLBACK_CATALOG is single-brand PLANET with 7 combined subcategories
  const networkSwitches = FALLBACK_CATALOG.filter((p) => p.category === 'Network Switches');
  const switchBrands = Array.from(new Set(networkSwitches.map((p) => p.brand)));
  const switchSubcategories = Array.from(new Set(networkSwitches.map((p) => p.subCategory).filter(Boolean))).sort();
  assert.deepEqual(switchBrands, ['PLANET']);
  assert.deepEqual(
    switchSubcategories,
    [
      'Core L3 Switches',
      'Managed PoE+ Switches',
      'Managed Switches',
      'NMS Controllers',
      'Unmanaged Desktop Switches',
      'Unmanaged PoE+ Switches',
      'VPN Security Gateways',
    ]
  );

  // Verify Structured Cabling Systems stays multi-brand
  const cabling = FALLBACK_CATALOG.filter((p) => p.category === 'Structured Cabling Systems');
  const cablingBrands = Array.from(new Set(cabling.map((p) => p.brand))).sort();
  assert.ok(cablingBrands.length > 1, 'Structured Cabling Systems should have multiple brands');
});

test('Mobile Navigation Swap: Bottom bar replaces Profile with Cart and mobile top header replaces Cart slot with Dark Mode toggle', () => {
  const srcRoot = path.resolve(import.meta.dirname, '..');
  const bottomBar = fs.readFileSync(path.join(srcRoot, 'components/MobileBottomBar.vue'), 'utf8');
  const header = fs.readFileSync(path.join(srcRoot, 'components/AppHeader.vue'), 'utf8');

  assert.ok(bottomBar.includes('data-testid="mobile-tab-cart"'), 'Mobile bottom bar must render Cart tab');
  assert.ok(bottomBar.includes("ui.tx('Cart', 'កន្ត្រក')"), 'Mobile bottom bar must show localized Cart label');
  assert.ok(bottomBar.includes('ui.openCartDrawer()'), 'Mobile bottom bar Cart tab must open quotation cart drawer');
  assert.equal(bottomBar.includes('mobile-tab-profile'), false, 'Mobile bottom bar should no longer show Profile tab');

  const themeBtnMatch = header.match(/data-testid="theme-toggle-btn"[\s\S]*?@click="ui\.toggleTheme\(\)"/);
  assert.ok(themeBtnMatch, 'AppHeader must include theme-toggle-btn');
  assert.ok(
    themeBtnMatch[0].includes('flex order-2 md:order-2'),
    'Dark mode toggle must be visible in mobile top header slot (order-2) and desktop (md:order-2)'
  );

  const cartBtnMatch = header.match(/data-testid="header-cart-button"[\s\S]*?@click="ui\.openCartDrawer\(\)"/);
  assert.ok(cartBtnMatch, 'AppHeader must include header-cart-button');
  assert.ok(
    cartBtnMatch[0].includes('hidden md:flex md:order-4'),
    'Top header cart button must be hidden on mobile and remain visible on tablet/desktop'
  );
});

test('Responsive Fly-to-Cart Animation: targets header cart on Desktop/Tablet and bottom nav cart on Mobile with smooth parabolic arcs', async () => {
  const { BASKET_TARGET_SELECTORS, computeFlyTrajectory } = await import('./flyToCart.js');

  assert.deepEqual(BASKET_TARGET_SELECTORS, [
    '[data-testid="header-cart-button"]',
    '[data-testid="mobile-tab-cart"]',
  ]);

  // Desktop (1440x900): launches from product card -> flies UP to top-right header cart
  const desktop = computeFlyTrajectory({
    startRect: { left: 260, top: 420, width: 180, height: 140 },
    endRect: { left: 1180, top: 18, width: 40, height: 40 },
    viewportWidth: 1440,
    viewportHeight: 900,
  });
  assert.equal(desktop.direction, 'up');
  assert.equal(desktop.size, 60);
  assert.equal(desktop.keyframes.length, 9);
  assert.ok(desktop.keyframes[0].transform.startsWith('translate3d(0px, 0px, 0)'));
  assert.ok(desktop.ctrlY < desktop.startY, 'Desktop upward arc should lift smoothly toward header');

  // Tablet (768x1024): medium thumbnail size, flies UP to top header cart
  const tablet = computeFlyTrajectory({
    startRect: { left: 120, top: 520, width: 160, height: 120 },
    endRect: { left: 610, top: 16, width: 36, height: 36 },
    viewportWidth: 768,
    viewportHeight: 1024,
  });
  assert.equal(tablet.direction, 'up');
  assert.equal(tablet.size, 54);
  assert.equal(tablet.keyframes.length, 9);

  // Mobile (390x844): compact thumbnail size, tosses slightly upward then curves DOWN to bottom-right Cart tab
  const mobile = computeFlyTrajectory({
    startRect: { left: 80, top: 280, width: 220, height: 140 },
    endRect: { left: 325, top: 792, width: 32, height: 32 },
    viewportWidth: 390,
    viewportHeight: 844,
  });
  assert.equal(mobile.direction, 'down');
  assert.equal(mobile.size, 48);
  assert.equal(mobile.keyframes.length, 9);
  assert.ok(mobile.ctrlY < mobile.startY, 'Mobile downward arc should toss upward first before dropping into bottom cart');
  assert.ok(mobile.ctrlY >= 12, 'Control point must stay inside top viewport bound');
  assert.ok(mobile.endY > mobile.startY, 'Mobile cart target is in bottom navigation bar');
  assert.ok(
    mobile.keyframes[8].transform.includes(`translate3d(${Math.round((mobile.endX - mobile.startX) * 100) / 100}px, ${Math.round((mobile.endY - mobile.startY) * 100) / 100}px, 0)`),
    'Final keyframe must land directly on the mobile bottom Cart icon'
  );
});

