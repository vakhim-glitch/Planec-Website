/**
 * PLANEC Corporate Branded Spreadsheet (.xlsx) & Branded CSV Exporter
 *
 * Pure zero-dependency ECMA-376 OpenXML (.xlsx) generator that embeds:
 *  - PLANEC official logo PNG (xl/media/logo.png anchored cleanly inside the Navy banner)
 *  - Corporate Navy (#0B2A4A) Title & Contact Header Block
 *  - PLANEC Gold (#F59E0B) Accent Divider Bar
 *  - Soft Corporate Blue (#EFF6FF) KPI Summary Strip
 *  - PLANEC Blue (#0074C8) Column Header Row with Frozen Panes & AutoFilter
 *  - Zebra-striped Data Rows with Color-Coded Status / Payment / Stock Badges
 *  - Formatted USD Currency ($#,##0.00) & Grand Total Row with real Excel =SUM(...) formulas
 */

export const PLANEC_EXPORT_THEME = {
  companyName: 'PLANEC CO., LTD',
  tagline: 'Information Technology Engineering',
  address: '#B28, Chamkadong, Sangkat Dangkao, Khan Dangkao, Phnom Penh, Cambodia',
  contactLine: 'Tel: (+855) 23 216 425 | (+855) 16 400 330  ·  Email: sale@planec.com.kh',
  logoPath: '/assets/aistudio/planec-logo-transparent-dark.png',
  colors: {
    navy: 'FF0B2A4A',
    blue: 'FF0074C8',
    gold: 'FFF59E0B',
    goldLight: 'FFFCD34D',
    skyText: 'FFBAE6FD',
    kpiFill: 'FFEFF6FF',
    totalFill: 'FFE0F2FE',
    zebraFill: 'FFF8FAFC',
    white: 'FFFFFFFF',
    slateText: 'FF1E293B',
    mutedText: 'FF475569',
    borderLight: 'FFCBD5E1',
    borderNavy: 'FF0B2A4A',
    emeraldFill: 'FFDCFCE7',
    emeraldText: 'FF047857',
    amberFill: 'FFFEF3C7',
    amberText: 'FFB45309',
    roseFill: 'FFFEE2E2',
    roseText: 'FFBE123C',
    skyFill: 'FFE0F2FE',
    skyBadgeText: 'FF0369A1',
  },
};

// Style index map matching buildStylesXml() cellXfs entries
const STYLE = {
  DEFAULT: 0,
  BANNER_BG: 1,
  BANNER_TITLE: 2,
  BANNER_SUBTITLE: 3,
  BANNER_CONTACT: 4,
  GOLD_ACCENT: 5,
  KPI_BAR: 6,
  HEADER_LEFT: 7,
  HEADER_CENTER: 8,
  HEADER_RIGHT: 9,
  CELL_EVEN_LEFT: 10,
  CELL_EVEN_CENTER: 11,
  CELL_EVEN_RIGHT: 12,
  CELL_EVEN_CODE: 13,
  CELL_EVEN_CURRENCY: 14,
  CELL_EVEN_INT: 15,
  CELL_ODD_LEFT: 16,
  CELL_ODD_CENTER: 17,
  CELL_ODD_RIGHT: 18,
  CELL_ODD_CODE: 19,
  CELL_ODD_CURRENCY: 20,
  CELL_ODD_INT: 21,
  BADGE_EMERALD: 22,
  BADGE_AMBER: 23,
  BADGE_ROSE: 24,
  BADGE_SKY: 25,
  TOTAL_LABEL: 26,
  TOTAL_EMPTY: 27,
  TOTAL_CURRENCY: 28,
  TOTAL_INT: 29,
};

let cachedLogoBytes = null;

/**
 * Classifies status/payment/availability text into a visual tone.
 * @param {string} rawValue
 * @returns {'emerald'|'amber'|'rose'|'sky'}
 */
export function getStatusBadgeTone(rawValue) {
  const value = String(rawValue || '').trim().toLowerCase();
  if (
    value.includes('in stock') ||
    value.includes('paid') && !value.includes('unpaid') ||
    value.includes('confirm') ||
    value.includes('complet') ||
    value.includes('deliver') ||
    value.includes('approv')
  ) {
    return 'emerald';
  }
  if (
    value.includes('out of stock') ||
    value.includes('cancel') ||
    value.includes('reject') ||
    value.includes('fail') ||
    value.includes('overdue')
  ) {
    return 'rose';
  }
  if (
    value.includes('low stock') ||
    value.includes('pending') ||
    value.includes('unpaid') ||
    value.includes('process') ||
    value.includes('draft') ||
    value.includes('review') ||
    value.includes('order')
  ) {
    return 'amber';
  }
  return 'sky';
}

function escapeXml(value) {
  return String(value ?? '')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function colIndexToLetter(index) {
  let n = index + 1;
  let letters = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    letters = String.fromCharCode(65 + rem) + letters;
    n = Math.floor((n - 1) / 26);
  }
  return letters;
}

function cellRef(colIdx, rowNum) {
  return `${colIndexToLetter(colIdx)}${rowNum}`;
}

function makeInlineStringCell(ref, styleIdx, text) {
  const str = String(text ?? '');
  const preserve = /^\s|\s$|\n/.test(str) ? ' xml:space="preserve"' : '';
  return `<c r="${ref}" s="${styleIdx}" t="inlineStr"><is><t${preserve}>${escapeXml(str)}</t></is></c>`;
}

function makeNumberCell(ref, styleIdx, num) {
  const clean = Number.isFinite(Number(num)) ? Number(num) : 0;
  return `<c r="${ref}" s="${styleIdx}"><v>${clean}</v></c>`;
}

function makeFormulaCell(ref, styleIdx, formula, cachedNum) {
  const clean = Number.isFinite(Number(cachedNum)) ? Number(cachedNum) : 0;
  return `<c r="${ref}" s="${styleIdx}"><f>${escapeXml(formula)}</f><v>${clean}</v></c>`;
}

function makeEmptyStyledCell(ref, styleIdx) {
  return `<c r="${ref}" s="${styleIdx}"/>`;
}

// -----------------------------------------------------------------------------
// Zero-dependency PKZIP (STORE + IEEE CRC32) writer for valid OOXML .xlsx files
// -----------------------------------------------------------------------------
const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function toUtf8Bytes(str) {
  return new TextEncoder().encode(str);
}

function buildZipArchive(entries) {
  const now = new Date();
  const dosTime =
    ((now.getHours() & 0x1f) << 11) |
    ((now.getMinutes() & 0x3f) << 5) |
    ((now.getSeconds() >> 1) & 0x1f);
  const dosDate =
    (((Math.max(1980, now.getFullYear()) - 1980) & 0x7f) << 9) |
    (((now.getMonth() + 1) & 0x0f) << 5) |
    (now.getDate() & 0x1f);

  const localChunks = [];
  const centralChunks = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = toUtf8Bytes(entry.name);
    const dataBytes = entry.data instanceof Uint8Array ? entry.data : toUtf8Bytes(entry.data);
    const crc = crc32(dataBytes);
    const size = dataBytes.length;

    // Local file header (30 bytes + filename)
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true); // signature
    lv.setUint16(4, 20, true);         // version needed (2.0)
    lv.setUint16(6, 0x0800, true);     // UTF-8 flag
    lv.setUint16(8, 0, true);          // method: STORE
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);      // compressed size
    lv.setUint32(22, size, true);      // uncompressed size
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);         // extra length
    localHeader.set(nameBytes, 30);

    localChunks.push(localHeader, dataBytes);

    // Central directory header (46 bytes + filename)
    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true); // signature
    cv.setUint16(4, 20, true);         // version made by
    cv.setUint16(6, 20, true);         // version needed
    cv.setUint16(8, 0x0800, true);     // UTF-8 flag
    cv.setUint16(10, 0, true);         // method: STORE
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);         // extra length
    cv.setUint16(32, 0, true);         // comment length
    cv.setUint16(34, 0, true);         // disk number
    cv.setUint16(36, 0, true);         // internal attr
    cv.setUint32(38, 0, true);         // external attr
    cv.setUint32(42, offset, true);    // relative offset of local header
    centralHeader.set(nameBytes, 46);

    centralChunks.push(centralHeader);
    offset += localHeader.length + size;
  }

  const centralDirOffset = offset;
  let centralDirSize = 0;
  for (const chunk of centralChunks) centralDirSize += chunk.length;

  // End of Central Directory (22 bytes)
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralDirSize, true);
  ev.setUint32(16, centralDirOffset, true);
  ev.setUint16(20, 0, true);

  const totalSize = offset + centralDirSize + eocd.length;
  const out = new Uint8Array(totalSize);
  let pos = 0;
  for (const chunk of localChunks) {
    out.set(chunk, pos);
    pos += chunk.length;
  }
  for (const chunk of centralChunks) {
    out.set(chunk, pos);
    pos += chunk.length;
  }
  out.set(eocd, pos);
  return out;
}

// -----------------------------------------------------------------------------
// OOXML XML Builders
// -----------------------------------------------------------------------------
function buildContentTypesXml(hasLogo) {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>${
    hasLogo ? '\n  <Default Extension="png" ContentType="image/png"/>' : ''
  }
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${
    hasLogo
      ? '\n  <Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>'
      : ''
  }
</Types>`;
}

function buildRootRelsXml() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;
}

function buildWorkbookXml(sheetName) {
  const safeSheetName = String(sheetName || 'PLANEC Report')
    .replace(/[\\/*?:\[\]]/g, ' ')
    .trim()
    .slice(0, 31) || 'PLANEC Report';
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="${escapeXml(safeSheetName)}" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>`;
}

function buildWorkbookRelsXml() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;
}

function buildStylesXml() {
  const c = PLANEC_EXPORT_THEME.colors;
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <numFmts count="2">
    <numFmt numFmtId="164" formatCode="$#,##0.00"/>
    <numFmt numFmtId="165" formatCode="#,##0"/>
  </numFmts>
  <fonts count="12">
    <font><sz val="10"/><color rgb="${c.slateText}"/><name val="Calibri"/></font>
    <font><b/><sz val="15"/><color rgb="${c.white}"/><name val="Calibri"/></font>
    <font><sz val="9.5"/><color rgb="${c.skyText}"/><name val="Calibri"/></font>
    <font><b/><sz val="9"/><color rgb="${c.goldLight}"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="${c.navy}"/><name val="Calibri"/></font>
    <font><b/><sz val="10.5"/><color rgb="${c.white}"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="${c.navy}"/><name val="Consolas"/></font>
    <font><b/><sz val="9.5"/><color rgb="${c.emeraldText}"/><name val="Calibri"/></font>
    <font><b/><sz val="9.5"/><color rgb="${c.amberText}"/><name val="Calibri"/></font>
    <font><b/><sz val="9.5"/><color rgb="${c.roseText}"/><name val="Calibri"/></font>
    <font><b/><sz val="9.5"/><color rgb="${c.skyBadgeText}"/><name val="Calibri"/></font>
    <font><b/><sz val="10.5"/><color rgb="${c.navy}"/><name val="Calibri"/></font>
  </fonts>
  <fills count="12">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="${c.navy}"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="${c.gold}"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="${c.kpiFill}"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="${c.blue}"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="${c.white}"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="${c.zebraFill}"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="${c.emeraldFill}"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="${c.amberFill}"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="${c.roseFill}"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="${c.totalFill}"/><bgColor indexed="64"/></patternFill></fill>
  </fills>
  <borders count="5">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="${c.borderLight}"/></left>
      <right style="thin"><color rgb="${c.borderLight}"/></right>
      <top style="thin"><color rgb="${c.borderLight}"/></top>
      <bottom style="thin"><color rgb="${c.borderLight}"/></bottom>
      <diagonal/>
    </border>
    <border>
      <left style="thin"><color rgb="${c.navy}"/></left>
      <right style="thin"><color rgb="${c.navy}"/></right>
      <top style="medium"><color rgb="${c.navy}"/></top>
      <bottom style="medium"><color rgb="${c.navy}"/></bottom>
      <diagonal/>
    </border>
    <border>
      <left/><right/><top/>
      <bottom style="thin"><color rgb="FFBFDBFE"/></bottom>
      <diagonal/>
    </border>
    <border>
      <left style="thin"><color rgb="${c.borderLight}"/></left>
      <right style="thin"><color rgb="${c.borderLight}"/></right>
      <top style="thin"><color rgb="${c.navy}"/></top>
      <bottom style="double"><color rgb="${c.navy}"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="30">
    <!-- 0: DEFAULT -->
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <!-- 1: BANNER_BG -->
    <xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>
    <!-- 2: BANNER_TITLE -->
    <xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
    <!-- 3: BANNER_SUBTITLE -->
    <xf numFmtId="0" fontId="2" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
    <!-- 4: BANNER_CONTACT -->
    <xf numFmtId="0" fontId="3" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
    <!-- 5: GOLD_ACCENT -->
    <xf numFmtId="0" fontId="0" fillId="3" borderId="0" xfId="0" applyFill="1"/>
    <!-- 6: KPI_BAR -->
    <xf numFmtId="0" fontId="4" fillId="4" borderId="3" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
    <!-- 7: HEADER_LEFT -->
    <xf numFmtId="0" fontId="5" fillId="5" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <!-- 8: HEADER_CENTER -->
    <xf numFmtId="0" fontId="5" fillId="5" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <!-- 9: HEADER_RIGHT -->
    <xf numFmtId="0" fontId="5" fillId="5" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center" wrapText="1"/></xf>
    <!-- 10: CELL_EVEN_LEFT -->
    <xf numFmtId="0" fontId="0" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <!-- 11: CELL_EVEN_CENTER -->
    <xf numFmtId="0" fontId="0" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <!-- 12: CELL_EVEN_RIGHT -->
    <xf numFmtId="0" fontId="0" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <!-- 13: CELL_EVEN_CODE -->
    <xf numFmtId="0" fontId="6" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
    <!-- 14: CELL_EVEN_CURRENCY -->
    <xf numFmtId="164" fontId="0" fillId="6" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <!-- 15: CELL_EVEN_INT -->
    <xf numFmtId="165" fontId="0" fillId="6" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <!-- 16: CELL_ODD_LEFT -->
    <xf numFmtId="0" fontId="0" fillId="7" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <!-- 17: CELL_ODD_CENTER -->
    <xf numFmtId="0" fontId="0" fillId="7" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <!-- 18: CELL_ODD_RIGHT -->
    <xf numFmtId="0" fontId="0" fillId="7" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <!-- 19: CELL_ODD_CODE -->
    <xf numFmtId="0" fontId="6" fillId="7" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
    <!-- 20: CELL_ODD_CURRENCY -->
    <xf numFmtId="164" fontId="0" fillId="7" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <!-- 21: CELL_ODD_INT -->
    <xf numFmtId="165" fontId="0" fillId="7" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <!-- 22: BADGE_EMERALD -->
    <xf numFmtId="0" fontId="7" fillId="8" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <!-- 23: BADGE_AMBER -->
    <xf numFmtId="0" fontId="8" fillId="9" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <!-- 24: BADGE_ROSE -->
    <xf numFmtId="0" fontId="9" fillId="10" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <!-- 25: BADGE_SKY -->
    <xf numFmtId="0" fontId="10" fillId="11" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <!-- 26: TOTAL_LABEL -->
    <xf numFmtId="0" fontId="11" fillId="11" borderId="4" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
    <!-- 27: TOTAL_EMPTY -->
    <xf numFmtId="0" fontId="11" fillId="11" borderId="4" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>
    <!-- 28: TOTAL_CURRENCY -->
    <xf numFmtId="164" fontId="11" fillId="11" borderId="4" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <!-- 29: TOTAL_INT -->
    <xf numFmtId="165" fontId="11" fillId="11" borderId="4" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
  </cellXfs>
  <cellStyles count="1">
    <cellStyle name="Normal" xfId="0" builtinId="0"/>
  </cellStyles>
</styleSheet>`;
}

function buildWorksheetRelsXml() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing1.xml"/>
</Relationships>`;
}

function readPngDimensions(bytes) {
  if (
    bytes &&
    bytes.length >= 24 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const width = view.getUint32(16, false);
    const height = view.getUint32(20, false);
    if (width > 0 && height > 0) return { width, height };
  }
  return { width: 489, height: 166 };
}

function buildDrawingXml(logoPngBytes) {
  // Rows 1-3 Navy banner total height = 28 + 19 + 19 = 66pt = 838,200 EMUs
  const bannerHeightEmu = 838200;
  const maxWidthEmu = 1750000;
  const targetHeightEmu = 552450; // ~58px crisp height inside 88px banner
  const { width, height } = readPngDimensions(logoPngBytes);
  const ratio = width / height;

  let cy = targetHeightEmu;
  let cx = Math.round(cy * ratio);
  if (cx > maxWidthEmu) {
    cx = maxWidthEmu;
    cy = Math.round(cx / ratio);
  }
  const rowOff = Math.max(47625, Math.round((bannerHeightEmu - cy) / 2));
  const colOff = 133350; // ~14px left inset inside Col A

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <xdr:oneCellAnchor>
    <xdr:from>
      <xdr:col>0</xdr:col>
      <xdr:colOff>${colOff}</xdr:colOff>
      <xdr:row>0</xdr:row>
      <xdr:rowOff>${rowOff}</xdr:rowOff>
    </xdr:from>
    <xdr:ext cx="${cx}" cy="${cy}"/>
    <xdr:pic>
      <xdr:nvPicPr>
        <xdr:cNvPr id="2" name="PLANEC Official Logo"/>
        <xdr:cNvPicPr>
          <a:picLocks noChangeAspect="1"/>
        </xdr:cNvPicPr>
      </xdr:nvPicPr>
      <xdr:blipFill>
        <a:blip r:embed="rId1"/>
        <a:stretch>
          <a:fillRect/>
        </a:stretch>
      </xdr:blipFill>
      <xdr:spPr>
        <a:xfrm>
          <a:off x="0" y="0"/>
          <a:ext cx="${cx}" cy="${cy}"/>
        </a:xfrm>
        <a:prstGeom prst="rect">
          <a:avLst/>
        </a:prstGeom>
      </xdr:spPr>
    </xdr:pic>
    <xdr:clientData/>
  </xdr:oneCellAnchor>
</xdr:wsDr>`;
}

function buildDrawingRelsXml() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/logo.png"/>
</Relationships>`;
}

function buildWorksheetXml({ title, subtitle, contactLine, kpiSummary, columns, rows, totalConfig, hasLogo }) {
  const colCount = Math.max(columns.length, 3);
  const lastCol = colIndexToLetter(colCount - 1);
  const titleStartColIdx = hasLogo ? 2 : 0; // Col C when logo occupies A1:B3
  const titleStartCol = colIndexToLetter(titleStartColIdx);

  const headerRowNum = 6;
  const firstDataRowNum = 7;
  const lastDataRowNum = rows.length > 0 ? firstDataRowNum + rows.length - 1 : firstDataRowNum;
  const hasTotals = Boolean(totalConfig && rows.length > 0);
  const finalRowNum = hasTotals ? lastDataRowNum + 1 : lastDataRowNum;

  const colsXml = columns
    .map((col, idx) => `<col min="${idx + 1}" max="${idx + 1}" width="${col.width || 16}" customWidth="1"/>`)
    .join('');

  const xmlRows = [];

  // Rows 1-3: Corporate Navy Header Banner (Logo on A1:B3, Title/Subtitle/Contact on C..Last)
  const bannerRowSpecs = [
    { rowNum: 1, height: 28, text: title, style: STYLE.BANNER_TITLE },
    { rowNum: 2, height: 19, text: subtitle, style: STYLE.BANNER_SUBTITLE },
    { rowNum: 3, height: 19, text: contactLine, style: STYLE.BANNER_CONTACT },
  ];
  for (const spec of bannerRowSpecs) {
    const cells = [];
    for (let c = 0; c < colCount; c++) {
      const ref = cellRef(c, spec.rowNum);
      if (c === titleStartColIdx) {
        cells.push(makeInlineStringCell(ref, spec.style, spec.text));
      } else {
        cells.push(makeEmptyStyledCell(ref, STYLE.BANNER_BG));
      }
    }
    xmlRows.push(`<row r="${spec.rowNum}" ht="${spec.height}" customHeight="1">${cells.join('')}</row>`);
  }

  // Row 4: PLANEC Gold Accent Strip
  {
    const cells = [];
    for (let c = 0; c < colCount; c++) {
      cells.push(makeEmptyStyledCell(cellRef(c, 4), STYLE.GOLD_ACCENT));
    }
    xmlRows.push(`<row r="4" ht="5" customHeight="1">${cells.join('')}</row>`);
  }

  // Row 5: Corporate KPI Summary Strip
  {
    const cells = [];
    for (let c = 0; c < colCount; c++) {
      const ref = cellRef(c, 5);
      if (c === 0) {
        cells.push(makeInlineStringCell(ref, STYLE.KPI_BAR, kpiSummary));
      } else {
        cells.push(makeEmptyStyledCell(ref, STYLE.KPI_BAR));
      }
    }
    xmlRows.push(`<row r="5" ht="24" customHeight="1">${cells.join('')}</row>`);
  }

  // Row 6: Styled Table Header Row (PLANEC Blue #0074C8)
  {
    const cells = columns.map((col, idx) => {
      const alignStyle =
        col.align === 'right'
          ? STYLE.HEADER_RIGHT
          : col.align === 'center'
            ? STYLE.HEADER_CENTER
            : STYLE.HEADER_LEFT;
      return makeInlineStringCell(cellRef(idx, headerRowNum), alignStyle, col.label);
    });
    xmlRows.push(`<row r="${headerRowNum}" ht="26" customHeight="1">${cells.join('')}</row>`);
  }

  // Rows 7..N: Data Rows
  if (rows.length === 0) {
    const cells = columns.map((_, idx) => {
      const ref = cellRef(idx, firstDataRowNum);
      if (idx === 0) {
        return makeInlineStringCell(ref, STYLE.CELL_EVEN_LEFT, 'No records available at time of export.');
      }
      return makeEmptyStyledCell(ref, STYLE.CELL_EVEN_LEFT);
    });
    xmlRows.push(`<row r="${firstDataRowNum}" ht="22" customHeight="1">${cells.join('')}</row>`);
  } else {
    rows.forEach((rowValues, rIdx) => {
      const rowNum = firstDataRowNum + rIdx;
      const isOdd = rIdx % 2 === 1;
      const cells = columns.map((col, cIdx) => {
        const ref = cellRef(cIdx, rowNum);
        const val = rowValues[cIdx];

        if (col.type === 'badge') {
          const tone = getStatusBadgeTone(val);
          const badgeStyle =
            tone === 'emerald'
              ? STYLE.BADGE_EMERALD
              : tone === 'amber'
                ? STYLE.BADGE_AMBER
                : tone === 'rose'
                  ? STYLE.BADGE_ROSE
                  : STYLE.BADGE_SKY;
          return makeInlineStringCell(ref, badgeStyle, val ?? '—');
        }

        if (col.type === 'currency') {
          return makeNumberCell(ref, isOdd ? STYLE.CELL_ODD_CURRENCY : STYLE.CELL_EVEN_CURRENCY, val);
        }

        if (col.type === 'integer') {
          return makeNumberCell(ref, isOdd ? STYLE.CELL_ODD_INT : STYLE.CELL_EVEN_INT, val);
        }

        if (col.type === 'code') {
          return makeInlineStringCell(ref, isOdd ? STYLE.CELL_ODD_CODE : STYLE.CELL_EVEN_CODE, val ?? '');
        }

        const styleIdx =
          col.align === 'right'
            ? isOdd ? STYLE.CELL_ODD_RIGHT : STYLE.CELL_EVEN_RIGHT
            : col.align === 'center'
              ? isOdd ? STYLE.CELL_ODD_CENTER : STYLE.CELL_EVEN_CENTER
              : isOdd ? STYLE.CELL_ODD_LEFT : STYLE.CELL_EVEN_LEFT;

        return makeInlineStringCell(ref, styleIdx, val ?? '');
      });

      xmlRows.push(`<row r="${rowNum}" ht="22" customHeight="1">${cells.join('')}</row>`);
    });
  }

  // Optional Grand Total Summary Row with real Excel =SUM(...) formulas
  if (hasTotals) {
    const sumMap = totalConfig.sumColumns || {};
    const cells = columns.map((col, cIdx) => {
      const ref = cellRef(cIdx, finalRowNum);
      if (cIdx === 0) {
        return makeInlineStringCell(ref, STYLE.TOTAL_LABEL, totalConfig.label || 'GRAND TOTAL');
      }
      if (sumMap[cIdx]) {
        const colLetter = colIndexToLetter(cIdx);
        const formula = `SUM(${colLetter}${firstDataRowNum}:${colLetter}${lastDataRowNum})`;
        const cachedSum = rows.reduce((acc, r) => acc + (Number(r[cIdx]) || 0), 0);
        const styleIdx = sumMap[cIdx] === 'currency' ? STYLE.TOTAL_CURRENCY : STYLE.TOTAL_INT;
        return makeFormulaCell(ref, styleIdx, formula, Number(cachedSum.toFixed(2)));
      }
      return makeEmptyStyledCell(ref, STYLE.TOTAL_EMPTY);
    });
    xmlRows.push(`<row r="${finalRowNum}" ht="26" customHeight="1">${cells.join('')}</row>`);
  }

  // Merge cells list
  const merges = [];
  if (hasLogo) {
    merges.push('A1:B3');
  }
  merges.push(`${titleStartCol}1:${lastCol}1`);
  merges.push(`${titleStartCol}2:${lastCol}2`);
  merges.push(`${titleStartCol}3:${lastCol}3`);
  merges.push(`A4:${lastCol}4`);
  merges.push(`A5:${lastCol}5`);
  if (rows.length === 0) {
    merges.push(`A${firstDataRowNum}:${lastCol}${firstDataRowNum}`);
  }

  const mergeXml = `<mergeCells count="${merges.length}">${merges
    .map((ref) => `<mergeCell ref="${ref}"/>`)
    .join('')}</mergeCells>`;

  const autoFilterXml = `<autoFilter ref="A${headerRowNum}:${lastCol}${lastDataRowNum}"/>`;
  const drawingXml = hasLogo ? `<drawing r:id="rId1"/>` : '';

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <dimension ref="A1:${lastCol}${finalRowNum}"/>
  <sheetViews>
    <sheetView tabSelected="1" workbookViewId="0">
      <pane ySplit="${headerRowNum}" topLeftCell="A${firstDataRowNum}" activePane="bottomLeft" state="frozen"/>
    </sheetView>
  </sheetViews>
  <sheetFormatPr defaultRowHeight="20"/>
  <cols>${colsXml}</cols>
  <sheetData>${xmlRows.join('')}</sheetData>
  ${autoFilterXml}
  ${mergeXml}
  <pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.25" footer="0.25"/>
  <pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/>
  ${drawingXml}
</worksheet>`;
}

/**
 * Generates raw .xlsx binary bytes (Uint8Array) with PLANEC logo, navy title banner,
 * gold accent stripe, blue headers, status colors, and totals.
 */
export function buildStyledXlsxBytes({
  sheetName = 'PLANEC Report',
  title = 'PLANEC CO., LTD — OFFICIAL REPORT',
  subtitle = `${PLANEC_EXPORT_THEME.tagline} · ${PLANEC_EXPORT_THEME.address}`,
  contactLine = `${PLANEC_EXPORT_THEME.contactLine} · Exported: ${formatExportTimestamp()}`,
  kpiSummary = '',
  columns = [],
  rows = [],
  totalConfig = null,
  logoPngBytes = null,
}) {
  const hasLogo = Boolean(logoPngBytes && logoPngBytes.length > 8);
  const entries = [
    { name: '[Content_Types].xml', data: buildContentTypesXml(hasLogo) },
    { name: '_rels/.rels', data: buildRootRelsXml() },
    { name: 'xl/workbook.xml', data: buildWorkbookXml(sheetName) },
    { name: 'xl/_rels/workbook.xml.rels', data: buildWorkbookRelsXml() },
    { name: 'xl/styles.xml', data: buildStylesXml() },
    {
      name: 'xl/worksheets/sheet1.xml',
      data: buildWorksheetXml({
        title,
        subtitle,
        contactLine,
        kpiSummary,
        columns,
        rows,
        totalConfig,
        hasLogo,
      }),
    },
  ];

  if (hasLogo) {
    entries.push(
      { name: 'xl/worksheets/_rels/sheet1.xml.rels', data: buildWorksheetRelsXml() },
      { name: 'xl/drawings/drawing1.xml', data: buildDrawingXml(logoPngBytes) },
      { name: 'xl/drawings/_rels/drawing1.xml.rels', data: buildDrawingRelsXml() },
      { name: 'xl/media/logo.png', data: logoPngBytes }
    );
  }

  return buildZipArchive(entries);
}

/**
 * Builds a clean UTF-8 BOM CSV with PLANEC corporate title header rows for plain CSV downloads.
 */
export function buildBrandedCsv({ title, kpiSummary, columns, rows }) {
  const esc = (cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`;
  const lines = [
    [PLANEC_EXPORT_THEME.companyName, title].map(esc).join(','),
    [PLANEC_EXPORT_THEME.address, `Exported: ${formatExportTimestamp()}`].map(esc).join(','),
    ...(kpiSummary ? [[kpiSummary].map(esc).join(',')] : []),
    '',
    columns.map((c) => esc(c.label)).join(','),
    ...rows.map((r) => r.map(esc).join(',')),
  ];
  return `\uFEFF${lines.join('\r\n')}`;
}

export function formatExportTimestamp(date = new Date()) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}

export function formatFileDateSlug(date = new Date()) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

// -----------------------------------------------------------------------------
// Domain-Specific PLANEC Report Builders
// -----------------------------------------------------------------------------
export function buildQuotationsReportConfig(quotations = []) {
  const list = Array.isArray(quotations) ? quotations : [];
  const totalValue = list.reduce((sum, q) => sum + (Number(q.total) || 0), 0);
  const confirmedCount = list.filter((q) => {
    const s = String(q.status || '').toLowerCase();
    return s.includes('confirm') || s.includes('complet') || s.includes('deliver') || s.includes('paid');
  }).length;
  const pendingCount = list.filter((q) => String(q.status || '').toLowerCase().includes('pending')).length;

  return {
    baseFilename: `planec-quotations-${formatFileDateSlug()}`,
    sheetName: 'PLANEC Quotations',
    title: 'PLANEC CO., LTD — OFFICIAL QUOTATIONS & ORDERS REPORT',
    subtitle: `${PLANEC_EXPORT_THEME.tagline} · ${PLANEC_EXPORT_THEME.address}`,
    contactLine: `${PLANEC_EXPORT_THEME.contactLine} · Exported: ${formatExportTimestamp()}`,
    kpiSummary: `Total Quotations: ${list.length}   |   Confirmed / Completed: ${confirmedCount}   |   Pending: ${pendingCount}   |   Total Pipeline Value: $${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
    columns: [
      { label: 'Quotation #', width: 20, type: 'code', align: 'left' },
      { label: 'Date', width: 16, type: 'text', align: 'center' },
      { label: 'Customer Name', width: 24, type: 'text', align: 'left' },
      { label: 'Company', width: 26, type: 'text', align: 'left' },
      { label: 'Phone / Telegram', width: 22, type: 'text', align: 'left' },
      { label: 'Order Status', width: 18, type: 'badge', align: 'center' },
      { label: 'Payment Status', width: 18, type: 'badge', align: 'center' },
      { label: 'Total (USD)', width: 18, type: 'currency', align: 'right' },
    ],
    rows: list.map((q) => [
      q.id || '—',
      q.dateStr || '—',
      q.customerName || '—',
      q.company || '—',
      q.telegram || q.phone || '—',
      q.status || 'Pending',
      q.paymentStatus || 'Unpaid',
      Number(q.total) || 0,
    ]),
    totalConfig: {
      label: `GRAND TOTAL (${list.length} Quotations)`,
      sumColumns: { 7: 'currency' },
    },
  };
}

export function buildCatalogReportConfig(products = []) {
  const list = Array.isArray(products) ? products : [];
  const totalUnits = list.reduce((sum, p) => sum + Math.max(0, Number(p.stockQty) || 0), 0);
  const inStockCount = list.filter((p) => (Number(p.stockQty) || 0) > 5).length;
  const lowStockCount = list.filter((p) => {
    const qty = Number(p.stockQty) || 0;
    return qty >= 1 && qty <= 5;
  }).length;
  const outOfStockCount = list.filter((p) => (Number(p.stockQty) || 0) <= 0).length;

  return {
    baseFilename: `planec-products-catalog-${formatFileDateSlug()}`,
    sheetName: 'PLANEC Hardware Catalog',
    title: 'PLANEC CO., LTD — PRODUCT CATALOG & WAREHOUSE STOCK REPORT',
    subtitle: `${PLANEC_EXPORT_THEME.tagline} · ${PLANEC_EXPORT_THEME.address}`,
    contactLine: `${PLANEC_EXPORT_THEME.contactLine} · Exported: ${formatExportTimestamp()}`,
    kpiSummary: `Total SKUs: ${list.length}   |   Total Units: ${totalUnits.toLocaleString('en-US')}   |   In Stock: ${inStockCount}   |   Low Stock: ${lowStockCount}   |   Out of Stock: ${outOfStockCount}`,
    columns: [
      { label: 'Part Number', width: 22, type: 'code', align: 'left' },
      { label: 'Product Description', width: 42, type: 'text', align: 'left' },
      { label: 'Brand', width: 15, type: 'text', align: 'center' },
      { label: 'Category', width: 26, type: 'text', align: 'left' },
      { label: 'Unit', width: 11, type: 'text', align: 'center' },
      { label: 'MOQ', width: 9, type: 'integer', align: 'center' },
      { label: 'Stock Qty', width: 12, type: 'integer', align: 'center' },
      { label: 'Availability', width: 18, type: 'badge', align: 'center' },
      { label: 'List Price (USD)', width: 17, type: 'currency', align: 'right' },
      { label: 'Reseller Price (USD)', width: 20, type: 'currency', align: 'right' },
    ],
    rows: list.map((p) => {
      const qty = Math.max(0, Number(p.stockQty) || 0);
      const statusLabel = qty <= 0 ? 'Out of Stock' : qty <= 5 ? 'Low Stock' : 'In Stock';
      return [
        p.partNumber || '—',
        p.description || '—',
        p.brand || '—',
        p.category || '—',
        p.unit || 'Unit',
        Math.max(1, Number(p.moq) || 1),
        qty,
        statusLabel,
        Number(p.listPrice) || 0,
        Number(p.resellerPrice) || 0,
      ];
    }),
    totalConfig: {
      label: `CATALOG TOTAL (${list.length} SKUs)`,
      sumColumns: {
        6: 'integer',
        8: 'currency',
        9: 'currency',
      },
    },
  };
}

export function buildShopImportTemplateConfig() {
  return {
    baseFilename: `planec-shop-import-template-${formatFileDateSlug()}`,
    sheetName: 'New Products Template',
    title: 'PLANEC CO., LTD — SHOP BULK IMPORT TEMPLATE (ADD NEW / UPDATE SKUs)',
    subtitle: `${PLANEC_EXPORT_THEME.tagline} · Fill in all 10 columns below to add new products or update existing SKUs`,
    contactLine: `${PLANEC_EXPORT_THEME.contactLine} · Generated: ${formatExportTimestamp()}`,
    kpiSummary: 'Columns: Part Number | Product Description | Brand | Category | Unit | MOQ | Stock Qty | Availability | List Price (USD) | Reseller Price (USD)',
    columns: [
      { label: 'Part Number', width: 22, type: 'code', align: 'left' },
      { label: 'Product Description', width: 42, type: 'text', align: 'left' },
      { label: 'Brand', width: 15, type: 'text', align: 'center' },
      { label: 'Category', width: 28, type: 'text', align: 'left' },
      { label: 'Unit', width: 11, type: 'text', align: 'center' },
      { label: 'MOQ', width: 9, type: 'integer', align: 'center' },
      { label: 'Stock Qty', width: 12, type: 'integer', align: 'center' },
      { label: 'Availability', width: 18, type: 'badge', align: 'center' },
      { label: 'List Price (USD)', width: 17, type: 'currency', align: 'right' },
      { label: 'Reseller Price (USD)', width: 20, type: 'currency', align: 'right' },
    ],
    rows: [
      [
        'EXAMPLE-SW-24P',
        'PLANET 24-Port Gigabit PoE+ Managed Switch (Sample Row — Replace or Add Rows)',
        'PLANET',
        'LAN Switches',
        'Unit',
        1,
        15,
        'In Stock',
        320,
        256,
      ],
    ],
  };
}

// -----------------------------------------------------------------------------
// Browser Download Helpers (fetches official PLANEC dark-banner transparent logo once and caches it)
// -----------------------------------------------------------------------------
async function loadPlanecLogoPngBytes() {
  if (cachedLogoBytes) return cachedLogoBytes;
  if (typeof fetch !== 'function') return null;
  try {
    const res = await fetch(PLANEC_EXPORT_THEME.logoPath);
    if (!res.ok) return null;
    const buf = await res.arrayBuffer();
    const bytes = new Uint8Array(buf);
    // Confirm valid PNG magic header (89 50 4E 47)
    if (bytes.length > 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
      cachedLogoBytes = bytes;
      return bytes;
    }
    return null;
  } catch {
    return null;
  }
}

function triggerBrowserDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function exportStyledXlsx(reportConfig) {
  const logoPngBytes = await loadPlanecLogoPngBytes();
  const bytes = buildStyledXlsxBytes({
    ...reportConfig,
    logoPngBytes,
  });
  const blob = new Blob([bytes], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const filename = `${reportConfig.baseFilename || 'planec-report'}.xlsx`;
  triggerBrowserDownload(blob, filename);
  return filename;
}

export function exportBrandedCsv(reportConfig) {
  const csv = buildBrandedCsv(reportConfig);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const filename = `${reportConfig.baseFilename || 'planec-report'}.csv`;
  triggerBrowserDownload(blob, filename);
  return filename;
}
