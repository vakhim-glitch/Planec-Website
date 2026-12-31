/**
 * PLANEC Co., Ltd. — Official Corporate Brand Identity System
 *
 * Preserves the recognizable PLANEC interlocking 3-branch circuit/network emblem
 * while refining its geometry into mathematically balanced 120° rotational symmetry,
 * uniform stroke weight, crisp connection nodes, and modern Manrope + Inter +
 * Noto Sans Khmer corporate typography.
 */

export const PLANEC_BRAND_COLORS = [
  {
    id: 'deep-navy',
    name: 'Deep Navy',
    nameKh: 'ខៀវជ្រៅផ្លូវការ',
    hex: '#153549',
    rgb: '21, 53, 73',
    role: 'Primary Typography & Corporate Anchor',
    roleKh: 'ពណ៌អក្សរចម្បង និងអត្តសញ្ញាណក្រុមហ៊ុន',
    usage: 'Primary wordmark, headings, light-mode primary ink, and corporate headers',
    usageKh: 'អក្សរឡូហ្គោ ចំណងជើង និងផ្ទៃពណ៌ផ្លូវការ',
    share: 35,
    isDarkSurface: true,
    contrastOnWhite: '12.9:1 (AAA)',
  },
  {
    id: 'primary-cyan',
    name: 'Primary Cyan',
    nameKh: 'ខៀវផ្ទៃមេឃបច្ចេកវិទ្យា',
    hex: '#129CCB',
    rgb: '18, 156, 203',
    role: 'Selective Technology Accent',
    roleKh: 'ពណ៌សង្កត់បច្ចេកវិទ្យា',
    usage: 'Circuit symbol highlights, active focus accents, links, and primary interactive signals',
    usageKh: 'សញ្ញាបណ្តាញ អ៊ីខុនសកម្ម និងតំណភ្ជាប់សំខាន់ៗ',
    share: 10,
    isDarkSurface: false,
    contrastOnWhite: '3.2:1 (Large/UI)',
  },
  {
    id: 'technology-blue',
    name: 'Technology Blue',
    nameKh: 'ខៀវបច្ចេកវិទ្យា',
    hex: '#0471A6',
    rgb: '4, 113, 166',
    role: 'Interactive & Engineering Blue',
    roleKh: 'ពណ៌ខៀវវិស្វកម្ម និងប៊ូតុង',
    usage: 'Primary buttons, hover states, symbol mid-tones, and technical diagrams',
    usageKh: 'ប៊ូតុងចម្បង និងដ្យាក្រាមបច្ចេកទេស',
    share: 10,
    isDarkSurface: true,
    contrastOnWhite: '5.5:1 (AA)',
  },
  {
    id: 'corporate-blue',
    name: 'Corporate Blue',
    nameKh: 'ខៀវស្ថាប័ន',
    hex: '#1C3E72',
    rgb: '28, 62, 114',
    role: 'Enterprise Trust & Structural Blue',
    roleKh: 'ពណ៌ទំនុកចិត្តស្ថាប័ន',
    usage: 'Enterprise panels, document banners, table headers, and secondary action states',
    usageKh: 'ផ្ទាំងព័ត៌មានស្ថាប័ន និងឯកសារផ្លូវការ',
    share: 10,
    isDarkSurface: true,
    contrastOnWhite: '10.6:1 (AAA)',
  },
  {
    id: 'secondary-blue',
    name: 'Secondary Blue',
    nameKh: 'ខៀវបន្ទាប់បន្សំ',
    hex: '#0C539F',
    rgb: '12, 83, 159',
    role: 'Precision Accent & Link State',
    roleKh: 'ពណ៌បង្ហាញតំណភ្ជាប់ និងព័ត៌មានលម្អិត',
    usage: 'Secondary CTAs, chart series, interactive highlights, and technical callouts',
    usageKh: 'ប៊ូតុងបន្ទាប់បន្សំ និងក្រាហ្វិកទិន្នន័យ',
    share: 8,
    isDarkSurface: true,
    contrastOnWhite: '7.8:1 (AAA)',
  },
  {
    id: 'dark-background',
    name: 'Dark Background',
    nameKh: 'ផ្ទៃងងឹតផ្លូវការ',
    hex: '#123E66',
    rgb: '18, 62, 102',
    role: 'Dark Mode & Hero Canvas',
    roleKh: 'ផ្ទៃខាងក្រោយងងឹត និងផ្នែក Hero',
    usage: 'Dark presentation backgrounds, navigation headers, footers, and hero frames',
    usageKh: 'ផ្ទៃបង្ហាញងងឹត និងផ្នែកខាងក្រោមគេហទំព័រ',
    share: 12,
    isDarkSurface: true,
    contrastOnWhite: '10.9:1 (AAA)',
  },
  {
    id: 'white',
    name: 'White',
    nameKh: 'សសុទ្ធ',
    hex: '#FFFFFF',
    rgb: '255, 255, 255',
    role: 'Primary Clean Canvas',
    roleKh: 'ផ្ទៃខាងក្រោយស្អាតចម្បង',
    usage: 'Light-mode surfaces, product photography stages, quotations, and reversed typography',
    usageKh: 'ផ្ទៃគេហទំព័រពន្លឺ តាំងបង្ហាញផលិតផល និងសម្រង់តម្លៃ',
    share: 15,
    isDarkSurface: false,
    contrastOnWhite: '1.0:1 (Canvas)',
  },
];

export const PLANEC_WORDMARK_FONT_OPTIONS = [
  {
    id: 'manrope',
    family: 'Manrope',
    weight: 700,
    letterSpacing: '0.16em',
    recommended: true,
    character: 'Modern geometric & architectural precision',
    characterKh: 'រចនាបថធរណីមាត្រទំនើប និងវិជ្ជាជីវៈខ្ពស់',
    rationale: 'Balanced open counters and crisp terminals match the refined circuit geometry.',
  },
  {
    id: 'sora',
    family: 'Sora',
    weight: 600,
    letterSpacing: '0.15em',
    recommended: false,
    character: 'Futuristic & high-tech systems engineering',
    characterKh: 'បែបអនាគត និងបច្ចេកវិទ្យាទំនើប',
    rationale: 'Squared-off proportions deliver a distinctly contemporary infrastructure feel.',
  },
  {
    id: 'plus-jakarta-sans',
    family: 'Plus Jakarta Sans',
    weight: 700,
    letterSpacing: '0.14em',
    recommended: false,
    character: 'Clean, refined & international corporate',
    characterKh: 'ស្អាត ប្រណីត និងស្តង់ដារអន្តរជាតិ',
    rationale: 'Generous x-height and smooth curves project approachable executive clarity.',
  },
  {
    id: 'montserrat',
    family: 'Montserrat',
    weight: 700,
    letterSpacing: '0.16em',
    recommended: false,
    character: 'Strong authoritative corporate presence',
    characterKh: 'រឹងមាំ និងមានអំណាចស្ថាប័ន',
    rationale: 'Wide geometric capitals maximize long-distance signage and presentation impact.',
  },
];

export const PLANEC_TYPOGRAPHY_ROLES = [
  {
    role: 'Display & Page Headings',
    roleKh: 'ចំណងជើងធំ និងចំណងជើងផ្នែក',
    font: 'Manrope',
    fallback: 'Sora, Noto Sans Khmer, sans-serif',
    weight: '700 (Bold)',
    size: '28px – 48px',
    lineHeight: '1.15 – 1.25',
    tracking: '-0.02em',
    sampleEn: 'Enterprise Network Infrastructure Built for Permanence',
    sampleKh: 'ហេដ្ឋារចនាសម្ព័ន្ធបណ្តាញសហគ្រាសស្តង់ដារអន្តរជាតិ',
  },
  {
    role: 'Primary Navigation',
    roleKh: 'ម៉ឺនុយរុករកចម្បង',
    font: 'Manrope',
    fallback: 'Noto Sans Khmer, sans-serif',
    weight: '500 (Medium) – 600',
    size: '13px – 14px',
    lineHeight: '1.2',
    tracking: '0.04em',
    sampleEn: 'HOME · PRODUCTS · PARTNERSHIP · SOLUTIONS · EVENTS · ABOUT US · SHOP',
    sampleKh: 'ទំព័រដើម · ផលិតផល · ដៃគូសហការ · ដំណោះស្រាយ · ព្រឹត្តិការណ៍ · អំពីយើង',
  },
  {
    role: 'Buttons & Primary Actions',
    roleKh: 'ប៊ូតុង និងសកម្មភាពចម្បង',
    font: 'Manrope',
    fallback: 'Noto Sans Khmer, sans-serif',
    weight: '600 (SemiBold)',
    size: '13px – 15px',
    lineHeight: '1.2',
    tracking: '0.01em',
    sampleEn: 'Request Enterprise Quotation  ·  Download Technical Datasheet',
    sampleKh: 'ស្នើសុំសម្រង់តម្លៃ  ·  ទាញយកឯកសារបច្ចេកទេស',
  },
  {
    role: 'Product Names & SKUs',
    roleKh: 'ឈ្មោះផលិតផល និងលេខកូដ',
    font: 'Inter',
    fallback: 'Noto Sans Khmer, sans-serif',
    weight: '600 (SemiBold)',
    size: '15px – 18px',
    lineHeight: '1.35',
    tracking: '-0.01em',
    sampleEn: 'PLANET XGS-6350-24X4C Layer 3 10G/100G Managed Core Switch',
    sampleKh: 'ស្វីតបណ្តាញកម្រិត Layer 3 ល្បឿន 10G/100G សម្រាប់មជ្ឈមណ្ឌលទិន្នន័យ',
  },
  {
    role: 'Body Copy & Documentation',
    roleKh: 'អត្ថបទព័ត៌មាន និងឯកសារ',
    font: 'Inter',
    fallback: 'Noto Sans Khmer, sans-serif',
    weight: '400 (Regular)',
    size: '15px – 16px',
    lineHeight: '1.65 (KH: 1.75)',
    tracking: '0em',
    sampleEn:
      'Authorized distributor and engineering integrator of structured copper/fiber cabling, enterprise server racks, core switches, and certified qualification testers across Cambodia.',
    sampleKh:
      'អ្នកចែកចាយផ្លូវការ និងវិស្វកម្មឈានមុខគេផ្នែកខ្សែកាបស្ពាន់ និងអុបទិក ទូដាក់ម៉ាស៊ីនមេ ស្វីតស្នូល និងឧបករណ៍វាស់ស្ទង់បណ្តាញស្តង់ដារអន្តរជាតិនៅកម្ពុជា។',
  },
  {
    role: 'Prices & Technical Specifications',
    roleKh: 'តម្លៃ និងលក្ខណៈបច្ចេកទេស',
    font: 'Inter',
    fallback: 'Noto Sans Khmer, sans-serif',
    weight: '500 – 600 (Tabular)',
    size: '13px – 20px',
    lineHeight: '1.4',
    tracking: '0em (tabular-nums)',
    sampleEn: '$1,240.00 USD  |  MOQ: 1 unit  |  10GBASE-SR/LR  |  48-Port PoE+ 740W',
    sampleKh: '$1,240.00 USD  |  បរិមាណអប្បបរមា: 1 គ្រឿង  |  ការធានាផ្លូវការ ៣ ឆ្នាំ',
  },
];

export const PLANEC_LOGO_VARIATIONS = [
  {
    id: 'horizontal-navy',
    number: '01',
    title: 'Primary Horizontal Logo',
    titleKh: 'ឡូហ្គោផ្តេកចម្បង',
    subtitle: 'Symbol left, PLANEC wordmark right on light surfaces',
    subtitleKh: 'សញ្ញាខាងឆ្វេង និងអក្សរ PLANEC ខាងស្តាំលើផ្ទៃស',
    layout: 'horizontal',
    tone: 'navy-cyan',
    bgClass: 'bg-white border-slate-200',
    bgHex: '#FFFFFF',
    filename: 'planec-logo-horizontal.svg',
  },
  {
    id: 'vertical-navy',
    number: '02',
    title: 'Vertical Stacked Logo',
    titleKh: 'ឡូហ្គោបញ្ឈរ',
    subtitle: 'Balanced vertical lockup for signage, profiles & packaging',
    subtitleKh: 'សញ្ញាខាងលើ និងអក្សរ PLANEC ខាងក្រោមសម្រាប់ផ្ទាំងបង្ហាញ',
    layout: 'vertical',
    tone: 'navy-cyan',
    bgClass: 'bg-white border-slate-200',
    bgHex: '#FFFFFF',
    filename: 'planec-logo-vertical.svg',
  },
  {
    id: 'symbol-only',
    number: '03',
    title: 'Symbol-Only Mark',
    titleKh: 'សញ្ញាបណ្តាញតែមួយ',
    subtitle: 'Favicon, mobile app icon, social avatar & hardware badge',
    subtitleKh: 'សម្រាប់ Favicon អ៊ីខុនកម្មវិធី និងរូបតំណាង',
    layout: 'symbol',
    tone: 'navy-cyan',
    bgClass: 'bg-white border-slate-200',
    bgHex: '#FFFFFF',
    filename: 'planec-symbol.svg',
  },
  {
    id: 'horizontal-white',
    number: '04',
    title: 'White Logo (Dark Background)',
    titleKh: 'ឡូហ្គោពណ៌ស (ផ្ទៃងងឹត)',
    subtitle: 'Reversed white wordmark with luminous cyan/white circuit mark',
    subtitleKh: 'សម្រាប់ផ្ទៃខាងក្រោយខៀវជ្រៅ និងផ្ទៃងងឹត',
    layout: 'horizontal',
    tone: 'white',
    bgClass: 'bg-[#153549] border-[#1c4863]',
    bgHex: '#153549',
    filename: 'planec-logo-white.svg',
  },
  {
    id: 'navy-cyan',
    number: '05',
    title: 'Navy & Cyan Corporate Lockup',
    titleKh: 'ឡូហ្គោខៀវជ្រៅ និងខៀវផ្ទៃមេឃ',
    subtitle: 'Official #153549 typography paired with #129CCB / #0471A6 symbol',
    subtitleKh: 'អក្សរ #153549 ផ្គូផ្គងជាមួយសញ្ញា #129CCB / #0471A6',
    layout: 'horizontal',
    tone: 'navy-cyan',
    showSubtitle: true,
    bgClass: 'bg-[#F8FAFC] border-slate-200',
    bgHex: '#F8FAFC',
    filename: 'planec-logo-navy-cyan.svg',
  },
  {
    id: 'monochrome',
    number: '06',
    title: 'Monochrome Print Version',
    titleKh: 'ឡូហ្គោពណ៌តែមួយ (សម្រាប់បោះពុម្ព)',
    subtitle: 'Single-ink vector for invoices, stamps, engraving & print documents',
    subtitleKh: 'សម្រាប់ឯកសារបោះពុម្ព វិក្កយបត្រ និងត្រាក្រុមហ៊ុន',
    layout: 'horizontal',
    tone: 'monochrome',
    bgClass: 'bg-white border-slate-200',
    bgHex: '#FFFFFF',
    filename: 'planec-logo-monochrome.svg',
  },
];

/**
 * Refined 3-fold rotationally symmetric circuit cluster geometry in a 100x100 viewBox
 * centered at (50, 50). Preserves the original PLANEC 3-branch spiral network emblem
 * with exact 120° rotational symmetry, consistent 4.5px trace weight, crisp miter joints,
 * and 12 evenly distributed circular connection nodes (4 per cluster).
 */
export const SYMBOL_CLUSTER_PATHS = [
  // Inner spiral hook framing a clean open central negative-space hub + main leftward branch to Node 1
  'M 55.5 42.5 L 48 35.5 L 49.5 27.5 L 33.5 11.5',
  // Leftward mid-junction fork: outward parallel branch to Node 2 + inward interlock stub
  'M 41.5 19.5 L 33 27.5 L 20.5 21.5',
  'M 33 27.5 L 29.5 37.5',
  // Main rightward branch from hub junction to Node 3
  'M 49.5 27.5 L 70 18',
  // Rightward stepped fork parallel trace to Node 4
  'M 60.5 22.4 L 68.5 28.5 L 83.5 24.5',
];

export const SYMBOL_CLUSTER_NODES = [
  { cx: 33.5, cy: 11.5, r: 3.9 },
  { cx: 20.5, cy: 21.5, r: 3.9 },
  { cx: 70.0, cy: 18.0, r: 3.9 },
  { cx: 83.5, cy: 24.5, r: 3.9 },
];

export const SYMBOL_ROTATIONS = [0, 120, 240];
export const SYMBOL_BASE_ROTATION = -4;

/**
 * Computes all 12 absolute terminal node coordinates after applying the 3-fold rotation
 * around (50, 50) plus the base orientation offset. Used by unit tests to verify symmetry
 * and minimum geometric clearance.
 */
export function getAllSymbolNodes() {
  const result = [];
  for (const rot of SYMBOL_ROTATIONS) {
    const rad = ((rot + SYMBOL_BASE_ROTATION) * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    for (const node of SYMBOL_CLUSTER_NODES) {
      const dx = node.cx - 50;
      const dy = node.cy - 50;
      result.push({
        cx: Number((50 + dx * cos - dy * sin).toFixed(2)),
        cy: Number((50 + dx * sin + dy * cos).toFixed(2)),
        r: node.r,
      });
    }
  }
  return result;
}

/**
 * Returns the SVG gradient/solid paint definitions for the requested tone.
 */
export function getTonePalette(tone = 'navy-cyan') {
  if (tone === 'white') {
    return {
      symbolStart: '#5DD4F5',
      symbolMid: '#129CCB',
      symbolEnd: '#E6F7FD',
      wordmark: '#FFFFFF',
      subtitle: '#B8D9EA',
      useGradient: true,
      solidSymbol: '#FFFFFF',
    };
  }
  if (tone === 'white-pure') {
    return {
      symbolStart: '#FFFFFF',
      symbolMid: '#FFFFFF',
      symbolEnd: '#FFFFFF',
      wordmark: '#FFFFFF',
      subtitle: '#D5E5F0',
      useGradient: false,
      solidSymbol: '#FFFFFF',
    };
  }
  if (tone === 'monochrome') {
    return {
      symbolStart: '#153549',
      symbolMid: '#153549',
      symbolEnd: '#153549',
      wordmark: '#153549',
      subtitle: '#355468',
      useGradient: false,
      solidSymbol: '#153549',
    };
  }
  // Default: 'navy-cyan' official corporate palette
  return {
    symbolStart: '#129CCB',
    symbolMid: '#0471A6',
    symbolEnd: '#153549',
    wordmark: '#153549',
    subtitle: '#0C539F',
    useGradient: true,
    solidSymbol: '#0471A6',
  };
}

/**
 * Generates clean, self-contained standalone SVG markup for any of the 6 PLANEC logo variations.
 */
export function buildPlanecLogoSvg({
  layout = 'horizontal',
  tone = 'navy-cyan',
  wordmarkFont = 'Manrope',
  showSubtitle = false,
  uid = 'planec',
} = {}) {
  const palette = getTonePalette(tone);
  const gradId = `${uid}-circuit-grad`;
  const paint = palette.useGradient ? `url(#${gradId})` : palette.solidSymbol;

  const fontStack = `'${wordmarkFont}', 'Manrope', 'Sora', -apple-system, BlinkMacSystemFont, sans-serif`;
  const subtitleStack = `'Inter', -apple-system, BlinkMacSystemFont, sans-serif`;

  const defs = palette.useGradient
    ? `<defs>
    <linearGradient id="${gradId}" gradientUnits="userSpaceOnUse" x1="12" y1="10" x2="88" y2="90">
      <stop offset="0%" stop-color="${palette.symbolStart}" />
      <stop offset="54%" stop-color="${palette.symbolMid}" />
      <stop offset="100%" stop-color="${palette.symbolEnd}" />
    </linearGradient>
  </defs>`
    : '';

  const clusterMarkup = SYMBOL_ROTATIONS.map(
    (deg) => `      <g transform="rotate(${deg} 50 50)">
        ${SYMBOL_CLUSTER_PATHS.map(
          (d) =>
            `<path d="${d}" fill="none" stroke="${paint}" stroke-width="4.5" stroke-linecap="butt" stroke-linejoin="miter" stroke-miterlimit="3" />`
        ).join('\n        ')}
        ${SYMBOL_CLUSTER_NODES.map(
          (n) => `<circle cx="${n.cx}" cy="${n.cy}" r="${n.r}" fill="${paint}" />`
        ).join('\n        ')}
      </g>`
  ).join('\n');

  const symbolGroup = `<g transform="rotate(${SYMBOL_BASE_ROTATION} 50 50)">
${clusterMarkup}
    </g>`;

  if (layout === 'symbol') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="512" height="512" role="img" aria-label="PLANEC Symbol">
  ${defs}
  ${symbolGroup}
</svg>`;
  }

  if (layout === 'vertical') {
    const height = showSubtitle ? 190 : 168;
    const subMarkup = showSubtitle
      ? `\n  <text x="145" y="172" text-anchor="middle" fill="${palette.subtitle}" font-family="${subtitleStack}" font-size="9.5" font-weight="600" letter-spacing="0.16em">INFORMATION TECHNOLOGY ENGINEERING</text>`
      : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 290 ${height}" width="580" height="${height * 2}" role="img" aria-label="PLANEC Co., Ltd. Vertical Logo">
  ${defs}
  <g transform="translate(97, 8) scale(0.96)">
    ${symbolGroup}
  </g>
  <text x="145" y="148" text-anchor="middle" fill="${palette.wordmark}" font-family="${fontStack}" font-size="38" font-weight="700" letter-spacing="0.18em">PLANEC</text>${subMarkup}
</svg>`;
  }

  // Default: primary horizontal lockup
  const viewWidth = showSubtitle ? 426 : 412;
  const wordmarkY = showSubtitle ? 57 : 67;
  const wordmarkSize = showSubtitle ? 48 : 50;
  const subMarkup = showSubtitle
    ? `\n  <text x="116" y="81" fill="${palette.subtitle}" font-family="${subtitleStack}" font-size="10.6" font-weight="600" letter-spacing="0.145em">INFORMATION TECHNOLOGY ENGINEERING</text>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewWidth} 100" width="${viewWidth * 2}" height="200" role="img" aria-label="PLANEC Co., Ltd. Corporate Logo">
  ${defs}
  <g transform="translate(2, 4) scale(0.92)">
    ${symbolGroup}
  </g>
  <text x="114" y="${wordmarkY}" fill="${palette.wordmark}" font-family="${fontStack}" font-size="${wordmarkSize}" font-weight="700" letter-spacing="0.16em">PLANEC</text>${subMarkup}
</svg>`;
}

/**
 * Triggers a clean browser SVG download for any logo variation.
 */
export function downloadPlanecSvg(variation, wordmarkFont = 'Manrope') {
  if (typeof document === 'undefined') return;
  const svg = buildPlanecLogoSvg({
    layout: variation.layout,
    tone: variation.tone,
    wordmarkFont,
    showSubtitle: Boolean(variation.showSubtitle),
    uid: `dl-${variation.id}`,
  });
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = variation.filename || `planec-${variation.id}.svg`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
