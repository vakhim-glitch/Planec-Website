/**
 * Zero-dependency OpenXML (.xlsx) & CSV Shop Inventory Importer for PLANEC.
 * Supports:
 * - PLANEC's Export Shop (.xlsx) workbooks (STORED zip + inlineStr + 5-row navy title banner)
 * - Microsoft Excel / Google Sheets re-saved .xlsx workbooks (DEFLATE zip + sharedStrings.xml)
 * - UTF-8 .csv spreadsheets
 */

import { deriveAvailabilityFromStock, getStockStatus } from './inventory.js';

const textDecoder = new TextDecoder('utf-8');

function readU16(bytes, offset) {
  return bytes[offset] | (bytes[offset + 1] << 8);
}

function readU32(bytes, offset) {
  return (
    (bytes[offset] |
      (bytes[offset + 1] << 8) |
      (bytes[offset + 2] << 16) |
      (bytes[offset + 3] << 24)) >>>
    0
  );
}

async function inflateRaw(compressedBytes) {
  if (typeof DecompressionStream === 'function') {
    const stream = new Blob([compressedBytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    const ab = await new Response(stream).arrayBuffer();
    return new Uint8Array(ab);
  }
  throw new Error('This browser does not support native DEFLATE decompression for .xlsx files.');
}

/**
 * Unzips an .xlsx archive (ZIP) into a Map<entryPath, Uint8Array>.
 * Uses the Central Directory so Excel data-descriptor entries are handled accurately.
 */
export async function unzipXlsxEntries(inputBytes) {
  const bytes = inputBytes instanceof Uint8Array ? inputBytes : new Uint8Array(inputBytes);
  if (bytes.length < 22) {
    throw new Error('Invalid .xlsx file: archive is too small.');
  }

  // Locate End of Central Directory (0x06054b50) scanning backward
  let eocdOffset = -1;
  const minOffset = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= minOffset; i -= 1) {
    if (
      bytes[i] === 0x50 &&
      bytes[i + 1] === 0x4b &&
      bytes[i + 2] === 0x05 &&
      bytes[i + 3] === 0x06
    ) {
      eocdOffset = i;
      break;
    }
  }

  if (eocdOffset === -1) {
    throw new Error('Invalid .xlsx file: ZIP directory signature not found.');
  }

  const totalEntries = readU16(bytes, eocdOffset + 10);
  const centralDirOffset = readU32(bytes, eocdOffset + 16);

  const entries = new Map();
  let ptr = centralDirOffset;

  for (let i = 0; i < totalEntries; i += 1) {
    if (ptr + 46 > bytes.length || readU32(bytes, ptr) !== 0x02014b50) {
      break;
    }

    const compressionMethod = readU16(bytes, ptr + 10);
    const compressedSize = readU32(bytes, ptr + 20);
    const nameLen = readU16(bytes, ptr + 28);
    const extraLen = readU16(bytes, ptr + 30);
    const commentLen = readU16(bytes, ptr + 32);
    const localHeaderOffset = readU32(bytes, ptr + 42);

    const fileName = textDecoder.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));
    ptr += 46 + nameLen + extraLen + commentLen;

    if (fileName.endsWith('/')) continue;

    if (localHeaderOffset + 30 > bytes.length || readU32(bytes, localHeaderOffset) !== 0x04034b50) {
      continue;
    }

    const localNameLen = readU16(bytes, localHeaderOffset + 26);
    const localExtraLen = readU16(bytes, localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const rawSlice = bytes.subarray(dataStart, dataStart + compressedSize);

    if (compressionMethod === 0) {
      entries.set(fileName, rawSlice);
    } else if (compressionMethod === 8) {
      const inflated = await inflateRaw(rawSlice);
      entries.set(fileName, inflated);
    }
  }

  return entries;
}

export function decodeXmlEntities(str) {
  return String(str || '')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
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
    const wbXml = textDecoder.decode(workbookBytes);
    const relsXml = textDecoder.decode(relsBytes);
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

function parseWorksheetXml(sheetXml, sharedStrings = []) {
  const rows = [];
  const rowRegex = /<row\b[^>]*>([\s\S]*?)<\/row>/g;
  let rowMatch;

  while ((rowMatch = rowRegex.exec(sheetXml)) !== null) {
    const rowBody = rowMatch[1];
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

    // Fill sparse undefined cells with empty string
    for (let i = 0; i < rowValues.length; i += 1) {
      if (rowValues[i] === undefined) rowValues[i] = '';
    }
    rows.push(rowValues);
  }

  return rows;
}

/**
 * Parses an .xlsx ArrayBuffer or Uint8Array into a 2D array of cell strings.
 */
export async function parseXlsxBuffer(bufferOrBytes) {
  const entries = await unzipXlsxEntries(bufferOrBytes);
  const sheetPath = resolveFirstWorksheetPath(entries);
  if (!sheetPath) {
    throw new Error('No worksheet found inside the uploaded .xlsx workbook.');
  }

  const sharedBytes = entries.get('xl/sharedStrings.xml');
  const sharedStrings = sharedBytes ? parseSharedStringsXml(textDecoder.decode(sharedBytes)) : [];
  const sheetXml = textDecoder.decode(entries.get(sheetPath));
  return parseWorksheetXml(sheetXml, sharedStrings);
}

/**
 * Parses a UTF-8 CSV string into a 2D array of cell strings.
 */
export function parseCsvText(rawText) {
  const text = String(rawText || '').replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') i += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

function normalizeHeaderKey(headerCell) {
  return String(headerCell || '')
    .trim()
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

const HEADER_ALIASES = {
  partNumber: ['part number', 'part no', 'part', 'sku', 'item code', 'product code', 'model'],
  description: ['product description', 'description', 'product name', 'item name', 'name'],
  brand: ['brand', 'manufacturer', 'vendor'],
  category: ['category', 'product category'],
  unit: ['unit', 'uom'],
  moq: ['moq', 'min order qty', 'min qty', 'minimum order'],
  stockQty: ['stock qty', 'stock', 'stock quantity', 'qty', 'quantity', 'warehouse stock', 'on hand'],
  availability: ['availability', 'stock status', 'status'],
  listPrice: ['list price', 'standard price', 'unit price', 'price', 'retail price'],
  resellerPrice: ['reseller price', 'partner price', 'dealer price', 're seller price', 'wholesale price'],
};

function matchHeaderField(headerCell) {
  const norm = normalizeHeaderKey(headerCell);
  if (!norm) return null;
  for (const [field, aliases] of Object.entries(HEADER_ALIASES)) {
    if (aliases.includes(norm)) return field;
  }
  return null;
}

const EDITABLE_IMPORT_FIELDS = new Set([
  'stockQty',
  'listPrice',
  'resellerPrice',
  'moq',
  'availability',
  'description',
  'brand',
  'category',
  'unit',
]);

const CANONICAL_CATEGORIES = [
  { name: 'Structured Cabling Systems', image: '/assets/catalog/cat-cabling.png', keywords: ['cabling', 'cable', 'fiber', 'patch', 'keystone', 'faceplate'] },
  { name: 'Network Rack', image: '/assets/catalog/cat-rack.png', keywords: ['rack', 'cabinet', 'enclosure', 'pdu'] },
  { name: 'LAN Switches', image: '/assets/catalog/cat-switches.png', keywords: ['switch', 'poe', 'ethernet', 'lan'] },
  { name: 'Professional Tools Tester', image: '/assets/catalog/cat-tester.png', keywords: ['tester', 'tool', 'certifier', 'qualifier', 'softing'] },
  { name: 'Network Security & Access Control', image: '/assets/catalog/cat-access-control.jpg', keywords: ['security', 'access', 'cctv', 'camera', 'nvr', 'vms', 'kantech', 'tyco'] },
  { name: 'Media Conversion', image: '/assets/catalog/media-converter.jpg', keywords: ['media', 'converter', 'sfp', 'transceiver', 'gbic'] },
  { name: 'Wireless LAN', image: '/assets/catalog/wireless.jpg', keywords: ['wireless', 'wifi', 'wi-fi', 'access point', 'router'] },
  { name: 'IP Telephony', image: '/assets/catalog/cat-switches.png', keywords: ['telephony', 'voip', 'pbx', 'phone', 'sip'] },
  { name: 'Network Management', image: '/assets/catalog/cat-switches.png', keywords: ['management', 'nms', 'gateway', 'controller'] },
  { name: 'Fire Alarm', image: '/assets/catalog/cat-fire-alarm.jpg', keywords: ['fire alarm', 'smoke detector', 'heat detector', 'vesda', 'simplex', 'nittan', 'call point'] },
  { name: 'Peripherals', image: '/assets/catalog/cat-peripherals.jpg', keywords: ['peripheral', 'kvm', 'poe splitter', 'poe extender', 'surge protector', 'serial server'] },
  { name: 'Industrial', image: '/assets/catalog/cat-industrial.jpg', keywords: ['industrial', 'din-rail', 'modbus', '5g gateway', 'ip30'] },
];

function resolveCategoryAndImage(rawCategory, description = '') {
  const trimmed = String(rawCategory || '').trim();
  const lower = trimmed.toLowerCase();
  if (lower) {
    const exact = CANONICAL_CATEGORIES.find((c) => c.name.toLowerCase() === lower);
    if (exact) return { category: exact.name, image: exact.image };
  }
  const haystack = `${lower} ${String(description || '').toLowerCase()}`;
  const keywordMatch = CANONICAL_CATEGORIES.find((c) => c.keywords.some((kw) => haystack.includes(kw)));
  if (trimmed) {
    return {
      category: trimmed,
      image: keywordMatch?.image || '/assets/catalog/cabling.jpg',
    };
  }
  return {
    category: keywordMatch?.name || 'Structured Cabling Systems',
    image: keywordMatch?.image || '/assets/catalog/cabling.jpg',
  };
}

/**
 * Finds the header row inside a parsed 2D table (auto-skipping PLANEC's branded banner rows)
 * and extracts normalized shop product rows.
 */
export function extractShopRowsFromTable(tableRows = []) {
  let headerRowIndex = -1;
  let columnMap = {};

  const maxScan = Math.min(tableRows.length, 30);
  for (let r = 0; r < maxScan; r += 1) {
    const row = tableRows[r] || [];
    const map = {};
    for (let c = 0; c < row.length; c += 1) {
      const matched = matchHeaderField(row[c]);
      if (matched && map[matched] === undefined) {
        map[matched] = c;
      }
    }
    const editableCount = Object.keys(map).filter((k) => EDITABLE_IMPORT_FIELDS.has(k)).length;
    if (map.partNumber !== undefined && editableCount >= 1) {
      headerRowIndex = r;
      columnMap = map;
      break;
    }
  }

  if (headerRowIndex === -1) {
    throw new Error(
      'Could not find a "Part Number" header row with shop columns (such as Product Description, Brand, Category, Stock Qty, or List Price). Please use a file exported from "Export Shop (.xlsx)" or the Import Template.'
    );
  }

  const parsedRows = [];
  for (let r = headerRowIndex + 1; r < tableRows.length; r += 1) {
    const row = tableRows[r] || [];
    const rawPartNumber = String(row[columnMap.partNumber] ?? '').trim();
    const rowNonEmpty = row.some((cell) => String(cell ?? '').trim() !== '');
    if (!rowNonEmpty) continue;

    // Skip footer summary rows from Export Shop (.xlsx)
    if (!rawPartNumber || /^(catalog\s+total|grand\s+total|total\b|subtotal\b)/i.test(rawPartNumber)) {
      continue;
    }

    const entry = {
      excelRowNumber: r + 1,
      partNumber: rawPartNumber,
    };

    for (const [field, colIdx] of Object.entries(columnMap)) {
      if (field === 'partNumber') continue;
      entry[field] = row[colIdx] !== undefined ? String(row[colIdx]).trim() : '';
    }

    parsedRows.push(entry);
  }

  return {
    headerRowIndex,
    columnMap,
    detectedColumns: Object.keys(columnMap),
    rows: parsedRows,
  };
}

function parseNumericCell(raw, { integer = false, min = 0 } = {}) {
  const cleaned = String(raw ?? '')
    .trim()
    .replace(/[$,\s]/g, '');
  if (cleaned === '') return { empty: true, ok: true, value: null };
  const num = Number(cleaned);
  if (!Number.isFinite(num)) {
    return { empty: false, ok: false, error: `Invalid number "${raw}"` };
  }
  if (num < min) {
    return { empty: false, ok: false, error: `Must be at least ${min} (got ${raw})` };
  }
  if (integer && !Number.isInteger(num)) {
    return { empty: false, ok: false, error: `Must be a whole number (got ${raw})` };
  }
  return {
    empty: false,
    ok: true,
    value: integer ? Math.floor(num) : Math.round(num * 100) / 100,
  };
}

const VALID_AVAILABILITY = new Map([
  ['in stock', 'In Stock'],
  ['low stock', 'Low Stock'],
  ['out of stock', 'Out of Stock'],
  ['pre-order', 'Pre-Order'],
  ['preorder', 'Pre-Order'],
  ['on order', 'Pre-Order'],
  ['by order', 'By Order'],
]);

function normalizeAvailabilityCell(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  return VALID_AVAILABILITY.get(trimmed.toLowerCase()) || trimmed;
}

/**
 * Compares extracted spreadsheet rows against existing catalog products and builds
 * a safe, reviewable bulk import plan supporting BOTH adding new products (by all 10 Shop columns)
 * and updating existing SKUs.
 */
export function buildShopImportPlan(extracted, existingProducts = []) {
  const rows = Array.isArray(extracted) ? extracted : extracted?.rows || [];
  const productIndex = new Map();
  for (const prod of existingProducts || []) {
    if (prod?.partNumber) {
      productIndex.set(String(prod.partNumber).trim().toUpperCase(), prod);
    }
  }

  // Deduplicate by SKU (keep last row if user listed the same SKU twice in Excel)
  const dedupedRows = [];
  const seenSkuIndex = new Map();
  for (const row of rows) {
    const key = String(row.partNumber || '').trim().toUpperCase();
    if (seenSkuIndex.has(key)) {
      dedupedRows[seenSkuIndex.get(key)] = row;
    } else {
      seenSkuIndex.set(key, dedupedRows.length);
      dedupedRows.push(row);
    }
  }

  const newProducts = [];
  const matchedUpdates = [];
  const unmatchedRows = [];
  const invalidRows = [];
  let unchangedCount = 0;

  for (const row of dedupedRows) {
    const key = String(row.partNumber || '').trim().toUpperCase();
    const existing = productIndex.get(key);

    const rowErrors = [];
    const stockParsed =
      row.stockQty !== undefined
        ? parseNumericCell(row.stockQty, { integer: true, min: 0 })
        : { empty: true, ok: true, value: null };
    if (!stockParsed.ok) rowErrors.push(`Stock Qty: ${stockParsed.error}`);

    const listParsed =
      row.listPrice !== undefined
        ? parseNumericCell(row.listPrice, { integer: false, min: 0 })
        : { empty: true, ok: true, value: null };
    if (!listParsed.ok) rowErrors.push(`List Price: ${listParsed.error}`);

    const resellerParsed =
      row.resellerPrice !== undefined
        ? parseNumericCell(row.resellerPrice, { integer: false, min: 0 })
        : { empty: true, ok: true, value: null };
    if (!resellerParsed.ok) rowErrors.push(`Reseller Price: ${resellerParsed.error}`);

    const moqParsed =
      row.moq !== undefined
        ? parseNumericCell(row.moq, { integer: true, min: 1 })
        : { empty: true, ok: true, value: null };
    if (!moqParsed.ok) rowErrors.push(`MOQ: ${moqParsed.error}`);

    if (!existing) {
      const cleanDesc = String(row.description || '').trim();
      if (!cleanDesc) {
        unmatchedRows.push({
          excelRowNumber: row.excelRowNumber,
          partNumber: row.partNumber,
          description: '',
          reason: 'SKU not found in Shop catalog (add Product Description column to create as a new product)',
        });
        continue;
      }

      if (rowErrors.length > 0) {
        invalidRows.push({
          excelRowNumber: row.excelRowNumber,
          partNumber: row.partNumber,
          description: cleanDesc,
          reason: rowErrors.join(' · '),
        });
        continue;
      }

      const nextStockQty = !stockParsed.empty ? stockParsed.value : 0;
      const nextListPrice = !listParsed.empty ? listParsed.value : 0;
      const nextResellerPrice = !resellerParsed.empty ? resellerParsed.value : nextListPrice;
      const nextMoq = !moqParsed.empty ? moqParsed.value : 1;
      const nextBrand = String(row.brand || '').trim() || 'PLANEC';
      const { category: nextCategory, image: defaultImage } = resolveCategoryAndImage(row.category, cleanDesc);
      const nextUnit = String(row.unit || '').trim() || 'Unit';
      const rawAvail = row.availability !== undefined ? normalizeAvailabilityCell(row.availability) : '';
      const nextAvailability = rawAvail || deriveAvailabilityFromStock(nextStockQty);

      newProducts.push({
        excelRowNumber: row.excelRowNumber,
        partNumber: row.partNumber,
        description: cleanDesc,
        brand: nextBrand,
        category: nextCategory,
        unit: nextUnit,
        moq: nextMoq,
        stockQty: nextStockQty,
        availability: nextAvailability,
        listPrice: nextListPrice,
        resellerPrice: nextResellerPrice,
        payload: {
          part_number: row.partNumber,
          description: cleanDesc,
          brand: nextBrand,
          category: nextCategory,
          unit: nextUnit,
          moq: nextMoq,
          stock_qty: nextStockQty,
          availability: nextAvailability,
          list_price: nextListPrice,
          reseller_price: nextResellerPrice,
          image_url: defaultImage,
          show_in_products: true,
          show_in_shop: true,
          show_price: true,
          allow_cart: true,
        },
      });
      continue;
    }

    if (rowErrors.length > 0) {
      invalidRows.push({
        excelRowNumber: row.excelRowNumber,
        partNumber: existing.partNumber,
        description: existing.description,
        reason: rowErrors.join(' · '),
      });
      continue;
    }

    const changes = [];
    const patch = {};
    const prevStock = Number(existing.stockQty) || 0;
    let nextStock = prevStock;
    let stockChanged = false;

    if (!stockParsed.empty && stockParsed.value !== prevStock) {
      nextStock = stockParsed.value;
      stockChanged = true;
      patch.stock_qty = nextStock;
      changes.push({
        field: 'stockQty',
        label: 'Stock Qty',
        before: prevStock,
        after: nextStock,
        delta: nextStock - prevStock,
      });
    }

    const prevList = Math.round((Number(existing.listPrice) || 0) * 100) / 100;
    if (!listParsed.empty && Math.abs(listParsed.value - prevList) > 0.001) {
      patch.list_price = listParsed.value;
      changes.push({
        field: 'listPrice',
        label: 'List Price',
        before: prevList,
        after: listParsed.value,
        delta: Math.round((listParsed.value - prevList) * 100) / 100,
      });
    }

    const prevReseller = Math.round((Number(existing.resellerPrice) || 0) * 100) / 100;
    if (!resellerParsed.empty && Math.abs(resellerParsed.value - prevReseller) > 0.001) {
      patch.reseller_price = resellerParsed.value;
      changes.push({
        field: 'resellerPrice',
        label: 'Reseller Price',
        before: prevReseller,
        after: resellerParsed.value,
        delta: Math.round((resellerParsed.value - prevReseller) * 100) / 100,
      });
    }

    const prevMoq = Math.max(1, Number(existing.moq) || 1);
    if (!moqParsed.empty && moqParsed.value !== prevMoq) {
      patch.moq = moqParsed.value;
      changes.push({
        field: 'moq',
        label: 'MOQ',
        before: prevMoq,
        after: moqParsed.value,
        delta: moqParsed.value - prevMoq,
      });
    }

    // Smart availability sync:
    // Export Shop (.xlsx) writes the short stock status ("In Stock", "Low Stock", "Out of Stock"),
    // while catalog items may store descriptive labels like "In Stock (Phnom Penh)" or "Last 21 box".
    // Treat an exported status label that matches the product's current stock status as unchanged
    // so untouched rows never trigger false diffs.
    const prevAvail = existing.availability || 'In Stock';
    const prevStatusLabel = getStockStatus(prevStock, prevAvail).label;
    const rawAvail = row.availability !== undefined ? normalizeAvailabilityCell(row.availability) : '';
    const availMatchesCurrent =
      !rawAvail ||
      rawAvail.toLowerCase() === prevAvail.toLowerCase() ||
      rawAvail.toLowerCase() === prevStatusLabel.toLowerCase();

    let nextAvail = prevAvail;
    if (!availMatchesCurrent) {
      nextAvail = rawAvail;
    } else if (stockChanged) {
      const derived = deriveAvailabilityFromStock(nextStock, prevAvail);
      // Only update descriptive availability when the actual stock bucket changes (e.g. In Stock -> Low Stock / Out of Stock)
      if (derived.toLowerCase() !== prevStatusLabel.toLowerCase()) {
        nextAvail = derived;
      }
    }

    if (nextAvail !== prevAvail) {
      patch.availability = nextAvail;
      changes.push({
        field: 'availability',
        label: 'Availability',
        before: prevAvail,
        after: nextAvail,
        delta: null,
      });
    }

    if (row.description && row.description !== existing.description) {
      patch.description = row.description;
      changes.push({
        field: 'description',
        label: 'Description',
        before: existing.description,
        after: row.description,
        delta: null,
      });
    }

    if (row.brand && row.brand !== existing.brand) {
      patch.brand = row.brand;
      changes.push({
        field: 'brand',
        label: 'Brand',
        before: existing.brand,
        after: row.brand,
        delta: null,
      });
    }

    if (row.category && row.category !== existing.category) {
      const resolvedCat = resolveCategoryAndImage(row.category, row.description || existing.description).category;
      if (resolvedCat !== existing.category) {
        patch.category = resolvedCat;
        changes.push({
          field: 'category',
          label: 'Category',
          before: existing.category,
          after: resolvedCat,
          delta: null,
        });
      }
    }

    if (row.unit && row.unit !== existing.unit) {
      patch.unit = row.unit;
      changes.push({
        field: 'unit',
        label: 'Unit',
        before: existing.unit,
        after: row.unit,
        delta: null,
      });
    }

    if (changes.length === 0) {
      unchangedCount += 1;
      continue;
    }

    matchedUpdates.push({
      id: existing.id || existing.partNumber,
      partNumber: existing.partNumber,
      brand: patch.brand || existing.brand,
      category: patch.category || existing.category,
      description: patch.description || existing.description,
      excelRowNumber: row.excelRowNumber,
      previousStockQty: prevStock,
      nextStockQty: nextStock,
      stockDelta: nextStock - prevStock,
      stockChanged,
      patch,
      changes,
    });
  }

  const stockChangedCount = matchedUpdates.filter((u) => u.stockChanged).length;
  const priceChangedCount = matchedUpdates.filter((u) =>
    u.changes.some((c) => c.field === 'listPrice' || c.field === 'resellerPrice')
  ).length;
  const netStockDelta =
    matchedUpdates.reduce((sum, u) => sum + (u.stockDelta || 0), 0) +
    newProducts.reduce((sum, p) => sum + (Number(p.stockQty) || 0), 0);

  return {
    headerRowIndex: Array.isArray(extracted) ? 0 : extracted?.headerRowIndex ?? 0,
    detectedColumns: Array.isArray(extracted) ? [] : extracted?.detectedColumns || [],
    totalDataRows: dedupedRows.length,
    newProducts,
    matchedUpdates,
    unchangedCount,
    unmatchedRows,
    invalidRows,
    summary: {
      createCount: newProducts.length,
      updateCount: matchedUpdates.length,
      totalActionCount: newProducts.length + matchedUpdates.length,
      stockChangedCount,
      priceChangedCount,
      netStockDelta,
    },
  };
}

/**
 * End-to-end parser for an uploaded .xlsx or .csv file/buffer.
 */
export async function parseShopSpreadsheetFile(bufferOrBytes, fileName = '', existingProducts = []) {
  const bytes = bufferOrBytes instanceof Uint8Array ? bufferOrBytes : new Uint8Array(bufferOrBytes);
  const lowerName = String(fileName || '').toLowerCase();

  // Detect legacy binary .xls (OLE2 compound file signature D0 CF 11 E0)
  if (
    bytes.length >= 4 &&
    bytes[0] === 0xd0 &&
    bytes[1] === 0xcf &&
    bytes[2] === 0x11 &&
    bytes[3] === 0xe0
  ) {
    throw new Error(
      'Legacy .xls format is not supported. Please save the file as Excel Workbook (.xlsx) or CSV (.csv).'
    );
  }

  const isZipSignature =
    bytes.length >= 4 &&
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    bytes[2] === 0x03 &&
    bytes[3] === 0x04;

  let tableRows;
  if (isZipSignature || lowerName.endsWith('.xlsx')) {
    tableRows = await parseXlsxBuffer(bytes);
  } else if (lowerName.endsWith('.csv') || lowerName.endsWith('.txt') || !lowerName) {
    tableRows = parseCsvText(textDecoder.decode(bytes));
  } else {
    throw new Error('Unsupported file type. Please upload an .xlsx or .csv file.');
  }

  const extracted = extractShopRowsFromTable(tableRows);
  return buildShopImportPlan(extracted, existingProducts);
}
