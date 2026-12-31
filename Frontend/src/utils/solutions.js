import { isSafeDocumentUrl } from './documents.js';

/**
 * Converts text into an SEO-friendly URL slug.
 */
export function slugifySolution(value = '') {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Validates that an image or asset URL uses a safe scheme (relative path, http(s), or raster data image).
 */
export function isSafeAssetUrl(url) {
  if (!url) return false;
  const raw = String(url).trim();
  if (!raw) return false;
  if (raw.startsWith('/') && !raw.startsWith('//')) return true;
  if (/^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(raw)) return true;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Deduplicates an array of primitive IDs/strings while preserving order.
 */
export function dedupeIdList(list = []) {
  const seen = new Set();
  const out = [];
  for (const item of Array.isArray(list) ? list : []) {
    const clean = String(item ?? '').trim();
    if (!clean || seen.has(clean.toLowerCase())) continue;
    seen.add(clean.toLowerCase());
    out.push(clean);
  }
  return out;
}

/**
 * Normalizes a solution object coming from either Laravel MySQL snake_case API or frontend seed/store.
 */
export function normalizeSolution(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const slug = slugifySolution(raw.slug || raw.title || raw.id || 'solution');
  const title = String(raw.title || '').trim() || 'Technology Solution';
  const coverImage = isSafeAssetUrl(raw.cover_image || raw.coverImage)
    ? raw.cover_image || raw.coverImage
    : '/assets/solutions/solutions-hero.jpg';
  const heroImage = isSafeAssetUrl(raw.hero_image || raw.heroImage)
    ? raw.hero_image || raw.heroImage
    : coverImage;

  const rawCategories = Array.isArray(raw.categories) ? raw.categories : [];
  const categories = rawCategories.map((cat, idx) => ({
    id: cat.id ?? `sub-${slug}-${idx + 1}`,
    slug: slugifySolution(cat.slug || cat.name || `sub-${idx + 1}`),
    name: String(cat.name || '').trim(),
    nameKh: String(cat.name_kh || cat.nameKh || '').trim(),
    description: String(cat.description || '').trim(),
    imageUrl: isSafeAssetUrl(cat.image_url || cat.imageUrl) ? cat.image_url || cat.imageUrl : '',
    icon: String(cat.icon || 'Layers'),
    displayOrder: Number(cat.display_order ?? cat.displayOrder ?? idx + 1),
    catalogCategories: Array.isArray(cat.catalogCategories) ? cat.catalogCategories : [],
    keywords: Array.isArray(cat.keywords) ? cat.keywords : [],
  }));

  const rawComponents = Array.isArray(raw.components) ? raw.components : [];
  const components = rawComponents.map((comp, idx) => ({
    id: comp.id ?? `comp-${slug}-${idx + 1}`,
    name: String(comp.name || '').trim(),
    role: String(comp.role || '').trim(),
    description: String(comp.description || '').trim(),
    icon: String(comp.icon || 'Cpu'),
    subcategorySlug: String(comp.subcategorySlug || comp.subcategory_slug || '').trim(),
    displayOrder: Number(comp.display_order ?? comp.displayOrder ?? idx + 1),
  }));

  const rawApplications = Array.isArray(raw.applications) ? raw.applications : [];
  const applications = rawApplications.map((app, idx) => ({
    id: app.id ?? `app-${slug}-${idx + 1}`,
    title: String(app.title || '').trim(),
    industry: String(app.industry || '').trim(),
    description: String(app.description || '').trim(),
    icon: String(app.icon || 'Building2'),
    displayOrder: Number(app.display_order ?? app.displayOrder ?? idx + 1),
  }));

  const rawDiagrams = Array.isArray(raw.diagrams) ? raw.diagrams : [];
  const diagrams = rawDiagrams
    .filter((d) => d && Array.isArray(d.nodes) && d.nodes.length > 0)
    .map((d, idx) => ({
      id: d.id || `diag-${slug}-${idx + 1}`,
      title: String(d.title || 'Reference System Architecture').trim(),
      subtitle: String(d.subtitle || '').trim(),
      disclaimer:
        String(d.disclaimer || '').trim() ||
        'Reference architecture diagram for illustrative planning; actual deployment depends on site requirements.',
      nodes: d.nodes
        .filter((n) => n && String(n.label || '').trim())
        .map((n) => ({
          label: String(n.label).trim(),
          sublabel: String(n.sublabel || '').trim(),
          icon: String(n.icon || 'Cpu'),
        })),
    }));

  const rawDocuments = Array.isArray(raw.documents) ? raw.documents : [];
  const documents = rawDocuments
    .map((doc, idx) => {
      const candidateUrl = doc.file_path || doc.source_url || doc.pdfUrl || doc.url || '';
      const safeUrl = isSafeDocumentUrl(candidateUrl) ? candidateUrl : '';
      return {
        id: doc.id ?? `sdoc-${slug}-${idx + 1}`,
        title: String(doc.title || '').trim(),
        documentType: String(doc.document_type || doc.documentType || 'Datasheet').trim(),
        brandName: String(doc.brand_name || doc.brandName || doc.brand || 'PLANEC').trim(),
        pdfUrl: safeUrl,
        description: String(doc.description || '').trim(),
        subcategorySlug: String(doc.subcategorySlug || doc.subcategory_slug || '').trim(),
        partNumber: String(doc.partNumber || doc.part_number || '').trim(),
      };
    })
    .filter((d) => d.title);

  // Extract assigned product SKUs or IDs from either Laravel pivot array or frontend array
  const rawProductLinks = Array.isArray(raw.productAssignments)
    ? raw.productAssignments
    : Array.isArray(raw.products)
      ? raw.products.map((p) => ({
          partNumber: p.part_number || p.partNumber || '',
          productId: p.id ?? null,
          subcategorySlug: p.pivot?.subcategory_slug || p.subcategorySlug || '',
        }))
      : [];

  const assignedPartNumbers = dedupeIdList(
    raw.assignedPartNumbers ||
      rawProductLinks.map((p) => (typeof p === 'string' ? p : p.partNumber)).filter(Boolean)
  );

  const brandNames = dedupeIdList(
    raw.brandNames ||
      (Array.isArray(raw.brands)
        ? raw.brands.map((b) => (typeof b === 'string' ? b : b.name)).filter(Boolean)
        : [])
  );

  const relatedSlugs = dedupeIdList(
    raw.relatedSlugs ||
      (Array.isArray(raw.related_solutions)
        ? raw.related_solutions.map((s) => s.slug).filter(Boolean)
        : [])
  ).filter((s) => s !== slug);

  return {
    id: raw.id ?? `sol-${slug}`,
    slug,
    title,
    titleKh: String(raw.title_kh || raw.titleKh || '').trim(),
    subtitle: String(raw.subtitle || '').trim(),
    shortDescription: String(raw.short_description || raw.shortDescription || '').trim(),
    heroTitle: String(raw.hero_title || raw.heroTitle || title).trim(),
    heroDescription: String(raw.hero_description || raw.heroDescription || raw.short_description || raw.shortDescription || '').trim(),
    heroImage,
    coverImage,
    overview: String(raw.overview || '').trim(),
    benefits: Array.isArray(raw.benefits) ? raw.benefits.map((b) => String(b).trim()).filter(Boolean) : [],
    challenges: Array.isArray(raw.challenges) ? raw.challenges.map((c) => String(c).trim()).filter(Boolean) : [],
    keyTechnologies: Array.isArray(raw.key_technologies || raw.keyTechnologies)
      ? (raw.key_technologies || raw.keyTechnologies).map((k) => String(k).trim()).filter(Boolean)
      : [],
    diagrams,
    categories,
    components,
    applications,
    documents,
    assignedPartNumbers,
    productSubcategoryMap:
      raw.productSubcategoryMap && typeof raw.productSubcategoryMap === 'object'
        ? { ...raw.productSubcategoryMap }
        : {},
    catalogCategories: Array.isArray(raw.catalogCategories) ? raw.catalogCategories : [],
    brandNames,
    relatedSlugs,
    seoTitle: String(raw.seo_title || raw.seoTitle || `${title} | Planec Co., Ltd`).trim(),
    seoDescription: String(raw.seo_description || raw.seoDescription || raw.short_description || raw.shortDescription || '').trim(),
    seoImage: isSafeAssetUrl(raw.seo_image || raw.seoImage) ? raw.seo_image || raw.seoImage : coverImage,
    isPublished: raw.is_published !== undefined ? Boolean(raw.is_published) : raw.isPublished !== undefined ? Boolean(raw.isPublished) : true,
    displayOrder: Number(raw.display_order ?? raw.displayOrder ?? 1),
  };
}

/**
 * Resolves existing catalog products linked to a solution without duplicating product records.
 * Supports filtering by subcategory slug, brand, and search query.
 */
export function resolveSolutionProducts(
  solution,
  allProducts = [],
  { subcategorySlug = 'all', brand = 'All', search = '', limit = 24 } = {}
) {
  if (!solution || !Array.isArray(allProducts) || allProducts.length === 0) return [];

  const assignedSet = new Set(
    (solution.assignedPartNumbers || []).map((sku) => String(sku).trim().toLowerCase())
  );
  const categorySet = new Set(
    (solution.catalogCategories || []).map((c) => String(c).trim().toLowerCase())
  );
  const subMap = solution.productSubcategoryMap || {};

  // Build deduplicated pool: explicitly assigned products first, then catalog-category matches
  const seen = new Set();
  const pool = [];

  for (const prod of allProducts) {
    if (!prod?.partNumber) continue;
    const skuKey = prod.partNumber.trim().toLowerCase();
    if (assignedSet.has(skuKey) && !seen.has(skuKey)) {
      seen.add(skuKey);
      pool.push(prod);
    }
  }

  for (const prod of allProducts) {
    if (!prod?.partNumber) continue;
    const skuKey = prod.partNumber.trim().toLowerCase();
    const catKey = String(prod.category || '').trim().toLowerCase();
    if (!seen.has(skuKey) && categorySet.has(catKey)) {
      seen.add(skuKey);
      pool.push(prod);
    }
  }

  // Apply subcategory filter if active
  let filtered = pool;
  if (subcategorySlug && subcategorySlug !== 'all') {
    const subObj = (solution.categories || []).find((c) => c.slug === subcategorySlug);
    const subCatalogCats = new Set((subObj?.catalogCategories || []).map((c) => c.toLowerCase()));
    const subKeywords = (subObj?.keywords || []).map((k) => k.toLowerCase());

    const subMatched = pool.filter((prod) => {
      const mapped = subMap[prod.partNumber];
      if (mapped && mapped === subcategorySlug) return true;
      const haystack = `${prod.partNumber} ${prod.description} ${prod.category} ${prod.subcategory || ''} ${prod.brand}`.toLowerCase();
      if (subKeywords.length > 0 && subKeywords.some((kw) => haystack.includes(kw))) return true;
      if (subCatalogCats.size > 0 && subCatalogCats.has(String(prod.category || '').toLowerCase())) {
        return subKeywords.length === 0;
      }
      return false;
    });

    if (subMatched.length > 0) {
      filtered = subMatched;
    } else if (subCatalogCats.size > 0) {
      filtered = pool.filter((prod) => subCatalogCats.has(String(prod.category || '').toLowerCase()));
    }
  }

  // Apply brand filter
  if (brand && brand !== 'All') {
    const bLower = brand.toLowerCase();
    filtered = filtered.filter((p) => String(p.brand || '').toLowerCase().includes(bLower));
  }

  // Apply keyword search
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    filtered = filtered.filter((p) =>
      `${p.partNumber} ${p.description} ${p.brand} ${p.category}`.toLowerCase().includes(q)
    );
  }

  return limit > 0 ? filtered.slice(0, limit) : filtered;
}

/**
 * Resolves verified existing PLANEC partner/brand records without duplicating brand entries.
 */
export function resolveSolutionBrands(solution, allPartners = []) {
  if (!solution || !Array.isArray(allPartners) || allPartners.length === 0) return [];
  const requested = (solution.brandNames || []).map((b) => String(b).trim().toLowerCase()).filter(Boolean);
  if (requested.length === 0) return [];

  const matched = [];
  const seenIds = new Set();

  for (const brandKey of requested) {
    const found = allPartners.find((partner) => {
      const nameLower = String(partner.name || '').toLowerCase();
      return (
        nameLower === brandKey ||
        nameLower.includes(brandKey) ||
        brandKey.includes(nameLower)
      );
    });
    if (found && !seenIds.has(String(found.id))) {
      seenIds.add(String(found.id));
      matched.push(found);
    }
  }
  return matched;
}

/**
 * Merges solution-specific technical documents with verified catalog product PDFs (deduplicated & URL-safe).
 */
export function resolveSolutionDocuments(solution, allDocEntries = [], relatedProducts = [], limit = 16) {
  if (!solution) return [];
  const results = [];
  const seenUrls = new Set();

  const pushDoc = (doc) => {
    if (!doc?.title || !doc?.pdfUrl || !isSafeDocumentUrl(doc.pdfUrl)) return;
    const key = `${doc.pdfUrl}::${doc.title.toLowerCase()}`;
    if (seenUrls.has(key)) return;
    seenUrls.add(key);
    results.push(doc);
  };

  // 1. Explicitly linked solution technical documents first
  for (const doc of solution.documents || []) {
    pushDoc({
      id: doc.id,
      title: doc.title,
      documentType: doc.documentType || 'Datasheet',
      brand: doc.brandName || 'PLANEC',
      partNumber: doc.partNumber || '',
      pdfUrl: doc.pdfUrl,
      description: doc.description || '',
      source: 'solution',
    });
  }

  // 2. Verified product datasheets matching assigned/related SKUs from existing productDocumentsData
  if (Array.isArray(allDocEntries) && Array.isArray(relatedProducts) && relatedProducts.length > 0) {
    const skuSet = new Set(relatedProducts.map((p) => String(p.partNumber || '').trim().toUpperCase()));
    for (const entry of allDocEntries) {
      if (!entry?.pdfUrl) continue;
      if (skuSet.has(String(entry.partNumber || '').trim().toUpperCase())) {
        pushDoc({
          id: entry.id,
          title: entry.title || `${entry.partNumber} Technical Datasheet`,
          documentType: entry.documentType || 'Datasheet',
          brand: entry.brand || 'PLANEC',
          partNumber: entry.partNumber,
          pdfUrl: entry.pdfUrl,
          description: `Verified technical documentation for ${entry.partNumber} (${entry.brand}).`,
          source: 'catalog',
        });
      }
      if (results.length >= limit) break;
    }
  }

  return limit > 0 ? results.slice(0, limit) : results;
}

/**
 * Validates Admin Solution Editor payload before saving.
 */
export function validateSolutionPayload(payload = {}) {
  const errors = [];
  if (!String(payload.title || '').trim()) {
    errors.push('Solution title is required.');
  }
  const slug = slugifySolution(payload.slug || payload.title || '');
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
    errors.push('URL slug must contain only lowercase letters, numbers, and hyphens.');
  }
  if (!String(payload.shortDescription || '').trim()) {
    errors.push('Short description is required.');
  }
  if (payload.coverImage && !isSafeAssetUrl(payload.coverImage)) {
    errors.push('Cover image must be a valid relative path or https:// URL.');
  }
  if (payload.heroImage && !isSafeAssetUrl(payload.heroImage)) {
    errors.push('Hero image must be a valid relative path or https:// URL.');
  }
  return {
    valid: errors.length === 0,
    slug,
    errors,
  };
}
