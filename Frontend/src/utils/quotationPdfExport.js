import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import {
  computeOfficialQuotationSummary,
  formatCustomerIdCode,
  formatOfficialQuoteDate,
  formatOfficialUSD,
  formatOfficialValidityDate,
} from './quotation.js';
import { getCompanyQuotationAddress } from './companySettings.js';

const SALETERM_URL = 'https://planec.com.kh/saleterm1.pdf';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isPendingQuoteItem(item) {
  return Boolean(item?.pricePending || item?.price_pending) || !(Number(item?.unitPrice ?? item?.unit_price ?? 0) > 0);
}

async function loadImageAsDataUrl(src) {
  if (typeof window === 'undefined' || !src) return null;
  try {
    const res = await fetch(src);
    if (!res.ok) return null;
    const blob = await res.blob();
    const dataUrl = await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
    if (!dataUrl) return null;
    const dims = await new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve({ width: img.naturalWidth || 300, height: img.naturalHeight || 100 });
      img.onerror = () => resolve({ width: 300, height: 100 });
      img.src = dataUrl;
    });
    return { dataUrl, ...dims };
  } catch {
    return null;
  }
}

async function buildQrDataUrl() {
  try {
    return await QRCode.toDataURL(SALETERM_URL, {
      width: 140,
      margin: 1,
      color: { dark: '#0f172a', light: '#ffffff' },
    });
  } catch {
    return '';
  }
}

export function resolveQuotationCustomerDisplay(quotation) {
  const q = quotation || {};
  if (q.company && q.company.toLowerCase() !== String(q.customerName || '').toLowerCase()) {
    return `${q.company} (${q.customerName})`;
  }
  return q.customerName || 'Walk In Customers';
}

export function buildQuotationPdfFilename(quotation) {
  const cleanId = String(quotation?.id || 'DRAFT').replace(/[^A-Za-z0-9._-]/g, '-');
  return `PLANEC-Quotation-${cleanId}.pdf`;
}

/**
 * Generates and directly downloads a crisp, vector A4 PLANEC-S-F-Q1 PDF quotation via jsPDF.
 * Works reliably inside sandboxed iframes without popup blockers.
 */
export async function downloadQuotationPdf(quotation, options = {}) {
  if (!quotation) return { ok: false, error: 'Missing quotation data.' };

  const includeVat = options.includeVat !== false;
  const companyAddress = String(options.companyAddress || getCompanyQuotationAddress()).trim();
  const saleRepName = String(options.saleRepName || 'Sona').trim() || 'Sona';

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const marginX = 14;
  const contentW = pageW - marginX * 2;
  let y = 14;

  const [logoImg, qrDataUrl] = await Promise.all([
    loadImageAsDataUrl('/assets/aistudio/planec-logo-transparent.png'),
    buildQrDataUrl(),
  ]);

  // 1. Top Branding + Doc Control Header
  if (logoImg?.dataUrl) {
    const logoH = 14;
    const logoW = Math.min(58, (logoImg.width / Math.max(1, logoImg.height)) * logoH);
    doc.addImage(logoImg.dataUrl, 'PNG', marginX, y, logoW, logoH);
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(11, 42, 74);
    doc.text('PLANEC CO., LTD', marginX, y + 8);
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);
  doc.text('Doc. Ref.: PLANEC-S-F-Q1', pageW - marginX, y + 3.5, { align: 'right' });
  doc.text('Rev 0.3', pageW - marginX, y + 7.5, { align: 'right' });
  doc.text('Effective Date: 01-NOV-2023', pageW - marginX, y + 11.5, { align: 'right' });

  y += 21;

  // 2. Three-Column Quotation Metadata Header
  const col1X = marginX;
  const col1W = 58;
  const col2X = marginX + 62;
  const col2W = 72;
  const col3X = marginX + 138;

  // Col 1: Quotation By
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(42, 31, 157);
  doc.text('Quotation By:', col1X, y);

  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text('PLANEC CO., LTD', col1X, y + 6);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('Address:', col1X, y + 11.2);
  doc.setFont('helvetica', 'normal');
  const compAddrLines = doc.splitTextToSize(companyAddress, col1W);
  doc.text(compAddrLines, col1X, y + 15.2);
  const col1Bottom = y + 15.2 + compAddrLines.length * 3.9;

  // Col 2: Quotation To
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(42, 31, 157);
  doc.text('Quotation To:', col2X, y);

  const customerName = resolveQuotationCustomerDisplay(quotation);
  const customerId = formatCustomerIdCode(quotation.userId, quotation.id);
  const customerAddress = String(quotation.address || 'Phnom Penh, Cambodia').trim();
  const telegram = String(quotation.telegram || quotation.phone || '').trim();

  let c2Y = y + 6;
  doc.setFontSize(8.8);
  doc.setTextColor(15, 23, 42);

  const writeLabelValue = (label, value, x, startY, maxW) => {
    doc.setFont('helvetica', 'bold');
    const lw = doc.getTextWidth(label + ' ');
    doc.text(label, x, startY);
    doc.setFont('helvetica', 'normal');
    const wrapped = doc.splitTextToSize(String(value || ''), Math.max(20, maxW - lw));
    if (wrapped.length === 1) {
      doc.text(wrapped[0], x + lw, startY);
      return startY + 4.4;
    }
    doc.text(wrapped[0], x + lw, startY);
    const rest = doc.splitTextToSize(String(value || '').slice(wrapped[0].length).trim(), maxW);
    if (rest.length > 0 && rest[0]) {
      doc.text(rest, x, startY + 4);
      return startY + 4 + rest.length * 3.9 + 0.6;
    }
    return startY + 4.4;
  };

  c2Y = writeLabelValue('Customer Name:', customerName, col2X, c2Y, col2W);
  c2Y = writeLabelValue('Customer ID:', customerId, col2X, c2Y, col2W);
  c2Y = writeLabelValue('Address:', customerAddress, col2X, c2Y, col2W);
  if (telegram) {
    c2Y = writeLabelValue('Telegram:', telegram, col2X, c2Y, col2W);
  }
  if (Number.isFinite(Number(quotation.deliveryLat)) && Number.isFinite(Number(quotation.deliveryLng))) {
    const gpsText = `${Number(quotation.deliveryLat).toFixed(6)}, ${Number(quotation.deliveryLng).toFixed(6)}`;
    c2Y = writeLabelValue('GPS Pin:', gpsText, col2X, c2Y, col2W);
  }

  // Col 3: QUOTATION
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.5);
  doc.setTextColor(42, 31, 157);
  doc.text('QUOTATION', col3X, y);
  doc.setDrawColor(42, 31, 157);
  doc.setLineWidth(0.45);
  doc.line(col3X, y + 1.2, col3X + 29, y + 1.2);

  const quoteDate = formatOfficialQuoteDate(quotation.dateStr, quotation.createdAt);
  const validityDate = formatOfficialValidityDate(quotation.dateStr, quotation.createdAt, 14);
  let c3Y = y + 6.5;
  doc.setFontSize(8.8);
  doc.setTextColor(15, 23, 42);
  c3Y = writeLabelValue('No.:', quotation.id, col3X, c3Y, 44);
  c3Y = writeLabelValue('Date:', quoteDate, col3X, c3Y, 44);
  c3Y = writeLabelValue('Validity:', validityDate, col3X, c3Y, 44);
  c3Y = writeLabelValue('Sale:', saleRepName, col3X, c3Y, 44);

  y = Math.max(col1Bottom, c2Y, c3Y) + 5;

  // 3. Itemized Table
  const cols = [
    { key: 'idx', label: 'Item', w: 11, align: 'center' },
    { key: 'desc', label: 'Description', w: 77, align: 'left' },
    { key: 'brand', label: 'Brand', w: 22, align: 'center' },
    { key: 'uom', label: 'UOM', w: 15, align: 'center' },
    { key: 'qty', label: 'Qty', w: 13, align: 'center' },
    { key: 'unit', label: 'Unit Price', w: 22, align: 'right' },
    { key: 'amt', label: 'Amount', w: 22, align: 'right' },
  ];

  const drawTableHeader = (startY) => {
    const headerH = 8;
    let cx = marginX;
    doc.setDrawColor(15, 23, 42);
    doc.setLineWidth(0.25);
    doc.setFillColor(220, 230, 242);
    doc.rect(marginX, startY, contentW, headerH, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(42, 31, 157);
    for (const col of cols) {
      doc.rect(cx, startY, col.w, headerH, 'S');
      doc.text(col.label, cx + col.w / 2, startY + 5.2, { align: 'center' });
      cx += col.w;
    }
    return startY + headerH;
  };

  y = drawTableHeader(y);

  const items = Array.isArray(quotation.items) ? quotation.items : [];
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.3);
  doc.setTextColor(15, 23, 42);

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const descText = item.description?.startsWith('[')
      ? item.description
      : `[${item.partNumber}] ${item.description || ''}`;
    const descLines = doc.splitTextToSize(descText, cols[1].w - 3.5);
    const rowH = Math.max(7.5, descLines.length * 3.8 + 3.2);

    if (y + rowH > pageH - 42) {
      doc.addPage();
      y = drawTableHeader(14);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.3);
      doc.setTextColor(15, 23, 42);
    }

    let cx = marginX;
    const midY = y + rowH / 2 + 1.2;
    const itemPending = isPendingQuoteItem(item);
    const values = [
      String(i + 1),
      descLines,
      String(item.brand || 'PLANEC').toUpperCase(),
      String(item.unit || 'pcs'),
      String(item.qty || 1),
      itemPending ? 'Wait for Update' : formatOfficialUSD(item.unitPrice),
      itemPending ? 'Wait for Update' : formatOfficialUSD(item.lineTotal),
    ];

    for (let c = 0; c < cols.length; c++) {
      const col = cols[c];
      doc.rect(cx, y, col.w, rowH, 'S');
      const val = values[c];
      if (Array.isArray(val)) {
        const blockStart = y + (rowH - val.length * 3.8) / 2 + 2.8;
        doc.text(val, cx + 1.8, blockStart);
      } else if (col.align === 'right') {
        doc.text(val, cx + col.w - 1.8, midY, { align: 'right' });
      } else if (col.align === 'center') {
        doc.text(val, cx + col.w / 2, midY, { align: 'center' });
      } else {
        doc.text(val, cx + 1.8, midY);
      }
      cx += col.w;
    }
    y += rowH;
  }

  // Summary Rows
  const summary = computeOfficialQuotationSummary(
    quotation.subtotal,
    quotation.discount || 0,
    includeVat
  );
  const labelColX = marginX + cols[0].w + cols[1].w + cols[2].w + cols[3].w;
  const labelColW = cols[4].w + cols[5].w;
  const valColX = labelColX + labelColW;
  const valColW = cols[6].w;

  const drawSummaryRow = (label, value, isBoldTotal = false, isDiscount = false) => {
    const rh = isBoldTotal ? 8 : 6.8;
    doc.setDrawColor(15, 23, 42);
    doc.setLineWidth(0.25);
    doc.rect(labelColX, y, labelColW, rh, 'S');
    doc.rect(valColX, y, valColW, rh, 'S');
    doc.setFont('helvetica', isBoldTotal ? 'bold' : 'normal');
    doc.setFontSize(isBoldTotal ? 9 : 8.4);
    if (isBoldTotal) {
      doc.setTextColor(42, 31, 157);
    } else if (isDiscount) {
      doc.setTextColor(4, 120, 87);
    } else {
      doc.setTextColor(15, 23, 42);
    }
    doc.text(label, labelColX + 2, y + rh / 2 + 1.2);
    if (isBoldTotal) doc.setTextColor(15, 23, 42);
    doc.text(value, valColX + valColW - 1.8, y + rh / 2 + 1.2, { align: 'right' });
    y += rh;
  };

  const allPending = items.length > 0 && items.every(isPendingQuoteItem);
  drawSummaryRow('Sub Total(USD)', allPending && summary.subtotal <= 0 ? 'To Be Quoted' : formatOfficialUSD(summary.subtotal));
  if (summary.discount > 0) {
    drawSummaryRow('Discount', `-${formatOfficialUSD(summary.discount)}`, false, true);
  }
  if (includeVat) {
    drawSummaryRow('VAT 10%', allPending && summary.vatAmount <= 0 ? 'To Be Quoted' : formatOfficialUSD(summary.vatAmount));
  }
  drawSummaryRow('Total(USD)', allPending && summary.grandTotal <= 0 ? 'To Be Quoted' : formatOfficialUSD(summary.grandTotal), true);

  y += 8;
  if (y > pageH - 60) {
    doc.addPage();
    y = 16;
  }

  // 4. Terms & Conditions + QR + Signature
  const termsX = marginX;
  const sigX = marginX + 126;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(21, 128, 61);
  doc.text('Term and Conditions', termsX, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(15, 23, 42);
  const terms = [
    '1. Lead-Time: Ex-Stock Prior Sale',
    '2. Payment Term: Immediate Payment',
    '3. Quantity falls below/above QTY requirement will be subjected to price revision & confirmation',
    '4. Any PO cancellation would be 100% charge.',
    '5. Material warranty: 12 months from delivery date.',
    '*** See detail inside General terms and conditions in link below or scan QR code.',
  ];
  let ty = y + 4.8;
  for (const line of terms) {
    const wrapped = doc.splitTextToSize(line, 96);
    doc.text(wrapped, termsX, ty);
    ty += wrapped.length * 3.8 + 0.6;
  }

  if (qrDataUrl) {
    doc.addImage(qrDataUrl, 'PNG', termsX + 98, y + 10, 20, 20);
  }

  doc.setTextColor(29, 78, 216);
  doc.text(SALETERM_URL, termsX, ty + 1);
  ty += 7;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(21, 128, 61);
  doc.text('Note', termsX, ty);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(15, 23, 42);
  doc.text('1. By Signed approval on this quotation meaning to Purchase Order', termsX, ty + 4.6);
  doc.text("2. It is system print out quotation. Seller signature doesn't require.", termsX, ty + 8.6);

  // Customer Approval Column
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text('Customer Approval:', sigX, y + 1);

  const lineY = y + 32;
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.3);
  doc.line(sigX, lineY, pageW - marginX, lineY);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.3);
  doc.text('Authorized Signature', sigX, lineY + 4.2);
  doc.text('Name, Signature and Stamp', sigX, lineY + 8.2);

  const filename = buildQuotationPdfFilename(quotation);
  doc.save(filename);
  return { ok: true, filename };
}

/**
 * Cleanly prints ONLY the Official PLANEC-S-F-Q1 Quotation Sheet via an isolated hidden iframe
 * so headers, dark drawers, and page chrome are never printed.
 */
export async function printQuotationDocument(quotation, options = {}) {
  if (typeof window === 'undefined' || typeof document === 'undefined' || !quotation) {
    return { ok: false, error: 'Print is only available in the browser.' };
  }

  const includeVat = options.includeVat !== false;
  const companyAddress = String(options.companyAddress || getCompanyQuotationAddress()).trim();
  const saleRepName = String(options.saleRepName || 'Sona').trim() || 'Sona';
  const [logoImg, qrDataUrl] = await Promise.all([
    loadImageAsDataUrl('/assets/aistudio/planec-logo-transparent.png'),
    buildQrDataUrl(),
  ]);

  const customerName = resolveQuotationCustomerDisplay(quotation);
  const customerId = formatCustomerIdCode(quotation.userId, quotation.id);
  const quoteDate = formatOfficialQuoteDate(quotation.dateStr, quotation.createdAt);
  const validityDate = formatOfficialValidityDate(quotation.dateStr, quotation.createdAt, 14);
  const summary = computeOfficialQuotationSummary(
    quotation.subtotal,
    quotation.discount || 0,
    includeVat
  );
  const gpsLine =
    Number.isFinite(Number(quotation.deliveryLat)) && Number.isFinite(Number(quotation.deliveryLng))
      ? `<div><strong>GPS Pin:</strong> ${Number(quotation.deliveryLat).toFixed(6)}, ${Number(quotation.deliveryLng).toFixed(6)}</div>`
      : '';

  const printItems = Array.isArray(quotation.items) ? quotation.items : [];
  const allPrintPending = printItems.length > 0 && printItems.every(isPendingQuoteItem);
  const rowsHtml = printItems
    .map((item, idx) => {
      const desc = item.description?.startsWith('[')
        ? item.description
        : `[${item.partNumber}] ${item.description || ''}`;
      const pending = isPendingQuoteItem(item);
      return `<tr>
        <td class="c">${idx + 1}</td>
        <td class="l">${escapeHtml(desc)}</td>
        <td class="c">${escapeHtml(String(item.brand || 'PLANEC').toUpperCase())}</td>
        <td class="c">${escapeHtml(item.unit || 'pcs')}</td>
        <td class="c">${escapeHtml(item.qty)}</td>
        <td class="r">${escapeHtml(pending ? 'Wait for Update' : formatOfficialUSD(item.unitPrice))}</td>
        <td class="r">${escapeHtml(pending ? 'Wait for Update' : formatOfficialUSD(item.lineTotal))}</td>
      </tr>`;
    })
    .join('');

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(buildQuotationPdfFilename(quotation).replace(/\.pdf$/i, ''))}</title>
  <style>
    @page { size: A4 portrait; margin: 12mm; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: Arial, Helvetica, sans-serif; color: #0f172a; background: #fff; font-size: 11.5px; line-height: 1.4; }
    .top { display: flex; justify-content: space-between; align-items: flex-start; padding-bottom: 14px; }
    .logo { height: 48px; width: auto; object-fit: contain; }
    .docref { text-align: right; font-size: 10.5px; line-height: 1.4; }
    .meta { display: grid; grid-template-columns: 4fr 5fr 3fr; gap: 14px; padding-bottom: 16px; align-items: start; }
    h2 { margin: 0 0 4px; color: #2A1F9D; font-size: 14px; }
    h1 { margin: 0 0 6px; color: #2A1F9D; font-size: 17px; text-decoration: underline; text-underline-offset: 4px; }
    .comp { font-weight: 700; font-size: 13px; margin-bottom: 4px; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    th, td { border: 1px solid #0f172a; padding: 6px 7px; }
    th { background: #DCE6F2; color: #2A1F9D; font-weight: 700; text-align: center; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    td.c { text-align: center; }
    td.l { text-align: left; }
    td.r { text-align: right; white-space: nowrap; }
    td.empty { border: 0; padding: 0; }
    .total-label { color: #2A1F9D; font-weight: 700; }
    .total-val { font-weight: 700; }
    .footer-grid { display: grid; grid-template-columns: 8fr 4fr; gap: 18px; padding-top: 16px; }
    .green { color: #15803D; font-weight: 700; font-size: 11.5px; margin: 0 0 4px; }
    .terms p { margin: 2px 0; font-size: 10.5px; }
    .qr-row { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
    .qr { width: 64px; height: 64px; border: 1px solid #e2e8f0; padding: 2px; }
    .sig { display: flex; flex-direction: column; justify-content: space-between; min-height: 135px; padding-left: 12px; }
    .sig-line { border-top: 1px solid #0f172a; padding-top: 5px; font-size: 10.5px; }
  </style>
</head>
<body>
  <div class="top">
    <div>${logoImg?.dataUrl ? `<img class="logo" src="${logoImg.dataUrl}" alt="PLANEC CO., LTD" />` : '<strong>PLANEC CO., LTD</strong>'}</div>
    <div class="docref"><div>Doc. Ref.: PLANEC-S-F-Q1</div><div>Rev 0.3</div><div>Effective Date: 01-NOV-2023</div></div>
  </div>
  <div class="meta">
    <div>
      <h2>Quotation By:</h2>
      <div class="comp">PLANEC CO., LTD</div>
      <div><strong>Address:</strong> ${escapeHtml(companyAddress)}</div>
    </div>
    <div>
      <h2>Quotation To:</h2>
      <div><strong>Customer Name:</strong> ${escapeHtml(customerName)}</div>
      <div><strong>Customer ID:</strong> ${escapeHtml(customerId)}</div>
      <div><strong>Address:</strong> ${escapeHtml(quotation.address || 'Phnom Penh, Cambodia')}</div>
      ${quotation.telegram || quotation.phone ? `<div><strong>Telegram:</strong> ${escapeHtml(quotation.telegram || quotation.phone)}</div>` : ''}
      ${gpsLine}
    </div>
    <div>
      <h1>QUOTATION</h1>
      <div><strong>No.:</strong> ${escapeHtml(quotation.id)}</div>
      <div><strong>Date:</strong> ${escapeHtml(quoteDate)}</div>
      <div><strong>Validity:</strong> ${escapeHtml(validityDate)}</div>
      <div><strong>Sale:</strong> ${escapeHtml(saleRepName)}</div>
    </div>
  </div>
  <table>
    <thead>
      <tr>
        <th style="width:36px">Item</th>
        <th>Description</th>
        <th style="width:82px">Brand</th>
        <th style="width:52px">UOM</th>
        <th style="width:44px">Qty</th>
        <th style="width:82px">Unit Price</th>
        <th style="width:82px">Amount</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
      <tr><td colspan="4" class="empty"></td><td colspan="2">Sub Total(USD)</td><td class="r">${escapeHtml(allPrintPending && summary.subtotal <= 0 ? 'To Be Quoted' : formatOfficialUSD(summary.subtotal))}</td></tr>
      ${summary.discount > 0 ? `<tr><td colspan="4" class="empty"></td><td colspan="2">Discount</td><td class="r">-${escapeHtml(formatOfficialUSD(summary.discount))}</td></tr>` : ''}
      ${includeVat ? `<tr><td colspan="4" class="empty"></td><td colspan="2">VAT 10%</td><td class="r">${escapeHtml(allPrintPending && summary.vatAmount <= 0 ? 'To Be Quoted' : formatOfficialUSD(summary.vatAmount))}</td></tr>` : ''}
      <tr><td colspan="4" class="empty"></td><td colspan="2" class="total-label">Total(USD)</td><td class="r total-val">${escapeHtml(allPrintPending && summary.grandTotal <= 0 ? 'To Be Quoted' : formatOfficialUSD(summary.grandTotal))}</td></tr>
    </tbody>
  </table>
  <div class="footer-grid">
    <div class="terms">
      <div class="green">Term and Conditions</div>
      <p>1. Lead-Time: Ex-Stock Prior Sale</p>
      <p>2. Payment Term: Immediate Payment</p>
      <p>3. Quantity falls below/above QTY requirement will be subjected to price revision &amp; confirmation</p>
      <p>4. Any PO cancellation would be 100% charge.</p>
      <div class="qr-row">
        <div>
          <p>5. Material warranty: 12 months from delivery date.</p>
          <p>*** See detail inside General terms and conditions in link below or scan QR code.</p>
        </div>
        ${qrDataUrl ? `<img class="qr" src="${qrDataUrl}" alt="Terms QR" />` : ''}
      </div>
      <p style="color:#1d4ed8;margin-top:4px">${SALETERM_URL}</p>
      <div class="green" style="margin-top:10px">Note</div>
      <p>1. By Signed approval on this quotation meaning to Purchase Order</p>
      <p>2. It is system print out quotation. Seller signature doesn't require.</p>
    </div>
    <div class="sig">
      <div style="font-weight:700">Customer Approval:</div>
      <div class="sig-line">
        <div>Authorized Signature</div>
        <div>Name, Signature and Stamp</div>
      </div>
    </div>
  </div>
</body>
</html>`;

  try {
    const iframe = document.createElement('iframe');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const frameDoc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!frameDoc || !iframe.contentWindow) {
      iframe.remove();
      window.print();
      return { ok: true, mode: 'window' };
    }

    frameDoc.open();
    frameDoc.write(html);
    frameDoc.close();

    await new Promise((resolve) => setTimeout(resolve, 180));
    iframe.contentWindow.focus();
    iframe.contentWindow.print();

    setTimeout(() => {
      try {
        iframe.remove();
      } catch {
        // Ignore cleanup errors
      }
    }, 4000);
    return { ok: true, mode: 'iframe' };
  } catch {
    try {
      window.print();
      return { ok: true, mode: 'window' };
    } catch {
      return { ok: false, error: 'Unable to open browser print dialog. Use Save PDF instead.' };
    }
  }
}
