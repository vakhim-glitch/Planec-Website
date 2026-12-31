import { COMPANY_INFO } from './planecData.js';

export const INITIAL_ABOUT_DATA = {
  profile: {
    companyName: 'PLANEC Co., Ltd',
    foundedYear: String(COMPANY_INFO.foundedYear || 2016),
    heroTitle: 'Connecting Technology. Empowering Businesses.',
    heroDescription:
      'PLANEC delivers technology products and infrastructure solutions that help businesses build reliable, secure, and connected environments.',
    heroSupportingText:
      'Your trusted partner for ICT, networking, and infrastructure solutions in Cambodia.',
    heroImage: '/assets/about/about-hero.jpg',
    overviewTitle: 'Who We Are',
    overviewIntro:
      'Founded in 2016 in Cambodia, PLANEC Co., Ltd is a specialized ICT, networking, structured cabling, and security infrastructure distributor and technology solutions provider serving corporate enterprises, contractors, system integrators, and institutions.',
    overviewFocus:
      'Our core business focuses on supplying genuine copper and optical fiber structured cabling, enterprise and industrial Ethernet switching, 19-inch server and network enclosures, field cable testing tools, and electronic security & life safety systems.',
    overviewExpertise:
      'We organize our technical portfolio across Data Center, Commercial Building, and Factory environments—combining established international brands with practical product selection, Bill of Materials (BOM) guidance, and accessible technical documentation.',
    overviewCommitment:
      'From transparent catalog specifications and structured quotation workflows to local coordination from our Phnom Penh distribution center, PLANEC is dedicated to dependable service and long-term customer relationships.',
    overviewImage: '/assets/about/about-office.jpg',
    visionTitle: 'Our Vision',
    visionText:
      'To be a trusted and reliable technology partner empowering businesses through modern, secure, and connected infrastructure solutions.',
    missionTitle: 'Our Mission',
    missionText:
      'To deliver quality ICT, networking, security, and infrastructure products and solutions backed by product knowledge, dependable service, and long-term customer relationships.',
    address: COMPANY_INFO.address,
    phonePrimary: COMPANY_INFO.tel,
    phoneSecondary: COMPANY_INFO.telMobile,
    emailSales: COMPANY_INFO.emailSales,
    emailInfo: COMPANY_INFO.emailInfo,
    website: COMPANY_INFO.website,
    businessHours: COMPANY_INFO.hours,
    googleMapsUrl: COMPANY_INFO.googleMapsUrl,
    googleMapsEmbedUrl: 'https://maps.google.com/maps?q=11.4982,104.8812&z=15&output=embed',
    companyProfilePdf: COMPANY_INFO.companyProfilePdf,
    whyChoose: [
      {
        id: 'why-1',
        title: 'Genuine Quality Products',
        description:
          'Authentic ICT, structured cabling, networking, and security hardware sourced through verified manufacturer channels.',
      },
      {
        id: 'why-2',
        title: 'Trusted Technology Brands',
        description:
          'Direct catalog access across recognized international brands for cabling, switching, racks, testers, and ELV security.',
      },
      {
        id: 'why-3',
        title: 'Complete Infrastructure Solutions',
        description:
          'Coordinated product portfolios tailored for Data Center, Commercial Building, and Factory deployments.',
      },
      {
        id: 'why-4',
        title: 'B2B and Reseller Support',
        description:
          'Structured quotation workflows and dedicated reseller pricing tiers for verified contractors and system integrators.',
      },
      {
        id: 'why-5',
        title: 'Transparent Product Information',
        description:
          'Clear SKU references, product specifications, and downloadable technical documentation directly on our website.',
      },
      {
        id: 'why-6',
        title: 'Technical Product Guidance',
        description:
          'Practical assistance on compatible system components, BOM reviews, and technical datasheet inquiries.',
      },
      {
        id: 'why-7',
        title: 'Dedicated Customer Service',
        description:
          'Responsive Phnom Penh sales and support desk reachable via web inquiry, phone, email, and official Telegram channels.',
      },
    ],
  },
  milestones: [
    {
      id: 'ms-1',
      label: 'Founded 2016',
      title: 'Establishing PLANEC Co., Ltd in Cambodia',
      description:
        'PLANEC Co., Ltd was founded in 2016 in Phnom Penh, Cambodia, focused on supplying dependable IT network infrastructure, copper and fiber optic structured cabling, and ELV systems for commercial projects.',
      imageUrl: '/assets/about/about-office.jpg',
      sortOrder: 1,
      isActive: true,
    },
    {
      id: 'ms-2',
      label: 'Core Portfolio',
      title: 'Structured Cabling, Networking & Rack Systems',
      description:
        'Built an integrated distribution portfolio covering Category 6/6A copper and optical fiber connectivity, managed and industrial Ethernet switching, 19-inch server racks, and cable qualification instruments.',
      imageUrl: '/assets/solutions/data-center-cover.jpg',
      sortOrder: 2,
      isActive: true,
    },
    {
      id: 'ms-3',
      label: 'ELV & Life Safety',
      title: 'Building Security & Life Safety Infrastructure',
      description:
        'Expanded our offering across integrated Building Security and Life Safety Systems, supporting video surveillance, access control, intrusion detection, and addressable fire alarm infrastructure.',
      imageUrl: '/assets/solutions/building-cover.jpg',
      sortOrder: 3,
      isActive: true,
    },
    {
      id: 'ms-4',
      label: 'Today',
      title: 'Digital Catalog, Reseller Support & Solutions Hub',
      description:
        'Serving businesses, contractors, and registered B2B resellers across Cambodia with an online product catalog, structured quotation workflows, technical documentation access, and Data Center, Building, and Factory solutions.',
      imageUrl: '/assets/solutions/factory-cover.jpg',
      sortOrder: 4,
      isActive: true,
    },
  ],
  values: [
    {
      id: 'val-1',
      title: 'Integrity',
      icon: 'ShieldCheck',
      description:
        'We conduct business with honesty, transparency, and fairness in every customer, reseller, and vendor interaction.',
      sortOrder: 1,
      isActive: true,
    },
    {
      id: 'val-2',
      title: 'Customer Commitment',
      icon: 'HeartHandshake',
      description:
        'We take the time to understand project and procurement needs and respond with practical, reliable support.',
      sortOrder: 2,
      isActive: true,
    },
    {
      id: 'val-3',
      title: 'Innovation',
      icon: 'Lightbulb',
      description:
        'We stay aligned with evolving networking, optical fiber, and building technology standards to help clients modernize.',
      sortOrder: 3,
      isActive: true,
    },
    {
      id: 'val-4',
      title: 'Collaboration',
      icon: 'Users',
      description:
        'We work closely with global brands, contractors, system integrators, and end users to deliver cohesive systems.',
      sortOrder: 4,
      isActive: true,
    },
    {
      id: 'val-5',
      title: 'Excellence',
      icon: 'Award',
      description:
        'We uphold disciplined standards in product authenticity, specification accuracy, and commercial execution.',
      sortOrder: 5,
      isActive: true,
    },
  ],
  strengths: [
    {
      id: 'str-1',
      title: 'ICT Product Distribution',
      icon: 'Package',
      description:
        'Reliable local supply of authentic IT networking, cabling, enclosure, and security hardware from Phnom Penh.',
      sortOrder: 1,
      isActive: true,
    },
    {
      id: 'str-2',
      title: 'Networking & Connectivity',
      icon: 'Network',
      description:
        'End-to-end Cat6/Cat6A copper, OM3/OM4/OS2 fiber optics, patch panels, and active Ethernet switching.',
      sortOrder: 2,
      isActive: true,
    },
    {
      id: 'str-3',
      title: 'Technology Brand Partnerships',
      icon: 'Handshake',
      description:
        'Established channels with recognized international cabling, networking, enclosure, testing, and security brands.',
      sortOrder: 3,
      isActive: true,
    },
    {
      id: 'str-4',
      title: 'Data Center Infrastructure',
      icon: 'Server',
      description:
        'High-density server racks, optical fiber trunks, copper patching, cable management, and testing tools.',
      sortOrder: 4,
      isActive: true,
    },
    {
      id: 'str-5',
      title: 'Building & Security Technologies',
      icon: 'Building2',
      description:
        'Integrated CCTV video surveillance, access control, intrusion detection, fire alarm, and structured cabling.',
      sortOrder: 5,
      isActive: true,
    },
    {
      id: 'str-6',
      title: 'Industrial Networking',
      icon: 'Factory',
      description:
        'Hardened DIN-rail Ethernet switches, industrial fiber connectivity, and plant communication infrastructure.',
      sortOrder: 6,
      isActive: true,
    },
    {
      id: 'str-7',
      title: 'Technical Product Knowledge',
      icon: 'BookOpen',
      description:
        'Practical SKU guidance, compatible component pairing, and accessible technical datasheets.',
      sortOrder: 7,
      isActive: true,
    },
    {
      id: 'str-8',
      title: 'Customer & Business Support',
      icon: 'Headset',
      description:
        'Dedicated sales desk supporting corporate buyers, contractors, and registered B2B resellers nationwide.',
      sortOrder: 8,
      isActive: true,
    },
  ],
  industries: [
    {
      id: 'ind-1',
      slug: 'commercial-corporate-offices',
      title: 'Commercial & Corporate Offices',
      description:
        'Structured LAN cabling, enterprise switching, access control, and video surveillance suited for modern office towers and corporate workspaces.',
      imageUrl: '/assets/solutions/building-cover.jpg',
      solutionSlug: 'building',
      sortOrder: 1,
      isActive: true,
    },
    {
      id: 'ind-2',
      slug: 'data-centers',
      title: 'Data Centers',
      description:
        'High-density server cabinets, optical fiber and copper patching, rack organization, and field cable testing infrastructure.',
      imageUrl: '/assets/solutions/data-center-cover.jpg',
      solutionSlug: 'data-center',
      sortOrder: 2,
      isActive: true,
    },
    {
      id: 'ind-3',
      slug: 'manufacturing-factories',
      title: 'Manufacturing & Factories',
      description:
        'Industrial Ethernet switches, rugged fiber backbones, perimeter CCTV, and facility communication systems suited for plant operations.',
      imageUrl: '/assets/solutions/factory-cover.jpg',
      solutionSlug: 'factory',
      sortOrder: 3,
      isActive: true,
    },
    {
      id: 'ind-4',
      slug: 'hospitality-hotels',
      title: 'Hospitality & Hotels',
      description:
        'Reliable guest and back-of-house network cabling, PoE switching, access control, and life safety systems for hotel properties.',
      imageUrl: '/assets/about/industry-hospitality.jpg',
      solutionSlug: 'building',
      sortOrder: 4,
      isActive: true,
    },
    {
      id: 'ind-5',
      slug: 'education-institutions',
      title: 'Education Institutions',
      description:
        'Campus fiber backbones, classroom structured cabling, managed switches, and campus security systems supporting connected learning.',
      imageUrl: '/assets/about/industry-education.jpg',
      solutionSlug: 'building',
      sortOrder: 5,
      isActive: true,
    },
    {
      id: 'ind-6',
      slug: 'healthcare-facilities',
      title: 'Healthcare Facilities',
      description:
        'Dependable network connectivity, access control, fire detection, and structured cabling designed for clinics and medical centers.',
      imageUrl: '/assets/about/industry-healthcare.jpg',
      solutionSlug: 'building',
      sortOrder: 6,
      isActive: true,
    },
    {
      id: 'ind-7',
      slug: 'government-public-infrastructure',
      title: 'Government & Public Infrastructure',
      description:
        'Standards-compliant structured cabling, core switching, server room enclosures, and security systems for institutional facilities.',
      imageUrl: '/assets/about/about-hero.jpg',
      solutionSlug: 'data-center',
      sortOrder: 7,
      isActive: true,
    },
    {
      id: 'ind-8',
      slug: 'retail-commercial-buildings',
      title: 'Retail & Commercial Buildings',
      description:
        'Integrated network infrastructure, CCTV monitoring, public address, and fire safety components for multi-tenant commercial complexes.',
      imageUrl: '/assets/about/about-office.jpg',
      solutionSlug: 'building',
      sortOrder: 8,
      isActive: true,
    },
  ],
};

export const INITIAL_FAQ_CATEGORIES = [
  {
    id: 1,
    slug: 'general',
    name: 'General Information',
    description: 'Company overview, location, business hours, and official contact channels.',
    icon: 'Building2',
    sortOrder: 1,
  },
  {
    id: 2,
    slug: 'products',
    name: 'Products',
    description: 'Catalog brands, product search, SKU specifications, and availability inquiries.',
    icon: 'Package',
    sortOrder: 2,
  },
  {
    id: 3,
    slug: 'shop-quotations',
    name: 'Shop & Quotations',
    description: 'Browsing the catalog, building a quotation cart, and requesting official quotes.',
    icon: 'ShoppingCart',
    sortOrder: 3,
  },
  {
    id: 4,
    slug: 'reseller',
    name: 'Reseller',
    description: 'Reseller account access, B2B pricing tiers, and partner applications.',
    icon: 'Handshake',
    sortOrder: 4,
  },
  {
    id: 5,
    slug: 'solutions',
    name: 'Solutions',
    description: 'Data Center, Building, and Factory technology solutions and consultations.',
    icon: 'Layers',
    sortOrder: 5,
  },
  {
    id: 6,
    slug: 'technical-docs',
    name: 'Technical Documentation',
    description: 'Product datasheets, technical documents, and specification requests.',
    icon: 'FileText',
    sortOrder: 6,
  },
];

export const INITIAL_FAQS = [
  // A. General Information
  {
    id: 'faq-1',
    categoryId: 1,
    categorySlug: 'general',
    categoryName: 'General Information',
    question: 'What does PLANEC do?',
    answer:
      'PLANEC Co., Ltd is a Cambodian ICT, networking, structured cabling, and security infrastructure distributor and technology solutions provider founded in 2016. We supply authentic network infrastructure products and integrated solution components for Data Centers, Commercial Buildings, and Factories.',
    relatedLinks: [
      { label: 'About Us', to: '/about' },
      { label: 'Explore Solutions', to: '/solutions' },
    ],
    sortOrder: 1,
    isPublished: true,
  },
  {
    id: 'faq-2',
    categoryId: 1,
    categorySlug: 'general',
    categoryName: 'General Information',
    question: 'Where is PLANEC located?',
    answer:
      'Our office and distribution center is located at #B28, Chamkadong, Sangkat Dangkao, Khan Dangkao, Phnom Penh, Cambodia. You can view our exact location map and open directions from our Contact Us page.',
    relatedLinks: [{ label: 'Contact Us & Map', to: '/contact' }],
    sortOrder: 2,
    isPublished: true,
  },
  {
    id: 'faq-3',
    categoryId: 1,
    categorySlug: 'general',
    categoryName: 'General Information',
    question: 'How can I contact PLANEC?',
    answer:
      'You can reach PLANEC through our online Contact Us inquiry form, by telephone at (+855) 23 216 425 or (+855) 16 400 330, by email at sale@planec.com.kh or info@planec.com.kh, or via our official Telegram sales channel.',
    relatedLinks: [{ label: 'Open Contact Form', to: '/contact' }],
    sortOrder: 3,
    isPublished: true,
  },
  {
    id: 'faq-4',
    categoryId: 1,
    categorySlug: 'general',
    categoryName: 'General Information',
    question: "What are PLANEC's business hours?",
    answer:
      'PLANEC operates from 8:00 AM to 5:00 PM, Monday through Saturday. Online inquiries submitted outside operating hours are logged automatically and reviewed on the next business day.',
    relatedLinks: [{ label: 'Contact Us', to: '/contact' }],
    sortOrder: 4,
    isPublished: true,
  },
  {
    id: 'faq-5',
    categoryId: 1,
    categorySlug: 'general',
    categoryName: 'General Information',
    question: 'Does PLANEC serve corporate customers and resellers?',
    answer:
      'Yes. PLANEC supports corporate end users, system integrators, MEP and ICT contractors, and registered B2B resellers across Cambodia with transparent catalog browsing and structured quotation workflows.',
    relatedLinks: [
      { label: 'Partnership Page', to: '/partnership' },
      { label: 'Visit Shop', to: '/shop' },
    ],
    sortOrder: 5,
    isPublished: true,
  },

  // B. Products
  {
    id: 'faq-6',
    categoryId: 2,
    categorySlug: 'products',
    categoryName: 'Products',
    question: 'What types of products does PLANEC offer?',
    answer:
      'PLANEC offers structured copper and fiber optic cabling, patch panels and patch cords, 19-inch server racks and wall-mount cabinets, managed and industrial Ethernet switches, cable testing instruments, CCTV video surveillance, access control, and fire alarm system components.',
    relatedLinks: [{ label: 'Browse Products Hub', to: '/products' }],
    sortOrder: 6,
    isPublished: true,
  },
  {
    id: 'faq-7',
    categoryId: 2,
    categorySlug: 'products',
    categoryName: 'Products',
    question: 'Which brands are available at PLANEC?',
    answer:
      'Our verified partner and product catalog includes established international brands such as Nexans / Aginode, Siemon, LINK, PLANET, Finen, TYCO (Exacq, Software House), HID, Softing / LinkXpert, Johnson Controls / Simplex, and NITTAN.',
    relatedLinks: [
      { label: 'Authorized Partners', to: '/partnership' },
      { label: 'Explore Products', to: '/products' },
    ],
    sortOrder: 7,
    isPublished: true,
  },
  {
    id: 'faq-8',
    categoryId: 2,
    categorySlug: 'products',
    categoryName: 'Products',
    question: 'How can I find a specific product or part number?',
    answer:
      'Use the top navigation search bar or visit the Shop page to search directly by exact part number (SKU), brand name, or product description. You can also filter by product category.',
    relatedLinks: [{ label: 'Search in Shop', to: '/shop' }],
    sortOrder: 8,
    isPublished: true,
  },
  {
    id: 'faq-9',
    categoryId: 2,
    categorySlug: 'products',
    categoryName: 'Products',
    question: 'Are product specifications available on the website?',
    answer:
      'Yes. Each product detail page in the Shop displays core product information, brand, category, part number, and linked manufacturer datasheets or technical documents where available.',
    relatedLinks: [{ label: 'View Shop Catalog', to: '/shop' }],
    sortOrder: 9,
    isPublished: true,
  },
  {
    id: 'faq-10',
    categoryId: 2,
    categorySlug: 'products',
    categoryName: 'Products',
    question: 'Are all products authentic and sourced from trusted brands?',
    answer:
      'Yes. PLANEC distributes genuine products sourced through established manufacturer and authorized brand distribution channels.',
    relatedLinks: [{ label: 'Our Partners', to: '/partnership' }],
    sortOrder: 10,
    isPublished: true,
  },
  {
    id: 'faq-11',
    categoryId: 2,
    categorySlug: 'products',
    categoryName: 'Products',
    question: 'How can I inquire about product availability?',
    answer:
      'You can check stock indicators listed on the Shop page and confirm live warehouse availability or lead times by submitting a Product Inquiry on our Contact page or contacting our sales desk on Telegram.',
    relatedLinks: [
      { label: 'Submit Product Inquiry', to: '/contact' },
      { label: 'Open Shop', to: '/shop' },
    ],
    sortOrder: 11,
    isPublished: true,
  },

  // C. Shop & Quotations
  {
    id: 'faq-12',
    categoryId: 3,
    categorySlug: 'shop-quotations',
    categoryName: 'Shop & Quotations',
    question: 'How do I browse products in the Shop?',
    answer:
      'Navigate to the Shop page from the top menu to browse all available SKUs, filter by product category or brand, sort listings, and click any product card to view full details.',
    relatedLinks: [{ label: 'Open Shop', to: '/shop' }],
    sortOrder: 12,
    isPublished: true,
  },
  {
    id: 'faq-13',
    categoryId: 3,
    categorySlug: 'shop-quotations',
    categoryName: 'Shop & Quotations',
    question: 'How do I request a quotation?',
    answer:
      'Add the products and quantities you need to your Quotation Cart in the Shop and submit your quotation request, or use the Contact Us page and select "Request a Quotation" to send your project requirements directly to our sales team.',
    relatedLinks: [
      { label: 'Shop & Quotation Cart', to: '/shop' },
      { label: 'Request a Quotation', to: '/contact' },
    ],
    sortOrder: 13,
    isPublished: true,
  },
  {
    id: 'faq-14',
    categoryId: 3,
    categorySlug: 'shop-quotations',
    categoryName: 'Shop & Quotations',
    question: 'Can I submit an inquiry for multiple products?',
    answer:
      'Yes. You can add multiple products and quantities to your Quotation Cart in a single submission, or list multiple part numbers and quantities in your Contact Us inquiry message.',
    relatedLinks: [{ label: 'Go to Shop', to: '/shop' }],
    sortOrder: 14,
    isPublished: true,
  },
  {
    id: 'faq-15',
    categoryId: 3,
    categorySlug: 'shop-quotations',
    categoryName: 'Shop & Quotations',
    question: 'How does the quotation process work?',
    answer:
      'Once you submit a quotation request through the Shop cart or Contact form, PLANEC logs your request and generates an official quotation summary. Our sales team reviews stock availability and project quantities and follows up through your provided email, phone, or Telegram contact.',
    relatedLinks: [{ label: 'My Quotations', to: '/account' }],
    sortOrder: 15,
    isPublished: true,
  },
  {
    id: 'faq-16',
    categoryId: 3,
    categorySlug: 'shop-quotations',
    categoryName: 'Shop & Quotations',
    question: 'Can I contact PLANEC via Telegram or email for fast assistance?',
    answer:
      'Yes. Our sales team is available via our official Telegram channels (accessible across the website header, footer, and Contact page) as well as by email at sale@planec.com.kh.',
    relatedLinks: [{ label: 'Contact Channels', to: '/contact' }],
    sortOrder: 16,
    isPublished: true,
  },

  // D. Reseller
  {
    id: 'faq-17',
    categoryId: 4,
    categorySlug: 'reseller',
    categoryName: 'Reseller',
    question: 'What is a PLANEC Reseller account?',
    answer:
      'A PLANEC Reseller account is a verified B2B partner account designed for system integrators, ICT contractors, and dealers who regularly procure infrastructure and security equipment through PLANEC.',
    relatedLinks: [{ label: 'Partnership Program', to: '/partnership' }],
    sortOrder: 17,
    isPublished: true,
  },
  {
    id: 'faq-18',
    categoryId: 4,
    categorySlug: 'reseller',
    categoryName: 'Reseller',
    question: 'How do I register or apply as a reseller?',
    answer:
      'You can submit a partner application on our Partnership page with your company details, contact person, and brands of interest, or register an account and contact our channel team for B2B reseller approval.',
    relatedLinks: [
      { label: 'Apply on Partnership Page', to: '/partnership' },
      { label: 'Register Account', to: '/register' },
    ],
    sortOrder: 18,
    isPublished: true,
  },
  {
    id: 'faq-19',
    categoryId: 4,
    categorySlug: 'reseller',
    categoryName: 'Reseller',
    question: 'How do reseller prices appear on the website?',
    answer:
      'Standard visitors and End User accounts see List / DSRP pricing. Once signed in with an approved Reseller account, eligible reseller pricing tiers appear automatically across the Shop and Quotation Cart.',
    relatedLinks: [
      { label: 'Sign In', to: '/login' },
      { label: 'View Shop', to: '/shop' },
    ],
    sortOrder: 19,
    isPublished: true,
  },
  {
    id: 'faq-20',
    categoryId: 4,
    categorySlug: 'reseller',
    categoryName: 'Reseller',
    question: 'Who can access reseller pricing?',
    answer:
      'Reseller pricing is restricted to approved, signed-in B2B reseller accounts and authorized PLANEC staff accounts. Guests and standard accounts cannot view confidential reseller pricing.',
    relatedLinks: [{ label: 'My Account', to: '/account' }],
    sortOrder: 20,
    isPublished: true,
  },

  // E. Solutions
  {
    id: 'faq-21',
    categoryId: 5,
    categorySlug: 'solutions',
    categoryName: 'Solutions',
    question: 'What technology solutions does PLANEC provide?',
    answer:
      'PLANEC organizes its technology solutions into three primary domains: Data Center Solutions, Building Solutions, and Factory Solutions, combining structured cabling, networking, enclosures, and electronic security systems.',
    relatedLinks: [{ label: 'Solutions Overview', to: '/solutions' }],
    sortOrder: 21,
    isPublished: true,
  },
  {
    id: 'faq-22',
    categoryId: 5,
    categorySlug: 'solutions',
    categoryName: 'Solutions',
    question: 'Does PLANEC provide Data Center solutions?',
    answer:
      'Yes. Our Data Center Solutions cover Data Center Infrastructure, Server & Network Rack Solutions, Structured Cabling Systems, Fiber Optic Solutions, Power Distribution & UPS, Cooling & Environmental Monitoring, and Data Center Management.',
    relatedLinks: [{ label: 'Data Center Solutions', to: '/solutions/data-center' }],
    sortOrder: 22,
    isPublished: true,
  },
  {
    id: 'faq-23',
    categoryId: 5,
    categorySlug: 'solutions',
    categoryName: 'Solutions',
    question: 'Does PLANEC provide Building and Security solutions?',
    answer:
      'Yes. Our Building Solutions encompass CCTV & Video Surveillance, Access Control Systems, Fire Alarm Systems, Intrusion Detection Systems, Structured Cabling, Smart Building Management, Public Address Systems, and Building Network Infrastructure.',
    relatedLinks: [{ label: 'Building Solutions', to: '/solutions/building' }],
    sortOrder: 23,
    isPublished: true,
  },
  {
    id: 'faq-24',
    categoryId: 5,
    categorySlug: 'solutions',
    categoryName: 'Solutions',
    question: 'Does PLANEC provide Factory / Industrial solutions?',
    answer:
      'Yes. Our Factory Solutions cover Industrial Networking, Industrial Fiber Optic, CCTV & Surveillance, Access Control Systems, Fire Alarm & Detection, Industrial Communication, Factory Network Infrastructure, and Monitoring & Control Systems.',
    relatedLinks: [{ label: 'Factory Solutions', to: '/solutions/factory' }],
    sortOrder: 24,
    isPublished: true,
  },
  {
    id: 'faq-25',
    categoryId: 5,
    categorySlug: 'solutions',
    categoryName: 'Solutions',
    question: 'How can I request a solution consultation?',
    answer:
      'You can submit a consultation request from any Solutions page or via the Contact Us page by selecting "Project Consultation" as the inquiry type and describing your site environment and requirements.',
    relatedLinks: [
      { label: 'Request Consultation', to: '/contact' },
      { label: 'Solutions Hub', to: '/solutions' },
    ],
    sortOrder: 25,
    isPublished: true,
  },

  // F. Technical Documentation
  {
    id: 'faq-26',
    categoryId: 6,
    categorySlug: 'technical-docs',
    categoryName: 'Technical Documentation',
    question: 'Where can I find product datasheets and documents?',
    answer:
      'Product datasheets and technical PDFs are available directly on individual Product Detail pages in the Shop and in the Technical Documents section of each Solutions category page.',
    relatedLinks: [
      { label: 'Browse Shop', to: '/shop' },
      { label: 'Solutions Hub', to: '/solutions' },
    ],
    sortOrder: 26,
    isPublished: true,
  },
  {
    id: 'faq-27',
    categoryId: 6,
    categorySlug: 'technical-docs',
    categoryName: 'Technical Documentation',
    question: 'Can I download technical documents from product or solution pages?',
    answer:
      'Yes. Published datasheets and technical brochures can be viewed or downloaded directly where provided on the website.',
    relatedLinks: [{ label: 'About Us & Company Overview', to: '/about#overview' }],
    sortOrder: 27,
    isPublished: true,
  },
  {
    id: 'faq-28',
    categoryId: 6,
    categorySlug: 'technical-docs',
    categoryName: 'Technical Documentation',
    question: 'What if a product document is not listed on the website?',
    answer:
      'If a specific datasheet, compliance document, or manual is not yet listed online, please submit a "Technical Information" inquiry via our Contact Us page including the exact product name or part number.',
    relatedLinks: [{ label: 'Request Technical Document', to: '/contact' }],
    sortOrder: 28,
    isPublished: true,
  },
  {
    id: 'faq-29',
    categoryId: 6,
    categorySlug: 'technical-docs',
    categoryName: 'Technical Documentation',
    question: 'How can I request additional technical specifications?',
    answer:
      'Use the Contact Us form with the "Technical Information" inquiry type and specify the SKU or solution category you are evaluating, or message our sales desk on Telegram.',
    relatedLinks: [{ label: 'Contact Our Team', to: '/contact' }],
    sortOrder: 29,
    isPublished: true,
  },
];

export const INITIAL_SAMPLE_INQUIRIES = [
  {
    id: 'inq-seed-1',
    referenceCode: 'INQ-20261201-PL101',
    fullName: 'Sokha Meas',
    companyName: 'Phnom Penh Tower Operations',
    email: 'sokha.meas@example.com.kh',
    phone: '+855 12 345 678',
    subject: 'Cat6A Cabling & 42U Rack Availability',
    inquiryType: 'Request a Quotation',
    relatedPartNumber: 'FN-42U-8010',
    message:
      'We are planning a server room upgrade and would like an official quotation and lead time for 42U server cabinets and Cat6A shielded patch panels.',
    status: 'New',
    internalNotes: '',
    submittedAt: '2026-12-01T09:15:00.000Z',
  },
  {
    id: 'inq-seed-2',
    referenceCode: 'INQ-20261130-PL098',
    fullName: 'Vichea Lim',
    companyName: 'Mekong Industrial Park Engineering',
    email: 'vichea.lim@example.com.kh',
    phone: '+855 16 778 900',
    subject: 'Industrial DIN-Rail Switch Technical Datasheet Request',
    inquiryType: 'Technical Information',
    relatedPartNumber: 'IGS-10020PT',
    message:
      'Please share the latest operating temperature specifications and fiber SFP compatibility sheet for PLANET industrial PoE switches.',
    status: 'In Progress',
    internalNotes: 'Assigned to presales engineering desk for datasheet follow-up.',
    submittedAt: '2026-11-30T04:40:00.000Z',
  },
];
