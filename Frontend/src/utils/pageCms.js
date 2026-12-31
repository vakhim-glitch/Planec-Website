/**
 * Pure Page CMS data defaults, normalization, validation, and list helpers
 * powering the Website Pages Dashboard for:
 *   - Home (Hero Slides + "Our Product" section + Categories Hub)
 *   - Products (Hero Banner + synced Categories Hub connected to Home)
 *   - Partnership (Hero Banner + Welcome/Form Copy + Authorized Partners CRUD)
 *   - Solutions (Hero Banner + Section Titles/Text + Solutions CRUD)
 *   - About Us (Hero Banner + Overview Image/Text + Milestones/Values/Strengths CRUD)
 */

export const HOME_CMS_STORAGE_KEY = 'planec_home_cms_v1';
export const CATEGORIES_CMS_STORAGE_KEY = 'planec_categories_cms_v1';
export const PAGE_BANNERS_CMS_STORAGE_KEY = 'planec_page_banners_cms_v1';
export const PARTNERSHIP_PAGE_COPY_KEY = 'planec_partnership_page_copy_v1';
export const SOLUTIONS_PAGE_COPY_KEY = 'planec_solutions_page_copy_v1';
export const ABOUT_SECTION_COPY_KEY = 'planec_about_section_copy_v1';

export const CMS_IMAGE_PRESETS = [
  { label: 'Home Banner — Structured Cabling', url: '/assets/aistudio/image_6ca4de5a.png' },
  { label: 'Home Banner — Video Surveillance', url: '/assets/aistudio/image_5bba3283.png' },
  { label: 'Home Banner — IT Networking', url: '/assets/aistudio/image_3eedd798.png' },
  { label: 'Home Banner — Fire Alarm', url: '/assets/aistudio/image_f48fb605.png' },
  { label: 'Home Banner — Network Tester', url: '/assets/aistudio/image_35673cd0.png' },
  { label: 'Products Hero Banner', url: '/assets/banners/page-banner-products.png' },
  { label: 'Partnership Hero Banner', url: '/assets/aistudio/image_65f77324.png' },
  { label: 'Solutions Hero Banner', url: '/assets/banners/page-banner-solutions.png' },
  { label: 'About Us Hero Banner', url: '/assets/banners/page-banner-about-us.png' },
  { label: 'Category — Structured Cabling', url: '/assets/catalog/cabling.jpg' },
  { label: 'Category — Rack Cabinet', url: '/assets/catalog/rack.jpg' },
  { label: 'Category — Network Switches', url: '/assets/catalog/switch.jpg' },
  { label: 'Category — Professional Tools Tester', url: '/assets/catalog/tester.jpg' },
  { label: 'Category — Security & Access Control', url: '/assets/catalog/security-cam.jpg' },
  { label: 'Category — Media Conversion', url: '/assets/catalog/media-converter.jpg' },
  { label: 'Category — Peripherals (Wireless LAN)', url: '/assets/catalog/wireless.jpg' },
  { label: 'Category — Peripherals (IP Telephony)', url: '/assets/catalog/telephony.jpg' },
  { label: 'Category — Optical Fiber', url: '/assets/catalog/fiber.jpg' },
  { label: 'Category — Fire Alarm Systems', url: '/assets/catalog/cat-fire-alarm.jpg' },
  { label: 'Category — Peripherals', url: '/assets/catalog/cat-peripherals.jpg' },
  { label: 'Category — Industrial Switches', url: '/assets/catalog/cat-industrial.jpg' },
  { label: 'Solutions — Data Center', url: '/assets/solutions/data-center-cover.jpg' },
  { label: 'Solutions — Building Infrastructure', url: '/assets/solutions/building-cover.jpg' },
  { label: 'Solutions — Factory Network', url: '/assets/solutions/factory-cover.jpg' },
  { label: 'About Us — Office & Engineering', url: '/assets/about/about-office.jpg' },
];

export const DEFAULT_HOME_HERO_SLIDES = [
  {
    id: 'structured-cabling-system',
    brandPrimary: 'SIEMON',
    brandSecondary: 'Nexans',
    brandSubLabel: 'DATA & NETWORK SOLUTIONS',
    title: 'Structured Cabling System',
    titleKh: 'ប្រព័ន្ធខ្សែកាបរចនាសម្ព័ន្ធ',
    subtitle: 'Reliable data infrastructure',
    subtitleKh: 'ហេដ្ឋារចនាសម្ព័ន្ធទិន្នន័យដែលអាចទុកចិត្តបាន',
    ctaLabel: 'Learn more',
    ctaLabelKh: 'ស្វែងយល់បន្ថែម',
    ctaPath: '/shop?category=Structured%20Cabling%20Systems',
    ctaBox: { left: '4.0%', top: '63.7%', width: '13.4%', height: '13.7%' },
    mobileFraming: { objectPosition: '99% 50%', scale: 1.48, origin: 'center center' },
    image: '/assets/aistudio/image_6ca4de5a.png',
    alt: 'SIEMON | Nexans Structured Cabling System — Reliable data infrastructure',
    isCustomTextOverlay: false,
  },
  {
    id: 'video-surveillance',
    brandPrimary: 'tyco',
    brandSecondary: 'ILLUSTRA',
    brandSubLabel: 'ENTERPRISE SECURITY',
    title: 'Video Surveillance',
    titleKh: 'ប្រព័ន្ធកាមេរ៉ាសុវត្ថិភាព',
    subtitle: 'Clear visibility across your site',
    subtitleKh: 'ការត្រួតពិនិត្យច្បាស់លាស់គ្រប់ទីតាំងរបស់អ្នក',
    ctaLabel: 'Explore solutions',
    ctaLabelKh: 'ស្វែងយល់ដំណោះស្រាយ',
    ctaPath: '/shop?category=Network%20Security%20%26%20Access%20Control',
    ctaBox: { left: '6.5%', top: '71.6%', width: '16.5%', height: '16.0%' },
    mobileFraming: { objectPosition: '91% 50%', scale: 1, origin: 'center center' },
    image: '/assets/aistudio/image_5bba3283.png',
    alt: 'tyco | ILLUSTRA Video Surveillance — Clear visibility across your site',
    isCustomTextOverlay: false,
  },
  {
    id: 'it-networking-system',
    brandPrimary: 'PLANET',
    brandSecondary: 'Networking',
    brandSubLabel: 'COMMUNICATION INFRASTRUCTURE',
    title: 'IT Networking System',
    titleKh: 'ប្រព័ន្ធបណ្តាញព័ត៌មានវិទ្យា',
    subtitle: 'Powering the digital enterprise',
    subtitleKh: 'ជំរុញថាមពលដល់សហគ្រាសឌីជីថល',
    ctaLabel: 'Explore solutions',
    ctaLabelKh: 'ស្វែងយល់ដំណោះស្រាយ',
    ctaPath: '/shop?category=Network%20Switches',
    ctaBox: { left: '4.6%', top: '71.0%', width: '16.5%', height: '15.8%' },
    mobileFraming: { objectPosition: '89% 50%', scale: 1, origin: 'center center' },
    image: '/assets/aistudio/image_3eedd798.png',
    alt: 'PLANET IT Networking System — Powering the digital enterprise',
    isCustomTextOverlay: false,
  },
  {
    id: 'fire-alarm-system',
    brandPrimary: 'Simplex',
    brandSecondary: 'Johnson Controls',
    brandSubLabel: 'INTELLIGENT LIFE SAFETY',
    title: 'Fire Alarm System',
    titleKh: 'ប្រព័ន្ធសញ្ញាអគ្គិភ័យ',
    subtitle: 'Intelligent life safety solutions',
    subtitleKh: 'ដំណោះស្រាយសុវត្ថិភាពអាយុជីវិតឆ្លាតវៃ',
    ctaLabel: 'Explore solutions',
    ctaLabelKh: 'ស្វែងយល់ដំណោះស្រាយ',
    ctaPath: '/products/fire-alarm',
    ctaBox: { left: '6.5%', top: '71.6%', width: '16.5%', height: '15.8%' },
    mobileFraming: { objectPosition: '81.5% 50%', scale: 1, origin: 'center center' },
    image: '/assets/aistudio/image_f48fb605.png',
    alt: 'Simplex Fire Alarm System — Intelligent life safety solutions',
    isCustomTextOverlay: false,
  },
  {
    id: 'professional-network-tester',
    brandPrimary: 'softing',
    brandSecondary: 'LinkXpert',
    brandSubLabel: 'CABLE DIAGNOSTICS',
    title: 'Professional Network Tester',
    titleKh: 'ឧបករណ៍វាស់ស្ទង់បណ្តាញវិជ្ជាជីវៈ',
    subtitle: 'Cable certification and verification',
    subtitleKh: 'ការបញ្ជាក់ស្តង់ដារ និងផ្ទៀងផ្ទាត់ខ្សែកាប',
    ctaLabel: 'Learn more',
    ctaLabelKh: 'ស្វែងយល់បន្ថែម',
    ctaPath: '/shop?category=Professional%20Tools%20Tester',
    ctaBox: { left: '5.7%', top: '64.4%', width: '12.5%', height: '15.4%' },
    mobileFraming: { objectPosition: '100% 50%', scale: 1.14, origin: 'right center' },
    image: '/assets/aistudio/image_35673cd0.png',
    alt: 'Softing Professional Network Tester — Cable certification and verification',
    isCustomTextOverlay: false,
  },
];

export const DEFAULT_HOME_SECTION_COPY = {
  badgeEn: 'Full Portfolio',
  badgeKh: 'បញ្ជីផលិតផលសរុប',
  titleEn: 'Our Product',
  titleKh: 'ផលិតផលរបស់យើង',
  subtitleEn:
    'High-performance network hardware, passive cabling components, and security systems backed by official warranties.',
  subtitleKh:
    'ឧបករណ៍បណ្តាញគុណភាពខ្ពស់ គ្រឿងបន្លាស់ខ្សែកាប និងប្រព័ន្ធសុវត្ថិភាព ដែលមានការធានាផ្លូវការ។',
  exploreLabelEn: 'Explore Categories Hub',
  exploreLabelKh: 'ស្វែងយល់ពីប្រភេទផលិតផល',
};

export const DEFAULT_PARTNERSHIP_PAGE_COPY = {
  welcomeTitleEn: 'Welcome to PLANEC Partnership',
  welcomeTitleKh: 'សូមស្វាគមន៍មកកាន់ការចាប់ដៃគូសហការជាមួយ PLANEC',
  welcomeSubtitleEn:
    'Join our authorized reseller and system integrator network in Cambodia to grow your business with official enterprise ICT solutions.',
  welcomeSubtitleKh:
    'ចូលរួមជាមួយបណ្តាញដៃគូចែកចាយ និងអ្នកដំឡើងប្រព័ន្ធផ្លូវការរបស់ PLANEC នៅកម្ពុជា ដើម្បីពង្រីកអាជីវកម្មរបស់លោកអ្នកជាមួយដំណោះស្រាយ ICT កម្រិតសហគ្រាស។',
  cardTitleEn: 'Become a Partner',
  cardTitleKh: 'ក្លាយជាដៃគូសហការ',
  cardSubtitleEn:
    'Complete this application to unlock B2B reseller pricing, project registration protection, and official technical support.',
  cardSubtitleKh:
    'សូមបំពេញពាក្យស្នើសុំនេះដើម្បីទទួលបានតម្លៃដៃគូ B2B ការការពារគម្រោង និងការគាំទ្របច្ចេកទេសផ្លូវការ។',
  shortcutLabelEn: 'Become a Partner',
  shortcutLabelKh: 'ក្លាយជាដៃគូសហការ',
};

export const DEFAULT_SOLUTIONS_PAGE_COPY = {
  eyebrowEn: 'Core Infrastructure Domains',
  eyebrowKh: 'ប្រភេទដំណោះស្រាយហេដ្ឋារចនាសម្ព័ន្ធស្នូល',
  titleEn: 'Enterprise Technology Solutions',
  titleKh: 'ដំណោះស្រាយបច្ចេកវិទ្យាសហគ្រាស PLANEC',
  subtitleEn:
    'Structured ICT, data center, ELV security, fire safety, and industrial networking infrastructure backed by official manufacturer partnerships in Cambodia.',
  subtitleKh:
    'ដំណោះស្រាយហេដ្ឋារចនាសម្ព័ន្ធ ICT មជ្ឈមណ្ឌលទិន្នន័យ សុវត្ថិភាព ELV អគ្គិភ័យ និងបណ្តាញឧស្សាហកម្ម ដោយមានការគាំទ្រពីដៃគូម៉ាកអន្តរជាតិផ្លូវការនៅកម្ពុជា។',
  capabilitiesTitleEn: 'Core Technology Capabilities',
  capabilitiesTitleKh: 'សមត្ថភាពបច្ចេកវិទ្យាស្នូលរបស់ PLANEC',
  processTitleEn: 'How PLANEC Supports Your Project',
  processTitleKh: 'របៀបដែល PLANEC គាំទ្រគម្រោងរបស់អ្នក',
  ctaTitleEn: 'Planning an Enterprise IT, Building, or Factory Project?',
  ctaTitleKh: 'កំពុងរៀបចំគម្រោង IT សហគ្រាស អគារ ឬរោងចក្រមែនទេ?',
  ctaDescriptionEn:
    'Share your bill of materials, floor plan scope, or system requirements. Our Phnom Penh engineering sales desk will prepare a verified quotation and technical documentation.',
  ctaDescriptionKh:
    'ផ្ញើបញ្ជីសម្ភារៈ BOM ឬតម្រូវការប្រព័ន្ធរបស់អ្នកមកយើង។ ក្រុមការងារវិស្វកម្មលក់នៅភ្នំពេញនឹងរៀបចំសម្រង់តម្លៃផ្លូវការ និងឯកសារបច្ចេកទេសជូនអ្នក។',
};

export const DEFAULT_ABOUT_SECTION_COPY = {
  storyTitleEn: 'Building Reliable Infrastructure Since 2016',
  storyTitleKh: 'ការកសាងហេដ្ឋារចនាសម្ព័ន្ធគួរឱ្យទុកចិត្តតាំងពីឆ្នាំ ២០១៦',
  storySubtitleEn:
    'From our foundation in Phnom Penh to serving Data Center, Commercial Building, and Factory environments across Cambodia, our focus remains steady: genuine products, practical technical guidance, and dependable service.',
  storySubtitleKh:
    'ចាប់តាំងពីការបង្កើតនៅភ្នំពេញ រហូតដល់ការបម្រើមជ្ឈមណ្ឌលទិន្នន័យ អគារពាណិជ្ជកម្ម និងរោងចក្រទូទាំងប្រទេសកម្ពុជា។',
  valuesTitleEn: 'The Values That Guide Us',
  valuesTitleKh: 'គុណតម្លៃដែលដឹកនាំយើង',
  strengthsTitleEn: 'Strengths That Drive Our Business',
  strengthsTitleKh: 'ចំណុចខ្លាំងដែលជំរុញអាជីវកម្មរបស់យើង',
};

export function slugifyCategory(input) {
  return String(input || '')
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'custom-category';
}

export function isSafeCmsImageUrl(value) {
  const raw = String(value || '').trim();
  if (!raw) return false;
  if (/^(javascript|vbscript):/i.test(raw)) return false;
  if (raw.startsWith('data:')) {
    return /^data:image\/(png|jpe?g|webp|gif|svg\+xml);base64,/i.test(raw);
  }
  if (raw.startsWith('/')) return !raw.startsWith('//');
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isSafeInternalOrWebPath(value) {
  const raw = String(value || '').trim();
  if (!raw) return true;
  if (/^(javascript|vbscript|data):/i.test(raw)) return false;
  if (raw.startsWith('/') || raw.startsWith('#')) return !raw.startsWith('//');
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function normalizeHomeSlide(raw, index = 0) {
  const s = raw || {};
  const title = String(s.title || '').trim() || `Featured Banner ${index + 1}`;
  const image = isSafeCmsImageUrl(s.image) ? String(s.image).trim() : '/assets/aistudio/image_6ca4de5a.png';
  const ctaPath = isSafeInternalOrWebPath(s.ctaPath) && String(s.ctaPath || '').trim()
    ? String(s.ctaPath).trim()
    : '/products';

  return {
    id: String(s.id || '').trim() || `slide-${slugifyCategory(title)}-${index + 1}`,
    brandPrimary: String(s.brandPrimary || 'PLANEC').trim(),
    brandSecondary: String(s.brandSecondary || 'Solutions').trim(),
    brandSubLabel: String(s.brandSubLabel || 'ENTERPRISE INFRASTRUCTURE').trim(),
    title,
    titleKh: String(s.titleKh || title).trim(),
    subtitle: String(s.subtitle || '').trim(),
    subtitleKh: String(s.subtitleKh || s.subtitle || '').trim(),
    ctaLabel: String(s.ctaLabel || 'Learn more').trim(),
    ctaLabelKh: String(s.ctaLabelKh || 'ស្វែងយល់បន្ថែម').trim(),
    ctaPath,
    ctaBox: s.ctaBox || { left: '5.0%', top: '70.0%', width: '16.5%', height: '15.5%' },
    mobileFraming: s.mobileFraming || { objectPosition: '50% 50%', scale: 1, origin: 'center center' },
    image,
    alt: String(s.alt || `${title}${s.subtitle ? ` — ${s.subtitle}` : ''}`).trim(),
    isCustomTextOverlay: Boolean(s.isCustomTextOverlay),
  };
}

export function validateHomeSlide(slide) {
  const errors = {};
  if (!String(slide?.title || '').trim()) {
    errors.title = 'Banner title is required.';
  }
  if (!isSafeCmsImageUrl(slide?.image)) {
    errors.image = 'Please provide a valid image file, /assets/... path, or https:// image URL.';
  }
  if (!isSafeInternalOrWebPath(slide?.ctaPath)) {
    errors.ctaPath = 'CTA link must be a relative path (e.g. /products) or https:// URL.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function normalizeCategoryItem(raw, index = 0) {
  const c = raw || {};
  const name = String(c.name || '').trim() || `Category ${index + 1}`;
  const slug = slugifyCategory(c.slug || name);
  const image = isSafeCmsImageUrl(c.image) ? String(c.image).trim() : '/assets/catalog/cabling.jpg';
  const subcategories = Array.isArray(c.subcategories)
    ? c.subcategories.map((s) => String(s || '').trim()).filter(Boolean)
    : String(c.subcategories || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

  return {
    slug,
    name,
    nameKh: String(c.nameKh || '').trim(),
    shortDesc: String(c.shortDesc || '').trim() || 'Enterprise ICT infrastructure hardware and genuine accessories.',
    shortDescKh: String(c.shortDescKh || '').trim(),
    image,
    subcategories,
  };
}

export function validateCategoryItem(cat) {
  const errors = {};
  if (!String(cat?.name || '').trim()) {
    errors.name = 'Product category title is required.';
  }
  if (!String(cat?.shortDesc || '').trim()) {
    errors.shortDesc = 'Short description is required.';
  }
  if (!isSafeCmsImageUrl(cat?.image)) {
    errors.image = 'Please upload a photo or enter a valid /assets/... or https:// image URL.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validatePartnerCmsItem(partner) {
  const errors = {};
  if (!String(partner?.name || '').trim()) {
    errors.name = 'Partner title / brand name is required.';
  }
  const website = String(partner?.website || '').trim();
  if (website && !isSafeInternalOrWebPath(website)) {
    errors.website = 'Website link must be a valid https:// URL or relative path.';
  }
  const logo = String(partner?.logo || '').trim();
  if (logo && !isSafeCmsImageUrl(logo)) {
    errors.logo = 'Logo image must be an uploaded photo, /assets/... path, or https:// URL.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function upsertByKey(list, item, keyField = 'id') {
  const keyVal = String(item[keyField] || '').trim();
  const idx = list.findIndex((entry) => String(entry[keyField]) === keyVal);
  if (idx >= 0) {
    const next = [...list];
    next.splice(idx, 1, item);
    return next;
  }
  return [...list, item];
}

export function removeByKey(list, keyValue, keyField = 'id') {
  return list.filter((entry) => String(entry[keyField]) !== String(keyValue));
}

export function moveListItem(list, index, direction) {
  const target = direction === 'up' ? index - 1 : index + 1;
  if (index < 0 || index >= list.length || target < 0 || target >= list.length) {
    return list;
  }
  const next = [...list];
  const [item] = next.splice(index, 1);
  next.splice(target, 0, item);
  return next;
}

export function applyBannerOverride(baseSlides, override) {
  const base = Array.isArray(baseSlides) ? baseSlides : [];
  if (!override || base.length === 0) return base;
  const first = base[0];
  const nextImage = isSafeCmsImageUrl(override.image) ? String(override.image).trim() : first.image;
  const updatedFirst = {
    ...first,
    eyebrow: override.eyebrow !== undefined && override.eyebrow !== '' ? override.eyebrow : first.eyebrow,
    eyebrowKh: override.eyebrowKh !== undefined && override.eyebrowKh !== '' ? override.eyebrowKh : first.eyebrowKh,
    headlineLine1:
      override.headlineLine1 !== undefined && override.headlineLine1 !== ''
        ? override.headlineLine1
        : first.headlineLine1,
    headlineLine1Kh:
      override.headlineLine1Kh !== undefined && override.headlineLine1Kh !== ''
        ? override.headlineLine1Kh
        : first.headlineLine1Kh,
    headlineLine2:
      override.headlineLine2 !== undefined ? override.headlineLine2 : first.headlineLine2,
    headlineLine2Kh:
      override.headlineLine2Kh !== undefined ? override.headlineLine2Kh : first.headlineLine2Kh,
    subtitle: override.subtitle !== undefined && override.subtitle !== '' ? override.subtitle : first.subtitle,
    subtitleKh: override.subtitleKh !== undefined && override.subtitleKh !== '' ? override.subtitleKh : first.subtitleKh,
    title:
      override.headlineLine1 && override.headlineLine2
        ? `${override.headlineLine1} ${override.headlineLine2}`.trim()
        : override.headlineLine1 || first.title,
    image: nextImage,
    ctaLabel: override.ctaLabel !== undefined && override.ctaLabel !== '' ? override.ctaLabel : first.ctaLabel,
    ctaLabelKh: override.ctaLabelKh !== undefined && override.ctaLabelKh !== '' ? override.ctaLabelKh : first.ctaLabelKh,
    ctaTo:
      override.ctaTo && isSafeInternalOrWebPath(override.ctaTo) ? override.ctaTo : first.ctaTo,
    isCustomTextOverlay: Boolean(override.isCustomTextOverlay),
  };
  return [updatedFirst, ...base.slice(1)];
}

export function compressUploadedImage(file, maxWidth = 1400) {
  return new Promise((resolve, reject) => {
    const allowed = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
    if (!file || !allowed.includes(file.type)) {
      reject(new Error('Unsupported file type. Please upload PNG, JPG, WEBP, or SVG.'));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      reject(new Error('Image file must be 5 MB or smaller.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const rawDataUrl = String(reader.result || '');
      if (file.type === 'image/svg+xml' || rawDataUrl.length <= 220000) {
        resolve(rawDataUrl);
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(rawDataUrl);
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}
