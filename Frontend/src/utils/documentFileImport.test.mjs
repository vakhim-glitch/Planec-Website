import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  buildDocumentsExportReportConfig,
  buildDocumentsTemplateReportConfig,
  parseDocumentsCsv,
  parseDocumentsFile,
  parseDocumentsJson,
  parseDocumentsPdfDirectory,
  parseDocumentsXlsx,
  planDocumentImport,
} from './documentFileImport.js';
import { buildStyledXlsxBytes } from './styledSpreadsheetExport.js';
import { getDisplayPriceInfo, isPricePending } from './pricing.js';
import { normalizeProduct } from './normalizers.js';
import { PRODUCT_DOCUMENT_DIRECTORY } from '../data/productDocumentsData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fallbackCatalog = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../data/fallbackCatalog.json'), 'utf8')
);

test('documentFileImport: parses CSV & TSV with flexible headers', () => {
  const csv = [
    'No.,Part Number,Brand,Document Type,Title,PDF URL,Status',
    '1,N100.614,Nexans,Datasheet,N100.614 Cable,https://www.aginode.net/doc.pdf,Original',
    '2,WM6406,Finen,Spec Sheet,WM6406 Cabinet,-,Not found',
    '3,NEW-SKU-99,Simplex,Manual,New Panel,https://simplex-fire.com/manual.pdf,Found',
  ].join('\n');

  const res = parseDocumentsCsv(csv);
  assert.equal(res.format, 'csv');
  assert.equal(res.rows.length, 3);
  assert.equal(res.rows[0].partNumber, 'N100.614');
  assert.equal(res.rows[0].pdfUrl, 'https://www.aginode.net/doc.pdf');
  assert.equal(res.rows[1].pdfUrl, '');
  assert.equal(res.rows[2].documentType, 'Manual');

  const tsv = 'Part Number\tBrand\tPDF URL\nGS-6311-48P6X\tPLANET\thttps://planet.com.tw/ds.pdf';
  const tsvRes = parseDocumentsCsv(tsv);
  assert.equal(tsvRes.format, 'tsv');
  assert.equal(tsvRes.rows.length, 1);
  assert.equal(tsvRes.rows[0].partNumber, 'GS-6311-48P6X');
});

test('documentFileImport: parses JSON arrays and wrapper objects', () => {
  const json = JSON.stringify({
    documents: [
      { partNumber: '4007-9201', brand: 'Simplex', pdfUrl: 'https://simplex-fire.com/4007.pdf' },
      { part_number: 'XVR-800', brand: 'PLANET', source_url: 'https://planet.com.tw/xvr800.pdf' },
    ],
  });
  const res = parseDocumentsJson(json);
  assert.equal(res.format, 'json');
  assert.equal(res.rows.length, 2);
  assert.equal(res.rows[0].partNumber, '4007-9201');
  assert.equal(res.rows[1].pdfUrl, 'https://planet.com.tw/xvr800.pdf');
});

test('documentFileImport: round-trips PLANEC branded .xlsx export & template cleanly', async () => {
  const templateConfig = buildDocumentsTemplateReportConfig();
  const templateBytes = buildStyledXlsxBytes(templateConfig);
  const parsedTemplate = await parseDocumentsXlsx(templateBytes);
  assert.equal(parsedTemplate.format, 'xlsx');
  assert.equal(parsedTemplate.rows.length, 2);
  assert.equal(parsedTemplate.rows[0].partNumber, 'N100.614');
  assert.equal(parsedTemplate.rows[1].partNumber, '4007-9201');
  assert.ok(parsedTemplate.rows[1].pdfUrl.startsWith('https://'));

  const exportConfig = buildDocumentsExportReportConfig(PRODUCT_DOCUMENT_DIRECTORY.slice(0, 15));
  const exportBytes = buildStyledXlsxBytes(exportConfig);
  const parsedExport = await parseDocumentsFile(exportBytes, 'planec-product-documents.xlsx');
  assert.equal(parsedExport.format, 'xlsx');
  assert.equal(parsedExport.rows.length, 15);
  assert.equal(parsedExport.rows[0].partNumber, 'N100.614');
});

test('documentFileImport: parses real attached June 2026 PLANEC Directory PDF (all 240 rows & 223 clickable links)', async () => {
  const pdfPath = path.resolve(
    __dirname,
    '../../public/assets/aistudio/PLANEC_Product_Documentation_Directory_updated_f712abd2.pdf'
  );
  const pdfBytes = new Uint8Array(fs.readFileSync(pdfPath));
  const parsed = await parseDocumentsPdfDirectory(pdfBytes);

  assert.equal(parsed.format, 'pdf');
  assert.equal(parsed.rows.length, 240);
  const linked = parsed.rows.filter((r) => Boolean(r.pdfUrl));
  assert.equal(linked.length, 223);

  const first = parsed.rows[0];
  assert.equal(first.partNumber, 'N100.614');
  assert.equal(first.brand, 'Nexans');
  assert.ok(first.pdfUrl.startsWith('https://'));

  // Verify manually linked row that had legacy "Not found" status text still resolves its exact URI
  const bp1u = parsed.rows.find((r) => r.partNumber === 'BP-1U');
  assert.ok(bp1u?.pdfUrl?.startsWith('https://'), 'Expected BP-1U clickable PDF URI to be extracted');

  const simplexLast = parsed.rows[parsed.rows.length - 1];
  assert.equal(simplexLast.partNumber, '4901-9820');
  assert.equal(simplexLast.brand, 'Simplex');
  assert.ok(/^https?:\/\//i.test(simplexLast.pdfUrl));
});

test('documentFileImport: planDocumentImport classifies new, update, unchanged, missing-url, and blocks unsafe URLs', () => {
  const existingDocs = [
    { partNumber: 'N100.614', brand: 'Nexans', documentType: 'Datasheet', pdfUrl: 'https://vendor.com/old.pdf' },
    { partNumber: 'WM6406', brand: 'Finen', documentType: 'Datasheet', pdfUrl: null },
  ];
  const existingProducts = [{ partNumber: 'N100.614' }, { partNumber: 'WM6406' }];

  const incoming = [
    { rowNumber: 1, partNumber: 'N100.614', brand: 'Nexans', documentType: 'Datasheet', pdfUrl: 'https://vendor.com/old.pdf' },
    { rowNumber: 2, partNumber: 'WM6406', brand: 'Finen', documentType: 'Datasheet', pdfUrl: 'https://vendor.com/wm6406.pdf' },
    { rowNumber: 3, partNumber: 'NEW-PART-1', brand: 'Simplex', documentType: 'Datasheet', pdfUrl: 'https://simplex.com/new.pdf' },
    { rowNumber: 4, partNumber: 'BAD-XSS', brand: 'TYCO', documentType: 'Datasheet', pdfUrl: 'javascript:alert(1)' },
  ];

  const plan = planDocumentImport(incoming, existingDocs, existingProducts);
  assert.equal(plan.summary.totalCount, 4);
  assert.equal(plan.summary.unchangedCount, 1);
  assert.equal(plan.summary.updateCount, 1);
  assert.equal(plan.summary.newCount, 1);
  assert.equal(plan.summary.invalidCount, 1);
  assert.equal(plan.summary.missingInCatalogCount, 1);
  assert.equal(plan.updateRows[0].partNumber, 'WM6406');
  assert.equal(plan.newRows[0].partNumber, 'NEW-PART-1');
  assert.equal(plan.invalidRows[0].partNumber, 'BAD-XSS');
});

test('Wait for Update catalog integration: all 40 newly added SKUs present and never display $0.00', () => {
  assert.equal(fallbackCatalog.length, 263);
  const pendingSkus = fallbackCatalog.filter((p) => isPricePending(p));
  assert.equal(pendingSkus.length, 40);

  const simplexPanel = normalizeProduct(fallbackCatalog.find((p) => p.partNumber === '4007-9201'));
  assert.equal(simplexPanel.pricePending, true);
  assert.equal(simplexPanel.availability, 'Wait for Update');

  const priceInfo = getDisplayPriceInfo(simplexPanel, null, false);
  assert.equal(priceInfo.isPricePending, true);
  assert.equal(priceInfo.shortLabelEn, 'Wait for Update');
  assert.equal(priceInfo.labelEn, 'Price Preparing');
});

test('documentFileImport: fuzzy SKU matching links all 240 June 2026 PDF rows to fallbackCatalog with 0 missing', async () => {
  const pdfPath = path.resolve(
    __dirname,
    '../../public/assets/aistudio/PLANEC_Product_Documentation_Directory_updated_f712abd2.pdf'
  );
  const pdfBytes = new Uint8Array(fs.readFileSync(pdfPath));
  const parsed = await parseDocumentsPdfDirectory(pdfBytes);

  const plan = planDocumentImport(parsed.rows, PRODUCT_DOCUMENT_DIRECTORY, fallbackCatalog);
  assert.equal(plan.summary.totalCount, 240);
  assert.equal(plan.summary.linkedCount, 223);
  assert.equal(plan.summary.missingInCatalogCount, 0);
  assert.equal(plan.summary.invalidCount, 0);
});

