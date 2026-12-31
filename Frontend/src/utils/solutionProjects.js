/**
 * Pure, unit-testable helpers for the PLANEC Solution Project Showcase.
 * Zero Vue/DOM dependencies so Node's native test runner executes cleanly.
 */

export const PROJECT_STATUSES = [
  { value: 'draft', label: 'Draft (Admin Only)' },
  { value: 'demo', label: 'Demo / Sample' },
  { value: 'published', label: 'Published Project' },
];

export const DOCUMENT_TYPES = [
  'Technical Documentation',
  'Installation Guide',
  'Product Datasheet',
  'Project Brochure',
  'System Diagram',
  'User Manual',
];

export const VIDEO_PLATFORMS = [
  { value: 'youtube', label: 'YouTube Video' },
  { value: 'facebook', label: 'Facebook Video' },
  { value: 'mp4', label: 'Uploaded MP4 Video' },
  { value: 'external', label: 'External Video Link' },
];

export const EXTERNAL_LINK_PLATFORMS = [
  'YouTube Video / Channel',
  'Facebook Post / Page',
  'Official Brand Website',
  'External Application',
  'Technical Software',
  'Other Website',
];

export function slugifyProject(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Validate safe URLs. Blocks javascript:, data:, vbscript:, file:, etc.
 * When allowLocalAsset is true, also permits relative /assets/ or /storage/ paths.
 */
export function isSafeHttpUrl(url, allowLocalAsset = false) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;

  if (
    allowLocalAsset &&
    (trimmed.startsWith('/assets/') ||
      trimmed.startsWith('/storage/') ||
      trimmed.startsWith('data:image/'))
  ) {
    return true;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Extract an 11-character YouTube video ID from common YouTube URL formats.
 */
export function parseYouTubeVideoId(url) {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) return trimmed;

  const patterns = [
    /(?:youtube\.com\/watch\?(?:.*&)?v=)([A-Za-z0-9_-]{11})/,
    /(?:youtu\.be\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube-nocookie\.com\/embed\/)([A-Za-z0-9_-]{11})/,
  ];

  for (const regex of patterns) {
    const match = trimmed.match(regex);
    if (match && match[1]) return match[1];
  }
  return null;
}

export function buildYouTubeEmbedUrl(urlOrId) {
  const id = parseYouTubeVideoId(urlOrId);
  if (!id) return null;
  return `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`;
}

export function buildYouTubeThumbnailUrl(urlOrId) {
  const id = parseYouTubeVideoId(urlOrId);
  if (!id) return null;
  return `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
}

export function isFacebookUrl(url) {
  if (!isSafeHttpUrl(url, false)) return false;
  try {
    const host = new URL(url.trim()).hostname.toLowerCase();
    return (
      host === 'facebook.com' ||
      host.endsWith('.facebook.com') ||
      host === 'fb.watch' ||
      host.endsWith('.fb.watch')
    );
  } catch {
    return false;
  }
}

export function buildFacebookEmbedUrl(url) {
  if (!isFacebookUrl(url)) return null;
  return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url.trim())}&show_text=false&width=720`;
}

export function detectVideoPlatform(url) {
  if (!url || typeof url !== 'string') return 'external';
  const trimmed = url.trim();
  if (parseYouTubeVideoId(trimmed)) return 'youtube';
  if (isFacebookUrl(trimmed)) return 'facebook';
  if (/\.mp4(\?.*)?$/i.test(trimmed) || trimmed.startsWith('blob:')) return 'mp4';
  return 'external';
}

export function formatFileSize(bytes) {
  const value = Number(bytes || 0);
  if (!Number.isFinite(value) || value <= 0) return 'PDF';
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(0)} KB`;
  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
}

export function isAdminRole(user) {
  if (!user) return false;
  const role = String(user.role || '').toLowerCase();
  return role === 'admin' || role === 'staff' || role === 'super_admin';
}

/**
 * Enforce draft visibility rules:
 * - Published & Demo projects are publicly viewable.
 * - Draft projects are ONLY viewable by an authenticated Admin/Staff with ?preview=1.
 */
export function canViewSolutionProject(project, user, isPreviewQuery = false) {
  if (!project) return false;
  if (project.status === 'published' || project.status === 'demo') return true;
  return Boolean(isPreviewQuery && isAdminRole(user));
}

export function validateProjectPayload(payload) {
  const errors = [];
  if (!String(payload?.title || '').trim()) {
    errors.push('Project title is required.');
  }
  if (!payload?.categoryId) {
    errors.push('Solution category is required.');
  }
  if (!String(payload?.shortDescription || '').trim()) {
    errors.push('Short description is required.');
  }
  if (payload?.coverImage && !isSafeHttpUrl(payload.coverImage, true)) {
    errors.push('Cover image must be a valid HTTP/HTTPS or uploaded local asset URL.');
  }
  if (payload?.status && !['draft', 'demo', 'published'].includes(payload.status)) {
    errors.push('Status must be draft, demo, or published.');
  }
  return { valid: errors.length === 0, errors };
}

export function validateVideoPayload(payload) {
  const errors = [];
  if (!String(payload?.title || '').trim()) {
    errors.push('Video title is required.');
  }
  const platform = payload?.platform || detectVideoPlatform(payload?.videoUrl);
  if (!['youtube', 'facebook', 'mp4', 'external'].includes(platform)) {
    errors.push('Unsupported video platform.');
  }
  const allowLocal = platform === 'mp4';
  if (!isSafeHttpUrl(payload?.videoUrl, allowLocal)) {
    errors.push('Video URL must be a valid http:// or https:// link (or uploaded MP4).');
  }
  if (platform === 'youtube' && !parseYouTubeVideoId(payload?.videoUrl)) {
    errors.push('Please enter a valid YouTube video URL (youtube.com/watch?v=... or youtu.be/...).');
  }
  if (payload?.thumbnailUrl && !isSafeHttpUrl(payload.thumbnailUrl, true)) {
    errors.push('Thumbnail URL must be valid.');
  }
  return { valid: errors.length === 0, errors };
}

export function validateDocumentPayload(payload) {
  const errors = [];
  if (!String(payload?.title || '').trim()) {
    errors.push('Document title is required.');
  }
  if (!String(payload?.documentType || '').trim()) {
    errors.push('Document type is required.');
  }
  if (!isSafeHttpUrl(payload?.fileUrl, true)) {
    errors.push('Document must have a valid PDF/image file or HTTP/HTTPS URL.');
  }
  return { valid: errors.length === 0, errors };
}

export function validateExternalLinkPayload(payload) {
  const errors = [];
  if (!String(payload?.title || '').trim()) {
    errors.push('Link title is required.');
  }
  if (!isSafeHttpUrl(payload?.url, false)) {
    errors.push('External link URL must start with http:// or https://.');
  }
  if (!String(payload?.platformType || '').trim()) {
    errors.push('Platform type is required.');
  }
  return { valid: errors.length === 0, errors };
}

export function filterSolutionProjects(projects = [], options = {}) {
  const {
    categorySlug = 'all',
    search = '',
    brand = 'all',
    onlyFeatured = false,
    videoAvailable = false,
    docsAvailable = false,
    sort = 'order',
    includeDrafts = false,
    publishedCategorySlugs = null,
  } = options;

  const term = String(search || '').trim().toLowerCase();
  const catFilter = String(categorySlug || 'all').trim().toLowerCase();
  const brandFilter = String(brand || 'all').trim().toLowerCase();

  let list = (projects || []).filter((p) => {
    if (!includeDrafts && p.status === 'draft') return false;
    if (
      !includeDrafts &&
      Array.isArray(publishedCategorySlugs) &&
      publishedCategorySlugs.length > 0 &&
      !publishedCategorySlugs.includes(p.categorySlug)
    ) {
      return false;
    }

    if (catFilter && catFilter !== 'all') {
      const tagMatch = (p.technologyTags || []).some(
        (t) => slugifyProject(t) === catFilter || String(t).toLowerCase().includes(catFilter.replace(/-/g, ' '))
      );
      if (String(p.categorySlug || '').toLowerCase() !== catFilter && !tagMatch) {
        return false;
      }
    }

    if (brandFilter && brandFilter !== 'all') {
      const bName = String(p.brandName || '').toLowerCase();
      const brandMatch =
        bName.includes(brandFilter) ||
        (p.brands || []).some((b) => String(b.name || b).toLowerCase().includes(brandFilter));
      if (!brandMatch) return false;
    }

    if (onlyFeatured && !p.isFeatured) return false;
    if (videoAvailable && (!Array.isArray(p.videos) || p.videos.length === 0)) return false;
    if (docsAvailable && (!Array.isArray(p.documents) || p.documents.length === 0)) return false;

    if (term) {
      const haystack = [
        p.title,
        p.shortDescription,
        p.fullDescription,
        p.categoryName,
        p.brandName,
        ...(p.technologyTags || []),
        ...(p.productPartNumbers || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(term)) return false;
    }

    return true;
  });

  list = [...list].sort((a, b) => {
    if (sort === 'latest') {
      return String(b.publishedAt || b.createdAt || '').localeCompare(
        String(a.publishedAt || a.createdAt || '')
      );
    }
    if (sort === 'featured') {
      if (Boolean(b.isFeatured) !== Boolean(a.isFeatured)) {
        return b.isFeatured ? 1 : -1;
      }
    }
    return (Number(a.displayOrder) || 0) - (Number(b.displayOrder) || 0);
  });

  return list;
}

export function paginateProjects(projects = [], page = 1, perPage = 8) {
  const safePerPage = Math.max(1, Number(perPage) || 8);
  const total = projects.length;
  const totalPages = Math.max(1, Math.ceil(total / safePerPage));
  const safePage = Math.min(Math.max(1, Number(page) || 1), totalPages);
  const items = projects.slice(0, safePage * safePerPage);
  return {
    items,
    page: safePage,
    perPage: safePerPage,
    total,
    totalPages,
    hasMore: items.length < total,
  };
}
