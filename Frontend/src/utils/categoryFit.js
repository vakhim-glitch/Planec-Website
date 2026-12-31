import { slugifyCategory } from './pageCms.js';

export const CATEGORY_DEFAULT_PRODUCT_IMAGE = {
  'Structured Cabling Systems': '/assets/catalog/cabling.jpg',
  'Rack Cabinet': '/assets/catalog/rack.jpg',
  'Network Security & Access Control': '/assets/catalog/access-control.jpg',
  'Fire Alarm Systems': '/assets/catalog/cat-fire-alarm.jpg',
  'Professional Tools Tester': '/assets/catalog/tester.jpg',
  'Media Conversion': '/assets/catalog/media-converter.jpg',
  'Network Switches': '/assets/catalog/switch.jpg',
  'Industrial Switches': '/assets/catalog/cat-industrial.jpg',
  'Peripherals': '/assets/catalog/cat-peripherals.jpg',
};

export const CATEGORY_ALLOWED_PRODUCT_IMAGES = {
  'Structured Cabling Systems': ['/assets/catalog/cabling.jpg', '/assets/catalog/fiber.jpg'],
  'Rack Cabinet': ['/assets/catalog/rack.jpg'],
  'Network Security & Access Control': [
    '/assets/catalog/access-control.jpg',
    '/assets/catalog/security-cam.jpg',
    '/assets/aistudio/image_6425f8bc.png',
  ],
  'Fire Alarm Systems': ['/assets/catalog/cat-fire-alarm.jpg', '/assets/solutions/fire-alarm.jpg'],
  'Professional Tools Tester': ['/assets/catalog/tester.jpg'],
  'Media Conversion': ['/assets/catalog/media-converter.jpg'],
  'Network Switches': ['/assets/catalog/switch.jpg'],
  'Industrial Switches': ['/assets/catalog/cat-industrial.jpg'],
  'Peripherals': [
    '/assets/catalog/cat-peripherals.jpg',
    '/assets/catalog/wireless.jpg',
    '/assets/catalog/telephony.jpg',
  ],
};

const KNOWN_CATALOG_STOCK_IMAGES = new Set([
  '/assets/catalog/cabling.jpg',
  '/assets/catalog/fiber.jpg',
  '/assets/catalog/rack.jpg',
  '/assets/catalog/switch.jpg',
  '/assets/catalog/tester.jpg',
  '/assets/catalog/access-control.jpg',
  '/assets/catalog/security-cam.jpg',
  '/assets/catalog/media-converter.jpg',
  '/assets/catalog/wireless.jpg',
  '/assets/catalog/telephony.jpg',
  '/assets/catalog/cat-fire-alarm.jpg',
  '/assets/catalog/cat-peripherals.jpg',
  '/assets/catalog/cat-industrial.jpg',
]);

const CATEGORY_ALIAS_MAP = new Map([
  ['cabling', 'Structured Cabling Systems'],
  ['structured cabling', 'Structured Cabling Systems'],
  ['structured cabling systems', 'Structured Cabling Systems'],
  ['copper cabling', 'Structured Cabling Systems'],
  ['fiber cabling', 'Structured Cabling Systems'],
  ['rack', 'Rack Cabinet'],
  ['racks', 'Rack Cabinet'],
  ['rack cabinet', 'Rack Cabinet'],
  ['rack cabinets', 'Rack Cabinet'],
  ['network rack', 'Rack Cabinet'],
  ['network racks', 'Rack Cabinet'],
  ['network-rack', 'Rack Cabinet'],
  ['server rack', 'Rack Cabinet'],
  ['server racks', 'Rack Cabinet'],
  ['cabinet', 'Rack Cabinet'],
  ['cabinets', 'Rack Cabinet'],
  ['switch', 'Network Switches'],
  ['switches', 'Network Switches'],
  ['lan switch', 'Network Switches'],
  ['lan switches', 'Network Switches'],
  ['network switch', 'Network Switches'],
  ['network switches', 'Network Switches'],
  ['poe switch', 'Network Switches'],
  ['poe switches', 'Network Switches'],
  ['nms', 'Network Switches'],
  ['vpn', 'Network Switches'],
  ['network management', 'Network Switches'],
  ['tester', 'Professional Tools Tester'],
  ['testers', 'Professional Tools Tester'],
  ['tools', 'Professional Tools Tester'],
  ['tools tester', 'Professional Tools Tester'],
  ['professional tools', 'Professional Tools Tester'],
  ['professional tools tester', 'Professional Tools Tester'],
  ['security', 'Network Security & Access Control'],
  ['cctv', 'Network Security & Access Control'],
  ['surveillance', 'Network Security & Access Control'],
  ['access control', 'Network Security & Access Control'],
  ['network security', 'Network Security & Access Control'],
  ['network security & access control', 'Network Security & Access Control'],
  ['network security and access control', 'Network Security & Access Control'],
  ['media conversion', 'Media Conversion'],
  ['media converter', 'Media Conversion'],
  ['media converters', 'Media Conversion'],
  ['sfp', 'Media Conversion'],
  ['transceiver', 'Media Conversion'],
  ['fire', 'Fire Alarm Systems'],
  ['fire alarm', 'Fire Alarm Systems'],
  ['fire alarm systems', 'Fire Alarm Systems'],
  ['fire detection', 'Fire Alarm Systems'],
  ['life safety', 'Fire Alarm Systems'],
  ['vesda', 'Fire Alarm Systems'],
  ['simplex', 'Fire Alarm Systems'],
  ['nittan', 'Fire Alarm Systems'],
  ['industrial', 'Industrial Switches'],
  ['industrial switch', 'Industrial Switches'],
  ['industrial switches', 'Industrial Switches'],
  ['industrial networking', 'Industrial Switches'],
  ['industrial ethernet', 'Industrial Switches'],
  ['din-rail', 'Industrial Switches'],
  ['peripheral', 'Peripherals'],
  ['peripherals', 'Peripherals'],
  ['network peripherals', 'Peripherals'],
  ['kvm', 'Peripherals'],
  ['surge protector', 'Peripherals'],
  ['wireless', 'Peripherals'],
  ['wifi', 'Peripherals'],
  ['wi-fi', 'Peripherals'],
  ['wireless lan', 'Peripherals'],
  ['wlan', 'Peripherals'],
  ['voip', 'Peripherals'],
  ['telephony', 'Peripherals'],
  ['ip telephony', 'Peripherals'],
  ['ip phone', 'Peripherals'],
  ['pbx', 'Peripherals'],
]);

function normalizeText(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function buildProductSearchText(product) {
  return `${product?.partNumber || ''} ${product?.part_number || ''} ${product?.brand || ''} ${product?.brand_name || ''} ${product?.description || ''} ${product?.subCategory || ''} ${product?.sub_category || ''}`.toLowerCase();
}

export function inferCategoryFromProduct(product, categories = []) {
  const names = new Set((categories || []).map((c) => c?.name).filter(Boolean));
  const pick = (candidate) => {
    if (names.size === 0 || names.has(candidate)) return candidate;
    return null;
  };

  const text = buildProductSearchText(product);
  const sku = String(product?.partNumber || product?.part_number || '').trim().toLowerCase();

  // Order matters: more specific equipment types first
  if (
    /\b(fire alarm|smoke detector|smoke sensor|heat detector|heat sensor|vesda|truealarm|truealert|manual call point|pull station|horn.*strobe|simplex|nittan|facp)\b/.test(text) ||
    /^(4007|4100es|4098-|4099-|4090-|49vo-|49ao-|49av-|4901-|4906-|2099-|nf-cp|ev-p|ev-h)/.test(sku)
  ) {
    return pick('Fire Alarm Systems');
  }

  if (
    /\b(kvm switch|kvm console|poe\+?\s*(gigabit|ethernet)?\s*(injector|splitter|extender)|ultra poe\+\+.*injector|serial device server|surge protector|lightning arrester|din-rail.*power supply)\b/.test(text) ||
    /^(poe-163|poe-171|poe-172|poe-e201|kvm-|ikvm-|ics-|ela-|pwr-)/.test(sku)
  ) {
    return pick('Peripherals');
  }

  if (
    /\b(ip pbx|voip|sip phone|conference phone|ip phone|asterisk|fxo)\b/.test(text) ||
    /^(ipx-|vip-|icf-)/.test(sku)
  ) {
    return pick('Peripherals');
  }

  if (
    /\b(wi-?fi|wireless access point|ceiling-?mount.*ap|in-?wall.*ap|wireless.*router|802\.11(be|ax|ac|n))\b/.test(text) ||
    /^(wdap-|wdrt-|wnrt-)/.test(sku)
  ) {
    return pick('Peripherals');
  }

  if (
    /\b(industrial.*din-rail|industrial.*poe\+\+|industrial.*wall-?mount|industrial.*switch|industrial.*media converter|industrial.*5g|industrial.*cellular|modbus|erps ring)\b/.test(text) ||
    /^(igs-|isw-|igt-|igtp-|icg-|img-|wgs-)/.test(sku)
  ) {
    return pick('Industrial Switches');
  }

  if (
    /\b(wirexpert|netxpert|linkxpert|cablemaster|poe[\s-]*tester|certifier|qualifier|verification tester)\b/.test(text) ||
    /^(pd_cm|nx_xg|230001|23050|linkxpert|poe-tester|ps[\s_-]*cp15|install[\s_-]*acc)/.test(sku)
  ) {
    return pick('Professional Tools Tester');
  }

  if (
    /\b(nms|network management controller|vpn security|multi-wan vpn)\b/.test(text) ||
    /^(nms-|vr-|xvr-)/.test(sku)
  ) {
    return pick('Network Switches');
  }

  if (
    /\b(media converter|fiber converter|sfp\+?.*transceiver|mini[\s-]*gbic)\b/.test(text) ||
    /^(mtb-|mgb-|ft-|ftp-|gt-)/.test(sku)
  ) {
    return pick('Media Conversion');
  }

  if (
    /\b(nvr|dvr|hdvr|ip camera|dome.*camera|bullet.*camera|ptz|holis|fusionhub|entrapass|kantech|ioprox|iosmart|hid prox|door controller|mullion reader|card reader|proxcard|telephone entry|request to exit|kt-400|kt-1|kt-2|kt-4|sa-550|trex)\b/.test(text) ||
    /^(ica-|nvr-|hdvr-|cam-|e-spe|e-cor|kt-|tr16|sa-550|mfp-|p225|p10shl|hid-|ktes|trex|hrn-|ise-|isv-|se-p|hvm-|hsd-|hsc-)/.test(sku)
  ) {
    return pick('Network Security & Access Control');
  }

  if (
    /\b(wall-?mount.*rack|floor-?standing.*rack|open rack|open frame|server rack|rack cabinet|universal pdu|brush panel|cable manager|vertical cable management|shelf for depth|6u|9u|12u|18u|27u|42u)\b/.test(text) ||
    /^(wm6|or4|a36|a38|vcm-|pdu|shelf|bp-1u|cms-1u)/.test(sku)
  ) {
    return pick('Rack Cabinet');
  }

  if (
    /\b(layer 3|managed.*switch|unmanaged.*switch|desktop switch|poe\+?\s*(gigabit|ethernet)?\s*switch|stackable switch|gigabit ethernet switch)\b/.test(text) ||
    /^(sgs-|xgs-|gs-|fgsw-|gsw-|gsd-|fsd-|fgsd-)/.test(sku)
  ) {
    return pick('Network Switches');
  }

  if (
    /\b(cat\s?6a?|cat\s?5e|u\/utp|lszh|patch panel|patch cord|patch guide|faceplate|wallplate|coverplate|keystone|snap-in|splice|pigtail|fiber.*cable|ftth|om3|os2|rg\s?6|fire resistant|termination tool|adapter plate|enclosure)\b/.test(text)
  ) {
    return pick('Structured Cabling Systems');
  }

  return null;
}

export function resolveCategoryName(rawCategory, product = null, categories = []) {
  const list = Array.isArray(categories) ? categories.filter((c) => c && c.name) : [];
  if (list.length === 0) {
    return String(rawCategory || '').trim() || 'Structured Cabling Systems';
  }

  const clean = String(rawCategory || '').trim();
  const norm = normalizeText(clean);
  const slug = slugifyCategory(clean);

  // 1. Exact or case-insensitive name match against active categories
  const exact = list.find((c) => c.name === clean);
  if (exact) return exact.name;

  const ciMatch = list.find((c) => normalizeText(c.name) === norm);
  if (ciMatch) return ciMatch.name;

  // 2. Slug match against active categories
  if (slug) {
    const slugMatch = list.find((c) => c.slug === slug || slugifyCategory(c.name) === slug);
    if (slugMatch) return slugMatch.name;
  }

  // 3. Alias lookup mapped to active category
  const aliasTarget = CATEGORY_ALIAS_MAP.get(norm);
  if (aliasTarget) {
    const activeTarget = list.find((c) => c.name === aliasTarget);
    if (activeTarget) return activeTarget.name;
  }

  // 4. Infer from product hardware metadata
  if (product) {
    const inferred = inferCategoryFromProduct(product, list);
    if (inferred) return inferred;
  }

  // 5. Fallback to first active category (guarantees zero orphaned products)
  return list[0].name;
}

export function inferSubCategoryForProduct(product, categoryName, validSubcategories = []) {
  const allowed = Array.isArray(validSubcategories) ? validSubcategories.filter(Boolean) : [];
  const has = (name) => (allowed.length === 0 ? true : allowed.includes(name));
  const pick = (...candidates) => candidates.find((c) => c && has(c)) || allowed[0] || '';

  const text = buildProductSearchText(product);
  const sku = String(product?.partNumber || product?.part_number || '').trim().toLowerCase();

  switch (categoryName) {
    case 'Structured Cabling Systems':
      if (/\b(termination tool|turbotool|z-tool|crimp|punch|die set)\b/.test(text) || /^(n420\.567|pt-die)/.test(sku)) return pick('Tools & Termination');
      if (/\b(fire resistant|rg\s?6|coax)\b/.test(text)) return pick('Fire & Coax Cable');
      if (/\b(pigtail|fiber.*patch cord|slimflex|lc\/upc|dlc)\b/.test(text) || /^(n122\.|n123\.)/.test(sku)) return pick('Fiber Optic Patch Cords');
      if (/\b(faceplate|wallplate|coverplate|wall socket|splicing outlet|outlet|keystone|snap-in connector|z-plug|rj45.*plug|modular plug|strain-relief boot)\b/.test(text) || /^(u6-h02ns|p6u-)/.test(sku)) {
        return pick('Faceplates & Jacks');
      }
      if (/\b(splice|adapter plate|enclosure|splitter panel|lanmark-of.*patch panel|duplex lc.*adaptor)\b/.test(text) || /^n521\.60/.test(sku)) {
        return pick('Fiber Optic Accessories');
      }
      if (/\b(ftth|fiber.*cable|multimode|singlemode|om3|os2|lanmark-of.*tight|lanmark-of3|lanmark-of uc)\b/.test(text)) {
        return pick('Fiber Optic Cable');
      }
      if (/\b(patch panel|patch guide)\b/.test(text)) return pick('Patch Panels');
      if (/\b(patch cord|patchcord)\b/.test(text)) return pick('Patch Cords');
      return pick('Copper Cable');

    case 'Rack Cabinet':
      if (/\b(pdu|shelf|brush panel|cable manager|vertical cable management)\b/.test(text)) return pick('Rack Accessories');
      if (/\b(open rack|open frame)\b/.test(text)) return pick('Open Frame Racks');
      if (/\b(floor|27u|42u)\b/.test(text) && !/\b(open rack|vertical cable)\b/.test(text)) return pick('Floor-Standing Racks');
      if (/\b(6u|9u|12u|15u|18u|wall)\b/.test(text)) return pick('Wall-Mount Racks');
      return pick('Rack Accessories');

    case 'Network Switches':
      if (/\b(nms|500 nodes|network management)\b/.test(text) || /^nms-/.test(sku)) return pick('NMS Controllers');
      if (/\b(vpn|security gateway|multi-wan)\b/.test(text) || /^(vr-|xvr-)/.test(sku)) return pick('VPN Security Gateways');
      if (/\b(layer 3|stackable|qsfp28|core)\b/.test(text) || /^(sgs-|xgs-|gs-6311)/.test(sku)) return pick('Core L3 Switches');
      if (/\b(managed|manageable|snmp)\b/.test(text) && /\b(poe|802\.3at|802\.3af)\b/.test(text)) {
        return pick('Managed PoE+ Switches');
      }
      if (/\b(managed|manageable|snmp)\b/.test(text)) return pick('Managed Switches');
      if (/\b(poe|802\.3at|802\.3af)\b/.test(text)) return pick('Unmanaged PoE+ Switches');
      return pick('Unmanaged Desktop Switches');

    case 'Professional Tools Tester':
      if (/\b(poe.*tester)\b/.test(text) || /^poe-tester/.test(sku)) return pick('PoE Testers');
      if (/\b(wirexpert|certifier)\b/.test(text) || /^230/.test(sku)) return pick('Certified Tester (WireXpert MP)');
      if (/\b(netxpert|nx\s*xg|qualifier)\b/.test(text) || /^nx_xg/.test(sku)) return pick('Qualifier Tester (NetXpert)');
      if (/\b(cablemaster|cable master)\b/.test(text) || /^pd_cm/.test(sku)) return pick('Verification Tester (Cable Master)');
      if (/\b(linkxpert|install acc|226105)\b/.test(text) || /^(linkxpert|ps[\s_-]*cp15)/.test(sku)) return pick('Verification Tester (LinkXpert)');
      return pick('Verification Tester (Cable Master)');

    case 'Network Security & Access Control':
      if (/\b(hybrid.*dvr|hdvr)\b/.test(text) || /^hdvr-/.test(sku)) return pick('Hybrid DVR Recorders', 'IP NVR Recorders');
      if (/\b(ptz)\b/.test(text)) return pick('IP PTZ Cameras');
      if (/\b(fusionhub|vms|decoder|joystick|holis pro network controller)\b/.test(text) || /^(hvm-|hsd-|hsc-)/.test(sku)) {
        return pick('HOLIS Pro VMS Servers');
      }
      if (/\b(nvr|network video recorder)\b/.test(text) || /^(nvr-|hrn-)/.test(sku)) return pick('IP NVR Recorders');
      if (/\b(camera)\b/.test(text) || /^(ica-|cam-|ise-|isv-)/.test(sku)) return pick('IP Cameras');
      if (/\b(entrapass.*edition|usb key|software)\b/.test(text) && !/\b(telephone entry|go pass)\b/.test(text)) {
        return pick('Security Software');
      }
      if (/\b(telephone entry|request to exit|t\.rex)\b/.test(text) || /^(ktes|trex)/.test(sku)) {
        return pick('Telephone Entry & Exit');
      }
      if (/\b(proxcard|smart card|ioprox card|go pass|credentials)\b/.test(text) || /^(mfp-|p10shl|hid-c|e-cor-pass)/.test(sku)) {
        return pick('Proximity Cards');
      }
      if (/\b(reader|biometric|keypad|proxpoint)\b/.test(text) || /^(kt-mul|p225|hid-pp)/.test(sku)) {
        return pick('Biometric & Card Readers');
      }
      if (/\b(transformer|expansion module|input \/ output|spi cable|relay)\b/.test(text) || /^(tr16|kt-mod)/.test(sku)) {
        return pick('Expansion & Power Modules');
      }
      return pick('Door Controllers');

    case 'Media Conversion':
      if (/\b(10g|sfp\+)\b/.test(text) || /^mtb-/.test(sku)) return pick('SFP+ 10G Modules');
      if (/\b(gbic|sfp|transceiver)\b/.test(text) || /^mgb-/.test(sku)) return pick('SFP Transceivers');
      return pick('Gigabit Media Converters');

    case 'Fire Alarm Systems':
      if (/\b(vesda|aspirating|monitor module|interface module|iam|zam)\b/.test(text) || /^(4090-|4098-ves)/.test(sku)) {
        return pick('VESDA & Interface Modules');
      }
      if (/\b(horn|strobe|sounder|call point|pull station|notification)\b/.test(text) || /^(49vo-|49ao-|49av-|4901-|4906-|4099-|2099-)/.test(sku)) {
        return pick('Notification & Call Points');
      }
      if (/\b(smoke|heat|thermal|detector|sensor|mounting base|relay module)\b/.test(text) || /^(4098-|ev-p|ev-h)/.test(sku)) {
        return pick('Smoke & Heat Detectors');
      }
      return pick('Fire Alarm Control Panels');

    case 'Industrial Switches':
      if (/\b(wall-?mount)\b/.test(text) || /^wgs-/.test(sku)) {
        return pick('Industrial Wall-Mount Switches');
      }
      if (/\b(5g|4g|lte|cellular|modbus|iot gateway|automation gateway)\b/.test(text) || /^(icg-|img-)/.test(sku)) {
        return pick('Industrial Cellular & IoT Gateways');
      }
      if (/\b(media converter|fiber.*converter)\b/.test(text) || /^(igt-|igtp-)/.test(sku)) {
        return pick('Industrial Media Converters');
      }
      if (/\b(802\.3bt|ultra poe|poe\+\+|isw-)\b/.test(text) || /^(igs-10020|isw-)/.test(sku)) {
        return pick('Industrial PoE++ Switches');
      }
      return pick('Industrial DIN-Rail Switches');

    case 'Peripherals':
      if (/\b(pbx|asterisk|fxo)\b/.test(text) || /^ipx-/.test(sku)) return pick('IP PBX');
      if (/\b(voip|sip phone|conference phone|ip phone)\b/.test(text) || /^(vip-|icf-)/.test(sku)) return pick('VoIP Phones');
      if (/\b(in-?wall)\b/.test(text) || /^wdap-w/.test(sku)) return pick('In-Wall APs', 'Ceiling Mount APs');
      if (/\b(ceiling|access point)\b/.test(text) || /^wdap-c/.test(sku)) return pick('Ceiling Mount APs');
      if (/\b(wi-?fi\s*6|11ax|1800ax)\b/.test(text) && /\b(router)\b/.test(text)) return pick('WiFi 6 Routers', 'Wireless Routers');
      if (/\b(wireless.*router|wi-?fi.*router)\b/.test(text) || /^(wdrt-|wnrt-)/.test(sku)) return pick('Wireless Routers', 'WiFi 6 Routers');
      if (/\b(kvm|console)\b/.test(text) || /^(kvm-|ikvm-)/.test(sku)) return pick('KVM & Console Switches');
      if (/\b(serial|rs232|rs422|rs485|usb.*server)\b/.test(text) || /^ics-/.test(sku)) return pick('Serial & USB Device Servers');
      if (/\b(surge|lightning|power supply|pwr-)\b/.test(text) || /^(ela-|pwr-)/.test(sku)) return pick('Power & Surge Protection');
      return pick('PoE Injectors & Splitters');

    default:
      return allowed[0] || '';
  }
}

export function resolveSubCategory(rawSubCategory, product, categoryObj) {
  const validSubs = Array.isArray(categoryObj?.subcategories) ? categoryObj.subcategories.filter(Boolean) : [];
  const clean = String(rawSubCategory || '').trim();

  if (clean && validSubs.length > 0) {
    const exact = validSubs.find((s) => s === clean);
    if (exact) return exact;
    const ci = validSubs.find((s) => normalizeText(s) === normalizeText(clean));
    if (ci) return ci;
  }

  const inferred = inferSubCategoryForProduct(product, categoryObj?.name || '', validSubs);
  if (inferred) return inferred;
  return clean || validSubs[0] || '';
}

export function getDefaultProductImageForCategory(categoryName, product = null, categoryObj = null) {
  const text = buildProductSearchText(product);
  const sub = normalizeText(product?.subCategory || product?.sub_category || '');

  if (categoryName === 'Structured Cabling Systems') {
    if (
      sub.includes('fiber') ||
      /\b(fiber|ftth|om3|os2|singlemode|multimode|splice|pigtail|lanmark-of|lightverse)\b/.test(text)
    ) {
      return '/assets/catalog/fiber.jpg';
    }
    return '/assets/catalog/cabling.jpg';
  }

  if (categoryName === 'Network Security & Access Control') {
    if (
      sub.includes('camera') ||
      sub.includes('nvr') ||
      sub.includes('dvr') ||
      sub.includes('vms') ||
      /\b(camera|nvr|dvr|ptz|holis|fusionhub)\b/.test(text)
    ) {
      return '/assets/catalog/security-cam.jpg';
    }
    return '/assets/catalog/access-control.jpg';
  }

  if (categoryName === 'Peripherals') {
    if (
      sub.includes('voip') ||
      sub.includes('pbx') ||
      /\b(ip pbx|voip|sip phone|conference phone|ip phone|asterisk|fxo)\b/.test(text)
    ) {
      return '/assets/catalog/telephony.jpg';
    }
    if (
      sub.includes('ap') ||
      sub.includes('router') ||
      sub.includes('wifi') ||
      sub.includes('wireless') ||
      /\b(wi-?fi|wireless|access point|802\.11)\b/.test(text)
    ) {
      return '/assets/catalog/wireless.jpg';
    }
    return '/assets/catalog/cat-peripherals.jpg';
  }

  if (CATEGORY_DEFAULT_PRODUCT_IMAGE[categoryName]) {
    return CATEGORY_DEFAULT_PRODUCT_IMAGE[categoryName];
  }

  return categoryObj?.image || '/assets/catalog/cabling.jpg';
}

export function resolveProductImageForCategory(rawImage, categoryName, product = null, categoryObj = null) {
  const clean = String(rawImage || '').trim();
  if (!clean) {
    return getDefaultProductImageForCategory(categoryName, product, categoryObj);
  }

  // Keep custom uploaded images (data URLs, external URLs, or bespoke local product photos)
  if (!KNOWN_CATALOG_STOCK_IMAGES.has(clean)) {
    return clean;
  }

  // For built-in generic stock thumbnails, make sure the thumbnail actually matches the category!
  const allowed = CATEGORY_ALLOWED_PRODUCT_IMAGES[categoryName];
  if (Array.isArray(allowed) && allowed.length > 0 && !allowed.includes(clean)) {
    return getDefaultProductImageForCategory(categoryName, product, categoryObj);
  }

  return clean;
}

export function fitProductToCategories(product, categories = []) {
  if (!product || typeof product !== 'object') return product;
  const list = Array.isArray(categories) ? categories : [];
  const resolvedCategory = resolveCategoryName(product.category || product.category_name, product, list);
  const categoryObj = list.find((c) => c.name === resolvedCategory) || { name: resolvedCategory, subcategories: [] };
  const resolvedSubCategory = resolveSubCategory(
    product.subCategory || product.sub_category,
    product,
    categoryObj
  );
  const resolvedImage = resolveProductImageForCategory(
    product.image || product.image_url,
    resolvedCategory,
    { ...product, category: resolvedCategory, subCategory: resolvedSubCategory },
    categoryObj
  );

  if (
    product.category === resolvedCategory &&
    (product.subCategory || '') === resolvedSubCategory &&
    product.image === resolvedImage
  ) {
    return product;
  }

  return {
    ...product,
    category: resolvedCategory,
    subCategory: resolvedSubCategory,
    image: resolvedImage,
  };
}

export function fitCatalogProductsToCategories(products = [], categories = []) {
  return (Array.isArray(products) ? products : []).map((p) => fitProductToCategories(p, categories));
}

export function mergeCategorySubcategories(category, categoryProducts = []) {
  const listed = Array.isArray(category?.subcategories) ? category.subcategories.filter(Boolean) : [];
  const seen = new Set(listed);
  const merged = [...listed];
  for (const p of categoryProducts || []) {
    const sub = String(p?.subCategory || '').trim();
    if (sub && !seen.has(sub)) {
      seen.add(sub);
      merged.push(sub);
    }
  }
  return merged;
}

export function auditCatalogCategoryFit(products = [], categories = []) {
  const catMap = new Map((categories || []).map((c) => [c.name, c]));
  const orphanedProducts = [];
  const unlistedSubcategories = [];
  const imageMismatches = [];
  const emptySubcategories = [];

  const subCountByCat = new Map();
  for (const c of categories || []) {
    subCountByCat.set(c.name, new Map());
  }

  for (const p of products || []) {
    const cat = catMap.get(p.category);
    if (!cat) {
      orphanedProducts.push({ partNumber: p.partNumber, category: p.category });
      continue;
    }

    const validSubs = new Set(cat.subcategories || []);
    const sub = String(p.subCategory || '').trim();
    if (!sub || (validSubs.size > 0 && !validSubs.has(sub))) {
      unlistedSubcategories.push({
        partNumber: p.partNumber,
        category: p.category,
        subCategory: p.subCategory,
      });
    } else {
      const catSubs = subCountByCat.get(p.category);
      catSubs.set(sub, (catSubs.get(sub) || 0) + 1);
    }

    const allowedImages = CATEGORY_ALLOWED_PRODUCT_IMAGES[p.category];
    if (
      Array.isArray(allowedImages) &&
      KNOWN_CATALOG_STOCK_IMAGES.has(p.image) &&
      !allowedImages.includes(p.image)
    ) {
      imageMismatches.push({
        partNumber: p.partNumber,
        category: p.category,
        image: p.image,
        expected: allowedImages,
      });
    }
  }

  for (const c of categories || []) {
    const counts = subCountByCat.get(c.name) || new Map();
    for (const sub of c.subcategories || []) {
      if (!counts.get(sub)) {
        emptySubcategories.push({ category: c.name, subCategory: sub });
      }
    }
  }

  return {
    totalProducts: (products || []).length,
    totalCategories: (categories || []).length,
    orphanedProducts,
    unlistedSubcategories,
    imageMismatches,
    emptySubcategories,
    isClean:
      orphanedProducts.length === 0 &&
      unlistedSubcategories.length === 0 &&
      imageMismatches.length === 0 &&
      emptySubcategories.length === 0,
  };
}

const SLUG_ALIAS_MAP = {
  'copper-cabling': 'structured-cabling',
  'fiber-optics': 'structured-cabling',
  'fiber-cabling': 'structured-cabling',
  cabling: 'structured-cabling',
  'network-rack': 'rack-cabinet',
  'server-racks': 'rack-cabinet',
  'server-racks-enclosures': 'rack-cabinet',
  racks: 'rack-cabinet',
  'lan-switches': 'network-switches',
  'network-management': 'network-switches',
  switches: 'network-switches',
  'poe-switches': 'network-switches',
  nms: 'network-switches',
  testers: 'professional-tools',
  'cable-testers': 'professional-tools',
  'cctv-video-surveillance': 'access-control',
  cctv: 'access-control',
  security: 'access-control',
  'media-converters': 'media-conversion',
  'media-converters-sfp': 'media-conversion',
  'wireless-lan': 'peripherals',
  'wireless-solutions': 'peripherals',
  wireless: 'peripherals',
  wifi: 'peripherals',
  'ip-telephony': 'peripherals',
  'voip-pbx-telephony': 'peripherals',
  telephony: 'peripherals',
  voip: 'peripherals',
  'network-peripherals': 'peripherals',
  'fire-alarm-systems': 'fire-alarm',
  'fire-detection': 'fire-alarm',
  'fire-safety': 'fire-alarm',
  industrial: 'industrial-switches',
  'industrial-networking': 'industrial-switches',
  'industrial-ethernet': 'industrial-switches',
};

/**
 * Resolves a route slug to its matching category object, supporting exact slugs,
 * normalized slug aliases, and category alias names. Returns null if unknown.
 */
export function resolveCategoryBySlug(categories = [], rawSlug = '') {
  const list = Array.isArray(categories) ? categories : [];
  const clean = String(rawSlug || '').trim().toLowerCase();
  if (!clean) return null;

  const exact = list.find((c) => String(c?.slug || '').trim().toLowerCase() === clean);
  if (exact) return exact;

  const aliasedSlug = SLUG_ALIAS_MAP[clean];
  if (aliasedSlug) {
    const matched = list.find((c) => String(c?.slug || '').trim().toLowerCase() === aliasedSlug);
    if (matched) return matched;
  }

  const normalizedName = CATEGORY_ALIAS_MAP.get(clean.replace(/-/g, ' '));
  if (normalizedName) {
    const matched = list.find((c) => c?.name === normalizedName);
    if (matched) return matched;
  }

  return null;
}

