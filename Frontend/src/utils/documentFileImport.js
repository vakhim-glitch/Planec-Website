/**
 * Zero-dependency Multi-Format Product Documents Importer & Exporter for PLANEC.
 * Supports:
 *  - .pdf  (PLANEC Product Documentation Directory PDFs with embedded /ObjStm & /URI links)
 *  - .xlsx (Excel Workbooks including <hyperlinks> cell URLs + PLANEC branded exports)
 *  - .csv / .tsv (Comma- or tab-separated spreadsheets)
 *  - .json (JSON arrays or { documents: [...] } exports)
 */

import {
  decodeXmlEntities,
  parseCsvText,
  unzipXlsxEntries,
} from './shopSpreadsheetImport.js';
import {
  PLANEC_EXPORT_THEME,
  formatExportTimestamp,
  formatFileDateSlug,
} from './styledSpreadsheetExport.js';
import {
  isSafeDocumentUrl,
  normalizeDocumentType,
} from './documents.js';

const utf8Decoder = new TextDecoder('utf-8');

function normalizeKey(partNumber) {
  return String(partNumber || '').trim().toUpperCase();
}

function normalizeHeaderKey(headerCell) {
  return String(headerCell || '')
    .trim()
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

const DOC_HEADER_ALIASES = {
  rowNo: ['no', 'number', 'index', 'seq', 'id'],
  partNumber: ['part number', 'part no', 'part', 'sku', 'model', 'item code', 'product code'],
  brand: ['brand', 'manufacturer', 'vendor', 'make'],
  documentType: ['document type', 'doc type', 'type', 'category type'],
  title: ['title', 'document title', 'doc title', 'name'],
  pdfUrl: [
    'pdf url',
    'document url',
    'document link',
    'document',
    'url',
    'link',
    'source url',
    'datasheet url',
    'datasheet',
    'pdf',
    'file url',
  ],
  status: ['status', 'source status', 'doc status', 'availability'],
  productDescription: ['product description', 'description', 'product name'],
  category: ['category', 'product category'],
};

function matchDocHeaderField(headerCell) {
  const norm = normalizeHeaderKey(headerCell);
  if (!norm) return null;
  for (const [field, aliases] of Object.entries(DOC_HEADER_ALIASES)) {
    if (aliases.includes(norm)) return field;
  }
  return null;
}

function cleanPdfUrlValue(raw) {
  const value = String(raw ?? '').trim();
  if (!value || value === '-' || value === '—' || /^n\/a$/i.test(value) || /^not\s*found$/i.test(value)) {
    return '';
  }
  if (/^open$/i.test(value) || /^view$/i.test(value) || /^download$/i.test(value)) {
    return '';
  }
  return value;
}

function columnLettersToIndex(letters) {
  let index = 0;
  const upper = String(letters || '').toUpperCase();
  for (let i = 0; i < upper.length; i += 1) {
    const code = upper.charCodeAt(i);
    if (code >= 65 && code <= 90) {
      index = index * 26 + (code - 64);
    }
  }
  return Math.max(0, index - 1);
}

// -----------------------------------------------------------------------------
// Shared Table -> Document Row Extractor (used by CSV, TSV, and XLSX)
// -----------------------------------------------------------------------------
export function extractDocumentRowsFromTable(tableRows = [], hyperlinkMap = new Map()) {
  let headerRowIndex = -1;
  let columnMap = {};

  const maxScan = Math.min(tableRows.length, 30);
  for (let r = 0; r < maxScan; r += 1) {
    const row = tableRows[r] || [];
    const map = {};
    for (let c = 0; c < row.length; c += 1) {
      const matched = matchDocHeaderField(row[c]);
      if (matched && map[matched] === undefined) {
        map[matched] = c;
      }
    }
    if (map.partNumber !== undefined && (map.pdfUrl !== undefined || map.brand !== undefined || map.status !== undefined)) {
      headerRowIndex = r;
      columnMap = map;
      break;
    }
  }

  // Fallback for headerless simple rows: "Part Number, Brand, Type, URL" or "Part Number, URL"
  if (headerRowIndex === -1) {
    const fallbackRows = [];
    for (let r = 0; r < tableRows.length; r += 1) {
      const row = (tableRows[r] || []).map((c) => String(c ?? '').trim());
      if (!row.some(Boolean)) continue;
      const urlIdx = row.findIndex((cell) => /^https?:\/\/|^\/assets\//i.test(cell));
      if (urlIdx > 0 && row[0]) {
        fallbackRows.push({
          rowNumber: r + 1,
          partNumber: row[0],
          brand: urlIdx >= 2 && row[1] ? row[1] : 'PLANEC',
          documentType: urlIdx >= 3 && row[2] ? normalizeDocumentType(row[2]) : 'Datasheet',
          title: '',
          pdfUrl: row[urlIdx],
          status: 'Imported',
        });
      }
    }
    if (fallbackRows.length > 0) {
      return { headerRowIndex: -1, detectedColumns: ['partNumber', 'pdfUrl'], rows: fallbackRows };
    }
    throw new Error(
      'Could not find a "Part Number" header row with document columns (Brand, Document / PDF URL, or Status). Please use the Import Template or Exported file.'
    );
  }

  const parsedRows = [];
  for (let r = headerRowIndex + 1; r < tableRows.length; r += 1) {
    const row = tableRows[r] || [];
    if (!row.some((cell) => String(cell ?? '').trim() !== '')) continue;

    const rawPart = String(row[columnMap.partNumber] ?? '').trim();
    if (!rawPart || /^(total|grand\s+total|summary|catalog\s+total)/i.test(rawPart)) {
      continue;
    }

    const rowNum1 = r + 1;
    let resolvedUrl = '';
    if (columnMap.pdfUrl !== undefined) {
      const cellKey = `${rowNum1}:${columnMap.pdfUrl}`;
      const linkedHref = hyperlinkMap.get(cellKey);
      if (linkedHref) {
        resolvedUrl = String(linkedHref).trim();
      } else {
        resolvedUrl = cleanPdfUrlValue(row[columnMap.pdfUrl]);
      }
    }

    // Check if any cell in this row has a hyperlink if pdfUrl cell didn't
    if (!resolvedUrl && hyperlinkMap.size > 0) {
      for (let c = 0; c < row.length; c += 1) {
        const href = hyperlinkMap.get(`${rowNum1}:${c}`);
        if (href) {
          resolvedUrl = String(href).trim();
          break;
        }
      }
    }

    const brand =
      columnMap.brand !== undefined && String(row[columnMap.brand] ?? '').trim()
        ? String(row[columnMap.brand]).trim()
        : '';
    const docType =
      columnMap.documentType !== undefined && String(row[columnMap.documentType] ?? '').trim()
        ? normalizeDocumentType(row[columnMap.documentType])
        : 'Datasheet';
    const title =
      columnMap.title !== undefined && String(row[columnMap.title] ?? '').trim()
        ? String(row[columnMap.title]).trim()
        : '';
    const status =
      columnMap.status !== undefined && String(row[columnMap.status] ?? '').trim()
        ? String(row[columnMap.status]).trim()
        : resolvedUrl
          ? 'Imported'
          : 'Not found';
    const productDescription =
      columnMap.productDescription !== undefined
        ? String(row[columnMap.productDescription] ?? '').trim()
        : '';
    const category =
      columnMap.category !== undefined ? String(row[columnMap.category] ?? '').trim() : '';

    parsedRows.push({
      rowNumber: rowNum1,
      partNumber: rawPart,
      brand,
      documentType: docType,
      title,
      pdfUrl: resolvedUrl,
      status,
      productDescription,
      category,
    });
  }

  return {
    headerRowIndex,
    detectedColumns: Object.keys(columnMap),
    rows: parsedRows,
  };
}

// -----------------------------------------------------------------------------
// 1. CSV / TSV Parser
// -----------------------------------------------------------------------------
export function parseDocumentsCsv(rawText) {
  const cleaned = String(rawText || '').replace(/^\uFEFF/, '');
  const firstNonEmptyLine = cleaned.split(/\r?\n/).find((l) => l.trim().length > 0) || '';
  const isTsv = firstNonEmptyLine.includes('\t') && !firstNonEmptyLine.includes(',');
  const tableRows = isTsv
    ? cleaned
        .split(/\r?\n/)
        .map((line) => line.split('\t').map((cell) => cell.trim().replace(/^"|"$/g, '')))
    : parseCsvText(cleaned);

  const extracted = extractDocumentRowsFromTable(tableRows);
  return {
    format: isTsv ? 'tsv' : 'csv',
    rows: extracted.rows,
    warnings: [],
  };
}

// -----------------------------------------------------------------------------
// 2. JSON Parser
// -----------------------------------------------------------------------------
export function parseDocumentsJson(rawText) {
  let parsed;
  try {
    parsed = JSON.parse(String(rawText || ''));
  } catch {
    throw new Error('Invalid JSON file. Please provide a valid JSON array of document objects.');
  }

  const list = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed?.documents)
      ? parsed.documents
      : Array.isArray(parsed?.entries)
        ? parsed.entries
        : Array.isArray(parsed?.data)
          ? parsed.data
          : null;

  if (!list) {
    throw new Error('JSON file must be an array or an object containing a "documents" array.');
  }

  const rows = list
    .map((item, idx) => {
      if (!item || typeof item !== 'object') return null;
      const partNumber = String(
        item.partNumber || item.part_number || item.sku || item.model || ''
      ).trim();
      if (!partNumber) return null;
      const pdfUrl = cleanPdfUrlValue(
        item.pdfUrl || item.pdf_url || item.source_url || item.url || item.documentUrl || item.link || ''
      );
      return {
        rowNumber: idx + 1,
        partNumber,
        brand: String(item.brand || item.vendor || '').trim(),
        documentType: normalizeDocumentType(item.documentType || item.document_type || item.type || 'Datasheet'),
        title: String(item.title || '').trim(),
        pdfUrl,
        status: String(item.status || (pdfUrl ? 'Imported' : 'Not found')).trim(),
        productDescription: String(item.productDescription || item.description || '').trim(),
        category: String(item.category || '').trim(),
      };
    })
    .filter(Boolean);

  if (rows.length === 0) {
    throw new Error('No valid document rows with a "partNumber" field were found in the JSON file.');
  }

  return {
    format: 'json',
    rows,
    warnings: [],
  };
}

// -----------------------------------------------------------------------------
// 3. Excel (.xlsx) Parser with Hyperlink Support
// -----------------------------------------------------------------------------
function parseSharedStringsXml(xmlText) {
  const strings = [];
  if (!xmlText) return strings;
  const siRegex = /<si\b[^>]*>([\s\S]*?)<\/si>/g;
  let siMatch;
  while ((siMatch = siRegex.exec(xmlText)) !== null) {
    const inner = siMatch[1];
    const tRegex = /<t\b[^>]*>([\s\S]*?)<\/t>/g;
    let combined = '';
    let tMatch;
    while ((tMatch = tRegex.exec(inner)) !== null) {
      combined += decodeXmlEntities(tMatch[1]);
    }
    strings.push(combined);
  }
  return strings;
}

function resolveFirstWorksheetPath(entries) {
  const workbookBytes = entries.get('xl/workbook.xml');
  const relsBytes = entries.get('xl/_rels/workbook.xml.rels');

  if (workbookBytes && relsBytes) {
    const wbXml = utf8Decoder.decode(workbookBytes);
    const relsXml = utf8Decoder.decode(relsBytes);
    const sheetMatch = wbXml.match(/<sheet\b[^>]*\br:id="([^"]+)"/);
    if (sheetMatch) {
      const rId = sheetMatch[1];
      const relRegex = /<Relationship\b[^>]*>/g;
      let relMatch;
      while ((relMatch = relRegex.exec(relsXml)) !== null) {
        const tag = relMatch[0];
        const idMatch = tag.match(/\bId="([^"]+)"/);
        const targetMatch = tag.match(/\bTarget="([^"]+)"/);
        if (idMatch?.[1] === rId && targetMatch?.[1]) {
          const rawTarget = targetMatch[1].replace(/^\/+/, '');
          const resolved = rawTarget.startsWith('xl/') ? rawTarget : `xl/${rawTarget}`;
          if (entries.has(resolved)) return resolved;
        }
      }
    }
  }

  if (entries.has('xl/worksheets/sheet1.xml')) return 'xl/worksheets/sheet1.xml';
  for (const key of entries.keys()) {
    if (/^xl\/worksheets\/sheet\d+\.xml$/i.test(key)) return key;
  }
  return null;
}

function parseSheetHyperlinks(sheetXml, sheetRelsXml) {
  const relTargets = new Map();
  if (sheetRelsXml) {
    const relRegex = /<Relationship\b[^>]*>/g;
    let m;
    while ((m = relRegex.exec(sheetRelsXml)) !== null) {
      const tag = m[0];
      const id = tag.match(/\bId="([^"]+)"/)?.[1];
      const target = tag.match(/\bTarget="([^"]+)"/)?.[1];
      if (id && target) {
        relTargets.set(id, decodeXmlEntities(target));
      }
    }
  }

  const cellHyperlinks = new Map(); // "rowNum1:colIdx" -> url
  const hlRegex = /<hyperlink\b[^>]*>/g;
  let hm;
  while ((hm = hlRegex.exec(sheetXml)) !== null) {
    const tag = hm[0];
    const ref = tag.match(/\bref="([A-Za-z]+)(\d+)(?::[A-Za-z]+\d+)?"/);
    const rId = tag.match(/\br:id="([^"]+)"/)?.[1];
    const location = tag.match(/\blocation="([^"]+)"/)?.[1];
    if (!ref) continue;
    const colIdx = columnLettersToIndex(ref[1]);
    const rowNum1 = parseInt(ref[2], 10);
    const url = (rId && relTargets.get(rId)) || (location && /^https?:\/\//i.test(location) ? location : '');
    if (url && Number.isFinite(rowNum1)) {
      cellHyperlinks.set(`${rowNum1}:${colIdx}`, url);
    }
  }
  return cellHyperlinks;
}

function parseWorksheetXmlWithRowNumbers(sheetXml, sharedStrings = []) {
  const rows = [];
  const rowRegex = /<row\b([^>]*)>([\s\S]*?)<\/row>/g;
  let rowMatch;

  while ((rowMatch = rowRegex.exec(sheetXml)) !== null) {
    const rowAttrs = rowMatch[1] || '';
    const rowBody = rowMatch[2] || '';
    const explicitRowNum = rowAttrs.match(/\br="(\d+)"/);
    const targetIdx = explicitRowNum ? Math.max(0, parseInt(explicitRowNum[1], 10) - 1) : rows.length;

    const rowValues = [];
    const cellRegex = /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
    let cellMatch;
    let fallbackColIdx = 0;

    while ((cellMatch = cellRegex.exec(rowBody)) !== null) {
      const attrs = cellMatch[1] || '';
      const cellInner = cellMatch[2] || '';
      const refMatch = attrs.match(/\br="([A-Za-z]+)\d+"/);
      const colIdx = refMatch ? columnLettersToIndex(refMatch[1]) : fallbackColIdx;
      fallbackColIdx = colIdx + 1;

      const typeMatch = attrs.match(/\bt="([^"]+)"/);
      const cellType = typeMatch ? typeMatch[1] : '';

      let value = '';
      if (cellType === 'inlineStr') {
        const tRegex = /<t\b[^>]*>([\s\S]*?)<\/t>/g;
        let tMatch;
        while ((tMatch = tRegex.exec(cellInner)) !== null) {
          value += decodeXmlEntities(tMatch[1]);
        }
      } else if (cellType === 's') {
        const vMatch = cellInner.match(/<v\b[^>]*>([\s\S]*?)<\/v>/);
        const idx = vMatch ? parseInt(vMatch[1].trim(), 10) : -1;
        value = Number.isFinite(idx) && idx >= 0 && idx < sharedStrings.length ? sharedStrings[idx] : '';
      } else if (cellType === 'b') {
        const vMatch = cellInner.match(/<v\b[^>]*>([\s\S]*?)<\/v>/);
        value = vMatch?.[1]?.trim() === '1' ? 'TRUE' : 'FALSE';
      } else {
        const vMatch = cellInner.match(/<v\b[^>]*>([\s\S]*?)<\/v>/);
        if (vMatch) {
          value = decodeXmlEntities(vMatch[1].trim());
        } else {
          const tMatch = cellInner.match(/<t\b[^>]*>([\s\S]*?)<\/t>/);
          if (tMatch) value = decodeXmlEntities(tMatch[1]);
        }
      }
      rowValues[colIdx] = value;
    }

    for (let i = 0; i < rowValues.length; i += 1) {
      if (rowValues[i] === undefined) rowValues[i] = '';
    }
    while (rows.length < targetIdx) {
      rows.push([]);
    }
    rows[targetIdx] = rowValues;
  }

  return rows;
}

export async function parseDocumentsXlsx(bufferOrBytes) {
  const entries = await unzipXlsxEntries(bufferOrBytes);
  const sheetPath = resolveFirstWorksheetPath(entries);
  if (!sheetPath) {
    throw new Error('No worksheet found inside the uploaded .xlsx workbook.');
  }

  const sharedBytes = entries.get('xl/sharedStrings.xml');
  const sharedStrings = sharedBytes ? parseSharedStringsXml(utf8Decoder.decode(sharedBytes)) : [];
  const sheetXml = utf8Decoder.decode(entries.get(sheetPath));

  const sheetBaseName = sheetPath.split('/').pop();
  const relsPath = `xl/worksheets/_rels/${sheetBaseName}.rels`;
  const sheetRelsBytes = entries.get(relsPath);
  const sheetRelsXml = sheetRelsBytes ? utf8Decoder.decode(sheetRelsBytes) : '';

  const hyperlinkMap = parseSheetHyperlinks(sheetXml, sheetRelsXml);
  const tableRows = parseWorksheetXmlWithRowNumbers(sheetXml, sharedStrings);
  const extracted = extractDocumentRowsFromTable(tableRows, hyperlinkMap);

  return {
    format: 'xlsx',
    rows: extracted.rows,
    warnings: [],
  };
}

// -----------------------------------------------------------------------------
// 4. Native PDF Directory Parser (FlateDecode /ObjStm + /Contents + /URI Links)
// -----------------------------------------------------------------------------
async function inflateZlib(compressedBytes) {
  if (typeof DecompressionStream !== 'function') {
    throw new Error('This browser does not support native DEFLATE decompression for PDF files.');
  }
  // Try standard zlib wrapper ('deflate'), then fallback to raw deflate if needed
  try {
    const stream = new Blob([compressedBytes]).stream().pipeThrough(new DecompressionStream('deflate'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  } catch {
    const stream = new Blob([compressedBytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }
}

function bytesToLatin1(bytes) {
  let out = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    out += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
  }
  return out;
}

function decodePdfLiteralString(str, openParenIndex) {
  let out = '';
  let depth = 0;
  let i = openParenIndex;
  for (; i < str.length; i += 1) {
    const ch = str[i];
    if (ch === '\\') {
      const next = str[i + 1];
      if (next === undefined) break;
      if (next >= '0' && next <= '7') {
        const oct = str.slice(i + 1, i + 4).match(/^[0-7]{1,3}/)[0];
        out += String.fromCharCode(parseInt(oct, 8));
        i += oct.length;
      } else if (next === 'n') {
        out += '\n';
        i += 1;
      } else if (next === 'r') {
        out += '\r';
        i += 1;
      } else if (next === 't') {
        out += '\t';
        i += 1;
      } else if (next === 'b') {
        out += '\b';
        i += 1;
      } else if (next === 'f') {
        out += '\f';
        i += 1;
      } else if (next === '\r' || next === '\n') {
        if (next === '\r' && str[i + 2] === '\n') i += 2;
        else i += 1;
      } else {
        out += next;
        i += 1;
      }
    } else if (ch === '(') {
      if (depth > 0) out += '(';
      depth += 1;
    } else if (ch === ')') {
      depth -= 1;
      if (depth === 0) {
        return { text: out, endIndex: i };
      }
      out += ')';
    } else {
      out += ch;
    }
  }
  return { text: out, endIndex: i };
}

function extractUriFromObjectBody(body) {
  const idx = body.indexOf('/URI');
  if (idx === -1) return null;
  const after = body.slice(idx + 4);
  const parenPos = after.indexOf('(');
  if (parenPos === -1) return null;
  const { text } = decodePdfLiteralString(after, parenPos);
  return text.trim() || null;
}

function extractRectFromObjectBody(body) {
  const m = body.match(/\/Rect\s*\[\s*([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s*\]/);
  if (!m) return null;
  return [parseFloat(m[1]), parseFloat(m[2]), parseFloat(m[3]), parseFloat(m[4])];
}

function parseContentStreamPositionedText(contentStr) {
  const items = [];
  const stack = [];
  let ctmX = 0;
  let ctmY = 0;
  let inText = false;
  let textX = 0;
  let textY = 0;

  let i = 0;
  const len = contentStr.length;
  const tokens = [];

  while (i < len) {
    const ch = contentStr[i];
    if (ch <= ' ') {
      i += 1;
      continue;
    }
    if (ch === '%') {
      while (i < len && contentStr[i] !== '\n' && contentStr[i] !== '\r') i += 1;
      continue;
    }
    if (ch === '(') {
      const { text, endIndex } = decodePdfLiteralString(contentStr, i);
      tokens.push({ type: 'str', value: text });
      i = endIndex + 1;
      continue;
    }
    if (ch === '[') {
      // Collect array of strings/numbers for TJ, splitting into separate cells on large negative kerning jumps (<= -400)
      const segments = [];
      let currentSeg = '';
      let segOffset = 0;
      let runningOffset = 0;
      i += 1;
      while (i < len && contentStr[i] !== ']') {
        if (contentStr[i] === '(') {
          const { text, endIndex } = decodePdfLiteralString(contentStr, i);
          if (!currentSeg) segOffset = runningOffset;
          currentSeg += text;
          i = endIndex + 1;
        } else if (contentStr[i] === '-' || contentStr[i] === '+' || (contentStr[i] >= '0' && contentStr[i] <= '9') || contentStr[i] === '.') {
          const numStart = i;
          i += 1;
          while (i < len && ((contentStr[i] >= '0' && contentStr[i] <= '9') || contentStr[i] === '.')) {
            i += 1;
          }
          const kern = parseFloat(contentStr.slice(numStart, i));
          if (Number.isFinite(kern)) {
            runningOffset += -kern * 0.008;
            if (kern <= -400 && currentSeg.trim()) {
              segments.push({ text: currentSeg.trim(), dx: segOffset });
              currentSeg = '';
            }
          }
        } else {
          i += 1;
        }
      }
      if (currentSeg.trim()) {
        segments.push({ text: currentSeg.trim(), dx: segOffset });
      }
      tokens.push({ type: 'arr', value: segments });
      i += 1;
      continue;
    }
    if (ch === '<' && contentStr[i + 1] !== '<') {
      const close = contentStr.indexOf('>', i + 1);
      if (close === -1) break;
      const hex = contentStr.slice(i + 1, close).replace(/\s+/g, '');
      let decoded = '';
      for (let h = 0; h + 1 < hex.length; h += 2) {
        decoded += String.fromCharCode(parseInt(hex.slice(h, h + 2), 16));
      }
      tokens.push({ type: 'str', value: decoded });
      i = close + 1;
      continue;
    }

    // Read operator or number/name
    const start = i;
    while (i < len && contentStr[i] > ' ' && !'()[]<>/{}%'.includes(contentStr[i])) {
      i += 1;
    }
    if (i === start) {
      i += 1;
      continue;
    }
    const word = contentStr.slice(start, i);

    if (word === 'q') {
      stack.push([ctmX, ctmY]);
      tokens.length = 0;
    } else if (word === 'Q') {
      const prev = stack.pop();
      if (prev) {
        ctmX = prev[0];
        ctmY = prev[1];
      }
      tokens.length = 0;
    } else if (word === 'cm') {
      if (tokens.length >= 6) {
        const tx = parseFloat(tokens[tokens.length - 2].value);
        const ty = parseFloat(tokens[tokens.length - 1].value);
        if (Number.isFinite(tx) && Number.isFinite(ty)) {
          ctmX += tx;
          ctmY += ty;
        }
      }
      tokens.length = 0;
    } else if (word === 'BT') {
      inText = true;
      textX = 0;
      textY = 0;
      tokens.length = 0;
    } else if (word === 'ET') {
      inText = false;
      tokens.length = 0;
    } else if (word === 'Tm' && inText) {
      if (tokens.length >= 6) {
        const tx = parseFloat(tokens[tokens.length - 2].value);
        const ty = parseFloat(tokens[tokens.length - 1].value);
        if (Number.isFinite(tx) && Number.isFinite(ty)) {
          textX = tx;
          textY = ty;
        }
      }
      tokens.length = 0;
    } else if ((word === 'Td' || word === 'TD') && inText) {
      if (tokens.length >= 2) {
        const dx = parseFloat(tokens[tokens.length - 2].value);
        const dy = parseFloat(tokens[tokens.length - 1].value);
        if (Number.isFinite(dx) && Number.isFinite(dy)) {
          textX += dx;
          textY += dy;
        }
      }
      tokens.length = 0;
    } else if ((word === 'Tj' || word === 'TJ') && inText) {
      const last = tokens[tokens.length - 1];
      if (last && last.type === 'arr' && Array.isArray(last.value)) {
        for (const seg of last.value) {
          if (seg?.text) {
            items.push({
              x: ctmX + textX + (seg.dx || 0),
              y: ctmY + textY,
              text: seg.text,
            });
          }
        }
      } else if (last && last.type === 'str') {
        const clean = String(last.value || '').trim();
        if (clean) {
          items.push({
            x: ctmX + textX,
            y: ctmY + textY,
            text: clean,
          });
        }
      }
      tokens.length = 0;
    } else if (word === 're' || word === 'm' || word === 'l' || word === 'rg' || word === 'RG' || word === 'Tf' || word === 'TL') {
      tokens.length = 0;
    } else {
      tokens.push({ type: 'val', value: word });
      if (tokens.length > 12) tokens.shift();
    }
  }

  return items;
}

function groupPositionedTextIntoRows(items) {
  if (!items.length) return [];
  const sorted = [...items].sort((a, b) => b.y - a.y || a.x - b.x);
  const rows = [];
  for (const item of sorted) {
    const lastRow = rows[rows.length - 1];
    if (lastRow && Math.abs(lastRow.y - item.y) <= 5) {
      lastRow.cells.push(item);
      lastRow.y = (lastRow.y + item.y) / 2;
    } else {
      rows.push({ y: item.y, cells: [item] });
    }
  }
  for (const r of rows) {
    r.cells.sort((a, b) => a.x - b.x);
  }
  return rows;
}

export async function parseDocumentsPdfDirectory(bufferOrBytes) {
  const bytes = bufferOrBytes instanceof Uint8Array ? bufferOrBytes : new Uint8Array(bufferOrBytes);
  const str = bytesToLatin1(bytes);

  if (!str.slice(0, 1024).includes('%PDF-')) {
    throw new Error('Invalid PDF file: %PDF header not found.');
  }

  // 1. Collect all top-level indirect objects & streams
  const objects = new Map();
  const streamMeta = new Map();

  const objRegex = /(\d+)\s+0\s+obj\b([\s\S]*?)endobj/g;
  let objMatch;
  while ((objMatch = objRegex.exec(str)) !== null) {
    const objNum = parseInt(objMatch[1], 10);
    const body = objMatch[2];
    const streamKeywordIdx = body.indexOf('stream');
    if (streamKeywordIdx !== -1 && body.includes('endstream')) {
      const dictPart = body.slice(0, streamKeywordIdx);
      let dataOffsetInBody = streamKeywordIdx + 6;
      if (body[dataOffsetInBody] === '\r' && body[dataOffsetInBody + 1] === '\n') {
        dataOffsetInBody += 2;
      } else if (body[dataOffsetInBody] === '\n' || body[dataOffsetInBody] === '\r') {
        dataOffsetInBody += 1;
      }
      const endStreamIdx = body.indexOf('endstream', dataOffsetInBody);
      if (endStreamIdx !== -1) {
        const absStart = objMatch.index + objMatch[0].indexOf(body) + dataOffsetInBody;
        const absEnd = objMatch.index + objMatch[0].indexOf(body) + endStreamIdx;
        let slice = bytes.subarray(absStart, absEnd);
        while (slice.length > 0 && (slice[slice.length - 1] === 10 || slice[slice.length - 1] === 13)) {
          slice = slice.subarray(0, slice.length - 1);
        }
        streamMeta.set(objNum, { dict: dictPart, rawBytes: slice });
      }
      objects.set(objNum, dictPart);
    } else {
      objects.set(objNum, body);
    }
  }

  // 2. Decompress all /ObjStm object streams so compressed annotations & page dicts are readable
  for (const [, meta] of streamMeta.entries()) {
    if (!meta.dict.includes('/ObjStm')) continue;
    const nMatch = meta.dict.match(/\/N\s+(\d+)/);
    const firstMatch = meta.dict.match(/\/First\s+(\d+)/);
    if (!nMatch || !firstMatch) continue;
    const count = parseInt(nMatch[1], 10);
    const first = parseInt(firstMatch[1], 10);
    try {
      const inflated = meta.dict.includes('/FlateDecode')
        ? await inflateZlib(meta.rawBytes)
        : meta.rawBytes;
      const inflatedStr = bytesToLatin1(inflated);
      const headerNums = inflatedStr.slice(0, first).trim().split(/\s+/).map(Number);
      const bodyStr = inflatedStr.slice(first);
      for (let k = 0; k < count; k += 1) {
        const subObjNum = headerNums[k * 2];
        const subOff = headerNums[k * 2 + 1];
        const nextOff = k + 1 < count ? headerNums[(k + 1) * 2 + 1] : bodyStr.length;
        if (Number.isFinite(subObjNum) && Number.isFinite(subOff)) {
          objects.set(subObjNum, bodyStr.slice(subOff, nextOff));
        }
      }
    } catch {
      // Skip unreadable ObjStm cleanly
    }
  }

  // 3. Locate Page objects in document order via /Pages /Kids tree (fallback: sorted object numbers)
  const pageObjNums = [];
  const collectKids = (nodeNum, visited = new Set()) => {
    if (visited.has(nodeNum)) return;
    visited.add(nodeNum);
    const body = objects.get(nodeNum) || '';
    if (/\/Type\s*\/Page\b(?!s)/.test(body)) {
      pageObjNums.push(nodeNum);
      return;
    }
    const kidsMatch = body.match(/\/Kids\s*\[([^\]]+)\]/);
    if (kidsMatch) {
      const refs = [...kidsMatch[1].matchAll(/(\d+)\s+0\s+R/g)].map((m) => parseInt(m[1], 10));
      for (const r of refs) collectKids(r, visited);
    }
  };

  for (const [num, body] of objects.entries()) {
    if (/\/Type\s*\/Catalog\b/.test(body)) {
      const pagesRef = body.match(/\/Pages\s+(\d+)\s+0\s+R/);
      if (pagesRef) collectKids(parseInt(pagesRef[1], 10));
      break;
    }
  }
  if (pageObjNums.length === 0) {
    for (const [num, body] of objects.entries()) {
      if (/\/Type\s*\/Page\b(?!s)/.test(body)) {
        pageObjNums.push(num);
      }
    }
    pageObjNums.sort((a, b) => a - b);
  }

  // 4. For each Page: extract positioned text rows AND clickable /URI annotations
  const extractedRows = [];
  let sequenceCounter = 0;

  for (const pageNum of pageObjNums) {
    const pageBody = objects.get(pageNum) || '';

    // Collect page annotations with Rect + URI
    const pageLinks = [];
    const annotsRefs = [];
    const inlineAnnots = pageBody.match(/\/Annots\s*\[([\s\S]*?)\]/);
    if (inlineAnnots) {
      for (const m of inlineAnnots[1].matchAll(/(\d+)\s+0\s+R/g)) {
        annotsRefs.push(parseInt(m[1], 10));
      }
    } else {
      const indirectAnnots = pageBody.match(/\/Annots\s+(\d+)\s+0\s+R/);
      if (indirectAnnots) {
        const arrBody = objects.get(parseInt(indirectAnnots[1], 10)) || '';
        for (const m of arrBody.matchAll(/(\d+)\s+0\s+R/g)) {
          annotsRefs.push(parseInt(m[1], 10));
        }
      }
    }

    for (const aRef of annotsRefs) {
      const aBody = objects.get(aRef) || '';
      let uri = extractUriFromObjectBody(aBody);
      if (!uri) {
        const actionRef = aBody.match(/\/A\s+(\d+)\s+0\s+R/);
        if (actionRef) {
          uri = extractUriFromObjectBody(objects.get(parseInt(actionRef[1], 10)) || '');
        }
      }
      const rect = extractRectFromObjectBody(aBody);
      if (uri && rect) {
        pageLinks.push({
          uri,
          yMid: (rect[1] + rect[3]) / 2,
          used: false,
        });
      }
    }

    // Decompress page /Contents streams
    const contentRefs = [];
    const arrContents = pageBody.match(/\/Contents\s*\[([\s\S]*?)\]/);
    if (arrContents) {
      for (const m of arrContents[1].matchAll(/(\d+)\s+0\s+R/g)) {
        contentRefs.push(parseInt(m[1], 10));
      }
    } else {
      const singleContent = pageBody.match(/\/Contents\s+(\d+)\s+0\s+R/);
      if (singleContent) {
        contentRefs.push(parseInt(singleContent[1], 10));
      }
    }

    let fullContentStr = '';
    for (const cRef of contentRefs) {
      const meta = streamMeta.get(cRef);
      if (!meta) continue;
      try {
        const inflated = meta.dict.includes('/FlateDecode')
          ? await inflateZlib(meta.rawBytes)
          : meta.rawBytes;
        fullContentStr += `\n${bytesToLatin1(inflated)}`;
      } catch {
        // Continue to next stream
      }
    }

    const positioned = parseContentStreamPositionedText(fullContentStr);
    const visualRows = groupPositionedTextIntoRows(positioned);

    // Parse table rows on this page:
    // Standard PLANEC Directory columns: [No., Part Number, Brand, Document ("Open" / "-"), Status]
    for (const vRow of visualRows) {
      const texts = vRow.cells.map((c) => c.text.trim()).filter(Boolean);
      if (texts.length < 3) continue;

      // Skip table header rows
      if (/^no\.?$/i.test(texts[0]) && texts.some((t) => /part\s*number/i.test(t))) {
        continue;
      }

      // Match numbered directory row: leading integer No., followed by Part Number & Brand
      if (/^\d{1,4}$/.test(texts[0]) && texts.length >= 4) {
        const rowNo = parseInt(texts[0], 10);
        const partNumber = texts[1];
        const brand = texts[2];
        const docCol = texts[3] || '';
        const status = texts.slice(4).join(' ').trim() || (docCol === 'Open' ? 'Original' : 'Not found');

        // Match nearest unused annotation link on this row's Y coordinate
        let matchedUri = '';
        let bestLink = null;
        let bestDist = Infinity;
        for (const link of pageLinks) {
          if (link.used) continue;
          const dist = Math.abs(link.yMid - vRow.y);
          if (dist < bestDist && dist <= 12) {
            bestDist = dist;
            bestLink = link;
          }
        }
        if (bestLink) {
          bestLink.used = true;
          matchedUri = bestLink.uri;
        } else if (/^https?:\/\//i.test(docCol)) {
          matchedUri = docCol;
        }

        sequenceCounter += 1;
        extractedRows.push({
          rowNumber: rowNo || sequenceCounter,
          partNumber,
          brand,
          documentType: '',
          title: `${partNumber} Technical Datasheet`,
          pdfUrl: matchedUri,
          status: matchedUri ? (status === 'Not found' ? 'Found' : status) : 'Not found',
        });
      }
    }
  }

  if (extractedRows.length === 0) {
    throw new Error(
      'No product documentation table rows could be extracted from this PDF. Supported PDFs include the PLANEC Product Documentation Directory table format (No., Part Number, Brand, Document, Status), or upload .xlsx / .csv / .json.'
    );
  }

  return {
    format: 'pdf',
    rows: extractedRows,
    warnings: [],
  };
}

// -----------------------------------------------------------------------------
// 5. Unified File Dispatcher (.pdf, .xlsx, .csv, .tsv, .json)
// -----------------------------------------------------------------------------
export async function parseDocumentsFile(bufferOrBytes, fileName = '') {
  const bytes = bufferOrBytes instanceof Uint8Array ? bufferOrBytes : new Uint8Array(bufferOrBytes);
  const lower = String(fileName || '').toLowerCase();

  const isPdfMagic =
    bytes.length >= 5 &&
    bytes[0] === 0x25 && // %
    bytes[1] === 0x50 && // P
    bytes[2] === 0x44 && // D
    bytes[3] === 0x46 && // F
    bytes[4] === 0x2d; // -

  const isZipMagic =
    bytes.length >= 4 &&
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    bytes[2] === 0x03 &&
    bytes[3] === 0x04;

  if (isPdfMagic || lower.endsWith('.pdf')) {
    const res = await parseDocumentsPdfDirectory(bytes);
    return { ...res, fileName };
  }

  if (isZipMagic || lower.endsWith('.xlsx')) {
    const res = await parseDocumentsXlsx(bytes);
    return { ...res, fileName };
  }

  const text = utf8Decoder.decode(bytes);
  if (lower.endsWith('.json') || text.trim().startsWith('[') || text.trim().startsWith('{')) {
    const res = parseDocumentsJson(text);
    return { ...res, fileName };
  }

  if (lower.endsWith('.csv') || lower.endsWith('.tsv') || lower.endsWith('.txt') || !lower) {
    const res = parseDocumentsCsv(text);
    return { ...res, fileName };
  }

  throw new Error('Unsupported file format. Please upload a .pdf, .xlsx, .csv, .tsv, or .json documents file.');
}

// -----------------------------------------------------------------------------
// 6. Diff & Validation Planner
// -----------------------------------------------------------------------------
export function planDocumentImport(parsedRows = [], existingDocs = [], existingProducts = []) {
  const toCompactKey = (pn) => normalizeKey(pn).replace(/[^A-Z0-9]/g, '');
  const toFuzzyKey = (pn) => toCompactKey(pn).replace(/O/g, '0');

  const existingDocMap = new Map();
  const existingDocCompactMap = new Map();
  const existingDocFuzzyMap = new Map();
  for (const doc of existingDocs || []) {
    if (doc?.partNumber) {
      existingDocMap.set(normalizeKey(doc.partNumber), doc);
      existingDocCompactMap.set(toCompactKey(doc.partNumber), doc);
      existingDocFuzzyMap.set(toFuzzyKey(doc.partNumber), doc);
    }
  }

  const catalogSkuSet = new Set();
  const catalogCompactSet = new Set();
  const catalogFuzzySet = new Set();
  for (const prod of existingProducts || []) {
    if (prod?.partNumber) {
      catalogSkuSet.add(normalizeKey(prod.partNumber));
      catalogCompactSet.add(toCompactKey(prod.partNumber));
      catalogFuzzySet.add(toFuzzyKey(prod.partNumber));
    }
  }

  const matchesPrefixTruncation = (a, b) =>
    a.length >= 10 &&
    b.length >= 10 &&
    Math.abs(a.length - b.length) === 1 &&
    (a.startsWith(b) || b.startsWith(a));

  const lookupExistingDoc = (pn) => {
    const direct =
      existingDocMap.get(normalizeKey(pn)) ||
      existingDocCompactMap.get(toCompactKey(pn)) ||
      existingDocFuzzyMap.get(toFuzzyKey(pn));
    if (direct) return direct;
    const fuzzy = toFuzzyKey(pn);
    if (fuzzy.length >= 10) {
      for (const [k, doc] of existingDocFuzzyMap.entries()) {
        if (matchesPrefixTruncation(fuzzy, k)) return doc;
      }
    }
    return null;
  };

  const isInCatalog = (pn) => {
    if (
      catalogSkuSet.has(normalizeKey(pn)) ||
      catalogCompactSet.has(toCompactKey(pn)) ||
      catalogFuzzySet.has(toFuzzyKey(pn))
    ) {
      return true;
    }
    const fuzzy = toFuzzyKey(pn);
    if (fuzzy.length >= 10) {
      for (const k of catalogFuzzySet) {
        if (matchesPrefixTruncation(fuzzy, k)) return true;
      }
    }
    return false;
  };

  // Deduplicate rows by Part Number (preferring the latest row that has a URL if duplicate)
  const deduped = [];
  const seenIdx = new Map();
  for (const row of parsedRows || []) {
    const key = normalizeKey(row?.partNumber);
    if (!key) continue;
    if (seenIdx.has(key)) {
      const prevIdx = seenIdx.get(key);
      const prev = deduped[prevIdx];
      deduped[prevIdx] = {
        ...prev,
        ...row,
        pdfUrl: row.pdfUrl || prev.pdfUrl || '',
        brand: row.brand || prev.brand || '',
      };
    } else {
      seenIdx.set(key, deduped.length);
      deduped.push(row);
    }
  }

  const rows = [];
  const newRows = [];
  const updateRows = [];
  const unchangedRows = [];
  const missingUrlRows = [];
  const invalidRows = [];

  for (const raw of deduped) {
    const partNumber = String(raw.partNumber || '').trim();
    const existing = lookupExistingDoc(partNumber);
    const existsInCatalog = isInCatalog(partNumber);
    const brand = String(raw.brand || existing?.brand || 'PLANEC').trim();
    const documentType = normalizeDocumentType(raw.documentType || existing?.documentType || 'Datasheet');
    const title = String(raw.title || existing?.title || `${partNumber} ${documentType}`).trim();
    const rawUrl = String(raw.pdfUrl || '').trim();
    const status = String(raw.status || (rawUrl ? 'Imported' : 'Not found')).trim();

    // Validate URL if provided
    if (rawUrl && !isSafeDocumentUrl(rawUrl)) {
      const item = {
        rowNumber: raw.rowNumber,
        partNumber,
        brand,
        documentType,
        title,
        pdfUrl: rawUrl,
        status,
        existsInCatalog,
        action: 'invalid',
        reason: 'Unsafe or invalid PDF URL (must start with https://, http://, or /assets/)',
      };
      rows.push(item);
      invalidRows.push(item);
      continue;
    }

    const normalizedRow = {
      rowNumber: raw.rowNumber,
      partNumber,
      brand,
      documentType,
      title,
      pdfUrl: rawUrl || null,
      status,
      productDescription: raw.productDescription || '',
      category: raw.category || '',
      existsInCatalog,
      previousUrl: existing?.pdfUrl || null,
      action: 'unchanged',
      reason: '',
    };

    if (!existing) {
      normalizedRow.action = rawUrl ? 'new' : 'missing-url';
      normalizedRow.reason = rawUrl
        ? 'New document record with PDF link'
        : 'New SKU entry without PDF link yet';
      rows.push(normalizedRow);
      newRows.push(normalizedRow);
      if (!rawUrl) missingUrlRows.push(normalizedRow);
      continue;
    }

    const prevUrl = existing.pdfUrl || '';
    const urlChanged = Boolean(rawUrl) && rawUrl !== prevUrl;
    const brandChanged = Boolean(raw.brand) && raw.brand !== existing.brand;
    const typeChanged = Boolean(raw.documentType) && documentType !== existing.documentType;

    if (!rawUrl && !prevUrl) {
      normalizedRow.action = 'missing-url';
      normalizedRow.reason = 'No PDF link in file or directory yet';
      rows.push(normalizedRow);
      missingUrlRows.push(normalizedRow);
      unchangedRows.push(normalizedRow);
    } else if (urlChanged || brandChanged || typeChanged) {
      normalizedRow.action = 'update';
      const diffs = [];
      if (urlChanged) diffs.push(prevUrl ? 'PDF link updated' : 'PDF link attached');
      if (brandChanged) diffs.push(`Brand: ${existing.brand} → ${brand}`);
      if (typeChanged) diffs.push(`Type: ${existing.documentType} → ${documentType}`);
      normalizedRow.reason = diffs.join(' · ');
      rows.push(normalizedRow);
      updateRows.push(normalizedRow);
    } else {
      normalizedRow.action = 'unchanged';
      normalizedRow.reason = 'Already up to date';
      rows.push(normalizedRow);
      unchangedRows.push(normalizedRow);
    }
  }

  const actionableRows = rows.filter((r) => r.action === 'new' || r.action === 'update' || (r.action === 'missing-url' && !lookupExistingDoc(r.partNumber)));
  const missingInCatalogRows = rows.filter((r) => r.action !== 'invalid' && !r.existsInCatalog);

  return {
    totalRows: rows.length,
    rows,
    actionableRows,
    newRows,
    updateRows,
    unchangedRows,
    missingUrlRows,
    invalidRows,
    missingInCatalogRows,
    summary: {
      totalCount: rows.length,
      newCount: newRows.length,
      updateCount: updateRows.length,
      unchangedCount: unchangedRows.length,
      missingUrlCount: missingUrlRows.length,
      invalidCount: invalidRows.length,
      linkedCount: rows.filter((r) => Boolean(r.pdfUrl) && r.action !== 'invalid').length,
      missingInCatalogCount: missingInCatalogRows.length,
      applyCount: actionableRows.length,
    },
  };
}

// -----------------------------------------------------------------------------
// 7. Export & Template Config Builders (for styledSpreadsheetExport.js)
// -----------------------------------------------------------------------------
export function buildDocumentsExportReportConfig(entries = []) {
  const list = Array.isArray(entries) ? entries : [];
  const linked = list.filter((e) => e.pdfUrl && isSafeDocumentUrl(e.pdfUrl)).length;
  const missing = list.length - linked;

  return {
    baseFilename: `planec-product-documents-${formatFileDateSlug()}`,
    sheetName: 'PLANEC Product Documents',
    title: 'PLANEC CO., LTD — PRODUCT DOCUMENTATION DIRECTORY',
    subtitle: `${PLANEC_EXPORT_THEME.tagline} · ${PLANEC_EXPORT_THEME.address}`,
    contactLine: `${PLANEC_EXPORT_THEME.contactLine} · Exported: ${formatExportTimestamp()}`,
    kpiSummary: `Total Products: ${list.length}   |   PDFs Linked: ${linked}   |   Missing PDF: ${missing}`,
    columns: [
      { label: 'No.', width: 8, type: 'integer', align: 'center' },
      { label: 'Part Number', width: 24, type: 'code', align: 'left' },
      { label: 'Brand', width: 22, type: 'text', align: 'left' },
      { label: 'Document Type', width: 16, type: 'text', align: 'center' },
      { label: 'Title', width: 34, type: 'text', align: 'left' },
      { label: 'PDF URL', width: 58, type: 'text', align: 'left' },
      { label: 'Status', width: 15, type: 'badge', align: 'center' },
    ],
    rows: list.map((e, idx) => [
      idx + 1,
      e.partNumber || '',
      e.brand || 'PLANEC',
      e.documentType || 'Datasheet',
      e.title || `${e.partNumber} Datasheet`,
      e.pdfUrl && isSafeDocumentUrl(e.pdfUrl) ? e.pdfUrl : '',
      e.pdfUrl && isSafeDocumentUrl(e.pdfUrl) ? (e.status || 'Confirmed') : 'Not found',
    ]),
  };
}

export function buildDocumentsTemplateReportConfig() {
  return {
    baseFilename: `planec-documents-import-template-${formatFileDateSlug()}`,
    sheetName: 'Documents Import Template',
    title: 'PLANEC CO., LTD — PRODUCT DOCUMENTS IMPORT TEMPLATE',
    subtitle: `${PLANEC_EXPORT_THEME.tagline} · Fill Part Number, Brand, Document Type & PDF URL (or upload a PLANEC Directory .pdf)`,
    contactLine: `${PLANEC_EXPORT_THEME.contactLine} · Generated: ${formatExportTimestamp()}`,
    kpiSummary: 'Columns: No. | Part Number | Brand | Document Type | Title | PDF URL | Status',
    columns: [
      { label: 'No.', width: 8, type: 'integer', align: 'center' },
      { label: 'Part Number', width: 24, type: 'code', align: 'left' },
      { label: 'Brand', width: 20, type: 'text', align: 'left' },
      { label: 'Document Type', width: 16, type: 'text', align: 'center' },
      { label: 'Title', width: 34, type: 'text', align: 'left' },
      { label: 'PDF URL', width: 58, type: 'text', align: 'left' },
      { label: 'Status', width: 15, type: 'badge', align: 'center' },
    ],
    rows: [
      [
        1,
        'N100.614',
        'Nexans',
        'Datasheet',
        'N100.614 LANmark-6 U/UTP Datasheet',
        'https://www.aginode.net/sites/default/files/pdfs/100614_LANmark-6_UTP_Cable_PVC_0.pdf',
        'Original',
      ],
      [
        2,
        '4007-9201',
        'Simplex',
        'Datasheet',
        '4007-9201 Simplex 4007ES Hybrid FACP Datasheet',
        'https://simplex-fire.com/en/us/DocumentsandMedia/S4007-0001.PDF',
        'Found',
      ],
    ],
  };
}
