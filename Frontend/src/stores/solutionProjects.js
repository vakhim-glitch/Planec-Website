import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import {
  INITIAL_SHOWCASE_CATEGORIES,
  INITIAL_SHOWCASE_PROJECTS,
} from '../data/solutionProjectsSeed.js';
import {
  slugifyProject,
  parseYouTubeVideoId,
  buildYouTubeThumbnailUrl,
  detectVideoPlatform,
} from '../utils/solutionProjects.js';
import { solutionShowcaseApi, isBackendOfflineError } from '../services/api.js';
import { useCatalogStore } from './catalog.js';

const STORAGE_CATEGORIES_KEY = 'planec_solution_showcase_categories_v1';
const STORAGE_PROJECTS_KEY = 'planec_solution_showcase_projects_v1';

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return structuredClone(fallback);
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : structuredClone(fallback);
  } catch {
    return structuredClone(fallback);
  }
}

export const useSolutionProjectsStore = defineStore('solutionProjects', () => {
  const catalog = useCatalogStore();
  const categories = ref(loadFromStorage(STORAGE_CATEGORIES_KEY, INITIAL_SHOWCASE_CATEGORIES));
  const projects = ref(loadFromStorage(STORAGE_PROJECTS_KEY, INITIAL_SHOWCASE_PROJECTS));
  const loading = ref(false);
  const loadedFromApi = ref(false);

  async function isApiOnline() {
    return catalog.backendOnline === null
      ? await catalog.ensureBackendChecked()
      : Boolean(catalog.backendOnline);
  }

  function persistLocal() {
    try {
      localStorage.setItem(STORAGE_CATEGORIES_KEY, JSON.stringify(categories.value));
      localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(projects.value));
    } catch {
      // Ignore storage quota errors
    }
  }

  const publishedCategories = computed(() =>
    [...categories.value]
      .filter((c) => c.isPublished !== false)
      .sort((a, b) => (Number(a.displayOrder) || 0) - (Number(b.displayOrder) || 0))
  );

  const allCategories = computed(() =>
    [...categories.value].sort(
      (a, b) => (Number(a.displayOrder) || 0) - (Number(b.displayOrder) || 0)
    )
  );

  const publicProjects = computed(() => {
    const publishedCatSlugs = new Set(publishedCategories.value.map((c) => c.slug));
    return [...projects.value]
      .filter((p) => p.status !== 'draft' && publishedCatSlugs.has(p.categorySlug))
      .sort((a, b) => (Number(a.displayOrder) || 0) - (Number(b.displayOrder) || 0));
  });

  function getCategoryById(id) {
    return categories.value.find((c) => String(c.id) === String(id)) || null;
  }

  function getCategoryBySlug(slug) {
    return categories.value.find((c) => c.slug === slug) || null;
  }

  function getProjectBySlug(slug) {
    return projects.value.find((p) => p.slug === slug) || null;
  }

  function getProjectById(id) {
    return projects.value.find((p) => String(p.id) === String(id)) || null;
  }

  async function fetchShowcase(options = {}) {
    loading.value = true;
    try {
      const online = await isApiOnline();
      if (!online) return;
      const [catsRes, projsRes] = await Promise.all([
        solutionShowcaseApi.listCategories(
          options.includeUnpublished ? { include_unpublished: 1 } : {}
        ),
        solutionShowcaseApi.listProjects({
          per_page: 60,
          ...(options.includeDrafts ? { include_drafts: 1 } : {}),
        }),
      ]);
      if (Array.isArray(catsRes?.data) && catsRes.data.length > 0) {
        categories.value = catsRes.data;
      }
      if (Array.isArray(projsRes?.data) && projsRes.data.length > 0) {
        projects.value = projsRes.data;
      }
      loadedFromApi.value = true;
      persistLocal();
    } catch (err) {
      if (isBackendOfflineError(err)) {
        catalog.backendOnline = false;
      }
    } finally {
      loading.value = false;
    }
  }

  async function fetchProjectDetail(slug, preview = false) {
    try {
      const online = await isApiOnline();
      if (online) {
        const res = await solutionShowcaseApi.getProject(slug, preview ? { preview: 1 } : {});
        if (res?.data) {
          const idx = projects.value.findIndex((p) => p.slug === slug);
          if (idx >= 0) {
            projects.value[idx] = { ...projects.value[idx], ...res.data };
          } else {
            projects.value.push(res.data);
          }
          persistLocal();
          return res.data;
        }
      }
    } catch (err) {
      if (isBackendOfflineError(err)) {
        catalog.backendOnline = false;
      }
    }
    return getProjectBySlug(slug);
  }

  // -------------------------------------------------------------------------
  // CATEGORY CRUD (Syncs with API when available, falls back cleanly locally)
  // -------------------------------------------------------------------------

  async function saveCategory(payload) {
    const isEdit = Boolean(payload.id && getCategoryById(payload.id));
    const slug = slugifyProject(payload.slug || payload.name) || `category-${Date.now()}`;
    const record = {
      id: isEdit ? payload.id : `cat-${slug}-${Date.now().toString(36)}`,
      slug,
      name: String(payload.name || '').trim(),
      shortDescription: String(payload.shortDescription || '').trim(),
      description: String(payload.description || '').trim(),
      icon: payload.icon || 'ShieldCheck',
      coverImage: payload.coverImage || '/assets/solutions/cctv-surveillance.jpg',
      displayOrder: Number(payload.displayOrder) || categories.value.length + 1,
      isPublished: payload.isPublished !== false,
    };

    try {
      if (await isApiOnline()) {
        const apiPayload = {
          name: record.name,
          slug: record.slug,
          short_description: record.shortDescription,
          description: record.description,
          icon: record.icon,
          cover_image: record.coverImage,
          display_order: record.displayOrder,
          is_published: record.isPublished,
        };
        const res = isEdit
          ? await solutionShowcaseApi.updateCategory(record.id, apiPayload)
          : await solutionShowcaseApi.createCategory(apiPayload);
        if (res?.data) {
          Object.assign(record, res.data);
        }
      }
    } catch (err) {
      if (isBackendOfflineError(err)) {
        catalog.backendOnline = false;
      }
    }

    if (isEdit) {
      const idx = categories.value.findIndex((c) => String(c.id) === String(record.id));
      if (idx >= 0) categories.value[idx] = record;
      // Keep denormalized categorySlug/categoryName in sync on projects
      projects.value.forEach((p) => {
        if (String(p.categoryId) === String(record.id)) {
          p.categorySlug = record.slug;
          p.categoryName = record.name;
        }
      });
    } else {
      categories.value.push(record);
    }

    persistLocal();
    return record;
  }

  async function deleteCategory(id) {
    try {
      if (await isApiOnline()) {
        await solutionShowcaseApi.deleteCategory(id);
      }
    } catch (err) {
      if (isBackendOfflineError(err)) {
        catalog.backendOnline = false;
      }
    }
    categories.value = categories.value.filter((c) => String(c.id) !== String(id));
    persistLocal();
  }

  // -------------------------------------------------------------------------
  // PROJECT CRUD + MEDIA MANAGEMENT
  // -------------------------------------------------------------------------

  async function saveProject(payload) {
    const isEdit = Boolean(payload.id && getProjectById(payload.id));
    const cat = getCategoryById(payload.categoryId) || categories.value[0];
    const baseSlug = slugifyProject(payload.slug || payload.title) || `project-${Date.now()}`;

    // Ensure unique slug when creating
    let uniqueSlug = baseSlug;
    if (!isEdit && projects.value.some((p) => p.slug === uniqueSlug)) {
      uniqueSlug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;
    }

    const normalizedVideos = (payload.videos || []).map((v, idx) => {
      const platform = v.platform || detectVideoPlatform(v.videoUrl);
      const ytId = platform === 'youtube' ? parseYouTubeVideoId(v.videoUrl) : null;
      return {
        id: v.id || `vid-${Date.now()}-${idx}`,
        title: String(v.title || '').trim(),
        description: String(v.description || '').trim(),
        platform,
        videoUrl: String(v.videoUrl || '').trim(),
        youtubeVideoId: ytId,
        thumbnailUrl:
          String(v.thumbnailUrl || '').trim() ||
          (ytId ? buildYouTubeThumbnailUrl(ytId) : payload.coverImage || ''),
        displayOrder: Number(v.displayOrder) || idx + 1,
      };
    });

    const record = {
      id: isEdit ? payload.id : `proj-${Date.now().toString(36)}`,
      categoryId: cat?.id || payload.categoryId,
      categorySlug: cat?.slug || payload.categorySlug || 'cctv-surveillance',
      categoryName: cat?.name || payload.categoryName || 'CCTV & Surveillance',
      slug: uniqueSlug,
      title: String(payload.title || '').trim(),
      shortDescription: String(payload.shortDescription || '').trim(),
      fullDescription: String(payload.fullDescription || '').trim(),
      problemStatement: String(payload.problemStatement || '').trim(),
      howItWorks: String(payload.howItWorks || '').trim(),
      applicationsText: String(payload.applicationsText || '').trim(),
      coverImage: payload.coverImage || cat?.coverImage || '/assets/solutions/cctv-surveillance.jpg',
      status: ['draft', 'demo', 'published'].includes(payload.status) ? payload.status : 'draft',
      isFeatured: Boolean(payload.isFeatured),
      brandName: String(payload.brandName || '').trim(),
      technologyTags: Array.isArray(payload.technologyTags)
        ? payload.technologyTags.map((t) => String(t).trim()).filter(Boolean)
        : [],
      seoTitle: String(payload.seoTitle || '').trim(),
      seoDescription: String(payload.seoDescription || '').trim(),
      displayOrder: Number(payload.displayOrder) || projects.value.length + 1,
      publishedAt:
        payload.status === 'published' || payload.status === 'demo'
          ? payload.publishedAt || new Date().toISOString()
          : payload.publishedAt || null,
      images: Array.isArray(payload.images) ? payload.images : [],
      videos: normalizedVideos,
      documents: Array.isArray(payload.documents) ? payload.documents : [],
      diagrams: Array.isArray(payload.diagrams) ? payload.diagrams : [],
      links: Array.isArray(payload.links) ? payload.links : [],
      productPartNumbers: Array.isArray(payload.productPartNumbers)
        ? payload.productPartNumbers
        : [],
    };

    try {
      if (await isApiOnline()) {
        const apiPayload = {
          category_id: record.categoryId,
          title: record.title,
          slug: record.slug,
          short_description: record.shortDescription,
          full_description: record.fullDescription,
          problem_statement: record.problemStatement,
          how_it_works: record.howItWorks,
          applications_text: record.applicationsText,
          cover_image: record.coverImage,
          status: record.status,
          is_featured: record.isFeatured,
          brand_name: record.brandName,
          technology_tags: record.technologyTags,
          seo_title: record.seoTitle,
          seo_description: record.seoDescription,
          display_order: record.displayOrder,
        };
        if (isEdit) {
          await solutionShowcaseApi.updateProject(record.id, apiPayload);
        } else {
          await solutionShowcaseApi.createProject(apiPayload);
        }
      }
    } catch (err) {
      if (isBackendOfflineError(err)) {
        catalog.backendOnline = false;
      }
    }

    if (isEdit) {
      const idx = projects.value.findIndex((p) => String(p.id) === String(record.id));
      if (idx >= 0) projects.value[idx] = record;
    } else {
      projects.value.unshift(record);
    }

    persistLocal();
    return record;
  }

  async function deleteProject(id) {
    try {
      if (await isApiOnline()) {
        await solutionShowcaseApi.deleteProject(id);
      }
    } catch (err) {
      if (isBackendOfflineError(err)) {
        catalog.backendOnline = false;
      }
    }
    projects.value = projects.value.filter((p) => String(p.id) !== String(id));
    persistLocal();
  }

  async function updateProjectStatus(id, status) {
    const project = getProjectById(id);
    if (!project) return null;
    return saveProject({ ...project, status });
  }

  async function toggleFeatured(id) {
    const project = getProjectById(id);
    if (!project) return null;
    return saveProject({ ...project, isFeatured: !project.isFeatured });
  }

  function resetToSeed() {
    categories.value = structuredClone(INITIAL_SHOWCASE_CATEGORIES);
    projects.value = structuredClone(INITIAL_SHOWCASE_PROJECTS);
    persistLocal();
  }

  return {
    categories,
    projects,
    loading,
    loadedFromApi,
    publishedCategories,
    allCategories,
    publicProjects,
    getCategoryById,
    getCategoryBySlug,
    getProjectBySlug,
    getProjectById,
    fetchShowcase,
    fetchProjectDetail,
    saveCategory,
    deleteCategory,
    saveProject,
    deleteProject,
    updateProjectStatus,
    toggleFeatured,
    resetToSeed,
  };
});
