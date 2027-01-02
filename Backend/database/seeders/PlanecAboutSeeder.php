<?php

namespace Database\Seeders;

use App\Models\CompanyIndustry;
use App\Models\CompanyMilestone;
use App\Models\CompanyProfile;
use App\Models\CompanyStrength;
use App\Models\CompanyValue;
use App\Models\Faq;
use App\Models\FaqCategory;
use Illuminate\Database\Seeder;

class PlanecAboutSeeder extends Seeder
{
    public function run(): void
    {
        CompanyProfile::updateOrCreate(
            ['id' => 1],
            [
                'company_name' => 'PLANEC Co., Ltd',
                'founded_year' => '2016',
                'hero_title' => 'Connecting Technology. Empowering Businesses.',
                'hero_description' => 'PLANEC delivers technology products and infrastructure solutions that help businesses build reliable, secure, and connected environments.',
                'hero_supporting_text' => 'Your trusted partner for ICT, networking, and infrastructure solutions in Cambodia.',
                'hero_image' => '/assets/about/about-hero.jpg',
                'overview_title' => 'Who We Are',
                'overview_intro' => 'Founded in 2016 in Cambodia, PLANEC Co., Ltd is a specialized ICT, networking, structured cabling, and security infrastructure distributor and technology solutions provider serving businesses, contractors, system integrators, and institutions nationwide.',
                'overview_focus' => 'We focus on supplying authentic copper and fiber optic networks, enterprise and industrial Ethernet switching, server and network rack enclosures, cable testing tools, and electronic security & life safety systems.',
                'overview_expertise' => 'Our product portfolio spans Data Center, Commercial Building, and Factory environments, uniting international technology manufacturers with practical product knowledge, Bill of Materials (BOM) guidance, and technical documentation.',
                'overview_commitment' => 'From initial product selection and official quotation requests to local stock availability in Phnom Penh and ongoing reseller coordination, PLANEC is committed to dependable service and long-term business partnerships.',
                'overview_image' => '/assets/about/about-office.jpg',
                'vision_title' => 'Our Vision',
                'vision_text' => 'To be a trusted and reliable technology partner empowering businesses through modern, secure, and connected infrastructure solutions.',
                'mission_title' => 'Our Mission',
                'mission_text' => 'To deliver quality ICT, networking, security, and infrastructure products and solutions backed by product knowledge, dependable service, and long-term customer relationships.',
                'address' => '#B28, Chamkadong, Sangkat Dangkao, Khan Dangkao, Phnom Penh, Cambodia',
                'phone_primary' => '(+855) 23 216 425',
                'phone_secondary' => '(+855) 16 400 330',
                'email_sales' => 'sale@planec.com.kh',
                'email_info' => 'info@planec.com.kh',
                'website' => 'https://www.planec.com.kh',
                'business_hours' => '8:00 AM – 5:00 PM, Monday – Saturday',
                'google_maps_url' => 'https://maps.app.goo.gl/8JHJ7WzVJsBsHdNs5',
                'google_maps_embed_url' => 'https://maps.google.com/maps?q=11.4982,104.8812&z=15&output=embed',
                'company_profile_pdf' => '/assets/aistudio/company_profile_5538a72c.pdf',
                'why_choose_json' => [
                    ['title' => 'Genuine Quality Products', 'description' => 'Authentic ICT, cabling, networking, and security equipment sourced from established international manufacturers.'],
                    ['title' => 'Trusted Technology Brands', 'description' => 'Direct portfolio access across structured cabling, switching, server enclosures, testing instruments, and ELV security brands.'],
                    ['title' => 'Complete Infrastructure Solutions', 'description' => 'Coordinated product selections covering Data Center, Building, and Factory infrastructure layers.'],
                    ['title' => 'B2B and Reseller Support', 'description' => 'Structured quotation workflows and registered reseller account pricing tiers for contractors and system integrators.'],
                    ['title' => 'Transparent Product Information', 'description' => 'Clear specifications, SKU references, and downloadable technical datasheets across our online catalog.'],
                    ['title' => 'Technical Product Guidance', 'description' => 'Practical assistance on compatible system components, BOM planning, and product documentation.'],
                    ['title' => 'Dedicated Customer Service', 'description' => 'Responsive Phnom Penh sales and support team reachable via website inquiry, phone, email, and Telegram.'],
                ],
            ]
        );

        $milestones = [
            [
                'sort_order' => 1,
                'label' => 'Founded 2016',
                'title' => 'Establishing PLANEC Co., Ltd in Cambodia',
                'description' => 'PLANEC Co., Ltd was founded in 2016 in Phnom Penh, Cambodia, with a dedicated focus on reliable IT network infrastructure, copper and fiber optic structured cabling, and ELV systems for local businesses and contractors.',
                'image_url' => '/assets/about/about-office.jpg',
            ],
            [
                'sort_order' => 2,
                'label' => 'Core Portfolio',
                'title' => 'Structured Cabling, Networking & Enclosures',
                'description' => 'Built a comprehensive distribution portfolio covering structured copper and fiber optic connectivity, managed and industrial Ethernet switching, precision 19-inch server racks, and field cable testing instruments.',
                'image_url' => '/assets/solutions/data-center-cover.jpg',
            ],
            [
                'sort_order' => 3,
                'label' => 'ELV & Life Safety',
                'title' => 'Expanding into Building Security & Life Safety Systems',
                'description' => 'Broadened our capabilities to support integrated Building Security and Life Safety Systems, including enterprise video management, access control, intrusion detection, and addressable fire alarm infrastructure.',
                'image_url' => '/assets/solutions/building-cover.jpg',
            ],
            [
                'sort_order' => 4,
                'label' => 'Today',
                'title' => 'Digital Catalog, Reseller Portal & Solution Architecture',
                'description' => 'Supporting organizations, contractors, and resellers across Cambodia through a unified digital product catalog, structured quotation workflows, technical documentation access, and Data Center, Building, and Factory solutions.',
                'image_url' => '/assets/solutions/factory-cover.jpg',
            ],
        ];

        foreach ($milestones as $item) {
            CompanyMilestone::updateOrCreate(
                ['sort_order' => $item['sort_order']],
                array_merge($item, ['is_active' => true])
            );
        }

        $values = [
            ['sort_order' => 1, 'title' => 'Integrity', 'icon' => 'ShieldCheck', 'description' => 'We conduct business with honesty, transparency, and fairness in every customer, reseller, and vendor relationship.'],
            ['sort_order' => 2, 'title' => 'Customer Commitment', 'icon' => 'HeartHandshake', 'description' => 'We focus on understanding each client\'s infrastructure requirements and providing responsive, practical support.'],
            ['sort_order' => 3, 'title' => 'Innovation', 'icon' => 'Lightbulb', 'description' => 'We stay aligned with modern networking, fiber connectivity, and building technology standards to serve evolving business needs.'],
            ['sort_order' => 4, 'title' => 'Collaboration', 'icon' => 'Users', 'description' => 'We work closely with technology brands, system integrators, contractors, and end users to deliver cohesive infrastructure setups.'],
            ['sort_order' => 5, 'title' => 'Excellence', 'icon' => 'Award', 'description' => 'We maintain disciplined attention to product authenticity, technical accuracy, and reliable commercial execution.'],
        ];

        foreach ($values as $item) {
            CompanyValue::updateOrCreate(
                ['title' => $item['title']],
                array_merge($item, ['is_active' => true])
            );
        }

        $strengths = [
            ['sort_order' => 1, 'title' => 'ICT Product Distribution', 'icon' => 'Package', 'description' => 'Structured local distribution of authentic IT networking, cabling, enclosure, and security hardware from Phnom Penh.'],
            ['sort_order' => 2, 'title' => 'Networking & Connectivity', 'icon' => 'Network', 'description' => 'End-to-end copper Cat6/Cat6A, optical fiber OM3/OM4/OS2, patch panels, and active Ethernet switching components.'],
            ['sort_order' => 3, 'title' => 'Technology Brand Partnerships', 'icon' => 'Handshake', 'description' => 'Established distribution channels with recognized international infrastructure, cabling, switching, and security manufacturers.'],
            ['sort_order' => 4, 'title' => 'Data Center Infrastructure', 'icon' => 'Server', 'description' => 'High-density racks, fiber trunks, copper patching, cable management, and testing tools suited for server room environments.'],
            ['sort_order' => 5, 'title' => 'Building & Security Technologies', 'icon' => 'Building2', 'description' => 'Integrated CCTV video management, access control, intrusion detection, fire alarm, and structured cabling for modern facilities.'],
            ['sort_order' => 6, 'title' => 'Industrial Networking', 'icon' => 'Factory', 'description' => 'Hardened DIN-rail industrial switches, fiber media converters, and rugged connectivity for factory environments.'],
            ['sort_order' => 7, 'title' => 'Technical Product Knowledge', 'icon' => 'BookOpen', 'description' => 'Practical product selection guidance, SKU compatibility checks, and accessible manufacturer datasheets.'],
            ['sort_order' => 8, 'title' => 'Customer & Business Support', 'icon' => 'Headset', 'description' => 'Dedicated support for corporate buyers, project contractors, and registered B2B resellers across Cambodia.'],
        ];

        foreach ($strengths as $item) {
            CompanyStrength::updateOrCreate(
                ['title' => $item['title']],
                array_merge($item, ['is_active' => true])
            );
        }

        $industries = [
            ['sort_order' => 1, 'slug' => 'commercial-corporate-offices', 'title' => 'Commercial & Corporate Offices', 'description' => 'Structured LAN cabling, enterprise switching, access control, and video surveillance suited for modern office towers and corporate workspaces.', 'image_url' => '/assets/solutions/building-cover.jpg', 'solution_slug' => 'building'],
            ['sort_order' => 2, 'slug' => 'data-centers', 'title' => 'Data Centers', 'description' => 'High-density server cabinets, optical fiber and copper patching, power and rack organization, and field cable testing infrastructure.', 'image_url' => '/assets/solutions/data-center-cover.jpg', 'solution_slug' => 'data-center'],
            ['sort_order' => 3, 'slug' => 'manufacturing-factories', 'title' => 'Manufacturing & Factories', 'description' => 'Industrial Ethernet switches, armored fiber backbones, perimeter security, and facility communication systems built for plant conditions.', 'image_url' => '/assets/solutions/factory-cover.jpg', 'solution_slug' => 'factory'],
            ['sort_order' => 4, 'slug' => 'hospitality-hotels', 'title' => 'Hospitality & Hotels', 'description' => 'Reliable guest and back-of-house network cabling, PoE access switching, access control, and life safety systems for hotel properties.', 'image_url' => '/assets/about/industry-hospitality.jpg', 'solution_slug' => 'building'],
            ['sort_order' => 5, 'slug' => 'education-institutions', 'title' => 'Education Institutions', 'description' => 'Campus fiber backbones, classroom structured cabling, managed switches, and campus security systems supporting connected learning.', 'image_url' => '/assets/about/industry-education.jpg', 'solution_slug' => 'building'],
            ['sort_order' => 6, 'slug' => 'healthcare-facilities', 'title' => 'Healthcare Facilities', 'description' => 'Dependable network connectivity, access control, fire detection, and structured cabling designed for clinics and hospital facilities.', 'image_url' => '/assets/about/industry-healthcare.jpg', 'solution_slug' => 'building'],
            ['sort_order' => 7, 'slug' => 'government-public-infrastructure', 'title' => 'Government & Public Infrastructure', 'description' => 'Standards-compliant cabling, core networking, server room enclosures, and security systems for institutional facilities.', 'image_url' => '/assets/about/about-hero.jpg', 'solution_slug' => 'data-center'],
            ['sort_order' => 8, 'slug' => 'retail-commercial-buildings', 'title' => 'Retail & Commercial Buildings', 'description' => 'Integrated point-of-sale network infrastructure, CCTV monitoring, public address, and fire safety components for commercial complexes.', 'image_url' => '/assets/about/about-office.jpg', 'solution_slug' => 'building'],
        ];

        foreach ($industries as $item) {
            CompanyIndustry::updateOrCreate(
                ['slug' => $item['slug']],
                array_merge($item, ['is_active' => true])
            );
        }

        $faqCategories = [
            ['slug' => 'general', 'name' => 'General Information', 'description' => 'Company overview, location, business hours, and official contact channels.', 'icon' => 'Building2', 'sort_order' => 1],
            ['slug' => 'products', 'name' => 'Products', 'description' => 'Catalog brands, product search, SKU specifications, and availability inquiries.', 'icon' => 'Package', 'sort_order' => 2],
            ['slug' => 'shop-quotations', 'name' => 'Shop & Quotations', 'description' => 'Browsing the catalog, building a quotation cart, and requesting official quotes.', 'icon' => 'ShoppingCart', 'sort_order' => 3],
            ['slug' => 'reseller', 'name' => 'Reseller', 'description' => 'Reseller account access, B2B pricing tiers, and partner applications.', 'icon' => 'Handshake', 'sort_order' => 4],
            ['slug' => 'solutions', 'name' => 'Solutions', 'description' => 'Data Center, Building, and Factory technology solutions and consultations.', 'icon' => 'Layers', 'sort_order' => 5],
            ['slug' => 'technical-docs', 'name' => 'Technical Documentation', 'description' => 'Product datasheets, technical documents, and specification requests.', 'icon' => 'FileText', 'sort_order' => 6],
        ];

        $categoryMap = [];
        foreach ($faqCategories as $cat) {
            $record = FaqCategory::updateOrCreate(
                ['slug' => $cat['slug']],
                array_merge($cat, ['is_active' => true])
            );
            $categoryMap[$cat['slug']] = $record->id;
        }

        $faqs = [
            // A. General Information
            ['cat' => 'general', 'sort' => 1, 'q' => 'What does PLANEC do?', 'a' => 'PLANEC Co., Ltd is a Cambodian ICT, networking, structured cabling, and security infrastructure distributor and technology solutions provider founded in 2016. We supply authentic network infrastructure products and integrated solution components for Data Centers, Commercial Buildings, and Factories.', 'links' => [['label' => 'About Us', 'to' => '/about'], ['label' => 'Explore Solutions', 'to' => '/solutions']]],
            ['cat' => 'general', 'sort' => 2, 'q' => 'Where is PLANEC located?', 'a' => 'Our office and distribution center is located at #B28, Chamkadong, Sangkat Dangkao, Khan Dangkao, Phnom Penh, Cambodia. You can view our exact location and open directions from our Contact Us page.', 'links' => [['label' => 'Contact Us & Map', 'to' => '/contact']]],
            ['cat' => 'general', 'sort' => 3, 'q' => 'How can I contact PLANEC?', 'a' => 'You can reach PLANEC through our online Contact Us inquiry form, by telephone at (+855) 23 216 425 or (+855) 16 400 330, by email at sale@planec.com.kh or info@planec.com.kh, or via our official Telegram sales channel.', 'links' => [['label' => 'Open Contact Form', 'to' => '/contact']]],
            ['cat' => 'general', 'sort' => 4, 'q' => 'What are PLANEC\'s business hours?', 'a' => 'PLANEC operates from 8:00 AM to 5:00 PM, Monday through Saturday. Online inquiries submitted outside operating hours are logged automatically and reviewed on the next business day.', 'links' => [['label' => 'Contact Us', 'to' => '/contact']]],
            ['cat' => 'general', 'sort' => 5, 'q' => 'Does PLANEC serve corporate customers and resellers?', 'a' => 'Yes. PLANEC supports corporate end users, system integrators, MEP and ICT contractors, and registered B2B resellers across Cambodia with transparent catalog browsing and structured quotation workflows.', 'links' => [['label' => 'Partnership Page', 'to' => '/partnership'], ['label' => 'Visit Shop', 'to' => '/shop']]],

            // B. Products
            ['cat' => 'products', 'sort' => 6, 'q' => 'What types of products does PLANEC offer?', 'a' => 'PLANEC offers structured copper and fiber optic cabling, patch panels and patch cords, 19-inch server racks and wall-mount cabinets, managed and industrial Ethernet switches, cable testing instruments, CCTV video surveillance, access control, and fire alarm system components.', 'links' => [['label' => 'Browse Products Hub', 'to' => '/products']]],
            ['cat' => 'products', 'sort' => 7, 'q' => 'Which brands are available at PLANEC?', 'a' => 'Our verified partner and product catalog includes established international brands such as Nexans / Aginode, Siemon, LINK, PLANET, Finen, TYCO (Exacq, Software House), HID, Softing / LinkXpert, Johnson Controls / Simplex, and NITTAN.', 'links' => [['label' => 'Brands & Partners', 'to' => '/about#brands'], ['label' => 'Partnership Page', 'to' => '/partnership']]],
            ['cat' => 'products', 'sort' => 8, 'q' => 'How can I find a specific product or part number?', 'a' => 'Use the top navigation search bar or visit the Shop page to search directly by exact part number (SKU), brand name, or product description. You can also filter by product category.', 'links' => [['label' => 'Search in Shop', 'to' => '/shop']]],
            ['cat' => 'products', 'sort' => 9, 'q' => 'Are product specifications available on the website?', 'a' => 'Yes. Each product detail page in the Shop displays core product information, brand, category, part number, and linked manufacturer datasheets or technical documents where available.', 'links' => [['label' => 'View Shop Catalog', 'to' => '/shop']]],
            ['cat' => 'products', 'sort' => 10, 'q' => 'Are all products authentic and sourced from trusted brands?', 'a' => 'Yes. PLANEC distributes genuine products sourced through established manufacturer and authorized brand distribution channels.', 'links' => [['label' => 'Our Partners', 'to' => '/partnership']]],
            ['cat' => 'products', 'sort' => 11, 'q' => 'How can I inquire about product availability?', 'a' => 'You can check stock indicators listed on the Shop page and confirm live warehouse availability or lead times by submitting a Product Inquiry on our Contact page or contacting our sales desk on Telegram.', 'links' => [['label' => 'Submit Product Inquiry', 'to' => '/contact'], ['label' => 'Open Shop', 'to' => '/shop']]],

            // C. Shop & Quotations
            ['cat' => 'shop-quotations', 'sort' => 12, 'q' => 'How do I browse products in the Shop?', 'a' => 'Navigate to the Shop page from the top menu to browse all available SKUs, filter by product category or brand, sort listings, and click any product card to view full details.', 'links' => [['label' => 'Open Shop', 'to' => '/shop']]],
            ['cat' => 'shop-quotations', 'sort' => 13, 'q' => 'How do I request a quotation?', 'a' => 'Add the products and quantities you need to your Quotation Cart in the Shop and submit your quotation request, or use the Contact Us page and select "Request a Quotation" to send your project requirements directly to our sales team.', 'links' => [['label' => 'Shop & Quotation Cart', 'to' => '/shop'], ['label' => 'Request a Quotation', 'to' => '/contact']]],
            ['cat' => 'shop-quotations', 'sort' => 14, 'q' => 'Can I submit an inquiry for multiple products?', 'a' => 'Yes. You can add multiple products and quantities to your Quotation Cart in a single submission, or list multiple part numbers and quantities in your Contact Us inquiry message.', 'links' => [['label' => 'Go to Shop', 'to' => '/shop']]],
            ['cat' => 'shop-quotations', 'sort' => 15, 'q' => 'How does the quotation process work?', 'a' => 'Once you submit a quotation request through the Shop cart or Contact form, PLANEC logs your request and generates an official quotation summary. Our sales team reviews stock availability and project quantities and follows up through your provided email, phone, or Telegram contact.', 'links' => [['label' => 'My Quotations', 'to' => '/account']]],
            ['cat' => 'shop-quotations', 'sort' => 16, 'q' => 'Can I contact PLANEC via Telegram or email for fast assistance?', 'a' => 'Yes. Our sales team is available via our official Telegram channels (accessible across the website header, footer, and Contact page) as well as by email at sale@planec.com.kh.', 'links' => [['label' => 'Contact Channels', 'to' => '/contact']]],

            // D. Reseller
            ['cat' => 'reseller', 'sort' => 17, 'q' => 'What is a PLANEC Reseller account?', 'a' => 'A PLANEC Reseller account is a verified B2B partner account designed for system integrators, ICT contractors, and dealers who regularly procure infrastructure and security equipment through PLANEC.', 'links' => [['label' => 'Partnership Program', 'to' => '/partnership']]],
            ['cat' => 'reseller', 'sort' => 18, 'q' => 'How do I register or apply as a reseller?', 'a' => 'You can submit a partner application on our Partnership page with your company details, contact person, and brands of interest, or register an account and contact our channel team for B2B reseller approval.', 'links' => [['label' => 'Apply on Partnership Page', 'to' => '/partnership'], ['label' => 'Register Account', 'to' => '/register']]],
            ['cat' => 'reseller', 'sort' => 19, 'q' => 'How do reseller prices appear on the website?', 'a' => 'Standard visitors and End User accounts see List / DSRP pricing. Once signed in with an approved Reseller account, eligible reseller pricing tiers appear automatically across the Shop and Quotation Cart.', 'links' => [['label' => 'Sign In', 'to' => '/login'], ['label' => 'View Shop', 'to' => '/shop']]],
            ['cat' => 'reseller', 'sort' => 20, 'q' => 'Who can access reseller pricing?', 'a' => 'Reseller pricing is restricted to approved, signed-in B2B reseller accounts and authorized PLANEC staff accounts. Guests and standard accounts cannot view confidential reseller pricing.', 'links' => [['label' => 'My Account', 'to' => '/account']]],

            // E. Solutions
            ['cat' => 'solutions', 'sort' => 21, 'q' => 'What technology solutions does PLANEC provide?', 'a' => 'PLANEC organizes its technology solutions into three primary domains: Data Center Solutions, Building Solutions, and Factory Solutions, combining structured cabling, networking, enclosures, and electronic security systems.', 'links' => [['label' => 'Solutions Overview', 'to' => '/solutions']]],
            ['cat' => 'solutions', 'sort' => 22, 'q' => 'Does PLANEC provide Data Center solutions?', 'a' => 'Yes. Our Data Center Solutions cover Data Center Infrastructure, Server & Network Rack Solutions, Structured Cabling Systems, Fiber Optic Solutions, Power Distribution & UPS, Cooling & Environmental Monitoring, and Data Center Management.', 'links' => [['label' => 'Data Center Solutions', 'to' => '/solutions/data-center']]],
            ['cat' => 'solutions', 'sort' => 23, 'q' => 'Does PLANEC provide Building and Security solutions?', 'a' => 'Yes. Our Building Solutions encompass CCTV & Video Surveillance, Access Control Systems, Fire Alarm Systems, Intrusion Detection Systems, Structured Cabling, Smart Building Management, Public Address Systems, and Building Network Infrastructure.', 'links' => [['label' => 'Building Solutions', 'to' => '/solutions/building']]],
            ['cat' => 'solutions', 'sort' => 24, 'q' => 'Does PLANEC provide Factory / Industrial solutions?', 'a' => 'Yes. Our Factory Solutions cover Industrial Networking, Industrial Fiber Optic, CCTV & Surveillance, Access Control Systems, Fire Alarm & Detection, Industrial Communication, Factory Network Infrastructure, and Monitoring & Control Systems.', 'links' => [['label' => 'Factory Solutions', 'to' => '/solutions/factory']]],
            ['cat' => 'solutions', 'sort' => 25, 'q' => 'How can I request a solution consultation?', 'a' => 'You can submit a consultation request from any Solutions page or via the Contact Us page by selecting "Project Consultation" as the inquiry type and describing your site environment and requirements.', 'links' => [['label' => 'Request Consultation', 'to' => '/contact'], ['label' => 'Solutions Hub', 'to' => '/solutions']]],

            // F. Technical Documentation
            ['cat' => 'technical-docs', 'sort' => 26, 'q' => 'Where can I find product datasheets and documents?', 'a' => 'Product datasheets and technical PDFs are available directly on individual Product Detail pages in the Shop and in the Technical Documents section of each Solutions category page.', 'links' => [['label' => 'Browse Shop', 'to' => '/shop'], ['label' => 'Solutions Hub', 'to' => '/solutions']]],
            ['cat' => 'technical-docs', 'sort' => 27, 'q' => 'Can I download technical documents from product or solution pages?', 'a' => 'Yes. Published datasheets and technical brochures can be viewed or downloaded directly where provided on the website.', 'links' => [['label' => 'About Us & Company Overview', 'to' => '/about#overview']]],
            ['cat' => 'technical-docs', 'sort' => 28, 'q' => 'What if a product document is not listed on the website?', 'a' => 'If a specific datasheet, compliance document, or manual is not yet listed online, please submit a "Technical Information" inquiry via our Contact Us page including the exact product name or part number.', 'links' => [['label' => 'Request Technical Document', 'to' => '/contact']]],
            ['cat' => 'technical-docs', 'sort' => 29, 'q' => 'How can I request additional technical specifications?', 'a' => 'Use the Contact Us form with the "Technical Information" inquiry type and specify the SKU or solution category you are evaluating, or message our sales desk on Telegram.', 'links' => [['label' => 'Contact Our Team', 'to' => '/contact']]],
        ];

        foreach ($faqs as $item) {
            $categoryId = $categoryMap[$item['cat']] ?? null;
            if (! $categoryId) {
                continue;
            }
            Faq::updateOrCreate(
                ['question' => $item['q']],
                [
                    'faq_category_id' => $categoryId,
                    'answer' => $item['a'],
                    'related_links_json' => $item['links'],
                    'sort_order' => $item['sort'],
                    'is_published' => true,
                ]
            );
        }
    }
}
