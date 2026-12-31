import { defineStore } from 'pinia';
import { ref } from 'vue';
import { PAGE_BANNERS } from '../data/pageBanners.js';
import {
  ABOUT_SECTION_COPY_KEY,
  DEFAULT_ABOUT_SECTION_COPY,
  DEFAULT_HOME_HERO_SLIDES,
  DEFAULT_HOME_SECTION_COPY,
  DEFAULT_PARTNERSHIP_PAGE_COPY,
  DEFAULT_SOLUTIONS_PAGE_COPY,
  HOME_CMS_STORAGE_KEY,
  PAGE_BANNERS_CMS_STORAGE_KEY,
  PARTNERSHIP_PAGE_COPY_KEY,
  SOLUTIONS_PAGE_COPY_KEY,
  applyBannerOverride,
  moveListItem,
  normalizeHomeSlide,
  removeByKey,
  upsertByKey,
} from '../utils/pageCms.js';

function clone(val) {
  return JSON.parse(JSON.stringify(val));
}

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return clone(fallback);
    const parsed = JSON.parse(raw);
    return parsed ?? clone(fallback);
  } catch {
    return clone(fallback);
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function loadInitialHomeCms() {
  const saved = readStorage(HOME_CMS_STORAGE_KEY, null);
  const slides =
    Array.isArray(saved?.slides) && saved.slides.length > 0
      ? saved.slides.map((s, idx) => normalizeHomeSlide(s, idx))
      : DEFAULT_HOME_HERO_SLIDES.map((s, idx) => normalizeHomeSlide(s, idx));

  const sectionCopy = {
    ...DEFAULT_HOME_SECTION_COPY,
    ...(saved?.sectionCopy || {}),
  };

  return { slides, sectionCopy };
}

export const usePageCmsStore = defineStore('pageCms', () => {
  const initialHome = loadInitialHomeCms();

  const homeSlides = ref(initialHome.slides);
  const homeCopy = ref(initialHome.sectionCopy);
  const bannerOverrides = ref(readStorage(PAGE_BANNERS_CMS_STORAGE_KEY, {}));
  const partnershipPageCopy = ref({
    ...DEFAULT_PARTNERSHIP_PAGE_COPY,
    ...readStorage(PARTNERSHIP_PAGE_COPY_KEY, {}),
  });
  const solutionsPageCopy = ref({
    ...DEFAULT_SOLUTIONS_PAGE_COPY,
    ...readStorage(SOLUTIONS_PAGE_COPY_KEY, {}),
  });
  const aboutSectionCopy = ref({
    ...DEFAULT_ABOUT_SECTION_COPY,
    ...readStorage(ABOUT_SECTION_COPY_KEY, {}),
  });

  function persistHome() {
    writeStorage(HOME_CMS_STORAGE_KEY, {
      slides: homeSlides.value,
      sectionCopy: homeCopy.value,
    });
  }

  function persistBanners() {
    writeStorage(PAGE_BANNERS_CMS_STORAGE_KEY, bannerOverrides.value);
  }

  function saveHomeCopy(patch) {
    homeCopy.value = { ...homeCopy.value, ...patch };
    persistHome();
  }

  function upsertHomeSlide(payload) {
    const existingIdx = homeSlides.value.findIndex((s) => s.id === payload.id);
    const normalized = normalizeHomeSlide(
      {
        ...payload,
        id: payload.id || `slide-${Date.now().toString(36)}`,
        isCustomTextOverlay:
          payload.isCustomTextOverlay !== undefined
            ? Boolean(payload.isCustomTextOverlay)
            : existingIdx === -1,
      },
      existingIdx >= 0 ? existingIdx : homeSlides.value.length
    );
    homeSlides.value = upsertByKey(homeSlides.value, normalized, 'id');
    persistHome();
    return normalized;
  }

  function deleteHomeSlide(id) {
    if (homeSlides.value.length <= 1) return false;
    homeSlides.value = removeByKey(homeSlides.value, id, 'id');
    persistHome();
    return true;
  }

  function moveHomeSlide(index, direction) {
    homeSlides.value = moveListItem(homeSlides.value, index, direction);
    persistHome();
  }

  function resetHomeDefaults() {
    homeSlides.value = DEFAULT_HOME_HERO_SLIDES.map((s, idx) => normalizeHomeSlide(s, idx));
    homeCopy.value = { ...DEFAULT_HOME_SECTION_COPY };
    persistHome();
  }

  function getBannerSlides(pageKey) {
    const base = PAGE_BANNERS[pageKey] || [];
    const override = bannerOverrides.value?.[pageKey];
    return applyBannerOverride(base, override);
  }

  function getBannerOverride(pageKey) {
    const base = PAGE_BANNERS[pageKey]?.[0] || {};
    const override = bannerOverrides.value?.[pageKey] || {};
    return {
      eyebrow: override.eyebrow ?? base.eyebrow ?? '',
      eyebrowKh: override.eyebrowKh ?? base.eyebrowKh ?? '',
      headlineLine1: override.headlineLine1 ?? base.headlineLine1 ?? '',
      headlineLine1Kh: override.headlineLine1Kh ?? base.headlineLine1Kh ?? '',
      headlineLine2: override.headlineLine2 ?? base.headlineLine2 ?? '',
      headlineLine2Kh: override.headlineLine2Kh ?? base.headlineLine2Kh ?? '',
      subtitle: override.subtitle ?? base.subtitle ?? '',
      subtitleKh: override.subtitleKh ?? base.subtitleKh ?? '',
      image: override.image ?? base.image ?? '',
      ctaLabel: override.ctaLabel ?? base.ctaLabel ?? '',
      ctaLabelKh: override.ctaLabelKh ?? base.ctaLabelKh ?? '',
      ctaTo: override.ctaTo ?? base.ctaTo ?? '',
      isCustomTextOverlay: Boolean(override.isCustomTextOverlay),
    };
  }

  function saveBannerOverride(pageKey, patch) {
    bannerOverrides.value = {
      ...bannerOverrides.value,
      [pageKey]: {
        ...(bannerOverrides.value?.[pageKey] || {}),
        ...patch,
      },
    };
    persistBanners();
  }

  function resetBannerOverride(pageKey) {
    const next = { ...bannerOverrides.value };
    delete next[pageKey];
    bannerOverrides.value = next;
    persistBanners();
  }

  function savePartnershipPageCopy(patch) {
    partnershipPageCopy.value = { ...partnershipPageCopy.value, ...patch };
    writeStorage(PARTNERSHIP_PAGE_COPY_KEY, partnershipPageCopy.value);
  }

  function resetPartnershipBannerAndCopy() {
    partnershipPageCopy.value = { ...DEFAULT_PARTNERSHIP_PAGE_COPY };
    writeStorage(PARTNERSHIP_PAGE_COPY_KEY, partnershipPageCopy.value);
    resetBannerOverride('partnership');
  }

  function saveSolutionsPageCopy(patch) {
    solutionsPageCopy.value = { ...solutionsPageCopy.value, ...patch };
    writeStorage(SOLUTIONS_PAGE_COPY_KEY, solutionsPageCopy.value);
  }

  function resetSolutionsPageCopy() {
    solutionsPageCopy.value = { ...DEFAULT_SOLUTIONS_PAGE_COPY };
    writeStorage(SOLUTIONS_PAGE_COPY_KEY, solutionsPageCopy.value);
    resetBannerOverride('solutions');
  }

  function saveAboutSectionCopy(patch) {
    aboutSectionCopy.value = { ...aboutSectionCopy.value, ...patch };
    writeStorage(ABOUT_SECTION_COPY_KEY, aboutSectionCopy.value);
  }

  function resetAboutBannerAndCopy() {
    aboutSectionCopy.value = { ...DEFAULT_ABOUT_SECTION_COPY };
    writeStorage(ABOUT_SECTION_COPY_KEY, aboutSectionCopy.value);
    resetBannerOverride('aboutUs');
  }

  return {
    homeSlides,
    homeCopy,
    bannerOverrides,
    partnershipPageCopy,
    solutionsPageCopy,
    aboutSectionCopy,
    saveHomeCopy,
    upsertHomeSlide,
    deleteHomeSlide,
    moveHomeSlide,
    resetHomeDefaults,
    getBannerSlides,
    getBannerOverride,
    saveBannerOverride,
    resetBannerOverride,
    savePartnershipPageCopy,
    resetPartnershipBannerAndCopy,
    saveSolutionsPageCopy,
    resetSolutionsPageCopy,
    saveAboutSectionCopy,
    resetAboutBannerAndCopy,
  };
});
