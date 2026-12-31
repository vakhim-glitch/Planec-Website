import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { isBackendOfflineError, solutionApi } from '../services/api.js';
import { useCatalogStore } from './catalog.js';
import {
  DEFAULT_SOLUTION_PROCESS_STEPS,
  INITIAL_SOLUTIONS,
} from '../data/solutionsSeed.js';
import {
  dedupeIdList,
  normalizeSolution,
  slugifySolution,
} from '../utils/solutions.js';

const SOLUTIONS_STORAGE_KEY = 'planec_solutions_cms_v1';
const PROCESS_STORAGE_KEY = 'planec_solution_process_v1';

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function loadInitialSolutions() {
  const stored = readStorage(SOLUTIONS_STORAGE_KEY, null);
  if (Array.isArray(stored) && stored.length > 0) {
    const normalized = stored.map(normalizeSolution).filter(Boolean);
    if (normalized.length > 0) {
      return normalized.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
    }
  }
  return INITIAL_SOLUTIONS.map(normalizeSolution)
    .filter(Boolean)
    .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
}

function loadInitialProcessSteps() {
  const stored = readStorage(PROCESS_STORAGE_KEY, null);
  if (Array.isArray(stored) && stored.length > 0) {
    return stored;
  }
  return DEFAULT_SOLUTION_PROCESS_STEPS.map((s) => ({ ...s }));
}

export const useSolutionsStore = defineStore('solutions', () => {
  const solutions = ref(loadInitialSolutions());
  const processSteps = ref(loadInitialProcessSteps());
  const loading = ref(false);
  const syncedFromApi = ref(false);

  const publishedSolutions = computed(() =>
    [...solutions.value]
      .filter((s) => s.isPublished)
      .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
  );

  const orderedSolutions = computed(() =>
    [...solutions.value].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
  );

  function persistLocal() {
    writeStorage(SOLUTIONS_STORAGE_KEY, solutions.value);
  }

  function persistProcess() {
    writeStorage(PROCESS_STORAGE_KEY, processSteps.value);
  }

  function findBySlug(slug) {
    const clean = slugifySolution(slug);
    return solutions.value.find((s) => s.slug === clean) || null;
  }

  function findById(id) {
    return solutions.value.find((s) => String(s.id) === String(id)) || null;
  }

  async function syncFromBackend(includeUnpublished = false) {
    const catalog = useCatalogStore();
    const isOnline =
      catalog.backendOnline === null
        ? await catalog.ensureBackendChecked()
        : catalog.backendOnline;
    if (!isOnline) {
      syncedFromApi.value = false;
      return;
    }

    loading.value = true;
    try {
      const res = await solutionApi.list(includeUnpublished ? { include_unpublished: 1 } : {});
      const rows = Array.isArray(res?.data) ? res.data : [];
      if (rows.length > 0) {
        solutions.value = rows
          .map(normalizeSolution)
          .filter(Boolean)
          .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
        persistLocal();
      }
      if (Array.isArray(res?.process_steps) && res.process_steps.length > 0) {
        processSteps.value = res.process_steps;
        persistProcess();
      }
      syncedFromApi.value = true;
    } catch (err) {
      if (isBackendOfflineError(err)) catalog.backendOnline = false;
      syncedFromApi.value = false;
    } finally {
      loading.value = false;
    }
  }

  async function saveSolution(payload) {
    const catalog = useCatalogStore();
    const isEdit = Boolean(payload.id && findById(payload.id));
    const slug = slugifySolution(payload.slug || payload.title);

    // Ensure unique slug on create or rename
    const collision = solutions.value.find(
      (s) => s.slug === slug && String(s.id) !== String(payload.id || '')
    );
    const finalSlug = collision ? `${slug}-${Date.now().toString().slice(-4)}` : slug;

    const normalized = normalizeSolution({
      ...payload,
      id: isEdit ? payload.id : `sol-${finalSlug}-${Date.now().toString().slice(-4)}`,
      slug: finalSlug,
      displayOrder:
        payload.displayOrder !== undefined
          ? Number(payload.displayOrder)
          : isEdit
            ? findById(payload.id)?.displayOrder || 1
            : solutions.value.length + 1,
      assignedPartNumbers: dedupeIdList(payload.assignedPartNumbers || []),
      brandNames: dedupeIdList(payload.brandNames || []),
      relatedSlugs: dedupeIdList(payload.relatedSlugs || []).filter((s) => s !== finalSlug),
    });

    if (catalog.backendOnline) {
      try {
        const apiBody = {
          title: normalized.title,
          title_kh: normalized.titleKh,
          slug: normalized.slug,
          subtitle: normalized.subtitle,
          short_description: normalized.shortDescription,
          hero_title: normalized.heroTitle,
          hero_description: normalized.heroDescription,
          hero_image: normalized.heroImage,
          cover_image: normalized.coverImage,
          overview: normalized.overview,
          benefits: normalized.benefits,
          challenges: normalized.challenges,
          key_technologies: normalized.keyTechnologies,
          diagrams: normalized.diagrams,
          components: normalized.components,
          applications: normalized.applications,
          seo_title: normalized.seoTitle,
          seo_description: normalized.seoDescription,
          seo_image: normalized.seoImage,
          is_published: normalized.isPublished,
          display_order: normalized.displayOrder,
        };
        if (isEdit && typeof payload.id === 'number') {
          await solutionApi.update(payload.id, apiBody);
        } else if (!isEdit) {
          const createdRes = await solutionApi.create(apiBody);
          if (createdRes?.data?.id) {
            normalized.id = createdRes.data.id;
          }
        }
      } catch (err) {
        if (isBackendOfflineError(err)) catalog.backendOnline = false;
      }
    }

    if (isEdit) {
      solutions.value = solutions.value.map((s) =>
        String(s.id) === String(payload.id) ? normalized : s
      );
    } else {
      solutions.value = [...solutions.value, normalized];
    }

    solutions.value.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
    persistLocal();
    return normalized;
  }

  async function togglePublish(id) {
    const target = findById(id);
    if (!target) return null;
    return saveSolution({ ...target, isPublished: !target.isPublished });
  }

  async function moveOrder(id, direction) {
    const list = [...orderedSolutions.value];
    const idx = list.findIndex((s) => String(s.id) === String(id));
    if (idx === -1) return;
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= list.length) return;

    const temp = list[idx];
    list[idx] = list[swapIdx];
    list[swapIdx] = temp;

    const reordered = list.map((item, index) => ({
      ...item,
      displayOrder: index + 1,
    }));
    solutions.value = reordered;
    persistLocal();

    const catalog = useCatalogStore();
    if (catalog.backendOnline) {
      for (const item of reordered) {
        if (typeof item.id === 'number') {
          try {
            await solutionApi.update(item.id, { display_order: item.displayOrder });
          } catch (err) {
            if (isBackendOfflineError(err)) {
              catalog.backendOnline = false;
              break;
            }
          }
        }
      }
    }
  }

  async function deleteSolution(id) {
    const catalog = useCatalogStore();
    if (catalog.backendOnline && typeof id === 'number') {
      try {
        await solutionApi.delete(id);
      } catch (err) {
        if (isBackendOfflineError(err)) catalog.backendOnline = false;
      }
    }
    solutions.value = solutions.value.filter((s) => String(s.id) !== String(id));
    persistLocal();
  }

  async function saveProcessSteps(steps) {
    const clean = (Array.isArray(steps) ? steps : [])
      .filter((s) => String(s?.title || '').trim())
      .map((s, idx) => ({
        id: s.id || `step-${idx + 1}`,
        step: idx + 1,
        title: String(s.title).trim(),
        titleKh: String(s.titleKh || '').trim(),
        description: String(s.description || '').trim(),
        descriptionKh: String(s.descriptionKh || '').trim(),
      }));
    if (clean.length === 0) return processSteps.value;

    const catalog = useCatalogStore();
    if (catalog.backendOnline) {
      try {
        await solutionApi.updateProcessSteps(clean);
      } catch (err) {
        if (isBackendOfflineError(err)) catalog.backendOnline = false;
      }
    }

    processSteps.value = clean;
    persistProcess();
    return clean;
  }

  function resetToDefaults() {
    solutions.value = INITIAL_SOLUTIONS.map(normalizeSolution).filter(Boolean);
    processSteps.value = DEFAULT_SOLUTION_PROCESS_STEPS.map((s) => ({ ...s }));
    persistLocal();
    persistProcess();
  }

  return {
    solutions,
    processSteps,
    loading,
    syncedFromApi,
    publishedSolutions,
    orderedSolutions,
    findBySlug,
    findById,
    syncFromBackend,
    saveSolution,
    togglePublish,
    moveOrder,
    deleteSolution,
    saveProcessSteps,
    resetToDefaults,
  };
});
