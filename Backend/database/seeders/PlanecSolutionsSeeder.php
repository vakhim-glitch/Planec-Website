<?php

namespace Database\Seeders;

use App\Models\Brand;
use App\Models\Product;
use App\Models\Solution;
use App\Models\SolutionApplication;
use App\Models\SolutionCategory;
use App\Models\SolutionComponent;
use App\Models\SolutionDocument;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PlanecSolutionsSeeder extends Seeder
{
    public function run(): void
    {
        $processSteps = [
            [
                'step' => 1,
                'title' => 'Understand Customer Requirements',
                'description' => 'Review facility scope, operational priorities, network scale, and budget parameters with your team.',
            ],
            [
                'step' => 2,
                'title' => 'Analyze Project Needs',
                'description' => 'Evaluate cabling pathways, rack capacity, power/PoE budgets, security zones, and safety coverage.',
            ],
            [
                'step' => 3,
                'title' => 'Recommend Suitable Solutions',
                'description' => 'Propose integrated ICT, networking, security, and life-safety architectures tailored to the site.',
            ],
            [
                'step' => 4,
                'title' => 'Select Products & Technologies',
                'description' => 'Match verified hardware, cabling, racks, switches, testers, and security systems from trusted brands.',
            ],
            [
                'step' => 5,
                'title' => 'Support Project Implementation',
                'description' => 'Provide product documentation, quotation coordination, local stock supply, and technical guidance.',
            ],
        ];

        DB::table('solution_settings')->updateOrInsert(
            ['key' => 'process_steps'],
            [
                'value' => json_encode($processSteps),
                'updated_at' => now(),
                'created_at' => now(),
            ]
        );

        $definitions = [
            [
                'slug' => 'data-center',
                'title' => 'Data Center Solutions',
                'title_kh' => 'ដំណោះស្រាយមជ្ឈមណ្ឌលទិន្នន័យ',
                'subtitle' => 'High-Availability Server Room & Structured Backbone Infrastructure',
                'short_description' => 'Complete data center infrastructure solutions designed for reliable, secure, and scalable IT environments.',
                'hero_title' => 'Data Center Infrastructure Solutions',
                'hero_description' => 'Complete data center infrastructure solutions designed for reliable, secure, and scalable IT environments across structured cabling, fiber trunks, enclosures, and core switching.',
                'hero_image' => '/assets/solutions/data-center-cover.jpg',
                'cover_image' => '/assets/solutions/data-center-cover.jpg',
                'overview' => 'PLANEC supports enterprise data centers and server rooms with high-density structured copper and optical fiber cabling, precision 19-inch server enclosures, high-speed core switching, and certified cable testing equipment from verified technology partners.',
                'benefits' => [
                    'High-density 10G/40G/100G copper and optical fiber connectivity readiness',
                    'Structured airflow, cable management, and heavy-load 19" server rack enclosures',
                    'Standards-based link verification, qualification, and certification workflows',
                    'Scalable architecture supporting future server and storage expansion',
                ],
                'challenges' => [
                    'Managing high-density copper and fiber pathways without airflow obstruction',
                    'Maintaining reliable link performance across growing 10G/40G/100G workloads',
                    'Standardizing rack enclosures, power distribution, and environmental visibility',
                    'Minimizing downtime during hardware upgrades and structured link testing',
                ],
                'key_technologies' => ['Structured Cabling', 'Fiber Optic Trunks', '42U Server Racks', 'Core L3 Switching', 'Cable Testing'],
                'diagrams' => [
                    [
                        'id' => 'data-center-arch',
                        'title' => 'Data Center Reference Architecture',
                        'subtitle' => 'Illustrative topology from WAN uplink through core switching and racks to servers, storage, and UPS protection.',
                        'nodes' => [
                            ['label' => 'Internet / WAN', 'icon' => 'Globe'],
                            ['label' => 'Core Switch', 'icon' => 'Network'],
                            ['label' => 'Network Rack', 'icon' => 'Server'],
                            ['label' => 'Servers', 'icon' => 'Cpu'],
                            ['label' => 'Storage', 'icon' => 'HardDrive'],
                            ['label' => 'UPS / Power', 'icon' => 'Zap'],
                        ],
                    ],
                    [
                        'id' => 'structured-cabling-arch',
                        'title' => 'Structured Cabling Channel Architecture',
                        'subtitle' => 'Illustrative horizontal and backbone cabling path from patch panel to network endpoints.',
                        'nodes' => [
                            ['label' => 'Patch Panel', 'icon' => 'Layers'],
                            ['label' => 'Structured Cabling', 'icon' => 'Cable'],
                            ['label' => 'Network Switch', 'icon' => 'Network'],
                            ['label' => 'End Devices', 'icon' => 'Monitor'],
                        ],
                    ],
                ],
                'seo_title' => 'Data Center Solutions | Planec Co., Ltd',
                'seo_description' => 'Complete data center infrastructure solutions including server racks, structured cabling, fiber optics, core switching, and environmental monitoring.',
                'display_order' => 1,
                'categories' => [
                    ['name' => 'Data Center Infrastructure', 'description' => 'Integrated physical layer foundation combining racks, pathways, grounding, and core connectivity.'],
                    ['name' => 'Server & Network Rack Solutions', 'description' => 'Heavy-duty 19-inch wall-mount and 27U–42U floor-standing server cabinets with cable organizers.'],
                    ['name' => 'Structured Cabling Systems', 'description' => 'Category 6, 6A, and 7A LSZH copper cabling, modular jacks, and high-density patch panels.'],
                    ['name' => 'Fiber Optic Solutions', 'description' => 'Single-mode OS2, multi-mode OM3/OM4 fiber trunks, MTP/MPO cassettes, and splice enclosures.'],
                    ['name' => 'Power Distribution & UPS', 'description' => 'Rack-mount power distribution units (PDUs) and uninterruptible power protection planning.'],
                    ['name' => 'Cooling & Environmental Monitoring', 'description' => 'Perforated rack airflow management, temperature/humidity awareness, and enclosure monitoring.'],
                    ['name' => 'Data Center Management', 'description' => 'Centralized network management systems and certified copper/fiber testing & documentation.'],
                ],
                'brand_names' => ['Siemon', 'Finen', 'Nexans', 'Aginode', 'PLANET', 'Softing'],
                'product_categories' => ['Structured Cabling Systems', 'Network Rack', 'LAN Switches', 'Professional Tools Tester', 'Media Conversion'],
                'applications' => [
                    ['title' => 'Enterprise Data Centers', 'industry' => 'Data Centers', 'description' => 'Primary core server rooms supporting business-critical ERP, virtualization, and database workloads.'],
                    ['title' => 'Banking & Financial Core Rooms', 'industry' => 'Finance', 'description' => 'Structured high-availability networks requiring organized fiber redundancy and physical security.'],
                    ['title' => 'Telecom & ISP Points of Presence', 'industry' => 'Telecommunications', 'description' => 'High-density optical distribution frames, SFP+ aggregation, and structured rack management.'],
                ],
                'components' => [
                    ['name' => 'High-Density Patch Panels & Copper Trunking', 'role' => 'Physical Layer', 'description' => 'Cat6A/Cat7A shielded and unshielded patch panels supporting 10GBASE-T transmission.'],
                    ['name' => 'Optical Fiber Enclosures & Transceivers', 'role' => 'Backbone Layer', 'description' => 'OS2/OM3/OM4 fiber patch panels, LC duplex adapters, and 10G SFP+ optical modules.'],
                    ['name' => '42U Floor-Standing Server Enclosures', 'role' => 'Cabinet Layer', 'description' => 'High-load 19" cabinets with ventilated doors, vertical cable managers, and rack PDUs.'],
                    ['name' => 'Copper & Fiber Link Certification Testers', 'role' => 'Verification Layer', 'description' => 'Verification, qualification, and certification testers ensuring TIA/ISO compliance.'],
                ],
                'documents' => [
                    ['title' => 'Siemon LightVerse Fiber Enclosures Datasheet', 'document_type' => 'Datasheet', 'brand_name' => 'Siemon', 'source_url' => '/assets/documents/siemon-lightverse-enclosures.pdf'],
                    ['title' => 'Siemon Z-MAX 6A UTP Patch Panels Spec Sheet', 'document_type' => 'Technical Specification', 'brand_name' => 'Siemon', 'source_url' => '/assets/documents/siemon-z-max-6a-utp-patch-panels.pdf'],
                    ['title' => 'Softing WireXpert MP Cable Certification Brochure', 'document_type' => 'Solution Brochure', 'brand_name' => 'Softing', 'source_url' => '/assets/documents/softing-wirexpert-mp-brochure.pdf'],
                ],
            ],
            [
                'slug' => 'building',
                'title' => 'Building Solutions',
                'title_kh' => 'ដំណោះស្រាយអគារពាណិជ្ជកម្ម',
                'subtitle' => 'Integrated Commercial ELV, Security, Fire Safety & Smart Building Networks',
                'short_description' => 'Integrated technology solutions for modern commercial buildings, offices, hotels, and other facilities.',
                'hero_title' => 'Smart Commercial Building Solutions',
                'hero_description' => 'Integrated technology solutions for modern commercial buildings, offices, hotels, and other facilities spanning security, life safety, access control, and structured IT networks.',
                'hero_image' => '/assets/solutions/building-cover.jpg',
                'cover_image' => '/assets/solutions/building-cover.jpg',
                'overview' => 'Modern commercial towers, offices, hotels, and campuses rely on tightly coordinated ELV and IT systems. PLANEC brings together structured cabling, managed PoE switching, enterprise CCTV/VMS, access control, and addressable fire detection technologies.',
                'benefits' => [
                    'Unified IP network backbone carrying voice, Wi-Fi, CCTV, and access control',
                    'Centralized single-to-multi-site video surveillance and role-based security',
                    'Scalable door access control supporting offices, lobbies, and hospitality doors',
                    'Addressable fire alarm and early warning detection for commercial life safety',
                ],
                'challenges' => [
                    'Coordinating separate cabling, Wi-Fi, CCTV, access control, and fire alarm systems',
                    'Managing multi-floor PoE power budgets and secure VLAN segmentation',
                    'Maintaining reliable access permissions across tenants, staff, and visitors',
                    'Providing centralized monitoring for security and facility operations teams',
                ],
                'key_technologies' => ['CCTV & VMS', 'Access Control', 'Fire Alarm Systems', 'Structured Cabling', 'Building Wi-Fi & PoE'],
                'diagrams' => [
                    [
                        'id' => 'cctv-arch',
                        'title' => 'CCTV & Video Surveillance Reference Architecture',
                        'subtitle' => 'Illustrative IP video surveillance flow from PoE cameras to centralized monitoring.',
                        'nodes' => [
                            ['label' => 'IP Cameras', 'icon' => 'Camera'],
                            ['label' => 'PoE Switch', 'icon' => 'Network'],
                            ['label' => 'Building Network', 'icon' => 'Router'],
                            ['label' => 'NVR / VMS Server', 'icon' => 'HardDrive'],
                            ['label' => 'Monitoring Station', 'icon' => 'Monitor'],
                        ],
                    ],
                    [
                        'id' => 'access-control-arch',
                        'title' => 'Access Control Reference Architecture',
                        'subtitle' => 'Illustrative physical door access workflow from reader credentials to management software.',
                        'nodes' => [
                            ['label' => 'Access Card / Reader', 'icon' => 'CreditCard'],
                            ['label' => 'Access Controller', 'icon' => 'Cpu'],
                            ['label' => 'Door Lock', 'icon' => 'Lock'],
                            ['label' => 'Access Management Software', 'icon' => 'ShieldCheck'],
                        ],
                    ],
                    [
                        'id' => 'fire-alarm-arch',
                        'title' => 'Fire Alarm System Reference Architecture',
                        'subtitle' => 'Illustrative detection-to-notification life-safety loop.',
                        'nodes' => [
                            ['label' => 'Smoke / Heat Detector', 'icon' => 'Flame'],
                            ['label' => 'Fire Alarm Control Panel', 'icon' => 'BellRing'],
                            ['label' => 'Notification Devices', 'icon' => 'Volume2'],
                        ],
                    ],
                ],
                'seo_title' => 'Building Solutions | Planec Co., Ltd',
                'seo_description' => 'Integrated commercial building technology solutions covering CCTV, access control, fire alarm systems, structured cabling, and building network infrastructure.',
                'display_order' => 2,
                'categories' => [
                    ['name' => 'CCTV & Video Surveillance', 'description' => 'Enterprise IP cameras, NVRs, and multi-site Video Management Systems (VMS).'],
                    ['name' => 'Access Control Systems', 'description' => 'IP door controllers, proximity/RFID readers, credentials, and centralized access management.'],
                    ['name' => 'Fire Alarm Systems', 'description' => 'Addressable fire alarm panels, smoke/heat sensors, manual call points, and notification appliances.'],
                    ['name' => 'Intrusion Detection Systems', 'description' => 'Perimeter and interior intrusion sensors integrated with facility security workflows.'],
                    ['name' => 'Structured Cabling', 'description' => 'Floor-to-floor copper Cat6/6A horizontal runs and optical fiber riser backbones.'],
                    ['name' => 'Smart Building Management', 'description' => 'Converged IP infrastructure supporting building automation and operational oversight.'],
                    ['name' => 'Public Address Systems', 'description' => 'Commercial paging, zone announcements, and emergency voice evacuation readiness.'],
                    ['name' => 'Building Network Infrastructure', 'description' => 'Managed PoE+ switches, enterprise Wi-Fi access points, and IP telephony systems.'],
                ],
                'brand_names' => ['TYCO', 'Johnson Controls', 'Exacq', 'HID', 'PLANET', 'Siemon', 'Aginode', 'Nexans'],
                'product_categories' => ['Network Security & Access Control', 'Structured Cabling Systems', 'Wireless LAN', 'LAN Switches', 'IP Telephony'],
                'applications' => [
                    ['title' => 'Corporate Offices', 'industry' => 'Commercial', 'description' => 'Structured desk connectivity, enterprise Wi-Fi, badge access control, and visitor monitoring.'],
                    ['title' => 'Hotels & Hospitality', 'industry' => 'Hospitality', 'description' => 'Guest room Wi-Fi, lobby surveillance, door access integration, and addressable fire safety.'],
                    ['title' => 'Commercial Buildings & Malls', 'industry' => 'Retail & Mixed-Use', 'description' => 'Multi-zone CCTV monitoring, centralized access doors, and floor distribution racks.'],
                    ['title' => 'Hospitals & Educational Campuses', 'industry' => 'Healthcare & Education', 'description' => 'Reliable campus-wide networking, restricted-area access control, and life-safety systems.'],
                ],
                'components' => [
                    ['name' => 'IP Video Management & Dome Cameras', 'role' => 'Surveillance Layer', 'description' => 'High-definition IP cameras paired with NVR/VMS servers for multi-site retention.'],
                    ['name' => 'IP Door Controllers & RFID Readers', 'role' => 'Access Layer', 'description' => 'Networked 1-door and 4-door controllers with encrypted credentials and scheduling.'],
                    ['name' => 'Addressable Fire Control Panels & Sensors', 'role' => 'Life Safety Layer', 'description' => 'Photoelectric smoke detectors, heat sensors, call points, and horn/strobe alerts.'],
                    ['name' => 'Managed PoE+ Switches & Ceiling Wi-Fi APs', 'role' => 'Connectivity Layer', 'description' => 'Reliable gigabit PoE switching delivering power and data to cameras, APs, and phones.'],
                ],
                'documents' => [
                    ['title' => 'Kantech KT-400 Four-Door IP Controller Datasheet', 'document_type' => 'Datasheet', 'brand_name' => 'Kantech', 'source_url' => '/assets/documents/kantech-kt400-datasheet.pdf'],
                    ['title' => 'Exacq Z-Series Enterprise NVR Datasheet', 'document_type' => 'Datasheet', 'brand_name' => 'Exacq', 'source_url' => '/assets/documents/exacq-z-series-nvr-datasheet.pdf'],
                    ['title' => 'Johnson Controls FC501 Fire Alarm Panel Datasheet', 'document_type' => 'Datasheet', 'brand_name' => 'Johnson Controls', 'source_url' => '/assets/documents/jci-fc501-fire-panel-datasheet.pdf'],
                    ['title' => 'Tyco Illustra Gen3 5MP Dome Camera Spec', 'document_type' => 'Technical Specification', 'brand_name' => 'Tyco', 'source_url' => '/assets/documents/tyco-illustra-gen3-5mp-dome-spec.pdf'],
                ],
            ],
            [
                'slug' => 'factory',
                'title' => 'Factory Solutions',
                'title_kh' => 'ដំណោះស្រាយរោងចក្រ និងឧស្សាហកម្ម',
                'subtitle' => 'Hardened Industrial Networking, Perimeter Security & Plant Safety Infrastructure',
                'short_description' => 'Reliable industrial networking, safety, communication, and security infrastructure for factories and industrial environments.',
                'hero_title' => 'Industrial & Factory Infrastructure Solutions',
                'hero_description' => 'Reliable industrial networking, safety, communication, and security infrastructure engineered for factories, warehouses, and demanding industrial environments.',
                'hero_image' => '/assets/solutions/factory-cover.jpg',
                'cover_image' => '/assets/solutions/factory-cover.jpg',
                'overview' => 'Industrial manufacturing floors and logistics compounds demand resilient network backbones, wide-temperature hardened switches, long-distance optical fiber links, perimeter CCTV, workforce access control, and early fire detection.',
                'benefits' => [
                    'Hardened DIN-rail industrial PoE switches engineered for demanding plant conditions',
                    'Long-distance optical fiber connectivity bridging production halls and gatehouses',
                    '24/7 perimeter and production-floor CCTV monitoring with centralized recording',
                    'Workforce gate access control and industrial fire detection readiness',
                ],
                'challenges' => [
                    'Harsh temperature, dust, and electromagnetic interference on production floors',
                    'Spanning long distances between warehouses, guard posts, and admin offices',
                    'Preventing network single points of failure across critical production lines',
                    'Securing large industrial perimeters, loading docks, and restricted machinery zones',
                ],
                'key_technologies' => ['Industrial Ethernet', 'Industrial Fiber Optic', 'Perimeter CCTV', 'Gate Access Control', 'Fire Detection'],
                'diagrams' => [
                    [
                        'id' => 'industrial-network-arch',
                        'title' => 'Factory Network & Fiber Reference Architecture',
                        'subtitle' => 'Illustrative industrial backbone linking production zones, media converters, and central control.',
                        'nodes' => [
                            ['label' => 'Field Devices & Cameras', 'icon' => 'Factory'],
                            ['label' => 'Industrial PoE Switch', 'icon' => 'Cpu'],
                            ['label' => 'Fiber Optic Backbone', 'icon' => 'Cable'],
                            ['label' => 'Core Distribution Switch', 'icon' => 'Network'],
                            ['label' => 'Plant Control & NMS', 'icon' => 'Monitor'],
                        ],
                    ],
                    [
                        'id' => 'factory-safety-arch',
                        'title' => 'Factory Fire Alarm Reference Architecture',
                        'subtitle' => 'Illustrative industrial fire detection and alert workflow.',
                        'nodes' => [
                            ['label' => 'Smoke / Heat Detector', 'icon' => 'Flame'],
                            ['label' => 'Fire Alarm Control Panel', 'icon' => 'BellRing'],
                            ['label' => 'Notification Devices', 'icon' => 'Volume2'],
                        ],
                    ],
                ],
                'seo_title' => 'Factory Solutions | Planec Co., Ltd',
                'seo_description' => 'Industrial networking, fiber optics, CCTV surveillance, access control, fire detection, and communication infrastructure for factories.',
                'display_order' => 3,
                'categories' => [
                    ['name' => 'Industrial Networking', 'description' => 'Hardened DIN-rail managed PoE+ switches, redundant rings, and wide-temperature Ethernet hardware.'],
                    ['name' => 'Industrial Fiber Optic', 'description' => 'Outdoor/armored fiber optic backbones, industrial media converters, and SFP transceivers.'],
                    ['name' => 'CCTV & Surveillance', 'description' => 'Perimeter, warehouse, and production-line IP surveillance with centralized NVR/VMS recording.'],
                    ['name' => 'Access Control Systems', 'description' => 'Factory gate, warehouse, and restricted-zone RFID access control and time attendance integration.'],
                    ['name' => 'Fire Alarm & Detection', 'description' => 'Industrial smoke/heat detection, manual pull stations, and plant-wide audible/visual alerts.'],
                    ['name' => 'Industrial Communication', 'description' => 'Site-wide IP telephony, rugged intercom points, and reliable wireless warehouse coverage.'],
                    ['name' => 'Factory Network Infrastructure', 'description' => 'Wall-mount industrial cabinets, structured copper cabling, and certified field link testing.'],
                    ['name' => 'Monitoring & Control Systems', 'description' => 'Centralized Universal Network Management (NMS) for switches, PoE cameras, and network uptime.'],
                ],
                'brand_names' => ['PLANET', 'Nexans', 'Siemon', 'Finen', 'Softing', 'TYCO', 'Exacq', 'Johnson Controls'],
                'product_categories' => ['LAN Switches', 'Media Conversion', 'Network Security & Access Control', 'Structured Cabling Systems', 'Network Management'],
                'applications' => [
                    ['title' => 'Manufacturing Plants', 'industry' => 'Manufacturing', 'description' => 'Resilient industrial Ethernet backbones, floor monitoring, and employee gate access.'],
                    ['title' => 'Warehouses & Logistics Parks', 'industry' => 'Logistics', 'description' => 'Wide-area outdoor fiber links, loading dock CCTV, and high-bay Wi-Fi coverage.'],
                    ['title' => 'Industrial Estates & Processing Zones', 'industry' => 'Industrial', 'description' => 'Multi-building fiber interconnects, perimeter security, and centralized network management.'],
                ],
                'components' => [
                    ['name' => 'Hardened Industrial PoE Switches', 'role' => 'Edge Layer', 'description' => 'Wide-temperature switches powering outdoor IP cameras and factory edge nodes.'],
                    ['name' => 'Fiber Media Converters & SFP+ Modules', 'role' => 'Transport Layer', 'description' => 'Long-reach copper-to-fiber conversion bridging buildings and security gates.'],
                    ['name' => 'Centralized Network Management (NMS)', 'role' => 'Operations Layer', 'description' => 'Unified visibility over switch health, PoE power draw, and link status.'],
                    ['name' => 'Wall-Mount Enclosures & Field Testers', 'role' => 'Infrastructure Layer', 'description' => 'Protective 6U–18U enclosures and handheld testers for fast plant troubleshooting.'],
                ],
                'documents' => [
                    ['title' => 'Softing NetXpert XG2 10G Qualifier Datasheet', 'document_type' => 'Datasheet', 'brand_name' => 'Softing', 'source_url' => '/assets/documents/softing-netxpert-xg2-datasheet.pdf'],
                    ['title' => 'Softing CableMaster FO Fiber Tester Datasheet', 'document_type' => 'Datasheet', 'brand_name' => 'Softing', 'source_url' => '/assets/documents/softing-cablemaster-fo-datasheet.pdf'],
                    ['title' => 'Siemon Cat6A LSZH Copper Cable Spec Sheet', 'document_type' => 'Technical Specification', 'brand_name' => 'Siemon', 'source_url' => '/assets/documents/siemon-cat6a-gt-utp-lsoh-cable.pdf'],
                    ['title' => 'Exacq A-Series Hybrid IP Servers Datasheet', 'document_type' => 'Datasheet', 'brand_name' => 'Exacq', 'source_url' => '/assets/documents/exacq-a-series-hybrid-ip-servers.pdf'],
                ],
            ],
        ];

        $createdSolutions = [];
        foreach ($definitions as $def) {
            $solution = Solution::updateOrCreate(
                ['slug' => $def['slug']],
                [
                    'title' => $def['title'],
                    'title_kh' => $def['title_kh'],
                    'subtitle' => $def['subtitle'],
                    'short_description' => $def['short_description'],
                    'hero_title' => $def['hero_title'],
                    'hero_description' => $def['hero_description'],
                    'hero_image' => $def['hero_image'],
                    'cover_image' => $def['cover_image'],
                    'overview' => $def['overview'],
                    'benefits' => $def['benefits'],
                    'challenges' => $def['challenges'],
                    'key_technologies' => $def['key_technologies'],
                    'diagrams' => $def['diagrams'],
                    'seo_title' => $def['seo_title'],
                    'seo_description' => $def['seo_description'],
                    'seo_image' => $def['cover_image'],
                    'is_published' => true,
                    'display_order' => $def['display_order'],
                ]
            );

            $createdSolutions[$def['slug']] = $solution;

            foreach ($def['categories'] as $idx => $cat) {
                SolutionCategory::updateOrCreate(
                    ['solution_id' => $solution->id, 'slug' => Str::slug($cat['name'])],
                    [
                        'name' => $cat['name'],
                        'description' => $cat['description'],
                        'display_order' => $idx + 1,
                    ]
                );
            }

            if ($solution->components()->count() === 0) {
                foreach ($def['components'] as $idx => $comp) {
                    SolutionComponent::create([
                        'solution_id' => $solution->id,
                        'name' => $comp['name'],
                        'role' => $comp['role'],
                        'description' => $comp['description'],
                        'display_order' => $idx + 1,
                    ]);
                }
            }

            if ($solution->applications()->count() === 0) {
                foreach ($def['applications'] as $idx => $app) {
                    SolutionApplication::create([
                        'solution_id' => $solution->id,
                        'title' => $app['title'],
                        'industry' => $app['industry'],
                        'description' => $app['description'],
                        'display_order' => $idx + 1,
                    ]);
                }
            }

            if ($solution->documents()->count() === 0) {
                foreach ($def['documents'] as $idx => $doc) {
                    SolutionDocument::create([
                        'solution_id' => $solution->id,
                        'title' => $doc['title'],
                        'document_type' => $doc['document_type'],
                        'brand_name' => $doc['brand_name'],
                        'source_url' => $doc['source_url'],
                        'display_order' => $idx + 1,
                    ]);
                }
            }

            // Link existing verified Brand records without creating duplicates
            $brandSync = [];
            $brands = Brand::whereIn('name', $def['brand_names'])->get();
            foreach ($brands as $idx => $brand) {
                $brandSync[$brand->id] = ['display_order' => $idx + 1];
            }
            if (! empty($brandSync)) {
                $solution->brands()->syncWithoutDetaching($brandSync);
            }

            // Link existing Product records from matching catalog categories (never duplicates products)
            $productSync = [];
            $products = Product::whereIn('category_name', $def['product_categories'])
                ->where('is_active', true)
                ->limit(16)
                ->get();
            foreach ($products as $idx => $prod) {
                $productSync[$prod->id] = ['display_order' => $idx + 1];
            }
            if (! empty($productSync)) {
                $solution->products()->syncWithoutDetaching($productSync);
            }
        }

        // Cross-link the 3 main solutions as related solutions
        foreach ($createdSolutions as $slug => $solution) {
            $relatedIds = collect($createdSolutions)
                ->filter(fn ($_, $otherSlug) => $otherSlug !== $slug)
                ->map(fn ($s) => $s->id)
                ->values()
                ->all();
            $solution->relatedSolutions()->syncWithoutDetaching($relatedIds);
        }
    }
}
