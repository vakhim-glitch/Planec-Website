import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  BOM_PORTAL_URL,
  BOM_PORTAL_LABEL,
  BOM_PRESET_IMAGES,
  BOM_SOLUTIONS,
  DEFAULT_BOM_CONFIG,
  buildBomPortalUrl,
  calculateQuickBomEstimate,
  derivePortalLabelFromUrl,
  normalizeBomImageUrl,
  normalizeBomUrl,
  resolveSolutionPortalUrl,
  validateBomConfig,
} from './bomPortal.js';

test('BOM Portal constants and URL builder target Planec.BOM.com.kh safely', () => {
  assert.equal(BOM_PORTAL_URL, 'https://planec.bom.com.kh');
  assert.equal(BOM_PORTAL_LABEL, 'Planec.BOM.com.kh');
  assert.equal(buildBomPortalUrl(), 'https://planec.bom.com.kh/');
  assert.equal(
    buildBomPortalUrl('cctv', { cameras: 12, points: 24 }),
    'https://planec.bom.com.kh/?system=cctv&cameras=12&points=24'
  );
  assert.equal(
    buildBomPortalUrl('network', {}, 'https://bom.planec.com.kh'),
    'https://bom.planec.com.kh/?system=network'
  );
  assert.equal(BOM_SOLUTIONS.length, 4);

  const publicDir = path.resolve(import.meta.dirname, '../../public');
  for (const sol of BOM_SOLUTIONS) {
    const imgPath = path.join(publicDir, sol.image.replace(/^\//, ''));
    assert.ok(fs.existsSync(imgPath), `Missing BOM solution image on disk: ${sol.image}`);
  }
  for (const preset of BOM_PRESET_IMAGES) {
    const imgPath = path.join(publicDir, preset.url.replace(/^\//, ''));
    assert.ok(fs.existsSync(imgPath), `Missing BOM preset image on disk: ${preset.url}`);
  }
});

test('BOM Dashboard URL and image normalization rejects unsafe links and resolves custom links', () => {
  assert.equal(normalizeBomUrl('bom.planec.com.kh'), 'https://bom.planec.com.kh');
  assert.equal(normalizeBomUrl('https://planec.bom.com.kh/'), 'https://planec.bom.com.kh');
  assert.equal(normalizeBomUrl('javascript:alert(1)', ''), '');
  assert.equal(normalizeBomUrl('not-a-domain', ''), '');
  assert.equal(derivePortalLabelFromUrl('https://bom.planec.com.kh/app'), 'bom.planec.com.kh');

  assert.equal(normalizeBomImageUrl('/assets/solutions/cctv-surveillance.jpg', ''), '/assets/solutions/cctv-surveillance.jpg');
  assert.equal(normalizeBomImageUrl('data:image/png;base64,iVBORw0KGgo=', ''), 'data:image/png;base64,iVBORw0KGgo=');
  assert.equal(normalizeBomImageUrl('javascript:alert(1)', ''), '');
  assert.equal(normalizeBomImageUrl('data:text/html;base64,PHNjcmlwdD4=', ''), '');

  // Custom link overrides base portal URL
  assert.equal(
    resolveSolutionPortalUrl({ id: 'cctv', customLink: 'https://bom.planec.com.kh/cctv' }, 'https://planec.bom.com.kh'),
    'https://bom.planec.com.kh/cctv'
  );
  assert.equal(
    resolveSolutionPortalUrl({ id: 'cctv', customLink: '' }, 'https://bom.planec.com.kh'),
    'https://bom.planec.com.kh/?system=cctv'
  );

  // Config validation
  assert.equal(validateBomConfig(DEFAULT_BOM_CONFIG).valid, true);
  const bad = validateBomConfig({
    ...DEFAULT_BOM_CONFIG,
    portalUrl: 'javascript:evil()',
    heroImage: '',
    solutions: [{ id: 'cctv', image: 'javascript:bad', customLink: 'bad-url' }],
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.portalUrl);
  assert.ok(bad.errors.heroImage);
  assert.ok(bad.errors.solutions?.cctv?.image);
  assert.ok(bad.errors.solutions?.cctv?.customLink);
});

test('Quick BOM scope estimator computes valid hardware sizing with zero/boundary inputs', () => {
  const zero = calculateQuickBomEstimate({ cameras: 0, networkPoints: 0, doors: 0, fireDevices: 0 });
  assert.equal(zero.totalEndpoints, 0);
  assert.equal(zero.nvrChannels, 0);
  assert.equal(zero.recommendedRackU, 0);
  assert.equal(zero.cat6Boxes305m, 0);
  assert.equal(zero.fireCableRolls500m, 0);

  const office = calculateQuickBomEstimate({ cameras: 12, networkPoints: 24, doors: 6, fireDevices: 30 });
  assert.equal(office.nvrChannels, 16);
  assert.equal(office.patchPanels24P, 2);
  assert.equal(office.cat6Boxes305m, 6);
  assert.equal(office.accessControllers, 2);
  assert.equal(office.fireCableRolls500m, 2);
  assert.ok(office.recommendedRackU >= 12);
});

test('AppHeader places BOM menu link immediately after About Us and before Shop, and AdminPage wires BOM Page dashboard', () => {
  const headerPath = path.resolve(import.meta.dirname, '../components/AppHeader.vue');
  const headerSrc = fs.readFileSync(headerPath, 'utf8');

  const aboutIdx = headerSrc.indexOf('aboutDropdownOpen');
  const bomIdx = headerSrc.indexOf('data-testid="header-nav-bom"');
  const shopIdx = headerSrc.indexOf('data-testid="header-nav-shop"');

  assert.ok(aboutIdx > 0, 'About Us menu must exist');
  assert.ok(bomIdx > aboutIdx, 'BOM menu link must appear after About Us');
  assert.ok(shopIdx > bomIdx, 'BOM menu link must appear before Shop');

  // Mobile nav order check
  const mobileBlockStart = headerSrc.indexOf('const allMobileNavLinks = [');
  const mobileBlockEnd = headerSrc.indexOf('];', mobileBlockStart);
  const mobileBlock = headerSrc.slice(mobileBlockStart, mobileBlockEnd);
  const mTrailingIdx = mobileBlock.indexOf('...trailingNavLinks');
  const mBomIdx = mobileBlock.indexOf("to: '/bom'");
  const mShopIdx = mobileBlock.indexOf("to: '/shop'");
  assert.ok(mBomIdx > mTrailingIdx && mShopIdx > mBomIdx, 'Mobile drawer must place BOM after About Us and before Shop');

  // AdminPage BOM CMS tab check
  const adminPath = path.resolve(import.meta.dirname, '../pages/AdminPage.vue');
  const adminSrc = fs.readFileSync(adminPath, 'utf8');
  assert.ok(adminSrc.includes("id: 'bom-cms'"), 'AdminPage must include bom-cms tab');
  assert.ok(adminSrc.includes('BomAdminPanel'), 'AdminPage must render BomAdminPanel');
});
