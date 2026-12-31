import fallbackCatalogRaw from './fallbackCatalog.json' with { type: 'json' };
import { normalizeProduct } from '../utils/normalizers.js';

export const COMPANY_PROFILE_PDF_URL = '/assets/aistudio/company_profile_5538a72c.pdf';

export const COMPANY_INFO = {
  name: 'PLANEC Co., Ltd',
  legalName: 'PLANEC Co., Ltd (Cambodia)',
  tagline: 'Information Technology & Engineering — IT Network & ELV System Solutions in Cambodia',
  foundedYear: 2016,
  businessType: 'IT Network & ELV System',
  address: '#B28, Chamkadong, Sangkat Dangkao, Khan Dangkao, Phnom Penh, Cambodia',
  googleMapsUrl: 'https://maps.app.goo.gl/8JHJ7WzVJsBsHdNs5',
  facebookUrl: 'https://www.facebook.com/profile.php?id=100076064239287',
  linkedinUrl: 'https://www.linkedin.com/company/planec-co.-ltd/posts/',
  websiteUrl: 'https://www.planec.com.kh',
  websiteLabel: 'www.planec.com.kh',
  bomPortalUrl: 'https://planec.bom.com.kh',
  bomPortalLabel: 'Planec.BOM.com.kh',
  companyProfilePdf: COMPANY_PROFILE_PDF_URL,
  tel: '(+855) 23 216 425',
  telMobile: '(+855) 16 400 330',
  emailSales: 'sales@planec.com.kh',
  emailInfo: 'info@planec.com.kh',
  hours: '8:00 AM – 5:00 PM, Monday – Friday',
  telegramSales: 'https://t.me/+YTObFOSIdHdlMDU1',
  telegramResellerGroup: 'https://t.me/+DfRMhXqbLeY4ZmE9',
  telegramNUserGroup: 'https://t.me/+YTObFOSIdHdlMDU1',
  telegramHandle: 'Telegram',
  mission:
    'Delivery of quality and reliable products and solutions with cost effectiveness through expert and experienced design and consultancy to meet customer expectations.',
  aboutIntroduction: `Founded in 2016, PLANEC Co., Ltd has a clear vision for delivering critical systems that support modern data transmission over Copper and Fiber Optic networks.

With traffic demands growing rapidly, we provide solutions designed to meet today's needs and prepare businesses for the future.

Our expertise extends beyond networking. We also specialize in Building Security and Life Safety Systems, delivering integrated solutions that enhance connectivity, security, and operational reliability.

Our offerings are designed to work seamlessly across local infrastructure and cloud-based environments, ensuring flexibility and scalability for organizations of all sizes.`,
  highlightKeywords: [
    'Copper Networks',
    'Fiber Optic Networks',
    'Building Security',
    'Life Safety Systems',
    'Local Infrastructure',
    'Cloud-Based Environments',
  ],
};

export const COMPANY_PROFILE = {
  companyName: 'PLANEC CO., LTD',
  subtitleEn: 'Information Technology & Engineering',
  subtitleKh: 'បច្ចេកវិទ្យាព័ត៌មាន និងវិស្វកម្ម',
  pdfUrl: COMPANY_PROFILE_PDF_URL,
  slogan: 'VISUALIZED YOUR PLAN.',
  sloganKh: 'ធ្វើឱ្យផែនការរបស់អ្នកក្លាយជាការពិត',
  history: {
    establishedYear: 2016,
    businessTypeEn: 'IT Network & ELV System',
    businessTypeKh: 'ប្រព័ន្ធបណ្តាញ IT និងប្រព័ន្ធ ELV',
    whyUsIntroEn:
      'Established in 2016 with deep expertise in Information Technology and Engineering, specializing in building reliable enterprise infrastructure and high-speed data transmission.',
    whyUsIntroKh:
      'បង្កើតឡើងក្នុងឆ្នាំ ២០១៦ ជាមួយជំនាញផ្នែកបច្ចេកវិទ្យាព័ត៌មាន និងវិស្វកម្ម ដោយផ្តោតលើការកសាងហេដ្ឋារចនាសម្ព័ន្ធដែលមានភាពជឿជាក់ និងការបញ្ជូនទិន្នន័យល្បឿនខ្ពស់។',
    coreSystems: [
      {
        index: 1,
        nameEn: 'Structured Cabling System',
        nameKh: 'ប្រព័ន្ធខ្សែកាបរចនាសម្ព័ន្ធ',
        descEn: 'Copper Cat6/6A/7/7A LSZH, Optical Fiber SM/MM & MTP/MPO, and FINEN 19" Rack Cabinets.',
        descKh: 'ខ្សែកាបស្ពាន់ Cat6/6A/7/7A LSZH ខ្សែអុបទិក SM/MM & MTP/MPO និងទូ Rack FINEN 19"។',
      },
      {
        index: 2,
        nameEn: 'IT Networking System',
        nameKh: 'ប្រព័ន្ធបណ្តាញ IT',
        descEn: 'PLANET Universal Network Management, Industrial Ethernet, PoE, LAN Switches, Fiber & Wireless.',
        descKh: 'ប្រព័ន្ធគ្រប់គ្រងបណ្តាញ PLANET UNMS, Industrial Ethernet, PoE, LAN Switches, Fiber និង Wireless។',
      },
      {
        index: 3,
        nameEn: 'Security & Safety System',
        nameKh: 'ប្រព័ន្ធសុវត្ថិភាព និងការពារអគ្គិភ័យ',
        descEn: 'Exacq & Tyco CCTV/VMS, Kantech & Software House Access Control, and Simplex & NITTAN Fire Detection.',
        descKh: 'ប្រព័ន្ធកាមេរ៉ា Exacq & Tyco CCTV/VMS, ប្រព័ន្ធច្រកចូល Kantech & Software House និងប្រព័ន្ធអគ្គិភ័យ Simplex & NITTAN។',
      },
    ],
    targetMarkets: [
      { key: 'construction', labelEn: 'Construction Building', labelKh: 'អគារសំណង់ & ពាណិជ្ជកម្ម' },
      { key: 'fmcg', labelEn: 'FMCG', labelKh: 'ឧស្សាហកម្មទំនិញប្រើប្រាស់ (FMCG)' },
      { key: 'factory', labelEn: 'Factory', labelKh: 'រោងចក្រ & តំបន់ឧស្សាហកម្ម' },
      { key: 'educational', labelEn: 'Educational', labelKh: 'គ្រឹះស្ថានអប់រំ & សាកលវិទ្យាល័យ' },
      { key: 'hospitality', labelEn: 'Hospitality', labelKh: 'សណ្ឋាគារ & បដិសណ្ឋារកិច្ច' },
      { key: 'data-center', labelEn: 'Data Center', labelKh: 'មជ្ឈមណ្ឌលទិន្នន័យ (Data Center)' },
    ],
  },
  authorizedDistributorIntroEn:
    'We are certified as an Authorized Distributor within an enterprise organization with a high range of international standards and end-to-end solution focus.',
  authorizedDistributorIntroKh:
    'យើងត្រូវបានទទួលស្គាល់ជាអ្នកចែកចាយផ្លូវការក្នុងកម្រិតសហគ្រាស ជាមួយផលិតផលស្តង់ដារអន្តរជាតិ និងដំណោះស្រាយពេញលេញ។',
  authorizedDistributorDomains: [
    {
      id: 'cabling-fiber',
      categoryEn: 'Network Cable & Fiber Optic',
      categoryKh: 'ខ្សែបណ្តាញ & ខ្សែអុបទិក',
      brands: [
        { name: 'SIEMON', subtitle: 'Enterprise Copper & Fiber' },
        { name: 'Nexans / Aginode', subtitle: 'Nexans Telecom Systems is now Aginode' },
      ],
    },
    {
      id: 'it-network',
      categoryEn: 'IT Network System',
      categoryKh: 'ប្រព័ន្ធបណ្តាញ IT',
      brands: [{ name: 'PLANET', subtitle: 'Networking & Communication' }],
    },
    {
      id: 'rack-tester',
      categoryEn: 'Rack Cabinet & Tester',
      categoryKh: 'ទូ Rack & ឧបករណ៍ធ្វើតេស្ត',
      brands: [
        { name: 'FINEN', subtitle: 'Wall-Mount & 850kg Floor Racks' },
        { name: 'Softing', subtitle: 'LinkXpert · NetXpert · WireXpert' },
      ],
    },
    {
      id: 'cctv-vms',
      categoryEn: 'CCTV & VMS System',
      categoryKh: 'ប្រព័ន្ធកាមេរ៉ា CCTV & VMS',
      brands: [
        { name: 'exacq', subtitle: 'Centralized Video Management' },
        { name: 'Tyco Security Products', subtitle: 'Enterprise Video & Analytics' },
      ],
    },
    {
      id: 'access-control',
      categoryEn: 'Access Control System',
      categoryKh: 'ប្រព័ន្ធគ្រប់គ្រងច្រកចូល',
      brands: [
        { name: 'KANTECH', subtitle: 'A Tyco International Company' },
        { name: 'SOFTWARE HOUSE', subtitle: 'From Tyco Security Products' },
      ],
    },
    {
      id: 'fire-alarm',
      categoryEn: 'Fire Alarm System',
      categoryKh: 'ប្រព័ន្ធប្រកាសអាសន្នអគ្គិភ័យ',
      brands: [
        { name: 'Simplex', subtitle: 'Fire Alarm & TrueSite Alarm System' },
        { name: 'NITTAN', subtitle: 'Precision Fire Detection' },
      ],
    },
  ],
  whyUsPillars: [
    {
      id: 'rd-investment',
      titleEn: 'R&D Investment',
      titleKh: 'ការវិនិយោគលើ R&D & Demo Lab',
      descEn: 'We invest in research and development on innovation and up-to-date products with a real hands-on Demo Lab.',
      descKh: 'យើងវិនិយោគលើការស្រាវជ្រាវ នវានុវត្តន៍ និងផលិតផលទាន់សម័យជាមួយបន្ទប់សាកល្បង Demo Lab ពិតប្រាកដ។',
      accent: 'blue',
    },
    {
      id: 'certified-training',
      titleEn: 'Certified & Product Training',
      titleKh: 'ការបណ្តុះបណ្តាល និងវិញ្ញាបនបត្ររោងចក្រ',
      descEn:
        'We strongly support our partners with up-to-date product training and opportunities to upgrade skills with factory-certified engineer certificates.',
      descKh:
        'យើងគាំទ្រដៃគូជាមួយវគ្គបណ្តុះបណ្តាលផលិតផលទាន់សម័យ និងឱកាសទទួលបានវិញ្ញាបនបត្រវិស្វករផ្លូវការពីរោងចក្រ។',
      accent: 'slate',
    },
    {
      id: 'solution-coordination',
      titleEn: 'Solution Coordination',
      titleKh: 'ការសម្របសម្រួល និងរចនាដំណោះស្រាយ',
      descEn:
        'We are strongly committed with our expert engineers to support consultation and system design that meet customer expectations and flexible costing.',
      descKh:
        'វិស្វករជំនាញរបស់យើងប្តេជ្ញាគាំទ្រការប្រឹក្សា និងរចនាប្រព័ន្ធឱ្យឆ្លើយតបតាមតម្រូវការ និងថវិកាបត់បែនរបស់អតិថិជន។',
      accent: 'rose',
    },
    {
      id: 'stock-small-moq',
      titleEn: 'Stock & Small MOQ',
      titleKh: 'មានស្តុកស្រាប់ & កុម្ម៉ង់បរិមាណតិច (Small MOQ)',
      descEn:
        'PLANEC provides tailored deals coordinated with customer requirements, including ready local stock availability and flexible small MOQ ordering.',
      descKh:
        'PLANEC ផ្តល់លក្ខខណ្ឌពិសេសតាមតម្រូវការអតិថិជន ដោយមានស្តុកទំនិញស្រាប់ និងអាចកុម្ម៉ង់ក្នុងបរិមាណតិច (Small MOQ)។',
      accent: 'sky',
    },
  ],
  cablingSpecs: {
    copperTitleEn: 'Copper System — LSZH (F/UTP, F/FTP)',
    copperItems: ['Category 6 / 6A / 7 / 7A', 'Patch Cord CAT6 / CAT6A', 'Modular Keystone & Patch Panels'],
    fiberTitleEn: 'Optic Fiber System — UC LSZH Cable',
    fiberItems: [
      'Single Mode (OS2) / Multi-Mode (OM3/OM4)',
      'MTP / MPO High-Density Trunks',
      'Indoor / Outdoor / In-wall / FTTH',
      'Pigtail MM/SM, Patch Cord MM/SM & Duplex SC / LC Adaptors',
    ],
    warrantyYears: 25,
    warrantyLabelEn: '25 Years Certified System Warranty (Nexans / Aginode LANmark)',
  },
  rackCabinets: {
    brand: 'FINEN',
    wallMount: { sizes: ['600mm × 450mm (6U–12U)', '600mm × 600mm (15U–18U)'], loadSupportKg: 40 },
    floorStand: { sizes: ['600mm × 800mm (27U)', '600mm × 1000mm (42U)', '800mm × 1000mm (42U)'], loadSupportKg: 850 },
    certificates: [
      'CQC Quality Management System (ISO 9001)',
      'CQC Environmental Management System (ISO 14001)',
      'CQC Occupational Health & Safety (OHSAS 18001 / GB/T 28001)',
    ],
  },
  itNetworking: {
    platform: 'Universal Network Management System (UNMS)',
    brand: 'PLANET Networking & Communication',
    pillars: [
      'Industrial Ethernet',
      'Power over Ethernet (PoE)',
      'LAN Switches',
      'Fiber-optic Connectivity',
      'Network Security, Broadband Communications, Wireless LANs, VoIP, IP Surveillance & Peripherals',
    ],
  },
  professionalTesting: {
    brand: 'Softing',
    tiers: [
      { tier: 1, name: 'LinkXpert', roleEn: 'Verification Tester CAT6/6A', roleKh: 'ឧបករណ៍ផ្ទៀងផ្ទាត់ CAT6/6A' },
      { tier: 2, name: 'NetXpert (XG2)', roleEn: 'Qualifier CAT6/6A Up To 10Gbps', roleKh: 'ឧបករណ៍វាស់សមត្ថភាព CAT6/6A ដល់ 10Gbps' },
      { tier: 3, name: 'WireXpert', roleEn: 'Certified Tester CAT6/6A', roleKh: 'ឧបករណ៍បញ្ជាក់ស្តង់ដារ CAT6/6A' },
    ],
  },
  cctvVms: {
    brands: ['Exacq', 'Tyco Security Products'],
    summaryEn: 'Centralized multi-location security and video management platform.',
    benefits: [
      'Support from Single to Multi Location',
      'Video Store Feature',
      'User Permission on Need',
      'Private Location Hidden',
      'Bookmark and Case Management',
      'Security and Scalability',
    ],
  },
  fireDetection: {
    brands: ['Simplex', 'NITTAN'],
    architecture: 'Fire Alarm Control System & TrueSite Alarm System (TSW / ES Net)',
    summaryEn:
      'Enterprise fire detection and life-safety networks engineered for flexible budgets and mission-critical protection across hotels, casinos, malls, and convention centers.',
    devices: [
      { model: '4090-9101', nameEn: 'Monitor ZAM', nameKh: 'ម៉ូឌុល Monitor ZAM', role: 'Zone Adapter Module' },
      { model: '4098-9714', nameEn: 'Addressable Smoke Detector', nameKh: 'សេនស័រចាប់ផ្សែង Addressable', role: 'TrueAlarm Photoelectric' },
      { model: '4098-9733', nameEn: 'SSD Heat Sensor', nameKh: 'សេនស័រចាប់កម្តៅ SSD', role: 'Thermal Detection' },
      { model: '49VO-WRF', nameEn: 'Addressable Strobe/Horn', nameKh: 'សំឡេង និងភ្លើងប្រកាសអាសន្ន', role: 'Notification Appliance' },
      { model: '4099-9004', nameEn: 'Addressable Manual Call Point', nameKh: 'ប៊ូតុងចុចប្រកាសអាសន្ន', role: 'Manual Pull Station' },
      { model: '4098-VES-A00-P', nameEn: 'VESDA Smoke Detector', nameKh: 'ប្រព័ន្ធចាប់ផ្សែងរហ័ស VESDA', role: 'Very Early Warning Aspirating' },
    ],
  },
  accessControl: {
    brands: ['Kantech', 'Software House'],
    targetBuildings: ['Commercial Building', 'Shopping Mall', 'Apartment & Hospitality'],
    benefits: [
      'Secure Access In/Out',
      'Set timing for auto close/open',
      'Multi-Branch Integration & Centralization — One card access to all branches',
      'Integrated with existing electrical doors of hotels',
      'Guard Tour & Time Attendance',
      'Integration with HRMS and ERP',
    ],
  },
  contact: {
    officeTel: '(+855) 23 216 425',
    telegramPhone: '(+855) 16 400 330',
    email: 'sale@planec.com.kh',
    website: 'www.planec.com.kh',
  },
};

export const FALLBACK_CATALOG = fallbackCatalogRaw.map(normalizeProduct);

const countByCategory = (catName) =>
  FALLBACK_CATALOG.filter((p) => p.category === catName).length;

export const CATEGORIES_LIST = [
  {
    slug: 'structured-cabling',
    name: 'Structured Cabling Systems',
    shortDesc: 'End-to-end Copper Cat6/6A and Fiber Optic OM3/OS2 connectivity from Nexans, Siemon & LINK.',
    count: countByCategory('Structured Cabling Systems'),
    image: '/assets/catalog/cat-cabling.png',
    subcategories: [
      'Copper Cable',
      'Fiber Optic Cable',
      'Patch Panels',
      'Faceplates & Jacks',
      'Patch Cords',
      'Fiber Optic Accessories',
      'Fiber Optic Patch Cords',
      'Fire & Coax Cable',
      'Tools & Termination',
    ],
  },
  {
    slug: 'rack-cabinet',
    name: 'Rack Cabinet',
    shortDesc: 'Finen premium wall-mount 6U–18U, open racks, and heavy-duty 42U floor server cabinets & PDUs.',
    count: countByCategory('Rack Cabinet'),
    image: '/assets/catalog/cat-rack.png',
    subcategories: ['Wall-Mount Racks', 'Floor-Standing Racks', 'Open Frame Racks', 'Rack Accessories'],
  },
  {
    slug: 'access-control',
    name: 'Network Security & Access Control',
    shortDesc: 'Tyco Kantech IP controllers, HID credentials, HOLIS Pro VMS, and AI/4K IP surveillance.',
    count: countByCategory('Network Security & Access Control'),
    image: '/assets/catalog/cat-access-control.jpg',
    subcategories: [
      'Door Controllers',
      'Expansion & Power Modules',
      'Biometric & Card Readers',
      'Proximity Cards',
      'Security Software',
      'Telephone Entry & Exit',
      'IP NVR Recorders',
      'Hybrid DVR Recorders',
      'IP Cameras',
      'IP PTZ Cameras',
      'HOLIS Pro VMS Servers',
    ],
  },
  {
    slug: 'fire-alarm',
    name: 'Fire Alarm Systems',
    shortDesc: 'Simplex & NITTAN addressable fire alarm panels, optical smoke & heat detectors, strobes, call points, and VESDA.',
    count: countByCategory('Fire Alarm Systems'),
    image: '/assets/catalog/cat-fire-alarm.jpg',
    subcategories: [
      'Fire Alarm Control Panels',
      'Smoke & Heat Detectors',
      'Notification & Call Points',
      'VESDA & Interface Modules',
    ],
  },
  {
    slug: 'professional-tools',
    name: 'Professional Tools Tester',
    shortDesc: 'Softing CableMaster, LinkXpert M3, NetXpert XG2 & WireXpert MP certified cable testers.',
    count: countByCategory('Professional Tools Tester'),
    image: '/assets/catalog/cat-tester.png',
    subcategories: [
      'Verification Tester (Cable Master)',
      'Verification Tester (LinkXpert)',
      'Qualifier Tester (NetXpert)',
      'Certified Tester (WireXpert MP)',
      'PoE Testers',
    ],
  },
  {
    slug: 'media-conversion',
    name: 'Media Conversion',
    shortDesc: 'Copper-to-fiber media converters, 10G SFP+ optical transceivers, and Mini-GBIC modules.',
    count: countByCategory('Media Conversion'),
    image: '/assets/catalog/media-converter.jpg',
    subcategories: ['Gigabit Media Converters', 'SFP Transceivers', 'SFP+ 10G Modules'],
  },
  {
    slug: 'network-switches',
    name: 'Network Switches',
    shortDesc: 'PLANET Layer 3 100G/10G core switches, managed & unmanaged PoE+ LAN switches, NMS-500 controllers, and VPN gateways.',
    count: countByCategory('Network Switches'),
    image: '/assets/catalog/cat-switches.png',
    subcategories: [
      'Core L3 Switches',
      'Managed Switches',
      'Managed PoE+ Switches',
      'Unmanaged PoE+ Switches',
      'Unmanaged Desktop Switches',
      'NMS Controllers',
      'VPN Security Gateways',
    ],
  },
  {
    slug: 'industrial-switches',
    name: 'Industrial Switches',
    shortDesc: 'Hardened -40°C~75°C IP30 DIN-rail & wall-mount PoE++ industrial switches, fiber converters, and 5G/Modbus IoT gateways.',
    count: countByCategory('Industrial Switches'),
    image: '/assets/catalog/cat-industrial.jpg',
    subcategories: [
      'Industrial DIN-Rail Switches',
      'Industrial PoE++ Switches',
      'Industrial Wall-Mount Switches',
      'Industrial Media Converters',
      'Industrial Cellular & IoT Gateways',
    ],
  },
  {
    slug: 'peripherals',
    name: 'Peripherals',
    shortDesc: 'PLANET 95W PoE++ injectors, KVM consoles, surge/power units, enterprise Wi-Fi 7/6 Wireless LAN, and SIP IP Telephony.',
    count: countByCategory('Peripherals'),
    image: '/assets/catalog/cat-peripherals.jpg',
    subcategories: [
      'PoE Injectors & Splitters',
      'KVM & Console Switches',
      'Serial & USB Device Servers',
      'Power & Surge Protection',
      'Ceiling Mount APs',
      'In-Wall APs',
      'WiFi 6 Routers',
      'Wireless Routers',
      'IP PBX',
      'VoIP Phones',
    ],
  },
];

export const INITIAL_PARTNERS = [
  {
    id: 'partner-1',
    name: 'Nexans',
    tagline: 'Global Leader in Advanced Structured Cabling & Optical Fiber',
    country: 'France',
    badge: 'Authorized Distributor',
    category: 'Authorized Distributor',
    logo: '/assets/aistudio/Group_320_c5a13b7c.png',
    website: 'https://www.aginode.net',
    description:
      'Premier manufacturer of LANmark Cat6/6A/7/7A LSZH copper and UC LSZH fiber optic cabling with 25-Year Certified System Warranty.',
    updatedAt: '2026-11-19',
  },
  {
    id: 'partner-2',
    name: 'Siemon',
    tagline: 'High Performance Network Infrastructure & Data Center Cabling',
    country: 'USA',
    badge: 'Certified Partner',
    category: 'Technology Partner',
    logo: '/assets/aistudio/Group_310__1__8606f8a7.png',
    website: 'https://www.siemon.com',
    description:
      'Industry-leading data center fiber enclosures, LightVerse sliding panels, and 10G shielded systems.',
    updatedAt: '2026-11-02',
  },
  {
    id: 'partner-3',
    name: 'LINK',
    tagline: 'Comprehensive Copper, Fiber & Keystone Connectivity Solutions',
    country: 'USA / Asia',
    badge: 'Official Distributor',
    category: 'Authorized Distributor',
    logo: '/assets/brands/link.svg',
    website: 'https://www.linkamericacorp.com',
    description:
      'Cost-effective, certified commercial cabling, molded boots, patch cords, and modular connectivity.',
    updatedAt: '2026-11-02',
  },
  {
    id: 'partner-4',
    name: 'PLANET',
    tagline: 'Pioneering IP Networking, Industrial PoE & Core Switching',
    country: 'Taiwan',
    badge: 'Master Distributor',
    category: 'Authorized Distributor',
    logo: '/assets/aistudio/Group_321_8dc53770.png',
    website: 'https://www.planet.com.tw',
    description:
      'Enterprise Layer 3 100G/10G routing, hardened industrial DIN-rail PoE switches, Wi-Fi 7 APs, and media conversion.',
    updatedAt: '2026-11-03',
  },
  {
    id: 'partner-5',
    name: 'Finen',
    tagline: 'Precision 19" Rack Cabinets, Server Enclosures & Cable Organizers',
    country: 'Regional',
    badge: 'Sole Distributor',
    category: 'Authorized Distributor',
    logo: '/assets/aistudio/Group_319_a53267fe.png',
    website: 'https://finen.com',
    description:
      'Heavy-duty 42U floor-standing and 6U–18U wall-mounted rack cabinets with perforated cooling doors and PDUs.',
    updatedAt: '2026-11-03',
  },
  {
    id: 'partner-6',
    name: 'TYCO',
    tagline: 'World Class Electronic Security, Kantech Access & Integration',
    country: 'USA',
    badge: 'Certified Integrator',
    category: 'Technology Partner',
    logo: '/assets/aistudio/Group_322_ca03899f.png',
    website: 'https://www.kantech.com',
    description:
      'KT-1 and KT-400 IP access controllers, EntraPass security management, and NDAA HOLIS Pro surveillance.',
    updatedAt: '2026-11-04',
  },
  {
    id: 'partner-7',
    name: 'HID',
    tagline: 'Global Leader in Trusted Physical Access & RFID Identity Solutions',
    country: 'USA',
    badge: 'Technology Partner',
    category: 'Technology Partner',
    logo: '/assets/brands/hid.svg',
    website: 'https://www.hidglobal.com',
    description:
      'Industry-standard 125kHz ProxCard II credentials, ProxPoint Plus readers, and secure identity management.',
    updatedAt: '2026-11-04',
  },
  {
    id: 'partner-8',
    name: 'Softing / LinkXpert',
    tagline: 'German Engineering Cable Certification, Qualification & OTDR',
    country: 'Germany',
    badge: 'Official Distributor',
    category: 'Authorized Distributor',
    logo: '/assets/aistudio/Group_323_32a9d1a3.png',
    website: 'https://itnetworks.softing.com',
    description:
      'CableMaster 200, LinkXpert M3, NetXpert XG2, and WireXpert MP copper & fiber certifiers.',
    updatedAt: '2026-11-04',
  },
  {
    id: 'partner-9',
    name: 'Aginode',
    tagline: 'Next-Generation LAN & Data Center Connectivity (formerly Nexans Telecom)',
    country: 'France / Belgium',
    badge: 'Authorized Distributor',
    category: 'Authorized Distributor',
    logo: '/assets/aistudio/image_c6f57fcb.png',
    website: 'https://www.aginode.net',
    description:
      'European smart-building and high-density data center LANmark & LANactive FTTO connectivity solutions.',
    updatedAt: '2026-11-19',
  },
  {
    id: 'partner-10',
    name: 'Johnson Controls / Simplex',
    tagline: 'Fire Alarm Control Systems, TrueSite Workstation & VESDA Early Warning',
    country: 'USA',
    badge: 'Authorized Distributor',
    category: 'Authorized Distributor',
    logo: '/assets/aistudio/image_ac8d751d.png',
    website: 'https://www.johnsoncontrols.com',
    description:
      'Addressable fire alarm control panels, TrueSite ES Net networks, smoke/heat detectors (4098-9714, 4098-9733), and VESDA systems.',
    updatedAt: '2026-11-19',
  },
  {
    id: 'partner-11',
    name: 'Exacq (Tyco Security Products)',
    tagline: 'Centralized Single-to-Multi Location CCTV & Video Management System (VMS)',
    country: 'USA',
    badge: 'Authorized Distributor',
    category: 'Authorized Distributor',
    logo: '/assets/aistudio/Group_322_ca03899f.png',
    website: 'https://www.exacq.com',
    description:
      'Enterprise VMS supporting multi-location video storage, role-based permissions, privacy masking, and bookmark/case management.',
    updatedAt: '2026-11-19',
  },
  {
    id: 'partner-12',
    name: 'Software House (Tyco Security)',
    tagline: 'Enterprise Access Control, Multi-Branch Centralization & HRMS/ERP Integration',
    country: 'USA',
    badge: 'Authorized Distributor',
    category: 'Technology Partner',
    logo: '/assets/aistudio/Group_322_ca03899f.png',
    website: 'https://www.swhouse.com',
    description:
      'Enterprise physical access control platform with unified single-card multi-branch access, guard tour, and ERP/HRMS integration.',
    updatedAt: '2026-11-19',
  },
  {
    id: 'partner-13',
    name: 'NITTAN Fire Alarm Systems',
    tagline: 'Japanese-Engineered Fire Detection & Life Safety Alarm Solutions',
    country: 'Japan',
    badge: 'Authorized Distributor',
    category: 'Authorized Distributor',
    logo: '',
    website: 'https://www.nittan.com',
    description:
      'High-reliability conventional and addressable fire alarm detectors engineered for commercial towers, hotels, and factories.',
    updatedAt: '2026-11-19',
  },
  {
    id: 'partner-14',
    name: 'ABC Engineering & Construction',
    tagline: 'Tier-1 Mechanical & Electrical Commercial Contractor in Phnom Penh',
    country: 'Cambodia',
    badge: 'Certified System Integrator',
    category: 'Certified System Integrator',
    logo: '',
    website: 'https://abc-engineering.com.kh',
    description:
      'Leading Cambodian M&E engineering firm specializing in high-rise smart building infrastructure.',
    updatedAt: '2026-11-04',
  },
];

export const EVENTS_LIST = [
  {
    id: 'event-1',
    slug: 'planec-classroom-fiber-splicing-2026',
    title: 'PLANEC CLASSROOM: Advanced Optical Fiber Splicing & OTDR Testing Masterclass',
    date: '18 Nov 2026, 8:30 AM – 4:30 PM',
    location: 'PLANEC Training Academy, Chamkadong, Phnom Penh',
    category: 'Hands-on Technical Training',
    summary:
      'A 1-day deep dive into fusion splicing, link loss budgets, and certified OTDR trace diagnostics using Softing testers.',
    body: `Join PLANEC certified engineers for an intensive full-day training session designed for network contractors, ISP field technicians, and enterprise IT leads.\n\nKey Highlights:\n- Principles of Single-Mode vs Multi-Mode fiber architectures (OM3/OM4/OS2)\n- Arc fusion splicing best practices and minimizing insertion loss (<0.02 dB)\n- OTDR trace interpretation: locating microbends, splices, and dirty connector reflections\n- Hands-on station with actual fusion splicers and Softing LinkXpert M3 analyzers\n- Certificate of Completion issued by PLANEC CO., LTD.`,
    image: '/assets/catalog/classroom.jpg',
    seatsTotal: 25,
    seatsRegistered: 19,
    featured: true,
  },
  {
    id: 'event-2',
    slug: 'nexans-lanmark-cat6a-installer-certification',
    title: 'Nexans LANmark Cat6A High-Speed Certified Installer Workshop',
    date: '02 Dec 2026, 9:00 AM – 12:30 PM',
    location: 'Sunway Hotel Grand Ballroom, Phnom Penh',
    category: 'Product & Vendor Certification',
    summary:
      'Official Nexans certified installer credentials for 25-Year System Warranty compliance on structured cabling.',
    body: `Learn the rigorous installation parameters required to qualify your projects for the Nexans 25-Year Certified System Warranty.\n\nTopics covered:\n- Preventing Alien Crosstalk in 10GBASE-T deployments\n- Proper foil shield grounding on Snap-in connectors\n- Testing and generating warranty submission test logs.`,
    image: '/assets/catalog/cabling.jpg',
    seatsTotal: 40,
    seatsRegistered: 32,
    featured: true,
  },
  {
    id: 'event-3',
    slug: 'planet-industrial-poe-smart-city-seminar',
    title: 'PLANET Industrial PoE & Smart Factory Surveillance Seminar',
    date: '15 Dec 2026, 1:30 PM – 5:00 PM',
    location: 'Cambodia-Japan Cooperation Center (CJCC), Phnom Penh',
    category: 'Executive Seminar',
    summary:
      'Industrial-grade hardened Ethernet switches, extreme temperature resilience, and Smart City edge computing.',
    body: `Explore modern factory floor Ethernet automation using PLANET 802.3bt Ultra PoE technology delivering up to 95W per port for PTZ cameras and IoT sensors.`,
    image: '/assets/catalog/switch.jpg',
    seatsTotal: 50,
    seatsRegistered: 28,
  },
];

export const SOLUTIONS_DOMAINS = [
  {
    id: 'cabling',
    titleEn: 'Structured Cabling & Fiber Backbone',
    titleKh: 'ប្រព័ន្ធខ្សែកាបរចនាសម្ព័ន្ធ និងខ្សែអុបទិក',
    brands: ['Nexans / Aginode', 'Siemon', 'LINK'],
    categoryLink: '/products/structured-cabling',
    image: '/assets/catalog/cabling.jpg',
    summaryEn:
      'End-to-end LSZH Copper Cat6/6A/7/7A and Optical Fiber OS2/OM3/OM4 MTP/MPO backbone architectures backed by Nexans 25-Year Certified System Warranty.',
    summaryKh:
      'ប្រព័ន្ធខ្សែកាបស្ពាន់ LSZH Cat6/6A/7/7A និងខ្សែអុបទិក OS2/OM3/OM4 MTP/MPO ពេញលេញ ជាមួយការធានាប្រព័ន្ធរយៈពេល ២៥ ឆ្នាំពី Nexans។',
    bullets: [
      'Copper System LSZH (F/UTP, F/FTP) Cat6, Cat6A, Cat7, Cat7A',
      'Optical Fiber SM (OS2), MM (OM3/OM4), MTP/MPO High-Density Trunks',
      '25-Year Certified System Warranty & Fluke/Softing Certification Reports',
      'Indoor, Outdoor, Armored, In-wall & FTTH distribution',
    ],
  },
  {
    id: 'networking',
    titleEn: 'IT Networking & Industrial PoE (UNMS)',
    titleKh: 'ប្រព័ន្ធបណ្តាញ IT និង Industrial PoE',
    brands: ['PLANET'],
    categoryLink: '/products/network-switches',
    image: '/assets/catalog/switch.jpg',
    summaryEn:
      'Enterprise Layer 3 100G/10G Core Switches, Managed PoE++ Switching, Industrial DIN-Rail Ethernet, Wi-Fi 7 APs, and PLANET Universal Network Management System (UNMS).',
    summaryKh:
      'ស្វីត Layer 3 100G/10G, ស្វីត PoE++, Industrial Ethernet, Wi-Fi 7 និងកម្មវិធីគ្រប់គ្រងបណ្តាញ PLANET UNMS។',
    bullets: [
      'PLANET Universal Network Management System (UNMS / NMS-500)',
      'Industrial Hardened PoE+ / 802.3bt 95W switches (-40°C to 75°C)',
      'Core L3 Routing, ERPS Ring Redundancy & Fiber SFP+ Aggregation',
      'Enterprise Wireless LAN (Wi-Fi 7/6) & VoIP Telephony Integration',
    ],
  },
  {
    id: 'racks-testing',
    titleEn: 'Data Center Racks & Certified Testing',
    titleKh: 'ទូ Server Rack និងឧបករណ៍ធ្វើតេស្តស្តង់ដារ',
    brands: ['FINEN', 'Softing'],
    categoryLink: '/products/rack-cabinet',
    image: '/assets/catalog/rack.jpg',
    summaryEn:
      'ISO-certified FINEN 6U–18U Wall-Mount (40kg) and 27U–42U Floor-Standing Server Cabinets (850kg static load) paired with Softing 3-tier German cable testers.',
    summaryKh:
      'ទូ Rack FINEN ជាប់ស្តង់ដារ ISO (ទ្រទម្ងន់ដល់ 850kg) និងឧបករណ៍ធ្វើតេស្តខ្សែកាប Softing ពីអាល្លឺម៉ង់ទាំង ៣ កម្រិត។',
    bullets: [
      'FINEN Wall-Mount 6U–18U (40kg) & Floor-Standing 27U/42U (850kg load)',
      'CQC ISO 9001, ISO 14001 & OHSAS 18001 Certified Manufacturing',
      'Softing Tier 1 LinkXpert (Verification) · Tier 2 NetXpert XG2 (10G Qualification)',
      'Softing Tier 3 WireXpert MP (TIA/ISO Certified Copper & Fiber Testing)',
    ],
  },
  {
    id: 'cctv-vms',
    titleEn: 'Enterprise CCTV & Multi-Site VMS',
    titleKh: 'ប្រព័ន្ធកាមេរ៉ា CCTV និង VMS ពហុទីតាំង',
    brands: ['Exacq', 'Tyco Security Products', 'HOLIS Pro'],
    categoryLink: '/products/access-control',
    image: '/assets/catalog/security-cam.jpg',
    summaryEn:
      'Centralized Exacq & Tyco Security Video Management Systems engineered for multi-branch banks, commercial towers, shopping malls, and industrial campuses.',
    summaryKh:
      'ប្រព័ន្ធគ្រប់គ្រងវីដេអូ Exacq & Tyco VMS សម្រាប់ធនាគារ អគារពាណិជ្ជកម្ម ផ្សារទំនើប និងរោងចក្រ។',
    bullets: [
      'Centralized Single-to-Multi Location Monitoring & Video Store',
      'Granular User Permission on Need & Private Location Masking',
      'Bookmark, Incident Investigation & Case Management Workflows',
      'NDAA-Compliant AI/4K IP Cameras & Redundant NVR Appliances',
    ],
  },
  {
    id: 'access-control',
    titleEn: 'Access Control & Building Security',
    titleKh: 'ប្រព័ន្ធគ្រប់គ្រងច្រកចូល និងសុវត្ថិភាពអគារ',
    brands: ['Kantech', 'Software House', 'HID Global'],
    categoryLink: '/products/access-control',
    image: '/assets/catalog/cat-access-control.jpg',
    summaryEn:
      'Unified enterprise physical access control with one-card multi-branch access, hotel electrical door integration, Guard Tour, Time Attendance, and HRMS/ERP sync.',
    summaryKh:
      'ប្រព័ន្ធគ្រប់គ្រងច្រកចូលកាតតែមួយសម្រាប់គ្រប់សាខា ភ្ជាប់ទ្វារសណ្ឋាគារ ប្រព័ន្ធវត្តមាន និង HRMS/ERP។',
    bullets: [
      'Multi-Branch Centralization — One Card Access across all branches',
      'Scheduled Auto Open/Close & Existing Hotel Electrical Door Integration',
      'Guard Tour Patrol Verification & Automated Time Attendance',
      'Bi-directional Integration with Enterprise HRMS & ERP Platforms',
    ],
  },
  {
    id: 'fire-detection',
    titleEn: 'Fire Detection & Life Safety Systems',
    titleKh: 'ប្រព័ន្ធប្រកាសអាសន្នអគ្គិភ័យ និងសុវត្ថិភាពជីវិត',
    brands: ['Simplex', 'NITTAN'],
    categoryLink: '/products/fire-alarm',
    image: '/assets/catalog/cat-fire-alarm.jpg',
    summaryEn:
      'Simplex Fire Alarm Control Systems, TrueSite Workstation (TSW / ES Net), VESDA Very Early Warning Smoke Detection, and NITTAN life-safety detectors for hotels, malls, and towers.',
    summaryKh:
      'ប្រព័ន្ធអគ្គិភ័យ Simplex TrueSite (TSW / ES Net), ប្រព័ន្ធចាប់ផ្សែងរហ័ស VESDA និងឧបករណ៍ NITTAN សម្រាប់សណ្ឋាគារ និងអគារខ្ពស់ៗ។',
    bullets: [
      'TrueSite Alarm System (TSW / ES Net) Centralized Graphics Workstation',
      'Simplex TrueAlarm Addressable Smoke & Thermal Detectors',
      'VESDA (4098-VES-A00-P) Aspirating Early Warning for Data Centers',
      'NITTAN Precision Japanese Fire Detection for flexible project budgets',
    ],
  },
];

export const SAMPLE_DOCUMENTS = [
  {
    id: 'doc-nexans-lanmark',
    title: 'Nexans / Aginode LANmark-6 & 6A LSZH System Datasheet',
    category: 'Product Datasheet',
    brand: 'Nexans',
    fileType: 'PDF',
    fileSize: '1.8 MB',
    fileUrl: COMPANY_PROFILE_PDF_URL,
    description: 'Technical attenuation tables, fire-retardant LSZH compliance, and 25-year certified system warranty requirements.',
    isPublic: true,
    updatedAt: '2026-11-10',
  },
  {
    id: 'doc-finen-racks',
    title: 'FINEN 19" Wall-Mount & 42U Floor-Standing Rack Spec Sheet',
    category: 'Technical Specification',
    brand: 'Finen',
    fileType: 'PDF',
    fileSize: '2.1 MB',
    fileUrl: COMPANY_PROFILE_PDF_URL,
    description: 'Mechanical CAD dimensions, 850kg static load ratings, airflow perforation ratios, and CQC ISO 9001/14001 certifications.',
    isPublic: true,
    updatedAt: '2026-11-08',
  },
];
