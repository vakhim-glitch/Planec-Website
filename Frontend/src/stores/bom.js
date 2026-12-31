import { defineStore } from 'pinia';
import {
  BOM_CMS_STORAGE_KEY,
  BOM_PORTAL_LABEL,
  BOM_PORTAL_URL,
  BOM_SOLUTIONS,
  DEFAULT_BOM_CONFIG,
  derivePortalLabelFromUrl,
  normalizeBomImageUrl,
  normalizeBomUrl,
} from '../utils/bomPortal.js';

function clone(data) {
  return JSON.parse(JSON.stringify(data));
}

function mergeSolutions(savedSolutions) {
  const defaults = clone(BOM_SOLUTIONS);
  if (!Array.isArray(savedSolutions) || savedSolutions.length === 0) {
    return defaults;
  }
  return defaults.map((def) => {
    const match = savedSolutions.find((item) => item && item.id === def.id);
    if (!match) return def;
    return {
      ...def,
      titleEn: String(match.titleEn ?? def.titleEn).trim() || def.titleEn,
      titleKh: String(match.titleKh ?? def.titleKh).trim() || def.titleKh,
      summaryEn: String(match.summaryEn ?? def.summaryEn).trim() || def.summaryEn,
      summaryKh: String(match.summaryKh ?? def.summaryKh).trim() || def.summaryKh,
      image: normalizeBomImageUrl(match.image, def.image) || def.image,
      customLink: String(match.customLink ?? '').trim()
        ? normalizeBomUrl(match.customLink, '')
        : '',
    };
  });
}

function loadStoredConfig() {
  try {
    const raw = localStorage.getItem(BOM_CMS_STORAGE_KEY);
    if (!raw) return clone(DEFAULT_BOM_CONFIG);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return clone(DEFAULT_BOM_CONFIG);

    const portalUrl = normalizeBomUrl(parsed.portalUrl, BOM_PORTAL_URL) || BOM_PORTAL_URL;
    const portalLabel =
      String(parsed.portalLabel ?? '').trim() || derivePortalLabelFromUrl(portalUrl, BOM_PORTAL_LABEL);

    return {
      ...clone(DEFAULT_BOM_CONFIG),
      portalUrl,
      portalLabel,
      heroImage: normalizeBomImageUrl(parsed.heroImage, DEFAULT_BOM_CONFIG.heroImage) || DEFAULT_BOM_CONFIG.heroImage,
      heroTitleEn: String(parsed.heroTitleEn ?? DEFAULT_BOM_CONFIG.heroTitleEn).trim() || DEFAULT_BOM_CONFIG.heroTitleEn,
      heroTitleKh: String(parsed.heroTitleKh ?? DEFAULT_BOM_CONFIG.heroTitleKh).trim() || DEFAULT_BOM_CONFIG.heroTitleKh,
      heroSubtitleEn:
        String(parsed.heroSubtitleEn ?? DEFAULT_BOM_CONFIG.heroSubtitleEn).trim() || DEFAULT_BOM_CONFIG.heroSubtitleEn,
      heroSubtitleKh:
        String(parsed.heroSubtitleKh ?? DEFAULT_BOM_CONFIG.heroSubtitleKh).trim() || DEFAULT_BOM_CONFIG.heroSubtitleKh,
      ctaLabelEn: String(parsed.ctaLabelEn ?? DEFAULT_BOM_CONFIG.ctaLabelEn).trim() || DEFAULT_BOM_CONFIG.ctaLabelEn,
      ctaLabelKh: String(parsed.ctaLabelKh ?? DEFAULT_BOM_CONFIG.ctaLabelKh).trim() || DEFAULT_BOM_CONFIG.ctaLabelKh,
      openInNewTab: Boolean(parsed.openInNewTab),
      solutions: mergeSolutions(parsed.solutions),
      updatedAt: parsed.updatedAt || null,
    };
  } catch {
    return clone(DEFAULT_BOM_CONFIG);
  }
}

function writeStoredConfig(config) {
  try {
    localStorage.setItem(BOM_CMS_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors
  }
}

export const useBomStore = defineStore('bom', {
  state: () => ({
    config: loadStoredConfig(),
  }),

  getters: {
    portalUrl: (state) => state.config.portalUrl || BOM_PORTAL_URL,
    portalLabel: (state) => state.config.portalLabel || BOM_PORTAL_LABEL,
    heroImage: (state) => state.config.heroImage || DEFAULT_BOM_CONFIG.heroImage,
    solutions: (state) => state.config.solutions || BOM_SOLUTIONS,
  },

  actions: {
    persist() {
      writeStoredConfig(this.config);
    },

    saveConfig(nextDraft) {
      const safePortalUrl = normalizeBomUrl(nextDraft?.portalUrl, BOM_PORTAL_URL) || BOM_PORTAL_URL;
      const safeLabel =
        String(nextDraft?.portalLabel ?? '').trim() ||
        derivePortalLabelFromUrl(safePortalUrl, BOM_PORTAL_LABEL);
      const safeHeroImage =
        normalizeBomImageUrl(nextDraft?.heroImage, DEFAULT_BOM_CONFIG.heroImage) ||
        DEFAULT_BOM_CONFIG.heroImage;

      this.config = {
        ...clone(DEFAULT_BOM_CONFIG),
        portalUrl: safePortalUrl,
        portalLabel: safeLabel,
        heroImage: safeHeroImage,
        heroTitleEn:
          String(nextDraft?.heroTitleEn ?? DEFAULT_BOM_CONFIG.heroTitleEn).trim() ||
          DEFAULT_BOM_CONFIG.heroTitleEn,
        heroTitleKh:
          String(nextDraft?.heroTitleKh ?? DEFAULT_BOM_CONFIG.heroTitleKh).trim() ||
          DEFAULT_BOM_CONFIG.heroTitleKh,
        heroSubtitleEn:
          String(nextDraft?.heroSubtitleEn ?? DEFAULT_BOM_CONFIG.heroSubtitleEn).trim() ||
          DEFAULT_BOM_CONFIG.heroSubtitleEn,
        heroSubtitleKh:
          String(nextDraft?.heroSubtitleKh ?? DEFAULT_BOM_CONFIG.heroSubtitleKh).trim() ||
          DEFAULT_BOM_CONFIG.heroSubtitleKh,
        ctaLabelEn:
          String(nextDraft?.ctaLabelEn ?? DEFAULT_BOM_CONFIG.ctaLabelEn).trim() ||
          DEFAULT_BOM_CONFIG.ctaLabelEn,
        ctaLabelKh:
          String(nextDraft?.ctaLabelKh ?? DEFAULT_BOM_CONFIG.ctaLabelKh).trim() ||
          DEFAULT_BOM_CONFIG.ctaLabelKh,
        openInNewTab: Boolean(nextDraft?.openInNewTab),
        solutions: mergeSolutions(nextDraft?.solutions),
        updatedAt: new Date().toISOString(),
      };

      this.persist();
      return this.config;
    },

    resetToDefaults() {
      this.config = {
        ...clone(DEFAULT_BOM_CONFIG),
        updatedAt: new Date().toISOString(),
      };
      this.persist();
      return this.config;
    },
  },
});
