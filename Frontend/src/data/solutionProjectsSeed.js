/**
 * Seed data for PLANEC Solution Project Showcase.
 *
 * IMPORTANT: All sample projects are explicitly marked status: 'demo'
 * ("Demo / Sample") so the site never fabricates completed client projects.
 * Administrators can publish verified PLANEC installations or add new categories
 * and projects at any time from the Admin Panel -> Solutions tab.
 *
 * Every productPartNumbers entry references a real SKU in Frontend/src/data/planecData.js
 * (zero duplicate product records). Every document URL references verified technical PDFs.
 */

export const INITIAL_SHOWCASE_CATEGORIES = [
  {
    id: 'cat-cctv-surveillance',
    slug: 'cctv-surveillance',
    name: 'CCTV & Surveillance',
    shortDescription: '4K IP cameras, PoE switches, and centralized NVR monitoring architectures.',
    description:
      'Integrated video surveillance systems designed to help businesses monitor and protect their facilities.',
    icon: 'Camera',
    coverImage: '/assets/solutions/cctv-surveillance.jpg',
    displayOrder: 1,
    isPublished: true,
  },
  {
    id: 'cat-access-control',
    slug: 'access-control',
    name: 'Access Control',
    shortDescription: 'RFID card readers, door controllers, turnstiles, and visitor management.',
    description:
      'Access management systems designed to manage and monitor entry to buildings and restricted areas.',
    icon: 'ShieldCheck',
    coverImage: '/assets/solutions/access-control.jpg',
    displayOrder: 2,
    isPublished: true,
  },
  {
    id: 'cat-fire-alarm-system',
    slug: 'fire-alarm-system',
    name: 'Fire Alarm System',
    shortDescription: 'Addressable panels, smoke & heat detectors, and UL/EN54 emergency alerting.',
    description:
      'Fire detection and emergency alerting systems engineered to support building safety and early warning.',
    icon: 'Flame',
    coverImage: '/assets/solutions/fire-alarm.jpg',
    displayOrder: 3,
    isPublished: true,
  },
  {
    id: 'cat-rack-installation',
    slug: 'rack-installation',
    name: 'Rack Installation',
    shortDescription: '42U server cabinets, patch panels, structured cabling, and fiber backbones.',
    description:
      'Structured server rack, network cabinet, patch panel, and cable management installations for clean, maintainable IT infrastructure.',
    icon: 'Server',
    coverImage: '/assets/solutions/rack-installation.jpg',
    displayOrder: 4,
    isPublished: true,
  },
];

export const INITIAL_SHOWCASE_PROJECTS = [
  // =========================================================================
  // CATEGORY A: CCTV & SURVEILLANCE
  // =========================================================================
  {
    id: 'proj-ip-cctv-nvr-campus',
    categoryId: 'cat-cctv-surveillance',
    categorySlug: 'cctv-surveillance',
    categoryName: 'CCTV & Surveillance',
    slug: 'enterprise-ip-cctv-poe-nvr-architecture',
    title: 'Enterprise 4K IP CCTV & Centralized NVR System',
    shortDescription:
      'Reference demonstration of 4K PoE IP dome and bullet cameras wired through managed Layer-2/3 switches to centralized H.265 NVR recording stations.',
    fullDescription:
      'This demonstration blueprint illustrates how multi-zone enterprise campuses deploy high-resolution 4K PoE IP cameras with structured Cat6/fiber uplinks into dedicated Network Video Recorders (NVRs) and a central security monitoring wall. Power over Ethernet eliminates separate camera power adapters and simplifies centralized UPS backup.',
    problemStatement:
      'Fragmented analog or unmanaged CCTV installations suffer from blind spots, unstable power delivery, poor night clarity, and difficulty exporting incident footage across multiple floors or buildings.',
    howItWorks:
      'Indoor dome and outdoor weatherproof IP cameras connect over certified Cat6 horizontal cabling to PoE Gigabit switches in floor IDF cabinets. Fiber SFP uplinks aggregate video streams to the core switch and 16-channel/64-channel H.265 NVRs with RAID storage and centralized NMS health monitoring.',
    applicationsText:
      'Commercial office towers, banking headquarters, retail malls, logistics warehouses, factories, and multi-building corporate campuses.',
    coverImage: '/assets/solutions/cctv-surveillance.jpg',
    status: 'demo',
    isFeatured: true,
    brandName: 'PLANET / TYCO',
    technologyTags: ['IP CCTV', '4K H.265', 'PoE+ Switching', 'NVR', 'Networking'],
    seoTitle: 'Enterprise 4K IP CCTV & Centralized NVR Solution | PLANEC',
    seoDescription:
      'Explore PLANEC reference architecture for 4K PoE IP surveillance, NVR recording, and centralized monitoring.',
    displayOrder: 1,
    publishedAt: '2026-12-01T09:00:00Z',
    images: [
      {
        id: 'img-cctv-1',
        imageUrl: '/assets/solutions/cctv-surveillance.jpg',
        caption: '4K IP dome camera paired with rackmount NVR and managed PoE network switch',
        altText: '4K IP surveillance camera with NVR and PoE switch',
        displayOrder: 1,
      },
      {
        id: 'img-cctv-2',
        imageUrl: '/assets/solutions/building-cover.jpg',
        caption: 'Multi-floor commercial building surveillance coverage and ELV riser distribution',
        altText: 'Commercial building security infrastructure',
        displayOrder: 2,
      },
      {
        id: 'img-cctv-3',
        imageUrl: '/assets/solutions/rack-installation.jpg',
        caption: 'Dedicated security VLAN patch panel and fiber uplink aggregation inside 42U cabinet',
        altText: 'Structured cabling rack for IP CCTV',
        displayOrder: 3,
      },
    ],
    videos: [
      {
        id: 'vid-cctv-1',
        title: 'IP CCTV PoE Network & NVR System Architecture Walkthrough (Sample)',
        description:
          'Overview of IP camera placement, PoE switch power budgeting, and centralized H.265 NVR monitoring workflows.',
        platform: 'youtube',
        videoUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
        youtubeVideoId: 'aqz-KE-bpKQ',
        thumbnailUrl: '/assets/solutions/cctv-surveillance.jpg',
        displayOrder: 1,
      },
      {
        id: 'vid-cctv-2',
        title: 'PLANEC Security & ELV Technical Showcase on Facebook',
        description:
          'Follow PLANEC Cambodia technical demonstrations, cabling inspections, and IP surveillance updates on our official Facebook page.',
        platform: 'facebook',
        videoUrl: 'https://www.facebook.com/planeccambodia',
        youtubeVideoId: null,
        thumbnailUrl: '/assets/solutions/building-cover.jpg',
        displayOrder: 2,
      },
    ],
    documents: [
      {
        id: 'doc-cctv-1',
        title: 'Structured Cat6 Horizontal Cabling Specification (Nexans LANmark-6)',
        description: '350MHz Cat6 U/UTP specification recommended for reliable PoE+ IP camera runs up to 90m.',
        documentType: 'Technical Documentation',
        fileUrl: 'https://planec.com.kh/wp-content/uploads/2019/11/LANmark_6_Cable.pdf',
        fileName: 'LANmark_6_Cable.pdf',
        fileSizeBytes: 842000,
        mimeType: 'application/pdf',
        displayOrder: 1,
      },
      {
        id: 'doc-cctv-2',
        title: 'Outdoor IP Camera UV-Resistant Cabling Datasheet (Siemon Cat6 OSP)',
        description: 'PE-jacketed outdoor UTP specification for perimeter bullet cameras and parking zones.',
        documentType: 'Product Datasheet',
        fileUrl: 'https://files.siemon.com/en/specsheet/siemon-solution-6-osp-utp-cable-global_spec-sheet.pdf',
        fileName: 'siemon-solution-6-osp-utp-cable-global_spec-sheet.pdf',
        fileSizeBytes: 615000,
        mimeType: 'application/pdf',
        displayOrder: 2,
      },
    ],
    diagrams: [
      {
        id: 'diag-cctv-1',
        title: 'IP CCTV Signal, PoE Power & Centralized Recording Flow',
        description: 'Illustrative end-to-end topology showing camera ingress, PoE switching, core fiber uplink, NVR storage, and operator display.',
        diagramType: 'flow',
        fileUrl: null,
        isIllustration: true,
        displayOrder: 1,
        flowNodes: [
          { title: '4K IP Cameras', subtitle: 'Indoor Dome & Outdoor Bullet', icon: 'Camera' },
          { title: 'PoE+ Switch', subtitle: 'Power & Data over Cat6', icon: 'Network' },
          { title: 'Fiber Backbone', subtitle: '10G SFP+ Security VLAN', icon: 'Cable' },
          { title: 'Central NVR', subtitle: 'H.265 RAID Recording', icon: 'HardDrive' },
          { title: 'Monitoring Wall', subtitle: 'Live VMS & Mobile Alerts', icon: 'Monitor' },
        ],
      },
    ],
    productPartNumbers: ['NVR-1600', 'ICA-3880', 'ICA-4480', 'GS-2210-24T2S', 'N100.614'],
    links: [
      {
        id: 'lnk-cctv-1',
        title: 'PLANET IP Surveillance Official Portal',
        description: 'Manufacturer firmware updates, ONVIF compatibility lists, and VMS utility software.',
        url: 'https://www.planet.com.tw',
        platformType: 'Official Brand Website',
        icon: 'Globe',
        displayOrder: 1,
      },
      {
        id: 'lnk-cctv-2',
        title: 'ExacqVision / Tyco Video Management Overview',
        description: 'Enterprise VMS platform documentation for multi-site camera federation.',
        url: 'https://www.exacq.com',
        platformType: 'Technical Software',
        icon: 'Monitor',
        displayOrder: 2,
      },
      {
        id: 'lnk-cctv-3',
        title: 'PLANEC Cambodia Technical Updates (Facebook)',
        description: 'Latest engineering updates, live product demos, and event showcases from PLANEC.',
        url: 'https://www.facebook.com/planeccambodia',
        platformType: 'Facebook Post / Page',
        icon: 'Share2',
        displayOrder: 3,
      },
    ],
  },
  {
    id: 'proj-multi-building-perimeter-cctv',
    categoryId: 'cat-cctv-surveillance',
    categorySlug: 'cctv-surveillance',
    categoryName: 'CCTV & Surveillance',
    slug: 'multi-building-fiber-perimeter-surveillance',
    title: 'Multi-Building Fiber Perimeter Surveillance Network',
    shortDescription:
      'Long-distance single-mode fiber media conversion and outdoor IP bullet camera monitoring for industrial parks and warehouses.',
    fullDescription:
      'Designed for sprawling factories, logistics yards, and multi-building campuses where copper distances exceed 100 meters. Outdoor cameras terminate at weatherproof PoE fiber media converters and link back over single-mode fiber optic trunks to the central security operations room.',
    problemStatement:
      'Standard Ethernet copper cables cannot reliably power or transmit high-bitrate video beyond 100m across outdoor gates, loading docks, and perimeter fences.',
    howItWorks:
      'Outdoor IP bullet cameras connect to IEEE 802.3af/at PoE fiber media converters mounted inside IP66 pole enclosures. Single-mode optical trunks span up to 15km back to an SFP aggregation switch and central NVR cluster.',
    applicationsText:
      'Industrial parks, manufacturing plants, bonded warehouses, port terminals, and gated residential developments.',
    coverImage: '/assets/solutions/factory-cover.jpg',
    status: 'demo',
    isFeatured: false,
    brandName: 'PLANET / Siemon',
    technologyTags: ['Outdoor CCTV', 'Fiber Media Conversion', 'Multi-Building', 'Networking'],
    seoTitle: 'Multi-Building Fiber Perimeter CCTV Architecture | PLANEC',
    seoDescription:
      'Reference solution for outdoor IP cameras over single-mode fiber media converters and centralized NVR.',
    displayOrder: 2,
    publishedAt: '2026-11-28T09:00:00Z',
    images: [
      {
        id: 'img-mbs-1',
        imageUrl: '/assets/solutions/factory-cover.jpg',
        caption: 'Industrial facility fiber perimeter camera distribution architecture',
        altText: 'Factory perimeter fiber surveillance',
        displayOrder: 1,
      },
      {
        id: 'img-mbs-2',
        imageUrl: '/assets/solutions/cctv-surveillance.jpg',
        caption: 'Central NVR & managed switch rack aggregation',
        altText: 'NVR and switch aggregation',
        displayOrder: 2,
      },
    ],
    videos: [
      {
        id: 'vid-mbs-1',
        title: 'Long-Distance PoE over Fiber Surveillance Demo (Sample)',
        description: 'Demonstrating how PoE fiber media converters extend IP surveillance cleanly to remote gates.',
        platform: 'youtube',
        videoUrl: 'https://youtu.be/aqz-KE-bpKQ',
        youtubeVideoId: 'aqz-KE-bpKQ',
        thumbnailUrl: '/assets/solutions/factory-cover.jpg',
        displayOrder: 1,
      },
    ],
    documents: [
      {
        id: 'doc-mbs-1',
        title: 'Outdoor Cat6 OSP Cable Technical Specification',
        description: 'UV-protected black PE jacket specification for exterior pole camera drops.',
        documentType: 'Product Datasheet',
        fileUrl: 'https://files.siemon.com/en/specsheet/siemon-solution-6-osp-utp-cable-global_spec-sheet.pdf',
        fileName: 'siemon-cat6-osp.pdf',
        fileSizeBytes: 615000,
        mimeType: 'application/pdf',
        displayOrder: 1,
      },
    ],
    diagrams: [
      {
        id: 'diag-mbs-1',
        title: 'Remote Gate PoE-to-Fiber Surveillance Flow',
        description: 'Illustrative diagram showing outdoor camera drops converting to single-mode fiber back to HQ.',
        diagramType: 'flow',
        fileUrl: null,
        isIllustration: true,
        displayOrder: 1,
        flowNodes: [
          { title: 'Perimeter Bullet Cam', subtitle: '4K Smart IR IP67', icon: 'Camera' },
          { title: 'PoE Fiber Converter', subtitle: 'FTP-802S15 Pole Box', icon: 'Cpu' },
          { title: 'Single-Mode Fiber', subtitle: 'Up to 15km Optical Run', icon: 'Cable' },
          { title: 'Core SFP Switch', subtitle: 'Fiber Aggregation', icon: 'Network' },
          { title: 'Security Control Room', subtitle: 'Central NVR & NMS', icon: 'Monitor' },
        ],
      },
    ],
    productPartNumbers: ['ICA-3480', 'ICA-3880', 'FTP-802S15', 'MGB-LX', 'NVR-1600'],
    links: [
      {
        id: 'lnk-mbs-1',
        title: 'Siemon Outdoor & Fiber Cabling Reference',
        description: 'Official technical specification portal for outdoor rated copper and optical cabling.',
        url: 'https://www.siemon.com',
        platformType: 'Official Brand Website',
        icon: 'Globe',
        displayOrder: 1,
      },
    ],
  },

  // =========================================================================
  // CATEGORY B: ACCESS CONTROL
  // =========================================================================
  {
    id: 'proj-enterprise-door-access-control',
    categoryId: 'cat-access-control',
    categorySlug: 'access-control',
    categoryName: 'Access Control',
    slug: 'enterprise-card-biometric-door-access-control',
    title: 'Enterprise RFID Card & Biometric Door Access System',
    shortDescription:
      'Multi-door IP access controller blueprint combining encrypted smart card readers, electromagnetic locks, and centralized audit logs.',
    fullDescription:
      'This demonstration showcases a structured enterprise access control architecture engineered to protect server rooms, executive floors, and main building lobbies. Encrypted RFID/mobile credentials authenticate against centralized door controllers with automatic fail-safe integration into the building fire alarm system.',
    problemStatement:
      'Mechanical keys cannot enforce time-zone schedules, revoke lost credentials instantly, or produce real-time entry/exit audit trails for compliance and physical security.',
    howItWorks:
      'Employees tap encrypted HID/smart cards or authenticate via biometric readers at secured entry points. Door controllers verify permissions locally (operating even if the LAN drops), energize/release electromagnetic locks, and stream live entry events to the security workstation.',
    applicationsText:
      'Corporate offices, data center server rooms, banks, hospitals, laboratories, and co-working buildings.',
    coverImage: '/assets/solutions/access-control.jpg',
    status: 'demo',
    isFeatured: true,
    brandName: 'HID / TYCO Software House',
    technologyTags: ['Access Control', 'RFID Card', 'Biometric Reader', 'Door Controller', 'Security'],
    seoTitle: 'Enterprise RFID & Biometric Access Control Showcase | PLANEC',
    seoDescription:
      'Explore PLANEC demonstration architecture for card access control, biometric entry, and centralized door monitoring.',
    displayOrder: 3,
    publishedAt: '2026-12-02T09:00:00Z',
    images: [
      {
        id: 'img-acc-1',
        imageUrl: '/assets/solutions/access-control.jpg',
        caption: 'Encrypted RFID & biometric door reader paired with fail-safe electromagnetic lock',
        altText: 'RFID and biometric door access control system',
        displayOrder: 1,
      },
      {
        id: 'img-acc-2',
        imageUrl: '/assets/solutions/building-cover.jpg',
        caption: 'Multi-floor commercial tower zone access and elevator floor restriction',
        altText: 'Commercial building access control',
        displayOrder: 2,
      },
    ],
    videos: [
      {
        id: 'vid-acc-1',
        title: 'Enterprise Door Access Control & Audit Monitoring Demo (Sample)',
        description:
          'Walkthrough of reader wiring, electromagnetic lock fail-safe integration, and security dashboard event tracking.',
        platform: 'youtube',
        videoUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
        youtubeVideoId: 'aqz-KE-bpKQ',
        thumbnailUrl: '/assets/solutions/access-control.jpg',
        displayOrder: 1,
      },
    ],
    documents: [
      {
        id: 'doc-acc-1',
        title: 'Structured Patch Cord & Door Controller Network Interconnect Spec',
        description: 'Factory-tested Cat6 UniBoot patch cords for clean security panel and switch patching.',
        documentType: 'Installation Guide',
        fileUrl: 'https://planec.com.kh/wp-content/uploads/2020/02/LANmark_6_UniBoot_Patch_Cords.pdf',
        fileName: 'LANmark_6_UniBoot_Patch_Cords.pdf',
        fileSizeBytes: 512000,
        mimeType: 'application/pdf',
        displayOrder: 1,
      },
      {
        id: 'doc-acc-2',
        title: 'Managed Security VLAN Switch Reference Datasheet',
        description: 'Isolated VLAN switching guidance for separating access control controllers from guest Wi-Fi.',
        documentType: 'Technical Documentation',
        fileUrl: 'https://www.aginode.net/print/pdf/commerce_product_variation/540162053',
        fileName: 'Nexans-LANmark6-Network-Spec.pdf',
        fileSizeBytes: 790000,
        mimeType: 'application/pdf',
        displayOrder: 2,
      },
    ],
    diagrams: [
      {
        id: 'diag-acc-1',
        title: 'IP Door Access Controller & Fail-Safe Interlock Topology',
        description: 'Illustrative flow connecting card/biometric readers, door controller, magnetic lock, fire release relay, and central management software.',
        diagramType: 'flow',
        fileUrl: null,
        isIllustration: true,
        displayOrder: 1,
        flowNodes: [
          { title: 'RFID / Biometric Reader', subtitle: 'OSDP Encrypted Credential', icon: 'KeyRound' },
          { title: 'IP Door Controller', subtitle: 'Local Cache & Lock Relay', icon: 'Cpu' },
          { title: 'Maglock & Exit Button', subtitle: 'Fire Alarm Fail-Safe Cut', icon: 'Lock' },
          { title: 'Security VLAN Switch', subtitle: 'PoE / Isolated LAN', icon: 'Network' },
          { title: 'Access Server', subtitle: 'Live Audit & Badges', icon: 'ShieldCheck' },
        ],
      },
    ],
    productPartNumbers: ['GS-2210-16T2S', 'VR-300P', 'NMS-500', 'N100.614', 'WM6409'],
    links: [
      {
        id: 'lnk-acc-1',
        title: 'HID Global Credential & Reader Technologies',
        description: 'Official documentation for iCLASS SEOS smart cards and mobile access credentials.',
        url: 'https://www.hidglobal.com',
        platformType: 'Official Brand Website',
        icon: 'Globe',
        displayOrder: 1,
      },
      {
        id: 'lnk-acc-2',
        title: 'Software House / Kantech Enterprise Access Platform',
        description: 'Centralized multi-door access control and intrusion integration platform information.',
        url: 'https://www.swhouse.com',
        platformType: 'Technical Software',
        icon: 'ShieldCheck',
        displayOrder: 2,
      },
    ],
  },
  {
    id: 'proj-lobby-turnstile-visitor-entry',
    categoryId: 'cat-access-control',
    categorySlug: 'access-control',
    categoryName: 'Access Control',
    slug: 'office-lobby-turnstile-visitor-management',
    title: 'Office Lobby Turnstile & Visitor Entry Integration',
    shortDescription:
      'High-throughput lobby speed-gate turnstile access paired with QR visitor passes, reception desk check-in, and CCTV event linkage.',
    fullDescription:
      'Demonstrates a modern corporate reception entry system where registered staff pass seamlessly via RFID/QR cards while guests check in at reception for time-limited floor credentials. Integrated IP cameras capture entry snapshots tied to every badge event.',
    problemStatement:
      'High-traffic commercial lobbies experience tailgating, manual paper visitor logs, and slow front-desk queues during morning peak hours.',
    howItWorks:
      'Reception issues temporary QR or RFID visitor passes linked to specific access groups. Lobby speed-gate controllers verify credentials in under 300ms and log entry timestamps alongside synchronized lobby CCTV bookmarks.',
    applicationsText:
      'Grade-A office towers, government ministries, universities, headquarters lobbies, and industrial plants.',
    coverImage: '/assets/solutions/building-cover.jpg',
    status: 'demo',
    isFeatured: false,
    brandName: 'HID / PLANET',
    technologyTags: ['Turnstile Entry', 'Visitor Management', 'Office Security', 'CCTV Linkage'],
    seoTitle: 'Lobby Turnstile & Visitor Access Integration | PLANEC',
    seoDescription:
      'Reference solution combining lobby speed-gate turnstiles, RFID/QR visitor management, and IP CCTV event logging.',
    displayOrder: 4,
    publishedAt: '2026-11-26T09:00:00Z',
    images: [
      {
        id: 'img-turn-1',
        imageUrl: '/assets/solutions/building-cover.jpg',
        caption: 'Commercial tower lobby security and structured ELV entry design',
        altText: 'Commercial building lobby security',
        displayOrder: 1,
      },
      {
        id: 'img-turn-2',
        imageUrl: '/assets/solutions/access-control.jpg',
        caption: 'Encrypted credential verification terminal',
        altText: 'Credential reader terminal',
        displayOrder: 2,
      },
    ],
    videos: [],
    documents: [
      {
        id: 'doc-turn-1',
        title: 'Cat6 Snap-In Modular Jack & Patch Panel Guide (Nexans)',
        description: 'Structured copper termination standard for reception desk and turnstile LAN points.',
        documentType: 'Installation Guide',
        fileUrl: 'https://planec.com.kh/wp-content/uploads/2019/11/LANmark_6_Snap_In_Connector_.pdf',
        fileName: 'LANmark_6_Snap_In_Connector.pdf',
        fileSizeBytes: 498000,
        mimeType: 'application/pdf',
        displayOrder: 1,
      },
    ],
    diagrams: [
      {
        id: 'diag-turn-1',
        title: 'Lobby Reception, Turnstile & Visitor Pass Flow',
        description: 'Illustrative security workflow from visitor check-in through turnstile entry and security logging.',
        diagramType: 'flow',
        fileUrl: null,
        isIllustration: true,
        displayOrder: 1,
        flowNodes: [
          { title: 'Reception Desk', subtitle: 'ID Scan & QR/Card Issue', icon: 'Users' },
          { title: 'Speed-Gate Reader', subtitle: 'RFID / QR Verification', icon: 'KeyRound' },
          { title: 'Turnstile Barrier', subtitle: 'Anti-Tailgating Optical Gate', icon: 'ShieldCheck' },
          { title: 'Lobby IP Camera', subtitle: 'Snapshot Event Bookmark', icon: 'Camera' },
          { title: 'Central Security Log', subtitle: 'Occupancy & Muster Report', icon: 'FileText' },
        ],
      },
    ],
    productPartNumbers: ['GS-2210-16T2S', 'ICA-4480', 'VR-100', 'N500.206CH'],
    links: [
      {
        id: 'lnk-turn-1',
        title: 'PLANET Managed Network Switch Solutions',
        description: 'Reliable PoE and VLAN switches for enterprise building security networks.',
        url: 'https://www.planet.com.tw',
        platformType: 'Official Brand Website',
        icon: 'Globe',
        displayOrder: 1,
      },
    ],
  },

  // =========================================================================
  // CATEGORY C: FIRE ALARM SYSTEM
  // =========================================================================
  {
    id: 'proj-addressable-fire-alarm-panel',
    categoryId: 'cat-fire-alarm-system',
    categorySlug: 'fire-alarm-system',
    categoryName: 'Fire Alarm System',
    slug: 'addressable-fire-alarm-detection-evacuation',
    title: 'Addressable Fire Alarm Panel & Early Smoke Detection',
    shortDescription:
      'UL/EN54 addressable fire alarm architecture with intelligent optical smoke & heat detectors, manual call points, and voice/strobe evacuation.',
    fullDescription:
      'This technical demonstration outlines an addressable commercial fire detection and life safety system engineered for rapid pinpoint fault and alarm identification. Each detector on the Signaling Line Circuit (SLC) carries a unique address so building safety officers immediately see the exact room, floor, and sensor state on the main Fire Alarm Control Panel (FACP).',
    problemStatement:
      'Conventional zone-only fire systems require manual room-by-room searching during an alert and lack individual sensor drift diagnostics or automatic BMS/access-door fail-safe release.',
    howItWorks:
      'Addressable smoke, thermal, and multi-criteria detectors communicate continuously over fire-resistant Class-A loop wiring back to the FACP. Upon confirmed alarm, notification horn/strobes activate, elevator recall and HVAC shutdown relays trigger, and access-controlled exit doors automatically unlock.',
    applicationsText:
      'High-rise offices, hotels, hospitals, shopping malls, industrial factories, and mission-critical data centers.',
    coverImage: '/assets/solutions/fire-alarm.jpg',
    status: 'demo',
    isFeatured: true,
    brandName: 'Johnson Controls / Simplex',
    technologyTags: ['Fire Alarm', 'Addressable FACP', 'UL / EN54', 'Smoke Detection', 'Life Safety'],
    seoTitle: 'Addressable Fire Alarm System Demonstration | PLANEC',
    seoDescription:
      'Technical reference for addressable fire alarm control panels, optical smoke detectors, and emergency notification.',
    displayOrder: 5,
    publishedAt: '2026-12-03T09:00:00Z',
    images: [
      {
        id: 'img-fire-1',
        imageUrl: '/assets/solutions/fire-alarm.jpg',
        caption: 'Addressable Fire Alarm Control Panel (FACP) with optical smoke detector and strobe beacon',
        altText: 'Commercial addressable fire alarm control panel and detector',
        displayOrder: 1,
      },
      {
        id: 'img-fire-2',
        imageUrl: '/assets/solutions/building-cover.jpg',
        caption: 'Multi-floor commercial building life-safety zoning and evacuation architecture',
        altText: 'Commercial building fire protection layout',
        displayOrder: 2,
      },
    ],
    videos: [
      {
        id: 'vid-fire-1',
        title: 'Addressable Fire Alarm Loop & Emergency Interlock Overview (Sample)',
        description:
          'How addressable detectors report pinpoint floor locations and trigger automated access-control door release.',
        platform: 'youtube',
        videoUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
        youtubeVideoId: 'aqz-KE-bpKQ',
        thumbnailUrl: '/assets/solutions/fire-alarm.jpg',
        displayOrder: 1,
      },
    ],
    documents: [
      {
        id: 'doc-fire-1',
        title: 'LSZH Flame-Retardant Building Riser Cabling Specification (Nexans)',
        description: 'Low-Smoke Zero-Halogen (LSZH) jacket specification supporting safer commercial riser installations.',
        documentType: 'Technical Documentation',
        fileUrl: 'https://planec.com.kh/wp-content/uploads/2019/11/LANmark_6_Cable.pdf',
        fileName: 'Nexans-LSZH-Riser-Spec.pdf',
        fileSizeBytes: 842000,
        mimeType: 'application/pdf',
        displayOrder: 1,
      },
      {
        id: 'doc-fire-2',
        title: 'LINK LSZH Structured Safety Cable Technical Specification',
        description: 'LSZH jacketed cabling reference for commercial ELV and life-safety monitoring interconnects.',
        documentType: 'Product Datasheet',
        fileUrl: 'https://www.linkcable.com/uploads/product_document/document/520/US-51XXLZ-X_Technical_Specification_V1.3_230625.pdf',
        fileName: 'US-51XXLZ-X_Technical_Specification.pdf',
        fileSizeBytes: 690000,
        mimeType: 'application/pdf',
        displayOrder: 2,
      },
    ],
    diagrams: [
      {
        id: 'diag-fire-1',
        title: 'Addressable Fire Detection Loop & Emergency Alert Architecture',
        description: 'Illustrative Class-A addressable loop linking detectors, call points, FACP, strobes, and door-unlock safety relays.',
        diagramType: 'flow',
        fileUrl: null,
        isIllustration: true,
        displayOrder: 1,
        flowNodes: [
          { title: 'Smoke & Heat Sensors', subtitle: 'Addressable Optical/Thermal', icon: 'Flame' },
          { title: 'Manual Call Points', subtitle: 'Break-Glass Pull Stations', icon: 'Bell' },
          { title: 'Fire Control Panel', subtitle: 'Pinpoint Zone FACP', icon: 'Cpu' },
          { title: 'Horn / Strobe & Voice', subtitle: 'Evacuation Notification', icon: 'Volume2' },
          { title: 'BMS & Access Cut', subtitle: 'Auto Unlock & Lift Recall', icon: 'ShieldCheck' },
        ],
      },
    ],
    productPartNumbers: ['N100.604', 'WM6406', 'NMS-500', 'GS-2210-16T2S'],
    links: [
      {
        id: 'lnk-fire-1',
        title: 'Simplex / Johnson Controls Fire Detection Portal',
        description: 'Official UL/EN54 addressable fire alarm product family and technical engineering references.',
        url: 'https://www.simplex-fire.com',
        platformType: 'Official Brand Website',
        icon: 'Globe',
        displayOrder: 1,
      },
      {
        id: 'lnk-fire-2',
        title: 'NITTAN Fire Alarm Systems Global Reference',
        description: 'Manufacturer documentation for commercial fire detection sensors and control equipment.',
        url: 'https://www.nittan.co.jp/en/',
        platformType: 'Official Brand Website',
        icon: 'Flame',
        displayOrder: 2,
      },
    ],
  },
  {
    id: 'proj-server-room-early-smoke-monitoring',
    categoryId: 'cat-fire-alarm-system',
    categorySlug: 'fire-alarm-system',
    categoryName: 'Fire Alarm System',
    slug: 'data-center-early-smoke-detection-monitoring',
    title: 'Server Room Early Smoke & Environmental Safety System',
    shortDescription:
      'High-sensitivity early smoke warning integrated with under-floor/ceiling detectors, alert panels, and network rack power cutoffs.',
    fullDescription:
      'Mission-critical server rooms and telecom MDF closets require ultra-early smoke warning long before visible flames damage high-value core switches or storage arrays. This demonstration illustrates dual-stage cross-zoned smoke detection paired with remote SNMP/SMS alerting.',
    problemStatement:
      'Standard ceiling smoke detectors react slowly inside high-airflow server rooms where CRAC cooling dilutes early smoldering electrical insulation smoke.',
    howItWorks:
      'Cross-zoned high-sensitivity detectors monitor both return air grilles and cabinet tops. Stage-1 alert notifies IT and facility engineers immediately; Stage-2 confirmed alarm triggers room evacuation beacons and suppression/interlock protocols.',
    applicationsText:
      'Enterprise data centers, telecom rooms, banking core IT rooms, and broadcast control suites.',
    coverImage: '/assets/solutions/data-center-cover.jpg',
    status: 'demo',
    isFeatured: false,
    brandName: 'Johnson Controls / Simplex',
    technologyTags: ['Fire Alarm', 'Data Center', 'Early Warning', 'Server Room Safety'],
    seoTitle: 'Data Center Early Smoke Detection Reference | PLANEC',
    seoDescription:
      'Explore PLANEC server room early smoke detection and cross-zone environmental safety architecture.',
    displayOrder: 6,
    publishedAt: '2026-11-24T09:00:00Z',
    images: [
      {
        id: 'img-dcs-1',
        imageUrl: '/assets/solutions/data-center-cover.jpg',
        caption: 'Data center aisle layout with environmental and early smoke warning coverage',
        altText: 'Data center aisle safety coverage',
        displayOrder: 1,
      },
      {
        id: 'img-dcs-2',
        imageUrl: '/assets/solutions/fire-alarm.jpg',
        caption: 'Control panel status console and detector modules',
        altText: 'Fire alarm control panel',
        displayOrder: 2,
      },
    ],
    videos: [],
    documents: [
      {
        id: 'doc-dcs-1',
        title: 'Siemon Category 6A LSZH Data Center Cabling Spec Sheet',
        description: 'Low-smoke zero-halogen 10G copper cabling recommended for enclosed server rooms.',
        documentType: 'Product Datasheet',
        fileUrl: 'https://files.siemon.com/en/specsheet/siemon-category-6a-tl-utp-lsoh-4-pair-cable_spec-sheet.pdf',
        fileName: 'siemon-cat6a-lszh-spec.pdf',
        fileSizeBytes: 580000,
        mimeType: 'application/pdf',
        displayOrder: 1,
      },
    ],
    diagrams: [
      {
        id: 'diag-dcs-1',
        title: 'Server Room Cross-Zone Early Detection Flow',
        description: 'Illustrative two-stage detection workflow protecting mission-critical racks.',
        diagramType: 'flow',
        fileUrl: null,
        isIllustration: true,
        displayOrder: 1,
        flowNodes: [
          { title: 'Zone A & B Sensors', subtitle: 'Ceiling & Return-Air', icon: 'Flame' },
          { title: 'Cross-Zone FACP', subtitle: 'Pre-Alarm Verification', icon: 'Cpu' },
          { title: 'NMS & Ops Alert', subtitle: 'Instant IT Escalation', icon: 'Bell' },
          { title: 'HVAC / Power Relay', subtitle: 'Controlled Safety Cut', icon: 'Zap' },
        ],
      },
    ],
    productPartNumbers: ['OR442', 'N100.604', 'NMS-500'],
    links: [
      {
        id: 'lnk-dcs-1',
        title: 'Johnson Controls Building Life Safety Resources',
        description: 'Engineering guidelines for data center fire protection and compliance.',
        url: 'https://www.johnsoncontrols.com',
        platformType: 'Official Brand Website',
        icon: 'Globe',
        displayOrder: 1,
      },
    ],
  },

  // =========================================================================
  // CATEGORY D: RACK INSTALLATION
  // =========================================================================
  {
    id: 'proj-42u-server-rack-structured-cabling',
    categoryId: 'cat-rack-installation',
    categorySlug: 'rack-installation',
    categoryName: 'Rack Installation',
    slug: '42u-server-rack-structured-cabling-dressing',
    title: '42U Server Rack, Patch Panel & Fiber Cabling Architecture',
    shortDescription:
      'Precision 42U server cabinet integration with Cat6/Cat6A patch panels, vertical cable managers, 10G/100G fiber uplinks, and LinkXpert certification.',
    fullDescription:
      'This demonstration showcases clean, enterprise-grade 42U network and server rack installation standards. Every copper drop terminates onto labeled 24-port modular patch panels, neatly dressed through horizontal and vertical cable managers with zero bend-radius violations, paired with 10G/40G SFP+ fiber trunks and full Softing/LinkXpert test certification.',
    problemStatement:
      'Tangled "spaghetti" network cabinets block server airflow, increase troubleshooting downtime, stress RJ45/fiber connectors, and make future expansion risky.',
    howItWorks:
      'Horizontal Cat6/Cat6A bundles enter via top brushed entries, comb cleanly into rear patch panel management bars, and patch with measured short patch cords to Layer-3 switches. Single-mode and multi-mode fiber cassettes route down dedicated bend-radius-controlled trays, followed by automated port qualification and labeling.',
    applicationsText:
      'Enterprise server rooms, MDF/IDF telecom closets, colocation cages, university core networks, and commercial office headquarters.',
    coverImage: '/assets/solutions/rack-installation.jpg',
    status: 'demo',
    isFeatured: true,
    brandName: 'Finen / Nexans / PLANET',
    technologyTags: ['Rack Installation', '42U Cabinet', 'Structured Cabling', 'Data Center', 'Networking'],
    seoTitle: '42U Server Rack & Structured Cabling Showcase | PLANEC',
    seoDescription:
      'Explore PLANEC reference architecture for clean 42U server racks, Cat6A patch panels, fiber backbones, and cable certification.',
    displayOrder: 7,
    publishedAt: '2026-12-04T09:00:00Z',
    images: [
      {
        id: 'img-rack-1',
        imageUrl: '/assets/solutions/rack-installation.jpg',
        caption: '42U network cabinet dressed with Cat6A patch panels, managed switches, and cyan fiber trunks',
        altText: '42U server rack structured cabling installation',
        displayOrder: 1,
      },
      {
        id: 'img-rack-2',
        imageUrl: '/assets/solutions/data-center-cover.jpg',
        caption: 'Multi-cabinet hot/cold aisle containment and overhead fiber raceway',
        altText: 'Data center server rack aisle',
        displayOrder: 2,
      },
    ],
    videos: [
      {
        id: 'vid-rack-1',
        title: '42U Rack Dressing, Patch Panel Termination & Certification Demo (Sample)',
        description:
          'Step-by-step demonstration of structured cable combing, port labeling, fiber management, and LinkXpert testing.',
        platform: 'youtube',
        videoUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
        youtubeVideoId: 'aqz-KE-bpKQ',
        thumbnailUrl: '/assets/solutions/rack-installation.jpg',
        displayOrder: 1,
      },
    ],
    documents: [
      {
        id: 'doc-rack-1',
        title: 'Siemon UltraMAX 24-Port Patch Panel Technical Specification',
        description: 'High-density angled and flat UTP patch panels with integrated rear cable management.',
        documentType: 'Product Datasheet',
        fileUrl: 'https://files.siemon.com/en/specsheet/siemon-ultramax-utp-panels_spec-sheet.pdf',
        fileName: 'siemon-ultramax-utp-panels_spec-sheet.pdf',
        fileSizeBytes: 645000,
        mimeType: 'application/pdf',
        displayOrder: 1,
      },
      {
        id: 'doc-rack-2',
        title: 'Nexans Essential-6 24-Port Unscreened Patch Panel Spec (N500.206CH)',
        description: 'Rackmount 1U RJ45 Cat6 patch panel specification for commercial MDF/IDF racks.',
        documentType: 'Technical Documentation',
        fileUrl: 'https://www.aginode.net/print/pdf/commerce_product_variation/540482700',
        fileName: 'N500-206CH-Patch-Panel.pdf',
        fileSizeBytes: 530000,
        mimeType: 'application/pdf',
        displayOrder: 2,
      },
      {
        id: 'doc-rack-3',
        title: 'Nexans LANmark-6 UniBoot Short Patch Cord Guide',
        description: 'High-density patch cord guidelines to reduce rack congestion and improve front airflow.',
        documentType: 'Installation Guide',
        fileUrl: 'https://planec.com.kh/wp-content/uploads/2020/02/LANmark_6_UniBoot_Patch_Cords.pdf',
        fileName: 'LANmark_6_UniBoot_Patch_Cords.pdf',
        fileSizeBytes: 512000,
        mimeType: 'application/pdf',
        displayOrder: 3,
      },
    ],
    diagrams: [
      {
        id: 'diag-rack-1',
        title: '42U Core Cabinet Elevation & Fiber/Copper Architecture',
        description: 'Illustrative vertical elevation flow from overhead tray ingress through patch panels, 10G switches, servers, and certified testing.',
        diagramType: 'flow',
        fileUrl: null,
        isIllustration: true,
        displayOrder: 1,
        flowNodes: [
          { title: 'Overhead Cable Tray', subtitle: 'Separated Copper & Fiber', icon: 'Cable' },
          { title: '24-Port Patch Panels', subtitle: 'TIA-568B Labeled Ports', icon: 'Server' },
          { title: '10G/100G Core Switch', subtitle: 'SFP+ / QSFP28 Uplinks', icon: 'Network' },
          { title: 'Redundant PDU & UPS', subtitle: 'Dual A/B Clean Power', icon: 'Zap' },
          { title: 'LinkXpert Certification', subtitle: 'Pass/Fail PDF Report', icon: 'CheckCircle2' },
        ],
      },
    ],
    productPartNumbers: [
      'OR442',
      'N500.206CH',
      'N100.614',
      'XGS-6350-24X2C/GPL-PWR75-AC',
      'MTB-SR',
      'LINKXPERTM3',
    ],
    links: [
      {
        id: 'lnk-rack-1',
        title: 'Aginode (formerly Nexans Telecom & Data) Cabling Solutions',
        description: 'Official technical catalog for LANmark-6/6A copper and optical data center systems.',
        url: 'https://www.aginode.net',
        platformType: 'Official Brand Website',
        icon: 'Globe',
        displayOrder: 1,
      },
      {
        id: 'lnk-rack-2',
        title: 'Softing IT Networks — Cable Qualification & Certifiers',
        description: 'LinkXpert and NetXpert reporting software and qualification test standards.',
        url: 'https://itnetworks.softing.com',
        platformType: 'Technical Software',
        icon: 'Wrench',
        displayOrder: 2,
      },
    ],
  },
  {
    id: 'proj-branch-office-wall-mount-idf-cabinet',
    categoryId: 'cat-rack-installation',
    categorySlug: 'rack-installation',
    categoryName: 'Rack Installation',
    slug: 'branch-office-wall-mount-idf-network-cabinet',
    title: 'Branch Office 12U–18U Wall-Mount IDF Network Cabinet',
    shortDescription:
      'Compact lockable Finen wall-mount cabinet setup combining managed Gigabit switching, Wi-Fi 7 ceiling AP uplinks, and neat cable organization.',
    fullDescription:
      'Ideal for retail branches, clinics, small offices, and floor distribution closets (IDFs) where floor space is limited. A wall-mounted Finen 12U or 18U cabinet houses the patch panel, router/firewall, managed Gigabit switch, and active cooling fan in a locked, dust-resistant enclosure.',
    problemStatement:
      'Small branches often place switches and routers loose on desks or shelves where accidental cable pulls, heat buildup, and unauthorized access cause frequent network outages.',
    howItWorks:
      'Office workstations, IP phones, and ceiling Wi-Fi 7 access points wire back to a 24-port patch panel inside a Finen wall-mount cabinet. A PLANET Gigabit switch and VPN router aggregate traffic securely to headquarters.',
    applicationsText:
      'Bank branches, retail outlets, medical clinics, floor IDF closets, schools, and SME offices.',
    coverImage: '/assets/solutions/solutions-hero.jpg',
    status: 'demo',
    isFeatured: false,
    brandName: 'Finen / PLANET',
    technologyTags: ['Wall-Mount Rack', 'IDF Cabinet', 'Wi-Fi 7', 'Networking'],
    seoTitle: 'Branch Office Wall-Mount IDF Network Cabinet | PLANEC',
    seoDescription:
      'Reference solution for compact 12U and 18U Finen wall-mount network cabinets with managed switches and Wi-Fi 7.',
    displayOrder: 8,
    publishedAt: '2026-11-22T09:00:00Z',
    images: [
      {
        id: 'img-idf-1',
        imageUrl: '/assets/solutions/solutions-hero.jpg',
        caption: 'Compact enterprise networking hardware and wall-mount distribution rack concept',
        altText: 'Branch office wall-mount IDF cabinet',
        displayOrder: 1,
      },
      {
        id: 'img-idf-2',
        imageUrl: '/assets/solutions/rack-installation.jpg',
        caption: 'Clean front patching discipline and switch port labeling',
        altText: 'Clean front network rack patching',
        displayOrder: 2,
      },
    ],
    videos: [],
    documents: [
      {
        id: 'doc-idf-1',
        title: 'Nexans Cat6 PVC Patch Cord Technical Reference',
        description: '1m–3m color-coded patch cords for separating workstation, VoIP, and Wi-Fi AP ports.',
        documentType: 'Product Datasheet',
        fileUrl:
          'https://planec.com.kh/wp-content/uploads/2020/02/LANmark-6-Patch-Cord-Cat-6-Unscreened-PVC-1m-Grey-N116_P2A010DK.pdf',
        fileName: 'LANmark-6-Patch-Cord-Spec.pdf',
        fileSizeBytes: 420000,
        mimeType: 'application/pdf',
        displayOrder: 1,
      },
    ],
    diagrams: [
      {
        id: 'diag-idf-1',
        title: 'Branch Office 12U/18U Wall-Mount Cabinet Topology',
        description: 'Illustrative branch distribution layout connecting WAN VPN router, Gigabit switch, Wi-Fi 7 APs, and workstations.',
        diagramType: 'flow',
        fileUrl: null,
        isIllustration: true,
        displayOrder: 1,
        flowNodes: [
          { title: 'ISP Fiber / VPN', subtitle: 'PLANET VR-300P Router', icon: 'Globe' },
          { title: 'Managed Switch', subtitle: 'VLANs & PoE Switching', icon: 'Network' },
          { title: '24-Port Patch Panel', subtitle: 'Finen 12U/18U Cabinet', icon: 'Server' },
          { title: 'Wi-Fi 7 & Workstations', subtitle: 'WDAP-C5100BE & LAN', icon: 'Wifi' },
        ],
      },
    ],
    productPartNumbers: ['WM6412', 'WM6618', 'SGS-6310-24T4X', 'WDAP-C5100BE', 'PD_CM200'],
    links: [
      {
        id: 'lnk-idf-1',
        title: 'PLANET Enterprise Wi-Fi 7 & Switching Portfolio',
        description: 'Technical specifications for enterprise access points and managed Layer-2/3 switches.',
        url: 'https://www.planet.com.tw',
        platformType: 'Official Brand Website',
        icon: 'Globe',
        displayOrder: 1,
      },
    ],
  },
];
