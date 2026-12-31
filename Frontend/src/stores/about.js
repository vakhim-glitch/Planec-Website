import { defineStore } from 'pinia';
import {
  INITIAL_ABOUT_DATA,
  INITIAL_FAQ_CATEGORIES,
  INITIAL_FAQS,
  INITIAL_SAMPLE_INQUIRIES,
} from '../data/aboutSeed.js';
import { aboutApi, contactInquiryApi, faqApi, isBackendOfflineError } from '../services/api.js';
import {
  generateInquiryReference,
  isDuplicateInquirySubmission,
  normalizeContactInquiry,
  validateContactInquiry,
} from '../utils/about.js';
import { useCatalogStore } from './catalog.js';
import { ensureActivityResetApplied } from '../utils/dispatchNotifications.js';

const ABOUT_STORAGE_KEY = 'planec_about_cms_v1';
const FAQ_STORAGE_KEY = 'planec_faq_cms_v1';
const INQUIRIES_STORAGE_KEY = 'planec_contact_inquiries_v2';
const LEGACY_INQUIRIES_KEY = 'planec_contact_inquiries_v1';

function clone(data) {
  return JSON.parse(JSON.stringify(data));
}

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return clone(fallback);
    const parsed = JSON.parse(raw);
    return parsed || clone(fallback);
  } catch {
    return clone(fallback);
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export const useAboutStore = defineStore('about', {
  state: () => {
    ensureActivityResetApplied();
    try {
      localStorage.removeItem(LEGACY_INQUIRIES_KEY);
    } catch {
      // Ignore storage errors
    }
    const savedAbout = readLocal(ABOUT_STORAGE_KEY, INITIAL_ABOUT_DATA);
    const savedFaqs = readLocal(FAQ_STORAGE_KEY, {
      categories: INITIAL_FAQ_CATEGORIES,
      faqs: INITIAL_FAQS,
    });
    const savedInquiries = readLocal(INQUIRIES_STORAGE_KEY, []);

    return {
      profile: { ...clone(INITIAL_ABOUT_DATA.profile), ...(savedAbout.profile || {}) },
      milestones: Array.isArray(savedAbout.milestones) && savedAbout.milestones.length
        ? savedAbout.milestones
        : clone(INITIAL_ABOUT_DATA.milestones),
      values: Array.isArray(savedAbout.values) && savedAbout.values.length
        ? savedAbout.values
        : clone(INITIAL_ABOUT_DATA.values),
      strengths: Array.isArray(savedAbout.strengths) && savedAbout.strengths.length
        ? savedAbout.strengths
        : clone(INITIAL_ABOUT_DATA.strengths),
      industries: Array.isArray(savedAbout.industries) && savedAbout.industries.length
        ? savedAbout.industries
        : clone(INITIAL_ABOUT_DATA.industries),
      faqCategories: Array.isArray(savedFaqs.categories) && savedFaqs.categories.length
        ? savedFaqs.categories
        : clone(INITIAL_FAQ_CATEGORIES),
      faqs: Array.isArray(savedFaqs.faqs) && savedFaqs.faqs.length
        ? savedFaqs.faqs
        : clone(INITIAL_FAQS),
      inquiries: Array.isArray(savedInquiries)
        ? savedInquiries.map(normalizeContactInquiry).filter(Boolean)
        : [],
      loading: false,
      inquiriesLoading: false,
      hydrated: false,
    };
  },

  getters: {
    activeMilestones: (state) =>
      state.milestones
        .filter((m) => m.isActive !== false)
        .sort((a, b) => Number(a.sortOrder ?? 0) - Number(b.sortOrder ?? 0)),
    activeValues: (state) =>
      state.values
        .filter((v) => v.isActive !== false)
        .sort((a, b) => Number(a.sortOrder ?? 0) - Number(b.sortOrder ?? 0)),
    activeStrengths: (state) =>
      state.strengths
        .filter((s) => s.isActive !== false)
        .sort((a, b) => Number(a.sortOrder ?? 0) - Number(b.sortOrder ?? 0)),
    activeIndustries: (state) =>
      state.industries
        .filter((i) => i.isActive !== false)
        .sort((a, b) => Number(a.sortOrder ?? 0) - Number(b.sortOrder ?? 0)),
    publishedFaqs: (state) =>
      state.faqs
        .filter((f) => f.isPublished !== false)
        .sort((a, b) => Number(a.sortOrder ?? 0) - Number(b.sortOrder ?? 0)),
    newInquiryCount: (state) => state.inquiries.filter((i) => i.status === 'New').length,
  },

  actions: {
    persistAbout() {
      writeLocal(ABOUT_STORAGE_KEY, {
        profile: this.profile,
        milestones: this.milestones,
        values: this.values,
        strengths: this.strengths,
        industries: this.industries,
      });
    },

    persistFaqs() {
      writeLocal(FAQ_STORAGE_KEY, {
        categories: this.faqCategories,
        faqs: this.faqs,
      });
    },

    persistInquiries() {
      writeLocal(INQUIRIES_STORAGE_KEY, this.inquiries);
    },

    clearAllInquiries() {
      this.inquiries = [];
      writeLocal(INQUIRIES_STORAGE_KEY, []);
      try {
        localStorage.removeItem(LEGACY_INQUIRIES_KEY);
      } catch {
        // Ignore storage errors
      }
    },

    async loadPublicAbout(force = false) {
      if (this.hydrated && !force) return;
      const catalog = useCatalogStore();
      const online = catalog.backendOnline === null ? await catalog.ensureBackendChecked() : catalog.backendOnline;
      if (!online) {
        this.hydrated = true;
        return;
      }

      this.loading = true;
      try {
        const [aboutRes, faqRes, catRes] = await Promise.all([
          aboutApi.get().catch(() => null),
          faqApi.list().catch(() => null),
          faqApi.categories().catch(() => null),
        ]);

        if (aboutRes?.data?.profile) {
          const p = aboutRes.data.profile;
          this.profile = {
            ...this.profile,
            companyName: p.company_name || this.profile.companyName,
            foundedYear: p.founded_year || this.profile.foundedYear,
            heroTitle: p.hero_title || this.profile.heroTitle,
            heroDescription: p.hero_description || this.profile.heroDescription,
            heroSupportingText: p.hero_supporting_text ?? this.profile.heroSupportingText,
            heroImage: p.hero_image || this.profile.heroImage,
            overviewTitle: p.overview_title || this.profile.overviewTitle,
            overviewIntro: p.overview_intro || this.profile.overviewIntro,
            overviewFocus: p.overview_focus ?? this.profile.overviewFocus,
            overviewExpertise: p.overview_expertise ?? this.profile.overviewExpertise,
            overviewCommitment: p.overview_commitment ?? this.profile.overviewCommitment,
            overviewImage: p.overview_image || this.profile.overviewImage,
            visionTitle: p.vision_title || this.profile.visionTitle,
            visionText: p.vision_text || this.profile.visionText,
            missionTitle: p.mission_title || this.profile.missionTitle,
            missionText: p.mission_text || this.profile.missionText,
            address: p.address || this.profile.address,
            phonePrimary: p.phone_primary || this.profile.phonePrimary,
            phoneSecondary: p.phone_secondary || this.profile.phoneSecondary,
            emailSales: p.email_sales || this.profile.emailSales,
            emailInfo: p.email_info || this.profile.emailInfo,
            website: p.website || this.profile.website,
            businessHours: p.business_hours || this.profile.businessHours,
            googleMapsUrl: p.google_maps_url || this.profile.googleMapsUrl,
            googleMapsEmbedUrl: p.google_maps_embed_url || this.profile.googleMapsEmbedUrl,
            companyProfilePdf: p.company_profile_pdf || this.profile.companyProfilePdf,
            whyChoose: Array.isArray(p.why_choose_json) && p.why_choose_json.length ? p.why_choose_json : this.profile.whyChoose,
          };
        }

        if (Array.isArray(aboutRes?.data?.milestones) && aboutRes.data.milestones.length) {
          this.milestones = aboutRes.data.milestones.map((m) => ({
            id: m.id,
            label: m.label,
            title: m.title,
            description: m.description,
            imageUrl: m.image_url || '',
            sortOrder: m.sort_order ?? 0,
            isActive: m.is_active !== false,
          }));
        }

        if (Array.isArray(aboutRes?.data?.values) && aboutRes.data.values.length) {
          this.values = aboutRes.data.values.map((v) => ({
            id: v.id,
            title: v.title,
            description: v.description,
            icon: v.icon || 'ShieldCheck',
            sortOrder: v.sort_order ?? 0,
            isActive: v.is_active !== false,
          }));
        }

        if (Array.isArray(aboutRes?.data?.strengths) && aboutRes.data.strengths.length) {
          this.strengths = aboutRes.data.strengths.map((s) => ({
            id: s.id,
            title: s.title,
            description: s.description,
            icon: s.icon || 'Package',
            sortOrder: s.sort_order ?? 0,
            isActive: s.is_active !== false,
          }));
        }

        if (Array.isArray(aboutRes?.data?.industries) && aboutRes.data.industries.length) {
          this.industries = aboutRes.data.industries.map((i) => ({
            id: i.id,
            slug: i.slug,
            title: i.title,
            description: i.description,
            imageUrl: i.image_url || '',
            solutionSlug: i.solution_slug || 'building',
            sortOrder: i.sort_order ?? 0,
            isActive: i.is_active !== false,
          }));
        }

        if (Array.isArray(catRes?.data) && catRes.data.length) {
          this.faqCategories = catRes.data.map((c) => ({
            id: c.id,
            slug: c.slug,
            name: c.name,
            description: c.description || '',
            icon: c.icon || 'HelpCircle',
            sortOrder: c.sort_order ?? 0,
          }));
        }

        if (Array.isArray(faqRes?.data) && faqRes.data.length) {
          this.faqs = faqRes.data.map((f) => ({
            id: f.id,
            categoryId: f.faq_category_id,
            categorySlug: f.category?.slug || 'general',
            categoryName: f.category?.name || 'General Information',
            question: f.question,
            answer: f.answer,
            relatedLinks: Array.isArray(f.related_links_json) ? f.related_links_json : [],
            sortOrder: f.sort_order ?? 0,
            isPublished: f.is_published !== false,
          }));
        }

        this.persistAbout();
        this.persistFaqs();
      } catch (err) {
        if (isBackendOfflineError(err)) catalog.backendOnline = false;
      } finally {
        this.hydrated = true;
        this.loading = false;
      }
    },

    async saveProfile(updates) {
      this.profile = { ...this.profile, ...updates };
      this.persistAbout();

      const catalog = useCatalogStore();
      if (catalog.backendOnline !== false) {
        try {
          await aboutApi.updateProfile({
            company_name: this.profile.companyName,
            founded_year: this.profile.foundedYear,
            hero_title: this.profile.heroTitle,
            hero_description: this.profile.heroDescription,
            hero_supporting_text: this.profile.heroSupportingText,
            hero_image: this.profile.heroImage,
            overview_title: this.profile.overviewTitle,
            overview_intro: this.profile.overviewIntro,
            overview_focus: this.profile.overviewFocus,
            overview_expertise: this.profile.overviewExpertise,
            overview_commitment: this.profile.overviewCommitment,
            overview_image: this.profile.overviewImage,
            vision_title: this.profile.visionTitle,
            vision_text: this.profile.visionText,
            mission_title: this.profile.missionTitle,
            mission_text: this.profile.missionText,
            address: this.profile.address,
            phone_primary: this.profile.phonePrimary,
            phone_secondary: this.profile.phoneSecondary,
            email_sales: this.profile.emailSales,
            email_info: this.profile.emailInfo,
            website: this.profile.website,
            business_hours: this.profile.businessHours,
            google_maps_url: this.profile.googleMapsUrl,
            google_maps_embed_url: this.profile.googleMapsEmbedUrl,
            company_profile_pdf: this.profile.companyProfilePdf,
            why_choose_json: this.profile.whyChoose,
          });
        } catch (err) {
          if (isBackendOfflineError(err)) catalog.backendOnline = false;
        }
      }
    },

    async upsertMilestone(item) {
      const idx = this.milestones.findIndex((m) => String(m.id) === String(item.id));
      const record = {
        id: item.id || `ms-${Date.now()}`,
        label: String(item.label || '').trim(),
        title: String(item.title || '').trim(),
        description: String(item.description || '').trim(),
        imageUrl: String(item.imageUrl || '').trim(),
        sortOrder: Number(item.sortOrder ?? this.milestones.length + 1),
        isActive: item.isActive !== false,
      };
      if (idx >= 0) this.milestones.splice(idx, 1, record);
      else this.milestones.push(record);
      this.persistAbout();

      const catalog = useCatalogStore();
      if (catalog.backendOnline !== false) {
        try {
          const payload = {
            label: record.label,
            title: record.title,
            description: record.description,
            image_url: record.imageUrl || null,
            sort_order: record.sortOrder,
            is_active: record.isActive,
          };
          if (idx >= 0 && typeof record.id === 'number') {
            await aboutApi.updateMilestone(record.id, payload);
          } else {
            const res = await aboutApi.createMilestone(payload);
            if (res?.data?.id) record.id = res.data.id;
            this.persistAbout();
          }
        } catch (err) {
          if (isBackendOfflineError(err)) catalog.backendOnline = false;
        }
      }
      return record;
    },

    async deleteMilestone(id) {
      this.milestones = this.milestones.filter((m) => String(m.id) !== String(id));
      this.persistAbout();
      const catalog = useCatalogStore();
      if (catalog.backendOnline !== false && typeof id === 'number') {
        try {
          await aboutApi.deleteMilestone(id);
        } catch (err) {
          if (isBackendOfflineError(err)) catalog.backendOnline = false;
        }
      }
    },

    async upsertValue(item) {
      const idx = this.values.findIndex((v) => String(v.id) === String(item.id));
      const record = {
        id: item.id || `val-${Date.now()}`,
        title: String(item.title || '').trim(),
        description: String(item.description || '').trim(),
        icon: item.icon || 'ShieldCheck',
        sortOrder: Number(item.sortOrder ?? this.values.length + 1),
        isActive: item.isActive !== false,
      };
      if (idx >= 0) this.values.splice(idx, 1, record);
      else this.values.push(record);
      this.persistAbout();

      const catalog = useCatalogStore();
      if (catalog.backendOnline !== false) {
        try {
          const payload = {
            title: record.title,
            description: record.description,
            icon: record.icon,
            sort_order: record.sortOrder,
            is_active: record.isActive,
          };
          if (idx >= 0 && typeof record.id === 'number') {
            await aboutApi.updateValue(record.id, payload);
          } else {
            const res = await aboutApi.createValue(payload);
            if (res?.data?.id) record.id = res.data.id;
            this.persistAbout();
          }
        } catch (err) {
          if (isBackendOfflineError(err)) catalog.backendOnline = false;
        }
      }
      return record;
    },

    async deleteValue(id) {
      this.values = this.values.filter((v) => String(v.id) !== String(id));
      this.persistAbout();
      const catalog = useCatalogStore();
      if (catalog.backendOnline !== false && typeof id === 'number') {
        try {
          await aboutApi.deleteValue(id);
        } catch (err) {
          if (isBackendOfflineError(err)) catalog.backendOnline = false;
        }
      }
    },

    async upsertStrength(item) {
      const idx = this.strengths.findIndex((s) => String(s.id) === String(item.id));
      const record = {
        id: item.id || `str-${Date.now()}`,
        title: String(item.title || '').trim(),
        description: String(item.description || '').trim(),
        icon: item.icon || 'Package',
        sortOrder: Number(item.sortOrder ?? this.strengths.length + 1),
        isActive: item.isActive !== false,
      };
      if (idx >= 0) this.strengths.splice(idx, 1, record);
      else this.strengths.push(record);
      this.persistAbout();

      const catalog = useCatalogStore();
      if (catalog.backendOnline !== false) {
        try {
          const payload = {
            title: record.title,
            description: record.description,
            icon: record.icon,
            sort_order: record.sortOrder,
            is_active: record.isActive,
          };
          if (idx >= 0 && typeof record.id === 'number') {
            await aboutApi.updateStrength(record.id, payload);
          } else {
            const res = await aboutApi.createStrength(payload);
            if (res?.data?.id) record.id = res.data.id;
            this.persistAbout();
          }
        } catch (err) {
          if (isBackendOfflineError(err)) catalog.backendOnline = false;
        }
      }
      return record;
    },

    async deleteStrength(id) {
      this.strengths = this.strengths.filter((s) => String(s.id) !== String(id));
      this.persistAbout();
      const catalog = useCatalogStore();
      if (catalog.backendOnline !== false && typeof id === 'number') {
        try {
          await aboutApi.deleteStrength(id);
        } catch (err) {
          if (isBackendOfflineError(err)) catalog.backendOnline = false;
        }
      }
    },

    async upsertIndustry(item) {
      const idx = this.industries.findIndex((i) => String(i.id) === String(item.id));
      const slug =
        String(item.slug || '')
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') ||
        String(item.title || 'industry')
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-');

      const record = {
        id: item.id || `ind-${Date.now()}`,
        slug,
        title: String(item.title || '').trim(),
        description: String(item.description || '').trim(),
        imageUrl: String(item.imageUrl || '').trim(),
        solutionSlug: item.solutionSlug || 'building',
        sortOrder: Number(item.sortOrder ?? this.industries.length + 1),
        isActive: item.isActive !== false,
      };
      if (idx >= 0) this.industries.splice(idx, 1, record);
      else this.industries.push(record);
      this.persistAbout();

      const catalog = useCatalogStore();
      if (catalog.backendOnline !== false) {
        try {
          const payload = {
            slug: record.slug,
            title: record.title,
            description: record.description,
            image_url: record.imageUrl || null,
            solution_slug: record.solutionSlug,
            sort_order: record.sortOrder,
            is_active: record.isActive,
          };
          if (idx >= 0 && typeof record.id === 'number') {
            await aboutApi.updateIndustry(record.id, payload);
          } else {
            const res = await aboutApi.createIndustry(payload);
            if (res?.data?.id) record.id = res.data.id;
            this.persistAbout();
          }
        } catch (err) {
          if (isBackendOfflineError(err)) catalog.backendOnline = false;
        }
      }
      return record;
    },

    async deleteIndustry(id) {
      this.industries = this.industries.filter((i) => String(i.id) !== String(id));
      this.persistAbout();
      const catalog = useCatalogStore();
      if (catalog.backendOnline !== false && typeof id === 'number') {
        try {
          await aboutApi.deleteIndustry(id);
        } catch (err) {
          if (isBackendOfflineError(err)) catalog.backendOnline = false;
        }
      }
    },

    async upsertFaq(item) {
      const cat =
        this.faqCategories.find((c) => String(c.slug) === String(item.categorySlug)) ||
        this.faqCategories.find((c) => Number(c.id) === Number(item.categoryId)) ||
        this.faqCategories[0];

      const idx = this.faqs.findIndex((f) => String(f.id) === String(item.id));
      const record = {
        id: item.id || `faq-${Date.now()}`,
        categoryId: cat?.id ?? 1,
        categorySlug: cat?.slug || 'general',
        categoryName: cat?.name || 'General Information',
        question: String(item.question || '').trim(),
        answer: String(item.answer || '').trim(),
        relatedLinks: Array.isArray(item.relatedLinks) ? item.relatedLinks : [],
        sortOrder: Number(item.sortOrder ?? this.faqs.length + 1),
        isPublished: item.isPublished !== false,
      };
      if (idx >= 0) this.faqs.splice(idx, 1, record);
      else this.faqs.push(record);
      this.persistFaqs();

      const catalog = useCatalogStore();
      if (catalog.backendOnline !== false) {
        try {
          const payload = {
            faq_category_id: record.categoryId,
            question: record.question,
            answer: record.answer,
            related_links_json: record.relatedLinks,
            sort_order: record.sortOrder,
            is_published: record.isPublished,
          };
          if (idx >= 0 && typeof record.id === 'number') {
            await faqApi.update(record.id, payload);
          } else {
            const res = await faqApi.create(payload);
            if (res?.data?.id) record.id = res.data.id;
            this.persistFaqs();
          }
        } catch (err) {
          if (isBackendOfflineError(err)) catalog.backendOnline = false;
        }
      }
      return record;
    },

    async deleteFaq(id) {
      this.faqs = this.faqs.filter((f) => String(f.id) !== String(id));
      this.persistFaqs();
      const catalog = useCatalogStore();
      if (catalog.backendOnline !== false && typeof id === 'number') {
        try {
          await faqApi.delete(id);
        } catch (err) {
          if (isBackendOfflineError(err)) catalog.backendOnline = false;
        }
      }
    },

    async submitContactInquiry(form) {
      const check = validateContactInquiry(form);
      if (!check.valid) {
        return { ok: false, errors: check.errors };
      }

      if (isDuplicateInquirySubmission(this.inquiries, form)) {
        return {
          ok: false,
          duplicate: true,
          message: 'This inquiry was already submitted moments ago. Please wait before resending.',
        };
      }

      const payload = {
        full_name: String(form.fullName).trim(),
        company_name: String(form.companyName || '').trim() || null,
        email: String(form.email).trim(),
        phone: String(form.phone || '').trim() || null,
        subject: String(form.subject).trim(),
        inquiry_type: form.inquiryType,
        related_part_number: String(form.relatedPartNumber || '').trim() || null,
        message: String(form.message).trim(),
      };

      const catalog = useCatalogStore();
      let referenceCode = generateInquiryReference();
      let createdId = `inq_${Date.now()}`;
      let submittedAt = new Date().toISOString();

      const isOnline =
        catalog.backendOnline === null ? await catalog.ensureBackendChecked() : catalog.backendOnline;
      if (isOnline) {
        try {
          const res = await contactInquiryApi.submit(payload);
          if (res?.data?.reference_code) referenceCode = res.data.reference_code;
          if (res?.data?.id) createdId = res.data.id;
          if (res?.data?.submitted_at) submittedAt = res.data.submitted_at;
        } catch (err) {
          if (isBackendOfflineError(err)) {
            catalog.backendOnline = false;
          } else if (err?.response?.status === 422) {
            return {
              ok: false,
              message: err?.response?.data?.message || 'Please review the highlighted fields.',
            };
          } else if (err?.response?.status === 429) {
            return {
              ok: false,
              message: 'Too many inquiries submitted in a short period. Please try again in a minute.',
            };
          }
        }
      }

      const record = normalizeContactInquiry({
        id: createdId,
        referenceCode,
        fullName: payload.full_name,
        companyName: payload.company_name || '',
        email: payload.email,
        phone: payload.phone || '',
        subject: payload.subject,
        inquiryType: payload.inquiry_type,
        relatedPartNumber: payload.related_part_number || '',
        message: payload.message,
        status: 'New',
        internalNotes: '',
        submittedAt,
      });

      this.inquiries = [record, ...this.inquiries];
      this.persistInquiries();

      return {
        ok: true,
        inquiry: record,
      };
    },

    async loadAdminInquiries() {
      const catalog = useCatalogStore();
      const online = catalog.backendOnline === null ? await catalog.ensureBackendChecked() : catalog.backendOnline;
      if (!online) return;

      this.inquiriesLoading = true;
      try {
        const res = await contactInquiryApi.adminList({ per_page: 100 });
        if (Array.isArray(res?.data)) {
          this.inquiries = res.data.map(normalizeContactInquiry).filter(Boolean);
          this.persistInquiries();
        }
      } catch (err) {
        if (isBackendOfflineError(err)) catalog.backendOnline = false;
      } finally {
        this.inquiriesLoading = false;
      }
    },

    async updateInquiry(id, updates) {
      const target = this.inquiries.find((i) => String(i.id) === String(id));
      if (!target) return null;

      if (updates.status) target.status = updates.status;
      if (updates.internalNotes !== undefined) target.internalNotes = String(updates.internalNotes);
      this.persistInquiries();

      const catalog = useCatalogStore();
      if (catalog.backendOnline !== false && typeof target.id === 'number') {
        try {
          await contactInquiryApi.adminUpdate(target.id, {
            status: target.status,
            internal_notes: target.internalNotes,
          });
        } catch (err) {
          if (isBackendOfflineError(err)) catalog.backendOnline = false;
        }
      }

      return target;
    },
  },
});
