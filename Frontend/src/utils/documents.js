// Pure business logic for the PLANEC Product Documentation Portal
// Decoupled from Vue components so it can be unit-tested deterministically with node:test.

export const DOCUMENT_TYPES = ['Datasheet', 'Manual', 'Spec Sheet'];

export const DOCUMENT_BRANDS = [
  'Siemon',
  'Nexans',
  'LINK',
  'Finen',
  'Softing (Cable Master)',
  'Softing (LinkXpert)',
  'Softing (NetXpert)',
  'Softing (WireXpert MP)',
  'PLANET',
  'TYCO',
  'TYCO-HID',
  'Simplex',
  'NITTAN',
  'PLANEC',
];

export const MAX_PDF_BYTES = 15 * 1024 * 1024; // 15 MB

/**
 * Validates that a document URL is safe to bind to <a href> or open in a new tab.
 * Allows https://, http://, local /assets/... or /api/documents/... paths, and browser blob: URLs
 * created from verified local PDF uploads. Blocks javascript:, data:, vbscript:, and protocol-relative //.
 */
export function isSafeDocumentUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 1000) return false;

  // Reject control characters or whitespace inside URL
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return false;

  // Block protocol-relative URLs (e.g., //evil.example/doc.pdf)
  if (trimmed.startsWith('//')) return false;

  // Allow safe local relative routes
  if (trimmed.startsWith('/assets/') || trimmed.startsWith('/api/documents/')) {
    if (trimmed.includes('..')) return false;
    return true;
  }

  // Allow in-memory blob URLs created locally for uploaded PDF previews
  if (trimmed.startsWith('blob:')) {
    return trimmed.length > 10;
  }

  // Strictly parse absolute URLs and allow only http/https
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Validates a File object (or file-like metadata) before PDF upload.
 */
export function validatePdfFile(file) {
  if (!file) {
    return { valid: false, error: 'Please select a PDF file to upload.' };
  }
  const name = String(file.name || '').trim();
  const type = String(file.type || '').toLowerCase();
  const size = Number(file.size ?? 0);

  const isPdfMime = type === 'application/pdf' || type === 'application/x-pdf';
  const isPdfExt = name.toLowerCase().endsWith('.pdf');

  if (!isPdfMime && !isPdfExt) {
    return { valid: false, error: 'Only PDF files (.pdf) are allowed.' };
  }
  if (!Number.isFinite(size) || size <= 0) {
    return { valid: false, error: 'The selected PDF file appears to be empty.' };
  }
  if (size > MAX_PDF_BYTES) {
    return { valid: false, error: 'PDF file exceeds the 15 MB maximum upload limit.' };
  }
  return { valid: true, error: null };
}

/**
 * Infers a clean product Part Number from an uploaded PDF filename.
 * Examples:
 *  - "N100.614.pdf" -> "N100.614"
 *  - "9F8LGYTS-4A1.0_datasheet.pdf" -> "9F8LGYTS-4A1.0"
 *  - "PLANEC_GS-4210-24P4C-manual.pdf" -> "GS-4210-24P4C"
 */
export function inferPartNumberFromFilename(filename) {
  if (!filename || typeof filename !== 'string') return '';
  let base = filename.trim().replace(/^.*[\\/]/, '');
  base = base.replace(/\.pdf$/i, '');
  base = base.replace(/^planec[_\-\s]+/i, '');
  base = base.replace(/[_\-\s]+(datasheet|manual|spec[_\-\s]*sheet|spec|ds|v\d+(?:\.\d+)?)$/i, '');
  return base.trim().toUpperCase();
}

/**
 * Normalizes a document type string to one of the 3 canonical options.
 */
export function normalizeDocumentType(rawType) {
  const val = String(rawType || '').trim().toLowerCase();
  if (val.includes('manual') || val.includes('guide') || val.includes('install')) return 'Manual';
  if (val.includes('spec')) return 'Spec Sheet';
  return 'Datasheet';
}

/**
 * Parses bulk direct PDF link lines (CSV, tab, or pipe separated).
 * Supported line formats:
 *   1) PartNumber, Brand, DocumentType, PDF_URL
 *   2) PartNumber, Brand, PDF_URL
 *   3) PartNumber, PDF_URL
 */
export function parseBulkDocumentLinks(rawText, defaultBrand = 'Siemon', defaultDocType = 'Datasheet') {
  const rows = [];
  const errors = [];
  if (!rawText || typeof rawText !== 'string') {
    return { rows, errors };
  }

  const lines = rawText.split(/\r?\n/);
  lines.forEach((rawLine, index) => {
    const lineNum = index + 1;
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('#')) return;

    // Skip optional CSV header line
    if (/^part\s*number/i.test(trimmed)) return;

    const delimiter = trimmed.includes('\t') ? '\t' : trimmed.includes('|') ? '|' : ',';
    const cols = trimmed.split(delimiter).map((c) => c.trim());

    let partNumber = '';
    let brand = defaultBrand || 'PLANEC';
    let documentType = normalizeDocumentType(defaultDocType);
    let pdfUrl = '';

    if (cols.length >= 4) {
      [partNumber, brand, documentType, pdfUrl] = [
        cols[0],
        cols[1] || defaultBrand,
        normalizeDocumentType(cols[2] || defaultDocType),
        cols.slice(3).join(delimiter).trim(),
      ];
    } else if (cols.length === 3) {
      [partNumber, brand, pdfUrl] = [cols[0], cols[1] || defaultBrand, cols[2]];
    } else if (cols.length === 2) {
      [partNumber, pdfUrl] = [cols[0], cols[1]];
    } else {
      errors.push(`Line ${lineNum}: Expected "Part Number, Brand, Type, PDF URL" or "Part Number, PDF URL".`);
      return;
    }

    if (!partNumber) {
      errors.push(`Line ${lineNum}: Missing Part Number.`);
      return;
    }
    if (!isSafeDocumentUrl(pdfUrl)) {
      errors.push(`Line ${lineNum} (${partNumber}): Invalid or unsafe PDF URL.`);
      return;
    }

    rows.push({
      partNumber: partNumber.trim(),
      brand: brand.trim() || defaultBrand,
      documentType,
      pdfUrl: pdfUrl.trim(),
      sourceKind: 'link',
    });
  });

  return { rows, errors };
}

/**
 * Filters directory rows by search query (part number, brand, title), brand dropdown,
 * availability status ('all' | 'available' | 'missing'), and optional document type.
 */
export function filterDocumentDirectory(
  entries,
  { search = '', brand = 'ALL', status = 'all', docType = 'ALL' } = {}
) {
  if (!Array.isArray(entries)) return [];
  const q = String(search || '').trim().toLowerCase();
  const selectedBrand = String(brand || 'ALL').trim();
  const selectedStatus = String(status || 'all').trim().toLowerCase();
  const selectedType = String(docType || 'ALL').trim();

  return entries.filter((entry) => {
    const hasPdf = Boolean(entry.pdfUrl && isSafeDocumentUrl(entry.pdfUrl));

    if (selectedStatus === 'available' && !hasPdf) return false;
    if (selectedStatus === 'missing' && hasPdf) return false;

    if (selectedBrand && selectedBrand !== 'ALL') {
      if (selectedBrand === 'Softing (All)') {
        if (!String(entry.brand || '').toLowerCase().startsWith('softing')) return false;
      } else if (selectedBrand === 'TYCO (All)') {
        if (!String(entry.brand || '').toLowerCase().startsWith('tyco')) return false;
      } else if (String(entry.brand || '').toLowerCase() !== selectedBrand.toLowerCase()) {
        return false;
      }
    }

    if (selectedType && selectedType !== 'ALL') {
      if (normalizeDocumentType(entry.documentType) !== selectedType) return false;
    }

    if (q) {
      const pn = String(entry.partNumber || '').toLowerCase();
      const br = String(entry.brand || '').toLowerCase();
      const title = String(entry.title || '').toLowerCase();
      const dt = String(entry.documentType || '').toLowerCase();
      if (!pn.includes(q) && !br.includes(q) && !title.includes(q) && !dt.includes(q)) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Computes summary counts for the documentation portal header.
 */
export function computeDocumentStats(entries) {
  const list = Array.isArray(entries) ? entries : [];
  const total = list.length;
  let available = 0;
  const brandSet = new Set();

  for (const item of list) {
    if (item.pdfUrl && isSafeDocumentUrl(item.pdfUrl)) {
      available += 1;
    }
    if (item.brand) {
      brandSet.add(item.brand);
    }
  }

  const missing = total - available;
  const coveragePercent = total > 0 ? Math.round((available / total) * 100) : 0;

  return {
    total,
    available,
    missing,
    brandCount: brandSet.size,
    coveragePercent,
  };
}

/**
 * Builds a clean, safe download filename for a product PDF document.
 */
export function buildDownloadFilename(entry) {
  const rawPn = String(entry?.partNumber || 'PLANEC-Document')
    .replace(/[^A-Za-z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  const rawType = normalizeDocumentType(entry?.documentType).replace(/\s+/g, '');
  return `PLANEC-${rawPn || 'Document'}-${rawType}.pdf`;
}

/**
 * Formats byte sizes into a readable string (e.g. "1.4 MB").
 */
export function formatFileSize(bytes) {
  const size = Number(bytes || 0);
  if (!Number.isFinite(size) || size <= 0) return '';
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
}
