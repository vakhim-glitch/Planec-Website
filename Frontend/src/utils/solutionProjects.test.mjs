import test from 'node:test';
import assert from 'node:assert/strict';
import {
  slugifyProject,
  isSafeHttpUrl,
  parseYouTubeVideoId,
  buildYouTubeEmbedUrl,
  buildFacebookEmbedUrl,
  detectVideoPlatform,
  formatFileSize,
  canViewSolutionProject,
  validateProjectPayload,
  validateVideoPayload,
  validateDocumentPayload,
  validateExternalLinkPayload,
  filterSolutionProjects,
  paginateProjects,
} from './solutionProjects.js';
import {
  INITIAL_SHOWCASE_CATEGORIES,
  INITIAL_SHOWCASE_PROJECTS,
} from '../data/solutionProjectsSeed.js';
import { FALLBACK_CATALOG } from '../data/planecData.js';
import {
  translateShowcaseCategory,
  translateShowcaseCategoryShortDesc,
  translateShowcaseCategoryFullDesc,
  translateProjectStatus,
  translatePlatformType,
  translateDocumentType,
  translateShowcaseProject,
} from './i18n.js';

test('Solution Project Showcase seed integrity: 4 core categories, explicit Demo/Sample labeling, and real catalog SKU links', () => {
  assert.equal(INITIAL_SHOWCASE_CATEGORIES.length, 4);
  const catSlugs = INITIAL_SHOWCASE_CATEGORIES.map((c) => c.slug);
  assert.deepEqual(catSlugs, [
    'cctv-surveillance',
    'access-control',
    'fire-alarm-system',
    'rack-installation',
  ]);

  assert.ok(INITIAL_SHOWCASE_PROJECTS.length >= 8);
  const catalogSkus = new Set(FALLBACK_CATALOG.map((p) => p.partNumber));

  for (const proj of INITIAL_SHOWCASE_PROJECTS) {
    // Must never fabricate completed client projects in default seed
    assert.equal(proj.status, 'demo', `Seed project ${proj.slug} must be labeled demo`);
    assert.ok(proj.coverImage.startsWith('/assets/solutions/'));
    assert.ok(Array.isArray(proj.diagrams) && proj.diagrams.length > 0);
    assert.ok(proj.diagrams.every((d) => d.isIllustration === true));
    assert.ok(Array.isArray(proj.productPartNumbers) && proj.productPartNumbers.length > 0);
    for (const sku of proj.productPartNumbers) {
      assert.ok(catalogSkus.has(sku), `Linked SKU ${sku} in ${proj.slug} must exist in FALLBACK_CATALOG`);
    }
    for (const link of proj.links || []) {
      assert.equal(isSafeHttpUrl(link.url, false), true, `Unsafe external link in ${proj.slug}: ${link.url}`);
    }
  }
});

test('URL security validation blocks javascript:, data:, vbscript: and enforces HTTP/HTTPS', () => {
  assert.equal(isSafeHttpUrl('https://www.youtube.com/watch?v=aqz-KE-bpKQ', false), true);
  assert.equal(isSafeHttpUrl('http://example.com/doc.pdf', false), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)', false), false);
  assert.equal(isSafeHttpUrl('javascript:alert(1)', true), false);
  assert.equal(isSafeHttpUrl('data:text/html,<script>alert(1)</script>', true), false);
  assert.equal(isSafeHttpUrl('/assets/solutions/cctv-surveillance.jpg', false), false);
  assert.equal(isSafeHttpUrl('/assets/solutions/cctv-surveillance.jpg', true), true);

  const badLink = validateExternalLinkPayload({
    title: 'Bad',
    platformType: 'Other Website',
    url: 'javascript:void(0)',
  });
  assert.equal(badLink.valid, false);

  const goodLink = validateExternalLinkPayload({
    title: 'PLANET Official',
    platformType: 'Official Brand Website',
    url: 'https://www.planet.com.tw',
  });
  assert.equal(goodLink.valid, true);
});

test('YouTube, Facebook, MP4, and External video URL parsing and platform detection', () => {
  assert.equal(parseYouTubeVideoId('https://www.youtube.com/watch?v=aqz-KE-bpKQ'), 'aqz-KE-bpKQ');
  assert.equal(parseYouTubeVideoId('https://youtu.be/aqz-KE-bpKQ?t=12'), 'aqz-KE-bpKQ');
  assert.equal(parseYouTubeVideoId('https://www.youtube.com/shorts/aqz-KE-bpKQ'), 'aqz-KE-bpKQ');
  assert.equal(parseYouTubeVideoId('https://www.youtube.com/embed/aqz-KE-bpKQ'), 'aqz-KE-bpKQ');
  assert.equal(
    buildYouTubeEmbedUrl('https://youtu.be/aqz-KE-bpKQ'),
    'https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ?rel=0&modestbranding=1'
  );

  assert.equal(detectVideoPlatform('https://youtu.be/aqz-KE-bpKQ'), 'youtube');
  assert.equal(detectVideoPlatform('https://www.facebook.com/planeccambodia/videos/12345'), 'facebook');
  assert.equal(detectVideoPlatform('/storage/solutions/videos/demo.mp4'), 'mp4');
  assert.equal(detectVideoPlatform('https://vimeo.com/123456'), 'external');

  const fbEmbed = buildFacebookEmbedUrl('https://www.facebook.com/planeccambodia');
  assert.ok(fbEmbed && fbEmbed.startsWith('https://www.facebook.com/plugins/video.php?href='));

  assert.equal(
    validateVideoPayload({
      title: 'Invalid YT',
      platform: 'youtube',
      videoUrl: 'https://example.com/not-youtube',
    }).valid,
    false
  );
  assert.equal(
    validateVideoPayload({
      title: 'Valid YT',
      platform: 'youtube',
      videoUrl: 'https://youtu.be/aqz-KE-bpKQ',
    }).valid,
    true
  );
});

test('Draft visibility guard: public visitors cannot view drafts; authenticated Admin can with ?preview=1', () => {
  const draftProject = { id: 'p1', slug: 'secret-draft', status: 'draft' };
  const demoProject = { id: 'p2', slug: 'demo-proj', status: 'demo' };
  const pubProject = { id: 'p3', slug: 'pub-proj', status: 'published' };

  const adminUser = { id: 1, role: 'admin' };
  const customerUser = { id: 2, role: 'customer' };

  assert.equal(canViewSolutionProject(demoProject, null, false), true);
  assert.equal(canViewSolutionProject(pubProject, null, false), true);

  assert.equal(canViewSolutionProject(draftProject, null, false), false);
  assert.equal(canViewSolutionProject(draftProject, null, true), false);
  assert.equal(canViewSolutionProject(draftProject, customerUser, true), false);
  assert.equal(canViewSolutionProject(draftProject, adminUser, false), false);
  assert.equal(canViewSolutionProject(draftProject, adminUser, true), true);
});

test('Search, category/tag filtering, quick filters, draft hiding, and pagination', () => {
  const sampleWithDraft = [
    ...INITIAL_SHOWCASE_PROJECTS,
    {
      id: 'proj-hidden-draft',
      categoryId: 'cat-cctv-surveillance',
      categorySlug: 'cctv-surveillance',
      categoryName: 'CCTV & Surveillance',
      slug: 'hidden-draft-cctv',
      title: 'Secret Draft CCTV',
      shortDescription: 'Not public',
      status: 'draft',
      isFeatured: true,
      technologyTags: ['IP CCTV'],
      videos: [],
      documents: [],
      displayOrder: 0,
    },
  ];

  // Public filter hides draft
  const publicAll = filterSolutionProjects(sampleWithDraft, { includeDrafts: false });
  assert.equal(publicAll.some((p) => p.slug === 'hidden-draft-cctv'), false);
  assert.equal(publicAll.length, INITIAL_SHOWCASE_PROJECTS.length);

  // Category filter
  const fireOnly = filterSolutionProjects(sampleWithDraft, { categorySlug: 'fire-alarm-system' });
  assert.equal(fireOnly.length, 2);

  // Technology tag filter (Data Center)
  const dataCenter = filterSolutionProjects(sampleWithDraft, { categorySlug: 'data-center' });
  assert.ok(dataCenter.length >= 2);

  // Keyword search by SKU
  const bySku = filterSolutionProjects(sampleWithDraft, { search: 'NVR-1600' });
  assert.ok(bySku.length >= 2);

  // Video available quick filter
  const withVideo = filterSolutionProjects(sampleWithDraft, { videoAvailable: true });
  assert.ok(withVideo.length >= 4);
  assert.ok(withVideo.every((p) => p.videos.length > 0));

  // Pagination
  const page1 = paginateProjects(publicAll, 1, 3);
  assert.equal(page1.items.length, 3);
  assert.equal(page1.hasMore, true);
  const page3 = paginateProjects(publicAll, 3, 3);
  assert.equal(page3.items.length, publicAll.length);
  assert.equal(page3.hasMore, false);

  // Slugify & file size formatting
  assert.equal(slugifyProject('  42U Server Rack & Cabling! '), '42u-server-rack-cabling');
  assert.equal(formatFileSize(842000), '822 KB');
  assert.equal(formatFileSize(2621440), '2.5 MB');

  // Project & Document payload validators
  assert.equal(validateProjectPayload({ title: '', categoryId: '', shortDescription: '' }).valid, false);
  assert.equal(
    validateProjectPayload({
      title: 'Valid',
      categoryId: 'cat-1',
      shortDescription: 'Desc',
      coverImage: '/assets/solutions/fire-alarm.jpg',
      status: 'draft',
    }).valid,
    true
  );
  assert.equal(
    validateDocumentPayload({
      title: 'Spec',
      documentType: 'Product Datasheet',
      fileUrl: 'https://example.com/spec.pdf',
    }).valid,
    true
  );
});

test('Khmer (KH) i18n translates all 4 showcase categories, all 8 seeded projects, statuses, doc types, and platforms', () => {
  // Categories
  for (const cat of INITIAL_SHOWCASE_CATEGORIES) {
    const khName = translateShowcaseCategory(cat.name, 'KH');
    const khShort = translateShowcaseCategoryShortDesc(cat.slug, cat.shortDescription, 'KH');
    const khFull = translateShowcaseCategoryFullDesc(cat.slug, cat.description, 'KH');
    assert.notEqual(khName, cat.name, `Category ${cat.name} must translate to Khmer`);
    assert.notEqual(khShort, cat.shortDescription, `Category short desc ${cat.slug} must translate to Khmer`);
    assert.notEqual(khFull, cat.description, `Category full desc ${cat.slug} must translate to Khmer`);
    // English passthrough
    assert.equal(translateShowcaseCategory(cat.name, 'EN'), cat.name);
  }

  // All seeded projects
  for (const proj of INITIAL_SHOWCASE_PROJECTS) {
    const khProj = translateShowcaseProject(proj, 'KH');
    assert.notEqual(khProj.title, proj.title, `Project ${proj.slug} title must translate to Khmer`);
    assert.notEqual(khProj.shortDescription, proj.shortDescription);
    assert.notEqual(khProj.fullDescription, proj.fullDescription);
    assert.notEqual(khProj.problemStatement, proj.problemStatement);
    assert.notEqual(khProj.howItWorks, proj.howItWorks);
    assert.notEqual(khProj.applicationsText, proj.applicationsText);
    assert.notEqual(khProj.categoryName, proj.categoryName);
    // English returns original object untouched
    assert.equal(translateShowcaseProject(proj, 'EN').title, proj.title);
  }

  // Statuses, doc types, and platform types
  assert.equal(translateProjectStatus('demo', 'KH'), 'គំរូ / តាំងបង្ហាញ');
  assert.equal(translateProjectStatus('published', 'KH'), 'ដំណោះស្រាយផ្លូវការ');
  assert.equal(translateProjectStatus('draft', 'KH'), 'សេចក្តីព្រាង (លាក់)');
  assert.equal(translateProjectStatus('demo', 'EN'), 'Demo / Sample');

  assert.equal(translateDocumentType('Technical Documentation', 'KH'), 'ឯកសារបច្ចេកទេស');
  assert.equal(translateDocumentType('Installation Guide', 'KH'), 'ការណែនាំការដំឡើង');
  assert.equal(translatePlatformType('Official Brand Website', 'KH'), 'គេហទំព័រផ្លូវការរបស់ម៉ាក');
  assert.equal(translatePlatformType('External Application', 'KH'), 'កម្មវិធីខាងក្រៅ');
});

