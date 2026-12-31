export const BOM_PORTAL_URL = 'https://planec.bom.com.kh';
export const BOM_PORTAL_LABEL = 'Planec.BOM.com.kh';
export const BOM_CMS_STORAGE_KEY = 'planec_bom_cms_v1';

export const BOM_PRESET_IMAGES = [
  { label: 'Engineering Workspace (Default Hero)', url: '/assets/solutions/solutions-hero.jpg' },
  { label: 'CCTV Surveillance', url: '/assets/solutions/cctv-surveillance.jpg' },
  { label: 'Network Rack Installation', url: '/assets/solutions/rack-installation.jpg' },
  { label: 'Access Control Hardware', url: '/assets/solutions/access-control.jpg' },
  { label: 'Fire Alarm System', url: '/assets/solutions/fire-alarm.jpg' },
  { label: 'Data Center Infrastructure', url: '/assets/solutions/data-center-cover.jpg' },
  { label: 'Commercial Building ELV', url: '/assets/solutions/building-cover.jpg' },
  { label: 'Structured Cabling Banner', url: '/assets/banners/banner-structured-cabling.jpg' },
  { label: 'IT Networking Banner', url: '/assets/banners/banner-it-networking.jpg' },
  { label: 'Rack Cabinets Banner', url: '/assets/banners/banner-rack-cabinets.jpg' },
];

export const BOM_SOLUTIONS = [
  {
    id: 'cctv',
    index: '01',
    titleEn: 'CCTV Surveillance Systems',
    titleKh: 'ប្រព័ន្ធកាមេរ៉ាសុវត្ថិភាព CCTV',
    summaryEn:
      'Size IP Dome, Bullet, and PTZ cameras with automatic NVR channels, HDD retention capacity, PoE switch budgets, and Cat6 cabling runs.',
    summaryKh:
      'គណនាកាមេរ៉ា IP Dome, Bullet និង PTZ ជាមួយ NVR, ទំហំផ្ទុក HDD, PoE Switch និងខ្សែ Cat6 ដោយស្វ័យប្រវត្តិ។',
    highlightsEn: ['Auto NVR & HDD storage sizing', '15% PoE power headroom', 'PLANET & Tyco DSRP SKUs'],
    highlightsKh: ['គណនា NVR & HDD ស្វ័យប្រវត្តិ', 'បម្រុងថាមពល PoE 15%', 'ផលិតផល PLANET & Tyco'],
    image: '/assets/solutions/cctv-surveillance.jpg',
    customLink: '',
    shopCategory: 'Network Security & Access Control',
  },
  {
    id: 'network',
    index: '02',
    titleEn: 'Structured Data Network',
    titleKh: 'បណ្តាញទិន្នន័យ និងខ្សែកាបរចនាសម្ព័ន្ធ',
    summaryEn:
      'Configure copper Cat6/Cat6A and fiber optic cabling, 24-port patch panels, Finen 6U–42U cabinets, PDUs, managed switches, and Wi-Fi 7 APs.',
    summaryKh:
      'រៀបចំខ្សែ Cat6/Cat6A និង Fiber Optic, Patch Panel 24-port, ទូ Rack Finen 6U–42U, PDU, Switch និង Wi-Fi 7។',
    highlightsEn: ['24P patch panels & 305m cable boxes', '6U–42U Finen rack U-height sizing', 'Nexans, Siemon, LINK & PLANET'],
    highlightsKh: ['Patch Panel 24P & ខ្សែ 305m', 'គណនាទំហំទូ Rack 6U–42U', 'Nexans, Siemon, LINK & PLANET'],
    image: '/assets/solutions/rack-installation.jpg',
    customLink: '',
    shopCategory: 'Structured Cabling Systems',
  },
  {
    id: 'access',
    index: '03',
    titleEn: 'Access Control Systems',
    titleKh: 'ប្រព័ន្ធគ្រប់គ្រងច្រកចូល Access Control',
    summaryEn:
      'Plan multi-door Kantech/Tyco IP controllers, RFID/keypad/mobile readers, power supplies, EntraPass licensing, and door hardware schedules.',
    summaryKh:
      'រៀបចំឧបករណ៍គ្រប់គ្រងទ្វារ Kantech/Tyco, ម៉ាស៊ីនស្កេនកាត RFID/Mobile, Power Supply និងអាជ្ញាប័ណ្ណ EntraPass។',
    highlightsEn: ['1/2/4-door controller optimization', 'HID & EntraPass GO PASS credentials', 'Complete per-door wiring schedule'],
    highlightsKh: ['គណនា Controller 1/2/4 ទ្វារ', 'កាត HID & EntraPass GO PASS', 'តារាងខ្សែសម្រាប់ទ្វារនីមួយៗ'],
    image: '/assets/solutions/access-control.jpg',
    customLink: '',
    shopCategory: 'Network Security & Access Control',
  },
  {
    id: 'fire',
    index: '04',
    titleEn: 'Fire Alarm & Life Safety',
    titleKh: 'ប្រព័ន្ធប្រកាសអាសន្នអគ្គិភ័យ',
    summaryEn:
      'Estimate Conventional and Addressable fire detection loops, smoke and heat detectors, manual call points, sounder strobes, and LINK 500m fire cable.',
    summaryKh:
      'គណនាប្រព័ន្ធ Conventional & Addressable, ឧបករណ៍ចាប់ផ្សែង/កម្ដៅ, ប៊ូតុងអាសន្ន, កណ្ដឹងភ្លើង និងខ្សែធន់ភ្លើង LINK 500m។',
    highlightsEn: ['Conventional & Addressable loop math', 'LINK 500m fire-resistant cable rolls', '24h standby + 30m alarm battery sizing'],
    highlightsKh: ['គណនា Conventional & Addressable', 'ខ្សែធន់ភ្លើង LINK 500m', 'គណនាអាគុយ 24ម៉ោង + 30នាទី'],
    image: '/assets/solutions/fire-alarm.jpg',
    customLink: '',
    shopCategory: 'Fire Alarm',
  },
];

export const DEFAULT_BOM_CONFIG = {
  portalUrl: BOM_PORTAL_URL,
  portalLabel: BOM_PORTAL_LABEL,
  heroImage: '/assets/solutions/solutions-hero.jpg',
  heroTitleEn: 'Design Your ICT System & Build Your Bill of Materials.',
  heroTitleKh: 'រចនាប្រព័ន្ធ ICT និងបង្កើតតារាង BOM របស់អ្នក។',
  heroSubtitleEn:
    'Connect directly to Planec.BOM.com.kh — PLANEC Co., Ltd.’s dedicated engineering design and Bill of Materials platform for CCTV, Structured Data Networks, Access Control, and Fire Alarm projects.',
  heroSubtitleKh:
    'ភ្ជាប់ផ្ទាល់ទៅកាន់ Planec.BOM.com.kh ដែលជាវេទិការចនាវិស្វកម្ម និងគណនាតារាង BOM របស់ក្រុមហ៊ុន PLANEC សម្រាប់ប្រព័ន្ធ CCTV, បណ្តាញទិន្នន័យ, គ្រប់គ្រងច្រកចូល និងប្រព័ន្ធប្រកាសអាសន្នអគ្គិភ័យ។',
  ctaLabelEn: 'Open Planec.BOM.com.kh',
  ctaLabelKh: 'ចូលទៅកាន់ Planec.BOM.com.kh',
  openInNewTab: false,
  solutions: BOM_SOLUTIONS,
};

export function normalizeBomUrl(raw, fallback = BOM_PORTAL_URL) {
  const trimmed = String(raw ?? '').trim();
  if (!trimmed) return fallback;
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return '';
  if (trimmed.startsWith('/')) return trimmed;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    if (!parsed.hostname || !parsed.hostname.includes('.')) return '';
    return parsed.href.replace(/\/$/, '');
  } catch {
    return '';
  }
}

export function normalizeBomImageUrl(raw, fallback = '/assets/solutions/solutions-hero.jpg') {
  const trimmed = String(raw ?? '').trim();
  if (!trimmed) return fallback;
  if (/^data:image\/(png|jpe?g|webp|svg\+xml|gif);base64,/i.test(trimmed)) {
    return trimmed;
  }
  if (/^(javascript|vbscript|data):/i.test(trimmed)) return '';
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
    return '';
  } catch {
    return '';
  }
}

export function derivePortalLabelFromUrl(url, fallback = BOM_PORTAL_LABEL) {
  const safe = normalizeBomUrl(url, '');
  if (!safe) return fallback;
  if (safe.startsWith('/')) return safe;
  try {
    const parsed = new URL(safe);
    return parsed.host;
  } catch {
    return fallback;
  }
}

export function buildBomPortalUrl(system = '', params = {}, basePortalUrl = BOM_PORTAL_URL) {
  const safeBase = normalizeBomUrl(basePortalUrl, BOM_PORTAL_URL) || BOM_PORTAL_URL;
  if (safeBase.startsWith('/')) {
    const search = new URLSearchParams();
    if (system) search.set('system', String(system).trim().toLowerCase());
    for (const [key, value] of Object.entries(params || {})) {
      if (value !== undefined && value !== null && value !== '') {
        search.set(key, String(value));
      }
    }
    const qs = search.toString();
    return qs ? `${safeBase}?${qs}` : safeBase;
  }

  const url = new URL(safeBase);
  if (system) {
    url.searchParams.set('system', String(system).trim().toLowerCase());
  }
  for (const [key, value] of Object.entries(params || {})) {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

export function resolveSolutionPortalUrl(solution, basePortalUrl = BOM_PORTAL_URL) {
  const custom = String(solution?.customLink ?? '').trim();
  if (custom) {
    const normalized = normalizeBomUrl(custom, '');
    if (normalized) return normalized;
  }
  return buildBomPortalUrl(solution?.id || '', {}, basePortalUrl);
}

export function validateBomConfig(draft = {}) {
  const errors = {};
  const portalUrl = normalizeBomUrl(draft.portalUrl, '');
  if (!portalUrl) {
    errors.portalUrl = 'Enter a valid website link (e.g. https://planec.bom.com.kh).';
  }
  const heroImage = normalizeBomImageUrl(draft.heroImage, '');
  if (!heroImage) {
    errors.heroImage = 'Provide a valid hero image URL or upload an image file.';
  }
  if (!String(draft.heroTitleEn ?? '').trim()) {
    errors.heroTitleEn = 'Hero headline is required.';
  }

  const solutionErrors = {};
  if (Array.isArray(draft.solutions)) {
    for (const sol of draft.solutions) {
      const err = {};
      if (!normalizeBomImageUrl(sol.image, '')) {
        err.image = 'Provide a valid image URL or upload an image.';
      }
      if (String(sol.customLink ?? '').trim() && !normalizeBomUrl(sol.customLink, '')) {
        err.customLink = 'Enter a valid http(s):// URL or leave blank to use main BOM link.';
      }
      if (Object.keys(err).length > 0) {
        solutionErrors[sol.id] = err;
      }
    }
  }
  if (Object.keys(solutionErrors).length > 0) {
    errors.solutions = solutionErrors;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

function clampInt(val, min, max) {
  const num = Number(val);
  if (!Number.isFinite(num)) return min;
  return Math.max(min, Math.min(max, Math.round(num)));
}

export function calculateQuickBomEstimate(input = {}) {
  const cameras = clampInt(input.cameras ?? 8, 0, 256);
  const networkPoints = clampInt(input.networkPoints ?? 24, 0, 500);
  const doors = clampInt(input.doors ?? 4, 0, 128);
  const fireDevices = clampInt(input.fireDevices ?? 20, 0, 500);

  const nvrChannels = cameras === 0 ? 0 : cameras <= 8 ? 8 : cameras <= 16 ? 16 : cameras <= 32 ? 32 : Math.ceil(cameras / 32) * 32;
  const patchPanels24P = Math.ceil((cameras + networkPoints) / 24);
  const cat6Boxes305m = Math.ceil(((cameras * 50 + networkPoints * 40) * 1.1) / 305);
  const accessControllers = doors === 0 ? 0 : Math.ceil(doors / 4);
  const fireCableRolls500m = fireDevices === 0 ? 0 : Math.ceil((fireDevices * 20 * 1.1) / 500);

  const rackUnitsNeeded =
    (nvrChannels > 0 ? Math.ceil(nvrChannels / 32) * 2 : 0) +
    patchPanels24P * 2 +
    Math.ceil((cameras + networkPoints) / 24) +
    (cameras + networkPoints > 0 ? 3 : 0);

  const recommendedRackU =
    rackUnitsNeeded === 0
      ? 0
      : rackUnitsNeeded <= 6
        ? 6
        : rackUnitsNeeded <= 9
          ? 9
          : rackUnitsNeeded <= 12
            ? 12
            : rackUnitsNeeded <= 18
              ? 18
              : rackUnitsNeeded <= 27
                ? 27
                : 42;

  return {
    cameras,
    networkPoints,
    doors,
    fireDevices,
    nvrChannels,
    patchPanels24P,
    cat6Boxes305m,
    accessControllers,
    fireCableRolls500m,
    recommendedRackU,
    totalEndpoints: cameras + networkPoints + doors + fireDevices,
  };
}
