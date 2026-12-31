import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  CMS_IMAGE_PRESETS,
  DEFAULT_HOME_HERO_SLIDES,
  DEFAULT_HOME_SECTION_COPY,
  DEFAULT_PARTNERSHIP_PAGE_COPY,
  applyBannerOverride,
  isSafeCmsImageUrl,
  moveListItem,
  normalizeCategoryItem,
  normalizeHomeSlide,
  removeByKey,
  slugifyCategory,
  upsertByKey,
  validateCategoryItem,
  validateHomeSlide,
  validatePartnerCmsItem,
} from './pageCms.js';

const publicRoot = path.resolve(process.cwd(), 'Frontend/public');

test('Page CMS: image and path safety guards block unsafe URLs', () => {
  assert.equal(isSafeCmsImageUrl('/assets/catalog/cabling.jpg'), true);
  assert.equal(isSafeCmsImageUrl('https://cdn.planec.com.kh/hero.png'), true);
  assert.equal(isSafeCmsImageUrl('data:image/png;base64,AAAA'), true);
  assert.equal(isSafeCmsImageUrl('javascript:alert(1)'), false);
  assert.equal(isSafeCmsImageUrl('data:text/html;base64,PHNjcmlwdD4='), false);
  assert.equal(isSafeCmsImageUrl('//evil.com/x.png'), false);
  assert.equal(isSafeCmsImageUrl(''), false);
});

test('Page CMS: all preset gallery images and default Home hero slides exist on disk', () => {
  for (const preset of CMS_IMAGE_PRESETS) {
    const filePath = path.join(publicRoot, preset.url.replace(/^\//, ''));
    assert.equal(fs.existsSync(filePath), true, `Missing preset image on disk: ${preset.url}`);
  }
  assert.equal(DEFAULT_HOME_HERO_SLIDES.length, 5);
  for (const slide of DEFAULT_HOME_HERO_SLIDES) {
    const filePath = path.join(publicRoot, slide.image.replace(/^\//, ''));
    assert.equal(fs.existsSync(filePath), true, `Missing hero slide image: ${slide.image}`);
  }
  assert.equal(DEFAULT_HOME_SECTION_COPY.titleEn, 'Our Product');
});

test('Page CMS: Our Product / Categories Hub CRUD, validation, slugify, and reorder', () => {
  assert.equal(slugifyCategory('Smart UPS & Power'), 'smart-ups-and-power');

  const bad = validateCategoryItem({ name: '', shortDesc: '', image: 'javascript:alert(1)' });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.name);
  assert.ok(bad.errors.shortDesc);
  assert.ok(bad.errors.image);

  const created = normalizeCategoryItem({
    name: 'Smart UPS & Power',
    shortDesc: 'Online UPS and power distribution for critical racks.',
    image: '/assets/catalog/racks.jpg',
    subcategories: 'Online UPS, Rack PDU, Battery Packs',
  });
  assert.equal(created.slug, 'smart-ups-and-power');
  assert.deepEqual(created.subcategories, ['Online UPS', 'Rack PDU', 'Battery Packs']);

  let list = [
    normalizeCategoryItem({ slug: 'structured-cabling', name: 'Structured Cabling', shortDesc: 'Copper & fiber', image: '/assets/catalog/cabling.jpg' }),
  ];
  list = upsertByKey(list, created, 'slug');
  assert.equal(list.length, 2);

  // Move up
  list = moveListItem(list, 1, 'up');
  assert.equal(list[0].slug, 'smart-ups-and-power');

  // Edit existing
  const edited = normalizeCategoryItem({ ...created, shortDesc: 'Updated UPS description' });
  list = upsertByKey(list, edited, 'slug');
  assert.equal(list.length, 2);
  assert.equal(list[0].shortDesc, 'Updated UPS description');

  // Delete
  list = removeByKey(list, 'smart-ups-and-power', 'slug');
  assert.equal(list.length, 1);
  assert.equal(list[0].slug, 'structured-cabling');
});

test('Page CMS: Home Hero Slide validation and Page Banner override helper', () => {
  const invalidSlide = validateHomeSlide({ title: '', image: '', ctaPath: 'javascript:void(0)' });
  assert.equal(invalidSlide.valid, false);
  assert.ok(invalidSlide.errors.title);
  assert.ok(invalidSlide.errors.image);
  assert.ok(invalidSlide.errors.ctaPath);

  const slide = normalizeHomeSlide({
    title: 'New Enterprise Fiber',
    subtitle: 'High-speed OM4 backbone',
    image: '/assets/banners/page-banner-products.png',
    ctaPath: '/products',
  });
  assert.equal(slide.title, 'New Enterprise Fiber');
  assert.equal(slide.ctaPath, '/products');

  const baseSlides = [
    {
      id: 'products-hero',
      eyebrow: 'Enterprise Solutions',
      headlineLine1: 'ENTERPRISE PRODUCTS',
      headlineLine2: 'FOR MODERN NETWORKS',
      subtitle: 'Old subtitle',
      image: '/assets/banners/page-banner-products.png',
      ctaLabel: 'Explore',
      ctaTo: '/shop',
    },
  ];
  const overridden = applyBannerOverride(baseSlides, {
    headlineLine1: 'CUSTOM PRODUCTS HUB',
    headlineLine2: 'CAMBODIA',
    subtitle: 'Updated banner subtitle',
    image: '/assets/solutions/data-center-cover.jpg',
    isCustomTextOverlay: true,
  });
  assert.equal(overridden[0].headlineLine1, 'CUSTOM PRODUCTS HUB');
  assert.equal(overridden[0].image, '/assets/solutions/data-center-cover.jpg');
  assert.equal(overridden[0].isCustomTextOverlay, true);
});

test('Page CMS: Partnership page defaults, banner override, and partner validation', () => {
  assert.equal(DEFAULT_PARTNERSHIP_PAGE_COPY.welcomeTitleEn, 'Welcome to PLANEC Partnership');
  assert.equal(DEFAULT_PARTNERSHIP_PAGE_COPY.cardTitleEn, 'Become a Partner');

  const badPartner = validatePartnerCmsItem({
    name: '',
    website: 'javascript:alert(1)',
    logo: 'data:text/html;base64,PHNjcmlwdD4=',
  });
  assert.equal(badPartner.valid, false);
  assert.ok(badPartner.errors.name);
  assert.ok(badPartner.errors.website);
  assert.ok(badPartner.errors.logo);

  const okPartner = validatePartnerCmsItem({
    name: 'MikroTik Enterprise',
    website: 'https://mikrotik.com',
    logo: '/assets/aistudio/image_65f77324.png',
  });
  assert.equal(okPartner.valid, true);

  const overriddenBanner = applyBannerOverride(
    [
      {
        id: 'partnership-hero',
        eyebrow: 'Authorized Network',
        headlineLine1: 'GLOBAL PARTNERSHIPS',
        headlineLine2: 'FOR A BRIGHTER TOMORROW',
        subtitle: 'Connect. Innovate. Grow Together.',
        image: '/assets/aistudio/image_65f77324.png',
        ctaLabel: 'Explore Our Partnerships',
        ctaTo: '#partner-directory',
      },
    ],
    {
      headlineLine1: 'CAMBODIA CHANNEL PARTNERS',
      ctaLabel: 'Join Our Network',
      ctaTo: '#become-a-partner',
      isCustomTextOverlay: true,
    }
  );
  assert.equal(overriddenBanner[0].headlineLine1, 'CAMBODIA CHANNEL PARTNERS');
  assert.equal(overriddenBanner[0].ctaLabel, 'Join Our Network');
  assert.equal(overriddenBanner[0].ctaTo, '#become-a-partner');
  assert.equal(overriddenBanner[0].isCustomTextOverlay, true);
});

