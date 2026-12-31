export const LANGUAGE_STORAGE_KEY = 'planec_language_v1';

export function tx(language, en, kh) {
  return language === 'KH' ? kh : en;
}

const CATEGORY_KH = {
  'Structured Cabling Systems': 'ប្រព័ន្ធខ្សែកាបរចនាសម្ព័ន្ធ',
  'Rack Cabinet': 'ទូដាក់ឧបករណ៍បណ្តាញ (Rack Cabinet)',
  'Network Rack': 'ទូដាក់ឧបករណ៍បណ្តាញ (Rack)',
  'Network Security & Access Control': 'សុវត្ថិភាពបណ្តាញ & គ្រប់គ្រងច្រកចូល',
  'Fire Alarm Systems': 'ប្រព័ន្ធប្រកាសអាសន្នអគ្គិភ័យ',
  'Fire Alarm': 'ប្រព័ន្ធប្រកាសអាសន្នអគ្គិភ័យ',
  'Professional Tools Tester': 'ឧបករណ៍ធ្វើតេស្ត & ជាងជំនាញ',
  'Media Conversion': 'ឧបករណ៍បម្លែងសញ្ញាអុបទិក',
  'Network Switches': 'ស្វីតបណ្តាញ & គ្រប់គ្រងបណ្តាញ',
  'LAN Switches': 'ស្វីតបណ្តាញ LAN',
  'Network Management': 'កម្មវិធីគ្រប់គ្រងបណ្តាញ',
  'Industrial Switches': 'ស្វីតបណ្តាញឧស្សាហកម្ម',
  'Industrial': 'បណ្តាញឧស្សាហកម្ម',
  'Peripherals': 'គ្រឿងបរិក្ខារបន្ថែម Wi-Fi & VoIP',
  'Wireless LAN': 'បណ្តាញឥតខ្សែ Wi-Fi',
  'IP Telephony': 'ទូរស័ព្ទ IP (VoIP)',
};

export function translateCategory(category, language) {
  if (language !== 'KH') return category;
  return CATEGORY_KH[category] || category;
}

const UNIT_KH = {
  Box: 'ប្រអប់',
  pcs: 'គ្រឿង',
  reel: 'រ៉ូឡូ',
  Meter: 'ម៉ែត្រ',
  set: 'ឈុត',
  Roll: 'រមៀល',
  lic: 'អាជ្ញាប័ណ្ណ',
  bag: 'ថង់',
  Bag: 'ថង់',
  Unit: 'គ្រឿង',
};

export function translateUnit(unit, language) {
  if (language !== 'KH') return unit;
  return UNIT_KH[unit] || unit;
}

const STATUS_KH = {
  Pending: { label: 'កំពុងរង់ចាំ', description: 'កំពុងរង់ចាំក្រុមការងារ PLANEC ពិនិត្យ។' },
  Reviewing: { label: 'កំពុងពិនិត្យ', description: 'វិស្វករផ្នែកលក់ PLANEC កំពុងពិនិត្យសំណើរបស់អ្នក។' },
  Quoted: { label: 'បានចេញសម្រង់តម្លៃ', description: 'PLANEC បានរៀបចំ និងផ្ញើសម្រង់តម្លៃផ្លូវការរួចរាល់។' },
  Approved: { label: 'បានអនុម័ត', description: 'អតិថិជនបានយល់ព្រមទទួលយកសម្រង់តម្លៃនេះ។' },
  Rejected: { label: 'បានបដិសេធ', description: 'សម្រង់តម្លៃនេះត្រូវបានបដិសេធ។' },
  Completed: { label: 'បានបញ្ចប់', description: 'ការបញ្ជាទិញត្រូវបានបញ្ចប់ និងប្រគល់ទំនិញរួចរាល់។' },
};

export function translateQuotationStatus(status, language) {
  if (language !== 'KH') return status;
  return STATUS_KH[status]?.label || status;
}

export function translateQuotationStatusDesc(status, language) {
  if (language !== 'KH') {
    const enDesc = {
      Pending: 'Waiting for PLANEC team review.',
      Reviewing: 'PLANEC is reviewing the request.',
      Quoted: 'PLANEC has prepared and sent the quotation.',
      Approved: 'Customer has accepted the quotation.',
      Rejected: 'Quotation has been declined.',
      Completed: 'Order has been completed.',
    };
    return enDesc[status] || '';
  }
  return STATUS_KH[status]?.description || '';
}

export function translateAvailability(availability, language) {
  if (!availability) return language === 'KH' ? 'មានក្នុងស្តុក' : 'In Stock';
  if (language !== 'KH') return availability;
  const trimmed = String(availability).trim();
  if (/^in stock \(phnom penh\)$/i.test(trimmed)) return 'មានក្នុងស្តុក (ភ្នំពេញ)';
  if (/^in stock$/i.test(trimmed)) return 'មានក្នុងស្តុក';
  if (/^last stock$/i.test(trimmed)) return 'នៅសល់ស្តុកចុងក្រោយ';
  if (/^demo unit$/i.test(trimmed)) return 'ឧបករណ៍តាំងបង្ហាញ (Demo)';
  if (/^promo price$/i.test(trimmed)) return 'តម្លៃប្រូម៉ូសិន';
  if (/^wait for update$/i.test(trimmed)) return 'រង់ចាំការធ្វើបច្ចុប្បន្នភាព';
  if (/^by order/i.test(trimmed)) return 'បញ្ជាទិញតាមការកុម្ម៉ង់';
  return availability;
}

const ROLE_KH = {
  admin: 'អ្នកគ្រប់គ្រងប្រព័ន្ធ (Admin)',
  sales: 'បុគ្គលិកផ្នែកលក់ (Sales)',
  accountant: 'គណនេយ្យករ (Accountant)',
  customer: 'អតិថិជន B2B / ទូទៅ',
};

export function translateRole(role, language) {
  if (language !== 'KH') {
    const ROLE_EN = {
      admin: 'Administrator',
      sales: 'Staff Sales',
      accountant: 'Accountant',
      customer: 'Customer (B2B)',
    };
    return ROLE_EN[role] || role;
  }
  return ROLE_KH[role] || role;
}

const CATEGORY_DESC_KH = {
  'Structured Cabling Systems': 'ប្រព័ន្ធខ្សែកាបស្ពាន់ Cat6/6A និងខ្សែអុបទិក OM3/OS2 ពេញលេញពីម៉ាក Nexans, Siemon & LINK។',
  'Rack Cabinet': 'ទូដាក់ឧបករណ៍ Finen ភ្ជាប់ជញ្ជាំង 6U–18U ទូបើក និងទូ Server 42U ធន់រឹងមាំ រួមទាំង PDU។',
  'Network Rack': 'ទូដាក់ឧបករណ៍ Finen ភ្ជាប់ជញ្ជាំង 6U–18U ទូបើក និងទូ Server 42U ធន់រឹងមាំ រួមទាំង PDU។',
  'Network Security & Access Control': 'ឧបករណ៍គ្រប់គ្រងច្រកចូល Tyco Kantech IP, កាត HID, ម៉ាស៊ីនមេ HOLIS Pro VMS និងកាមេរ៉ា AI/4K IP។',
  'Fire Alarm Systems': 'ទូបញ្ជាអគ្គិភ័យ Addressable, សេនស័រចាប់ផ្សែង-កម្ដៅ, កណ្ដឹងភ្លើង, ប៊ូតុងអាសន្ន និង VESDA ពីម៉ាក Simplex & NITTAN។',
  'Fire Alarm': 'ទូបញ្ជាអគ្គិភ័យ Addressable, សេនស័រចាប់ផ្សែង-កម្ដៅ, កណ្ដឹងភ្លើង, ប៊ូតុងអាសន្ន និង VESDA ពីម៉ាក Simplex & NITTAN។',
  'Professional Tools Tester': 'ឧបករណ៍វាស់ និងផ្ទៀងផ្ទាត់ខ្សែកាបស្តង់ដារ Softing CableMaster, LinkXpert M3, NetXpert XG2 & WireXpert MP។',
  'Media Conversion': 'ឧបករណ៍បម្លែងសញ្ញាស្ពាន់ទៅអុបទិក ម៉ូឌុល 10G SFP+ និង Mini-GBIC។',
  'Network Switches': 'ស្វីត PLANET Layer 3 100G/10G, ស្វីតគ្រប់គ្រង & ធម្មតា PoE+, ម៉ាស៊ីនគ្រប់គ្រង NMS-500 និងរ៉ោតទ័រ VPN។',
  'LAN Switches': 'ស្វីត PLANET Layer 3 100G/10G, ស្វីតគ្រប់គ្រង PoE+ និងស្វីតឧស្សាហកម្ម DIN/ជញ្ជាំង។',
  'Network Management': 'ប្រព័ន្ធគ្រប់គ្រងបណ្តាញកណ្តាល NMS-500 (500-node) និងរ៉ោតទ័រសុវត្ថិភាព Multi-WAN VPN។',
  'Industrial Switches': 'ស្វីតឧស្សាហកម្ម DIN-Rail & ភ្ជាប់ជញ្ជាំង PoE++ ធន់កម្ដៅ -40°C~75°C, ឧបករណ៍បម្លែងអុបទិក និង 5G/Modbus Gateway។',
  'Industrial': 'ស្វីតឧស្សាហកម្ម DIN-Rail PoE++ ធន់កម្ដៅ -40°C~75°C, ឧបករណ៍បម្លែងអុបទិក, 5G Gateway និង Modbus Automation ពីម៉ាក PLANET។',
  'Peripherals': 'ឧបករណ៍ PoE++ 95W, KVM Console, ការពាររន្ទះ-ថាមពល, ប្រព័ន្ធ Wi-Fi 7/6 Wireless LAN និងទូរស័ព្ទ IP Telephony PLANET។',
  'Wireless LAN': 'ឧបករណ៍ចាក់ផ្សាយ Wi-Fi 7 & Wi-Fi 6 សម្រាប់សហគ្រាស និងរ៉ោតទ័រល្បឿនខ្ពស់។',
  'IP Telephony': 'ប្រព័ន្ធទូរស័ព្ទ SIP IP PBX, ទូរស័ព្ទលើតុ HD PoE VoIP និងឧបករណ៍ប្រជុំវីដេអូ។',
};

export function translateCategoryDesc(categoryName, fallbackDesc, language) {
  if (language !== 'KH') return fallbackDesc;
  return CATEGORY_DESC_KH[categoryName] || fallbackDesc;
}

const PARTNER_BADGE_KH = {
  'Authorized Distributor': 'អ្នកចែកចាយផ្លូវការ',
  'Certified Partner': 'ដៃគូមានវិញ្ញាបនបត្រ',
  'Official Distributor': 'អ្នកចែកចាយស្របច្បាប់',
  'Master Distributor': 'អ្នកចែកចាយធំផ្លូវការ',
  'Sole Distributor': 'អ្នកចែកចាយផ្តាច់មុខ',
  'Certified Integrator': 'អ្នកដំឡើងប្រព័ន្ធផ្លូវការ',
  'Technology Partner': 'ដៃគូបច្ចេកវិទ្យា',
  'Certified System Integrator': 'អ្នកដំឡើងប្រព័ន្ធស្តង់ដារ',
};

export function translatePartnerBadge(badge, language) {
  if (language !== 'KH') return badge;
  return PARTNER_BADGE_KH[badge] || badge;
}

const EVENT_CATEGORY_KH = {
  'Hands-on Technical Training': 'វគ្គបណ្តុះបណ្តាលបច្ចេកទេសផ្ទាល់',
  'Product & Vendor Certification': 'វិញ្ញាបនបត្រផលិតផល & រោងចក្រ',
  'Executive Seminar': 'សិក្ខាសាលាថ្នាក់ដឹកនាំ',
};

export function translateEventCategory(category, language) {
  if (language !== 'KH') return category;
  return EVENT_CATEGORY_KH[category] || category;
}

const DOCUMENT_TYPE_KH = {
  Datasheet: 'សន្លឹកទិន្នន័យបច្ចេកទេស',
  'Product Datasheet': 'សន្លឹកទិន្នន័យផលិតផល',
  'Technical Documentation': 'ឯកសារបច្ចេកទេស',
  'Installation Guide': 'ការណែនាំការដំឡើង',
  'Project Brochure': 'ខិត្តប័ណ្ណគម្រោង',
  'System Diagram': 'ដ្យាក្រាមប្រព័ន្ធ',
  'User Manual': 'សៀវភៅណែនាំអ្នកប្រើប្រាស់',
  Brochure: 'ខិត្តប័ណ្ណផលិតផល',
  Catalogue: 'កាតាឡុកផលិតផល',
  Manual: 'សៀវភៅណែនាំ',
  Certificate: 'វិញ្ញាបនបត្រ',
  PDF: 'ឯកសារ PDF',
};

export function translateDocumentType(docType, language) {
  if (!docType) return language === 'KH' ? 'ឯកសារ PDF' : 'PDF';
  if (language !== 'KH') return docType;
  return DOCUMENT_TYPE_KH[docType] || docType;
}

const SHOWCASE_CATEGORY_KH = {
  'CCTV & Surveillance': 'កាមេរ៉ាសុវត្ថិភាព CCTV',
  'Access Control': 'ប្រព័ន្ធគ្រប់គ្រងច្រកចូល',
  'Fire Alarm System': 'ប្រព័ន្ធប្រកាសអាសន្នអគ្គិភ័យ',
  'Rack Installation': 'ការដំឡើងទូ Rack & ខ្សែកាប',
  Networking: 'បណ្តាញកុំព្យូទ័រ (Networking)',
  'Data Center': 'មជ្ឈមណ្ឌលទិន្នន័យ (Data Center)',
};

const SHOWCASE_CATEGORY_SHORT_KH = {
  'cctv-surveillance': 'កាមេរ៉ា IP 4K ស្វីត PoE និងប្រព័ន្ធថត NVR កណ្តាល។',
  'access-control': 'ម៉ាស៊ីនស្កេនកាត RFID ឧបករណ៍គ្រប់គ្រងទ្វារ និងច្រក Turnstile។',
  'fire-alarm-system': 'ទូបញ្ជាអគ្គិភ័យ Addressable ឧបករណ៍ចាប់ផ្សែង-កម្ដៅ ស្តង់ដារ UL/EN54។',
  'rack-installation': 'ទូ Server 42U, Patch Panel ខ្សែកាបរចនាសម្ព័ន្ធ និងខ្សែអុបទិក។',
};

const SHOWCASE_CATEGORY_DESC_KH = {
  'cctv-surveillance':
    'ប្រព័ន្ធកាមេរ៉ាសុវត្ថិភាពរួមបញ្ចូលគ្នា ដើម្បីជួយអាជីវកម្មតាមដាន និងការពារទីតាំងប្រកបដោយប្រសិទ្ធភាព។',
  'access-control':
    'ប្រព័ន្ធគ្រប់គ្រងការចេញ-ចូល សម្រាប់គ្រប់គ្រង និងតាមដានការចូលអគារ និងតំបន់ហាមឃាត់។',
  'fire-alarm-system':
    'ប្រព័ន្ធចាប់សញ្ញាអគ្គិភ័យ និងប្រកាសអាសន្ន ដើម្បីគាំទ្រសុវត្ថិភាពអគារ និងការព្រមានជាមុន។',
  'rack-installation':
    'ការដំឡើងទូ Server ទូបណ្តាញ Patch Panel និងការរៀបចំខ្សែកាបយ៉ាងស្អាត សម្រាប់ហេដ្ឋារចនាសម្ព័ន្ធ IT ងាយស្រួលថែទាំ។',
};

export function translateShowcaseCategory(name, language) {
  if (language !== 'KH') return name;
  return SHOWCASE_CATEGORY_KH[name] || name;
}

export function translateShowcaseCategoryShortDesc(slug, fallback, language) {
  if (language !== 'KH') return fallback;
  return SHOWCASE_CATEGORY_SHORT_KH[slug] || fallback;
}

export function translateShowcaseCategoryFullDesc(slug, fallback, language) {
  if (language !== 'KH') return fallback;
  return SHOWCASE_CATEGORY_DESC_KH[slug] || fallback;
}

export function translateProjectStatus(status, language) {
  const s = String(status || '').toLowerCase();
  if (language !== 'KH') {
    if (s === 'published') return 'Verified Solution';
    if (s === 'draft') return 'Draft';
    return 'Demo / Sample';
  }
  if (s === 'published') return 'ដំណោះស្រាយផ្លូវការ';
  if (s === 'draft') return 'សេចក្តីព្រាង (លាក់)';
  return 'គំរូ / តាំងបង្ហាញ';
}

const PLATFORM_TYPE_KH = {
  'YouTube Video / Channel': 'វីដេអូ / ឆានែល YouTube',
  'Facebook Post / Page': 'ផុស / ទំព័រ Facebook',
  'Official Brand Website': 'គេហទំព័រផ្លូវការរបស់ម៉ាក',
  'External Application': 'កម្មវិធីខាងក្រៅ',
  'Technical Software': 'កម្មវិធីបច្ចេកទេស',
  'Other Website': 'គេហទំព័រផ្សេងៗ',
};

export function translatePlatformType(platform, language) {
  if (language !== 'KH') return platform;
  return PLATFORM_TYPE_KH[platform] || platform;
}

const SHOWCASE_PROJECT_KH = {
  'enterprise-ip-cctv-poe-nvr-architecture': {
    title: 'ប្រព័ន្ធកាមេរ៉ាសុវត្ថិភាព IP CCTV 4K និង NVR កណ្តាលសម្រាប់សហគ្រាស',
    shortDescription:
      'គំរូបង្ហាញប្រព័ន្ធកាមេរ៉ា IP 4K PoE ភ្ជាប់តាមស្វីត Layer-2/3 ទៅកាន់ម៉ាស៊ីនថត NVR H.265 កណ្តាល។',
    fullDescription:
      'គំរូស្ថាបត្យកម្មនេះបង្ហាញពីរបៀបដំឡើងកាមេរ៉ា IP 4K PoE ជាមួយខ្សែកាប Cat6 និងខ្សែអុបទិក ភ្ជាប់ទៅម៉ាស៊ីនថត NVR និងបន្ទប់ត្រួតពិនិត្យកណ្តាល ដោយប្រើថាមពល PoE ដើម្បីងាយស្រួលភ្ជាប់ UPS បម្រុង។',
    problemStatement:
      'ប្រព័ន្ធ CCTV ធម្មតា ឬគ្មានការរៀបចំខ្សែត្រឹមត្រូវ តែងមានចំណុចខ្វាក់ ភ្លើងមិនស្ថិតស្ថេរ រូបភាពពេលយប់មិនច្បាស់ និងពិបាកទាញយកវីដេអូតាមជាន់នីមួយៗ។',
    howItWorks:
      'កាមេរ៉ា Dome ក្នុងអគារ និង Bullet ខាងក្រៅ ភ្ជាប់តាមខ្សែ Cat6 ទៅស្វីត PoE Gigabit ក្នុងទូ IDF រួចបញ្ជូនតាមខ្សែអុបទិក SFP ទៅស្វីតកណ្តាល និង NVR H.265 ជាមួយប្រព័ន្ធតាមដាន NMS។',
    applicationsText:
      'អគារការិយាល័យពាណិជ្ជកម្ម ធនាគារ ផ្សារទំនើប ឃ្លាំងទំនិញ រោងចក្រ និងបរិវេណក្រុមហ៊ុនធំៗ។',
  },
  'multi-building-fiber-perimeter-surveillance': {
    title: 'បណ្តាញកាមេរ៉ាសុវត្ថិភាពខ្សែអុបទិកជុំវិញបរិវេណច្រើនអគារ',
    shortDescription:
      'ការបម្លែងសញ្ញាខ្សែអុបទិក Single-Mode ចម្ងាយឆ្ងាយ និងកាមេរ៉ា IP Bullet ខាងក្រៅសម្រាប់រោងចក្រ និងឃ្លាំង។',
    fullDescription:
      'រចនាសម្រាប់រោងចក្រ ទីលានដឹកជញ្ជូន និងបរិវេណច្រើនអគារ ដែលចម្ងាយលើសពី ១០០ម៉ែត្រ ដោយប្រើឧបករណ៍បម្លែងអុបទិក PoE ភ្ជាប់ត្រឡប់មកបន្ទប់ត្រួតពិនិត្យកណ្តាល។',
    problemStatement:
      'ខ្សែកាបស្ពាន់ Ethernet ធម្មតាមិនអាចបញ្ជូនថាមពល និងវីដេអូគុណភាពខ្ពស់លើសចម្ងាយ ១០០ម៉ែត្រ ទៅតាមច្រកចេញចូល និងរបងខាងក្រៅបានទេ។',
    howItWorks:
      'កាមេរ៉ា IP ខាងក្រៅភ្ជាប់ទៅឧបករណ៍បម្លែង PoE Fiber Media Converter ក្នុងប្រអប់ការពារទឹក IP66 រួចបញ្ជូនតាមខ្សែអុបទិក Single-Mode ចម្ងាយរហូតដល់ 15km ទៅស្វីត SFP កណ្តាល។',
    applicationsText:
      'សួនឧស្សាហកម្ម រោងចក្រផលិតកម្ម ឃ្លាំងគយ កំពង់ផែ និងបុរីលំនៅដ្ឋាន។',
  },
  'enterprise-card-biometric-door-access-control': {
    title: 'ប្រព័ន្ធគ្រប់គ្រងច្រកចូលដោយកាត RFID និងស្កេនជីវមាត្រសម្រាប់សហគ្រាស',
    shortDescription:
      'គំរូប្រព័ន្ធគ្រប់គ្រងទ្វារច្រើនច្រក ដោយប្រើម៉ាស៊ីនស្កេនកាតឆ្លាតវៃ សោម៉ាញេទិក និងកំណត់ត្រាចេញចូលកណ្តាល។',
    fullDescription:
      'គំរូនេះបង្ហាញពីស្ថាបត្យកម្មគ្រប់គ្រងច្រកចូលសម្រាប់បន្ទប់ Server ជាន់ថ្នាក់ដឹកនាំ និងច្រកចូលអគារ ដោយភ្ជាប់សុវត្ថិភាពបើកទ្វារស្វ័យប្រវត្តិជាមួយប្រព័ន្ធប្រកាសអាសន្នអគ្គិភ័យ។',
    problemStatement:
      'សោធម្មតាមិនអាចកំណត់ម៉ោងចូល បិទសិទ្ធិកាតដែលបាត់ភ្លាមៗ ឬបង្កើតរបាយការណ៍ចេញចូលជាក់ស្តែងសម្រាប់សវនកម្មសុវត្ថិភាពបានឡើយ។',
    howItWorks:
      'បុគ្គលិកស្កេនកាត HID/RFID ឬស្កេនម្រាមដៃ/មុខនៅច្រកចូល។ ឧបករណ៍បញ្ជាទ្វារផ្ទៀងផ្ទាត់សិទ្ធិដោយផ្ទាល់ បើកសោម៉ាញេទិក និងផ្ញើកំណត់ត្រាទៅម៉ាស៊ីនគ្រប់គ្រងសុវត្ថិភាពភ្លាមៗ។',
    applicationsText:
      'ការិយាល័យសហគ្រាស បន្ទប់ Server ធនាគារ មន្ទីរពេទ្យ មន្ទីរពិសោធន៍ និងអគារការិយាល័យរួម។',
  },
  'office-lobby-turnstile-visitor-management': {
    title: 'ប្រព័ន្ធច្រក Turnstile ជាន់ផ្ទាល់ដី និងការគ្រប់គ្រងភ្ញៀវចូលអគារ',
    shortDescription:
      'ច្រក Turnstile ល្បឿនលឿនសម្រាប់បុគ្គលិក និងភ្ញៀវប្រើកូដ QR ភ្ជាប់ជាមួយតុទទួលភ្ញៀវ និងកាមេរ៉ា CCTV។',
    fullDescription:
      'បង្ហាញពីប្រព័ន្ធគ្រប់គ្រងច្រកចូលជាន់ផ្ទាល់ដីទំនើប ដែលបុគ្គលិកអាចឆ្លងកាត់ដោយកាត RFID/QR និងភ្ញៀវទទួលបានប័ណ្ណចូលមានកំណត់ម៉ោងនៅតុទទួលភ្ញៀវ។',
    problemStatement:
      'ច្រកចូលអគារដែលមានមនុស្សច្រើនតែងជួបបញ្ហាការដើរតាមក្រោយគ្មានការអនុញ្ញាត កត់ឈ្មោះភ្ញៀវលើក្រដាស និងការកកស្ទះពេលម៉ោងចូលធ្វើការ។',
    howItWorks:
      'តុទទួលភ្ញៀវចេញកូដ QR ឬកាត RFID បណ្តោះអាសន្ន។ ច្រក Turnstile ផ្ទៀងផ្ទាត់លឿនជាង 300ms និងកត់ត្រាពេលវេលាភ្ជាប់ជាមួយរូបភាពកាមេរ៉ាជាន់ផ្ទាល់ដី។',
    applicationsText:
      'អគារការិយាល័យកម្រិត Grade-A ក្រសួង សាកលវិទ្យាល័យ ទីស្នាក់ការក្រុមហ៊ុន និងរោងចក្រ។',
  },
  'addressable-fire-alarm-detection-evacuation': {
    title: 'ទូបញ្ជាប្រព័ន្ធប្រកាសអាសន្នអគ្គិភ័យ Addressable និងចាប់ផ្សែងជាមុន',
    shortDescription:
      'ស្ថាបត្យកម្មប្រព័ន្ធអគ្គិភ័យ Addressable ស្តង់ដារ UL/EN54 ជាមួយឧបករណ៍ចាប់ផ្សែង-កម្ដៅ ប៊ូតុងចុចអាសន្ន និងស៊ីរ៉ែនភ្លើង។',
    fullDescription:
      'គំរូបច្ចេកទេសនេះបង្ហាញពីប្រព័ន្ធចាប់សញ្ញាអគ្គិភ័យ Addressable ដែលអាចបង្ហាញទីតាំងបន្ទប់ និងជាន់ជាក់លាក់ភ្លាមៗលើទូបញ្ជា FACP នៅពេលមានហេតុការណ៍។',
    problemStatement:
      'ប្រព័ន្ធអគ្គិភ័យធម្មតាបង្ហាញត្រឹមតំបន់ធំ ធ្វើឱ្យពិបាកស្វែងរកទីតាំងបន្ទប់ពិតប្រាកដ និងមិនអាចបើកទ្វារច្រកចេញអាសន្នដោយស្វ័យប្រវត្តិ។',
    howItWorks:
      'ឧបករណ៍ចាប់ផ្សែង និងកម្ដៅ Addressable ទំនាក់ទំនងជាប់លាប់តាមខ្សែការពារភ្លើង Class-A មកកាន់ទូ FACP។ ពេលមានសញ្ញាអាសន្ន ស៊ីរ៉ែនភ្លើងបន្លឺឡើង ជណ្តើរយន្តចុះជាន់ផ្ទាល់ដី និងទ្វារ Access Control បើកស្វ័យប្រវត្តិ។',
    applicationsText:
      'អគារខ្ពស់ សណ្ឋាគារ មន្ទីរពេទ្យ ផ្សារទំនើប រោងចក្រឧស្សាហកម្ម និងមជ្ឈមណ្ឌលទិន្នន័យ។',
  },
  'data-center-early-smoke-detection-monitoring': {
    title: 'ប្រព័ន្ធចាប់ផ្សែងជាមុន និងសុវត្ថិភាពបរិស្ថានសម្រាប់បន្ទប់ Server',
    shortDescription:
      'ការព្រមានផ្សែងកម្រិតរសើបខ្ពស់ភ្ជាប់ជាមួយឧបករណ៍ចាប់ផ្សែងពិដាន ផ្ទាំងប្រកាសអាសន្ន និងការផ្តាច់ភ្លើងសុវត្ថិភាពទូ Rack។',
    fullDescription:
      'បន្ទប់ Server និងបន្ទប់ MDF ត្រូវការការព្រមានផ្សែងជាមុន មុនពេលភ្លើងឆាបឆេះធ្វើឱ្យខូចខាតឧបករណ៍បណ្តាញ និងទិន្នន័យសំខាន់ៗ។',
    problemStatement:
      'ឧបករណ៍ចាប់ផ្សែងពិដានធម្មតាឆ្លើយតបយឺតក្នុងបន្ទប់ Server ដែលមានខ្យល់ម៉ាស៊ីនត្រជាក់បក់ខ្លាំង។',
    howItWorks:
      'ប្រព័ន្ធចាប់ផ្សែងឆ្លងតំបន់ (Cross-Zone) តាមដានទាំងមាត់ខ្យល់ត្រឡប់ និងលើទូ Rack ដោយផ្ញើសារជូនដំណឹងដល់វិស្វករ IT ភ្លាមៗ។',
    applicationsText:
      'មជ្ឈមណ្ឌលទិន្នន័យ បន្ទប់ទូរគមនាគមន៍ បន្ទប់ Core IT ធនាគារ និងស្ទូឌីយោផ្សាយ។',
  },
  '42u-server-rack-structured-cabling-dressing': {
    title: 'ការដំឡើងទូ Server 42U, Patch Panel និងខ្សែកាបរចនាសម្ព័ន្ធអុបទិក',
    shortDescription:
      'ការរៀបចំទូ Server 42U ស្តង់ដារ ជាមួយ Patch Panel Cat6/Cat6A ឧបករណ៍រៀបខ្សែ ខ្សែអុបទិក 10G/100G និងការធ្វើតេស្ត LinkXpert។',
    fullDescription:
      'គំរូនេះបង្ហាញពីស្តង់ដារដំឡើងទូ Rack 42U យ៉ាងស្អាត និងមានសណ្តាប់ធ្នាប់ ដោយមានស្លាកលេខច្បាស់លាស់ គ្រប់គ្រងកាំកោងខ្សែត្រឹមត្រូវ និងធ្វើតេស្តបញ្ជាក់គុណភាពដោយ Softing/LinkXpert។',
    problemStatement:
      'ទូបណ្តាញដែលមានខ្សែរញ៉េរញ៉ៃ បិទបាំងចរន្តខ្យល់ត្រជាក់ ពិបាករកកំហុសពេលដាច់បណ្តាញ និងងាយខូចក្បាល RJ45 ឬខ្សែអុបទិក។',
    howItWorks:
      'ខ្សែ Cat6/Cat6A ចូលតាមរន្ធខាងលើ រៀបចំចូល Patch Panel 24-port ភ្ជាប់ដោយខ្សែ Patch Cord ប្រវែងសមស្របទៅស្វីត Layer-3 និងខ្សែអុបទិក SFP+ រួចធ្វើតេស្តចេញរបាយការណ៍ PDF។',
    applicationsText:
      'បន្ទប់ Server សហគ្រាស បន្ទប់ MDF/IDF មជ្ឈមណ្ឌលទិន្នន័យ សាកលវិទ្យាល័យ និងទីស្នាក់ការកណ្តាល។',
  },
  'branch-office-wall-mount-idf-network-cabinet': {
    title: 'ទូបណ្តាញភ្ជាប់ជញ្ជាំង 12U–18U (Wall-Mount IDF) សម្រាប់សាខាការិយាល័យ',
    shortDescription:
      'ទូ Finen ភ្ជាប់ជញ្ជាំងមានសោការពារ រួមបញ្ចូលស្វីត Gigabit, Wi-Fi 7 លើពិដាន និងការរៀបចំខ្សែស្អាត។',
    fullDescription:
      'សមស្របសម្រាប់សាខាធនាគារ ហាងលក់ទំនិញ គ្លីនិក និងការិយាល័យតូចដែលមានទំហំកំណត់ ដោយរក្សាឧបករណ៍បណ្តាញទាំងអស់ក្នុងទូមានសោ និងកង្ហារបញ្ចេញកម្ដៅ។',
    problemStatement:
      'សាខាខ្នាតតូចតែងដាក់ស្វីត និងរ៉ោតទ័រលើតុ ដែលងាយរបូតខ្សែ ក្តៅខ្លាំង និងបណ្តាលឱ្យដាច់អ៊ីនធឺណិតញឹកញាប់។',
    howItWorks:
      'កុំព្យូទ័រ ទូរស័ព្ទ IP និងឧបករណ៍ Wi-Fi 7 ភ្ជាប់មក Patch Panel 24-port ក្នុងទូ Finen 12U/18U ភ្ជាប់ទៅស្វីត PLANET Gigabit និងរ៉ោតទ័រ VPN ត្រឡប់ទៅទីស្នាក់ការកណ្តាល។',
    applicationsText:
      'សាខាធនាគារ ហាងលក់រាយ គ្លីនិក បន្ទប់ IDF តាមជាន់ សាលារៀន និងការិយាល័យ SME។',
  },
};

export function translateShowcaseProject(project, language) {
  if (!project || language !== 'KH') return project;
  const kh = SHOWCASE_PROJECT_KH[project.slug];
  if (!kh) {
    return {
      ...project,
      categoryName: translateShowcaseCategory(project.categoryName, language),
    };
  }
  return {
    ...project,
    categoryName: translateShowcaseCategory(project.categoryName, language),
    title: kh.title,
    shortDescription: kh.shortDescription,
    fullDescription: kh.fullDescription,
    problemStatement: kh.problemStatement,
    howItWorks: kh.howItWorks,
    applicationsText: kh.applicationsText,
  };
}

export {
  SUBCATEGORY_KH,
  COUNTRY_KH,
  INQUIRY_TYPE_KH,
  INQUIRY_STATUS_KH,
  STOCK_STATUS_KH,
  TELEGRAM_STATUS_KH,
  translateSubcategory,
  translateCountry,
  translateAddress,
  translateBusinessHours,
  translatePartner,
  translateEvent,
  translateAboutProfile,
  translateAboutMilestone,
  translateAboutValue,
  translateAboutStrength,
  translateAboutIndustry,
  translateFaqCategory,
  translateFaqCategoryName,
  translateFaqItem,
  translateInquiryType,
  translateInquiryStatus,
  translateStockStatusLabel,
  translateTelegramStatusLabel,
} from './khmerContent.js';
