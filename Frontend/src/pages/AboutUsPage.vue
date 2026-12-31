<template>
  <div class="bg-[#F8FAFC] dark:bg-[#071525] text-slate-900 dark:text-slate-100 transition-colors">
    <!-- SECTION 1: CLASSIC 4:1 ABOUT US BANNER -->
    <PageBannerCarousel
      :slides="pageCms.getBannerSlides('aboutUs')"
      aria-label="PLANEC About Us Banner"
      :sr-heading="about.profile.heroTitle"
    />

    <!-- SECTION 2: OVERVIEW (COMBINED COMPANY OVERVIEW & OUR STORY) (#overview) -->
    <section id="overview" data-testid="about-overview" class="scroll-mt-[68px] md:scroll-mt-[126px] lg:scroll-mt-[138px] py-14 sm:py-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div class="lg:col-span-6 space-y-6">
            <div class="space-y-2">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <p class="text-xs font-bold uppercase tracking-[0.18em] text-[#0074C8] dark:text-sky-400">
                  {{ ui.tx('Overview', 'ទិដ្ឋភាពទូទៅ') }}
                </p>
                <RouterLink
                  v-if="auth.isStaff"
                  to="/admin?tab=page-cms&page=about"
                  data-testid="about-staff-edit-btn"
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2138] hover:bg-slate-50 text-[11px] font-bold text-[#0B2A4A] dark:text-white transition"
                >
                  <Settings2 class="w-3.5 h-3.5 text-sky-600" />
                  <span>{{ ui.tx('Edit About Us Page', 'កែទំព័រអំពីយើង') }}</span>
                </RouterLink>
              </div>
              <h2 class="text-3xl sm:text-4xl font-black tracking-tight text-[#0B2A4A] dark:text-white">
                {{ localizedProfile.overviewTitle }}
              </h2>
            </div>

            <div class="space-y-4 text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
              <p>{{ localizedProfile.overviewIntro }}</p>
              <p v-if="localizedProfile.overviewFocus">{{ localizedProfile.overviewFocus }}</p>
              <p v-if="localizedProfile.overviewExpertise">{{ localizedProfile.overviewExpertise }}</p>
              <p v-if="localizedProfile.overviewCommitment">{{ localizedProfile.overviewCommitment }}</p>
            </div>

            <!-- Core Product & Solution Pillars -->
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div
                v-for="sys in coreSystems"
                :key="sys.title"
                class="p-4 rounded-xl bg-white dark:bg-[#0D2138] border border-slate-200/90 dark:border-slate-800 space-y-1.5"
              >
                <div class="text-xs font-extrabold text-[#0B2A4A] dark:text-white leading-snug">
                  {{ sys.title }}
                </div>
                <p class="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  {{ sys.summary }}
                </p>
              </div>
            </div>

            <!-- Explore Technology Solutions Action -->
            <div class="pt-2 flex flex-wrap items-center gap-3">
              <RouterLink
                to="/solutions"
                class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#0D2138] hover:bg-slate-100 dark:hover:bg-slate-800 text-[#0B2A4A] dark:text-white border border-slate-200 dark:border-slate-700 text-xs font-bold transition whitespace-nowrap"
              >
                <span>{{ ui.tx('Explore Technology Solutions', 'ស្វែងយល់ពីដំណោះស្រាយ') }}</span>
                <ArrowRight class="w-3.5 h-3.5" />
              </RouterLink>
            </div>
          </div>

          <div class="lg:col-span-6 space-y-5">
            <div class="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D2138]">
              <img
                :src="about.profile.overviewImage || '/assets/about/about-office.jpg'"
                alt="PLANEC engineering consultation and structured cabling infrastructure"
                class="w-full aspect-[4/3] object-cover"
              />
            </div>

            <!-- Verified Location Summary Bar -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 rounded-2xl bg-white dark:bg-[#0D2138] border border-slate-200 dark:border-slate-800">
              <div class="flex items-start gap-3">
                <MapPin class="w-4 h-4 text-[#0074C8] dark:text-sky-400 shrink-0 mt-0.5" />
                <div class="text-xs">
                  <div class="font-bold text-[#0B2A4A] dark:text-white">
                    {{ ui.tx('Phnom Penh Office & Distribution', 'ការិយាល័យ និងឃ្លាំងភ្នំពេញ') }}
                  </div>
                  <p class="text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                    {{ localizedProfile.address }}
                  </p>
                </div>
              </div>
              <div class="flex items-start gap-3">
                <Clock class="w-4 h-4 text-[#0074C8] dark:text-sky-400 shrink-0 mt-0.5" />
                <div class="text-xs">
                  <div class="font-bold text-[#0B2A4A] dark:text-white">
                    {{ ui.tx('Operating Hours', 'ម៉ោងធ្វើការ') }}
                  </div>
                  <p class="text-slate-600 dark:text-slate-300 mt-0.5">
                    {{ localizedProfile.businessHours }}
                  </p>
                  <p class="text-slate-500 dark:text-slate-400 mt-0.5">
                    {{ about.profile.phonePrimary }} · {{ about.profile.emailSales }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Unified Story Milestones inside Company Overview & Our Story -->
        <div
          id="our-story"
          class="scroll-mt-[112px] md:scroll-mt-[172px] lg:scroll-mt-[184px] pt-12 border-t border-slate-200/90 dark:border-slate-800 space-y-8"
        >
          <div class="max-w-2xl space-y-2">
            <h3 data-testid="about-story-heading" class="text-2xl sm:text-3xl font-black tracking-tight text-[#0B2A4A] dark:text-white">
              {{ ui.tx(pageCms.aboutSectionCopy.storyTitleEn, pageCms.aboutSectionCopy.storyTitleKh || pageCms.aboutSectionCopy.storyTitleEn) }}
            </h3>
            <p class="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
              {{ ui.tx(pageCms.aboutSectionCopy.storySubtitleEn, pageCms.aboutSectionCopy.storySubtitleKh || pageCms.aboutSectionCopy.storySubtitleEn) }}
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <article
              v-for="(item, index) in localizedMilestones"
              :key="item.id"
              class="flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D2138] overflow-hidden"
            >
              <div v-if="item.imageUrl" class="aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
                <img
                  :src="item.imageUrl"
                  :alt="item.title"
                  class="w-full h-full object-cover"
                />
              </div>
              <div class="p-5 flex-1 flex flex-col space-y-2.5">
                <div class="flex items-center justify-between text-xs font-bold">
                  <span class="text-[#0074C8] dark:text-sky-400 uppercase tracking-wider">{{ item.label }}</span>
                  <span class="font-mono text-slate-400">0{{ index + 1 }}</span>
                </div>
                <h4 class="text-base font-extrabold text-[#0B2A4A] dark:text-white leading-snug">
                  {{ item.title }}
                </h4>
                <p class="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed flex-1">
                  {{ item.description }}
                </p>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 5: OUR VALUES (#values) -->
    <section
      id="values"
      data-testid="about-values"
      class="about-values-showcase scroll-mt-[112px] md:scroll-mt-[172px] lg:scroll-mt-[184px] py-16 sm:py-24"
    >
      <!-- Decorative Luminous Optical-Fiber Wave & Network Mesh Backdrop -->
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 560"
        preserveAspectRatio="none"
        class="about-values-svg pointer-events-none select-none absolute inset-0 w-full h-full z-0"
      >
        <defs>
          <linearGradient id="planec-val-wave-bright" x1="0%" y1="90%" x2="100%" y2="15%">
            <stop offset="0%" stop-color="#0ea5e9" stop-opacity="0.12" />
            <stop offset="32%" stop-color="#38bdf8" stop-opacity="0.55" />
            <stop offset="68%" stop-color="#22d3ee" stop-opacity="0.95" />
            <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.32" />
          </linearGradient>
          <linearGradient id="planec-val-wave-soft" x1="0%" y1="80%" x2="100%" y2="25%">
            <stop offset="0%" stop-color="#0284c7" stop-opacity="0.06" />
            <stop offset="42%" stop-color="#0ea5e9" stop-opacity="0.34" />
            <stop offset="76%" stop-color="#38bdf8" stop-opacity="0.58" />
            <stop offset="100%" stop-color="#0284c7" stop-opacity="0.1" />
          </linearGradient>
          <radialGradient id="planec-val-flare" cx="76%" cy="32%" r="28%">
            <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.4" />
            <stop offset="50%" stop-color="#0ea5e9" stop-opacity="0.12" />
            <stop offset="100%" stop-color="#0ea5e9" stop-opacity="0" />
          </radialGradient>
          <filter id="planec-val-glow" x="-15%" y="-25%" width="130%" height="150%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <!-- Ambient cyan wave crest bloom -->
        <rect width="1440" height="560" fill="url(#planec-val-flare)" />

        <!-- Faint polygonal network mesh lines -->
        <g stroke="#38bdf8" stroke-opacity="0.13" stroke-width="1" fill="none">
          <polyline points="990,22 1085,112 1192,46 1320,98 1435,34" />
          <polyline points="1085,112 1152,188 1280,148 1396,214" />
          <line x1="1192" y1="46" x2="1152" y2="188" />
          <line x1="1320" y1="98" x2="1280" y2="148" />
          <polyline points="35,446 142,498 286,472 418,538" />
          <line x1="142" y1="498" x2="220" y2="554" />
        </g>

        <!-- Multi-strand luminous optical fiber wave ribbons sweeping diagonally -->
        <g fill="none" stroke-linecap="round">
          <path
            d="M -60 326 C 175 492, 475 516, 755 312 C 985 144, 1215 92, 1500 242"
            stroke="url(#planec-val-wave-bright)"
            stroke-width="3.2"
            filter="url(#planec-val-glow)"
          />
          <path
            d="M -60 344 C 190 508, 495 524, 775 322 C 1005 158, 1230 108, 1500 264"
            stroke="url(#planec-val-wave-soft)"
            stroke-width="2"
          />
          <path
            d="M -60 362 C 205 522, 515 532, 795 334 C 1020 172, 1245 126, 1500 286"
            stroke="url(#planec-val-wave-soft)"
            stroke-width="1.4"
            opacity="0.8"
          />
          <path
            d="M -60 380 C 220 534, 535 538, 815 346 C 1038 188, 1260 144, 1500 308"
            stroke="url(#planec-val-wave-soft)"
            stroke-width="1.15"
            opacity="0.6"
          />
          <path
            d="M -60 306 C 160 472, 455 500, 735 294 C 965 126, 1198 68, 1500 218"
            stroke="url(#planec-val-wave-soft)"
            stroke-width="1.5"
            opacity="0.72"
          />
          <path
            d="M -60 288 C 145 452, 435 486, 715 276 C 948 106, 1185 44, 1500 194"
            stroke="url(#planec-val-wave-soft)"
            stroke-width="1.05"
            opacity="0.45"
          />
          <path
            d="M -40 426 C 245 552, 595 544, 875 376 C 1095 244, 1295 212, 1500 356"
            stroke="url(#planec-val-wave-soft)"
            stroke-width="1.2"
            opacity="0.42"
          />
        </g>

        <!-- Luminous light nodes along the wave crest & mesh -->
        <g fill="#7dd3fc">
          <circle cx="1048" cy="146" r="4.5" opacity="0.88" filter="url(#planec-val-glow)" />
          <circle cx="1396" cy="214" r="3.8" opacity="0.82" filter="url(#planec-val-glow)" />
          <circle cx="888" cy="226" r="2.8" opacity="0.75" />
          <circle cx="1085" cy="112" r="2.4" opacity="0.5" />
          <circle cx="1192" cy="46" r="2.2" opacity="0.42" />
          <circle cx="1280" cy="148" r="2.4" opacity="0.52" />
          <circle cx="142" cy="498" r="2.2" opacity="0.45" />
          <circle cx="286" cy="472" r="2.4" opacity="0.5" />
        </g>
      </svg>

      <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        <div class="max-w-3xl space-y-4">
          <span class="about-values-pill">
            {{ ui.tx('Our Values', 'គុណតម្លៃរបស់យើង') }}
          </span>
          <h2 class="about-values-heading text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-[1.15]">
            <template v-if="valuesHeadlineParts.lead">
              <span>{{ valuesHeadlineParts.lead }}</span>{{ ' ' }}<span class="about-values-accent">{{ valuesHeadlineParts.accent }}</span>
            </template>
            <template v-else>
              {{ valuesHeadlineParts.accent }}
            </template>
          </h2>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          <article
            v-for="(val, idx) in localizedValues"
            :key="val.id"
            class="about-values-card"
          >
            <div class="flex items-start justify-between gap-2.5">
              <div class="flex items-center gap-3 min-w-0">
                <div class="about-values-icon-box">
                  <component :is="resolveIcon(val.icon)" class="w-5 h-5" />
                </div>
                <h3 class="about-showcase-title text-[16px] sm:text-[17px] font-bold leading-snug">
                  {{ val.title }}
                </h3>
              </div>
              <span class="about-showcase-index text-xs font-mono font-semibold shrink-0 pt-0.5">
                {{ formatCardIndex(idx) }}
              </span>
            </div>
            <p class="about-showcase-desc mt-5 text-[13px] leading-[1.68]">
              {{ val.description }}
            </p>
          </article>
        </div>
      </div>
    </section>

    <!-- SECTION 6: OUR STRENGTHS (#strengths) -->
    <section
      id="strengths"
      data-testid="about-strengths"
      class="about-strengths-showcase scroll-mt-[112px] md:scroll-mt-[172px] lg:scroll-mt-[184px] py-16 sm:py-24"
    >
      <!-- Decorative Luminous Network Mesh & Fiber Glow Backdrop -->
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 760"
        preserveAspectRatio="none"
        class="about-strengths-svg pointer-events-none select-none absolute inset-0 w-full h-full z-0"
      >
        <defs>
          <linearGradient id="planec-str-line-a" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stop-color="#0284c7" stop-opacity="0.06" />
            <stop offset="35%" stop-color="#22d3ee" stop-opacity="0.4" />
            <stop offset="68%" stop-color="#4f7cff" stop-opacity="0.42" />
            <stop offset="100%" stop-color="#2563eb" stop-opacity="0.06" />
          </linearGradient>
          <filter id="planec-str-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <!-- Interconnected geometric network lines behind the 4x2 grid -->
        <g stroke="url(#planec-str-line-a)" stroke-width="1.2" fill="none" opacity="0.72">
          <path d="M -40 432 C 260 370, 520 468, 760 412 C 1010 354, 1210 436, 1480 364" />
          <path d="M -40 468 C 280 416, 560 512, 810 438 C 1060 368, 1240 456, 1480 410" opacity="0.65" />
          <path d="M 120 740 L 380 442 L 642 478 L 892 388 L 1168 452 L 1410 296" />
          <path d="M 28 318 L 296 426 L 568 386 L 838 468 L 1110 398 L 1435 516" opacity="0.52" />
          <line x1="380" y1="442" x2="568" y2="386" opacity="0.5" />
          <line x1="642" y1="478" x2="838" y2="468" opacity="0.55" />
          <line x1="892" y1="388" x2="1110" y2="398" opacity="0.55" />
          <line x1="296" y1="426" x2="642" y2="478" opacity="0.4" />
          <line x1="838" y1="468" x2="1168" y2="452" opacity="0.45" />
        </g>

        <!-- Subtle glowing network node dots -->
        <g fill="#38bdf8" filter="url(#planec-str-glow)">
          <circle cx="296" cy="426" r="2.8" opacity="0.65" />
          <circle cx="380" cy="442" r="3" opacity="0.75" />
          <circle cx="568" cy="386" r="2.6" opacity="0.62" />
          <circle cx="642" cy="478" r="3.2" opacity="0.78" />
          <circle cx="838" cy="468" r="3" opacity="0.72" />
          <circle cx="892" cy="388" r="3.2" opacity="0.78" />
          <circle cx="1110" cy="398" r="2.8" opacity="0.68" />
          <circle cx="1168" cy="452" r="2.8" opacity="0.64" />
        </g>
      </svg>

      <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div class="max-w-3xl space-y-4">
            <span class="about-strengths-pill">
              <Share2 class="about-strengths-pill-icon w-3.5 h-3.5" />
              <span>{{ ui.tx('Our Strengths', 'ចំណុចខ្លាំងរបស់យើង') }}</span>
            </span>
            <h2 class="about-values-heading text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-[1.15]">
              <template v-if="strengthsHeadlineParts.lead">
                <span>{{ strengthsHeadlineParts.lead }}</span>{{ ' ' }}<span class="about-strengths-accent">{{ strengthsHeadlineParts.accent }}</span>
              </template>
              <template v-else>
                {{ strengthsHeadlineParts.accent }}
              </template>
            </h2>
          </div>

          <RouterLink
            to="/shop"
            data-testid="about-strengths-catalog-cta"
            class="about-strengths-cta self-start md:self-auto whitespace-nowrap"
          >
            <span>{{ ui.tx('Browse Product Catalog', 'មើលកាតាឡុកផលិតផល') }}</span>
            <ArrowRight class="about-strengths-cta-arrow w-4 h-4" />
          </RouterLink>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <article
            v-for="(item, idx) in localizedStrengths"
            :key="item.id"
            class="about-strengths-card"
          >
            <div class="flex items-start justify-between gap-3">
              <div class="flex items-start gap-3.5 min-w-0">
                <div class="about-strengths-icon-box">
                  <component :is="resolveIcon(item.icon)" class="w-5 h-5" />
                </div>
                <h3 class="about-showcase-title text-[16px] sm:text-[17px] font-bold leading-snug pt-0.5">
                  {{ item.title }}
                </h3>
              </div>
              <span class="about-showcase-index text-xs font-mono font-semibold shrink-0 pt-0.5">
                {{ formatCardIndex(idx) }}
              </span>
            </div>
            <p class="about-showcase-desc mt-5 text-[13px] leading-[1.68]">
              {{ item.description }}
            </p>
          </article>
        </div>
      </div>
    </section>

    <!-- SECTION 5: CONTACT US PREVIEW (#contact-section) -->
    <section
      id="contact-section"
      data-testid="about-contact-preview"
      class="scroll-mt-[112px] md:scroll-mt-[172px] lg:scroll-mt-[184px] py-14 sm:py-20 bg-white dark:bg-[#0D223A]"
    >
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="rounded-3xl bg-white dark:bg-[#0D2138] border border-slate-200 dark:border-slate-800 p-8 sm:p-12">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div class="lg:col-span-5 space-y-5">
              <div class="space-y-2">
                <p class="text-xs font-bold uppercase tracking-[0.18em] text-[#0074C8] dark:text-sky-400">
                  {{ ui.tx('Contact Us', 'ទំនាក់ទំនងមកយើង') }}
                </p>
                <h2 class="text-3xl sm:text-4xl font-black tracking-tight text-[#0B2A4A] dark:text-white">
                  {{ ui.tx("Let's Connect with PLANEC", 'ភ្ជាប់ទំនាក់ទំនងជាមួយ PLANEC') }}
                </h2>
              </div>

              <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {{
                  ui.tx(
                    'Have a product inquiry, quotation request, or infrastructure consultation need? Reach our Phnom Penh sales and engineering team directly.',
                    'មានសំណួរអំពីផលិតផល ស្នើសុំសម្រង់តម្លៃ ឬប្រឹក្សាបច្ចេកទេសគម្រោង? ទាក់ទងក្រុមលក់ និងវិស្វករនៅភ្នំពេញផ្ទាល់។'
                  )
                }}
              </p>

              <div class="flex flex-wrap items-center gap-3 pt-1">
                <RouterLink
                  to="/contact"
                  class="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white text-xs sm:text-sm font-extrabold shadow-[0_6px_18px_rgba(14,165,233,0.35)] transition whitespace-nowrap"
                >
                  <span>{{ ui.tx('Contact Us', 'ទំនាក់ទំនង') }}</span>
                  <ArrowRight class="w-4 h-4" />
                </RouterLink>
                <RouterLink
                  :to="{ path: '/contact', query: { type: 'Request a Quotation' } }"
                  class="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0B2A4A] hover:bg-[#133b66] text-white text-xs sm:text-sm font-bold transition whitespace-nowrap"
                >
                  <span>{{ ui.tx('Request a Quotation', 'ស្នើសុំសម្រង់តម្លៃ') }}</span>
                </RouterLink>
                <RouterLink
                  to="/faq"
                  class="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-[#0B2A4A] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition whitespace-nowrap"
                >
                  <HelpCircle class="w-4 h-4 text-[#0074C8] dark:text-sky-400" />
                  <span>{{ ui.tx('Visit Knowledge Base & FAQ', 'មើលសំណួរញឹកញាប់ (FAQ)') }}</span>
                </RouterLink>
              </div>
            </div>

            <div class="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="p-5 rounded-2xl bg-[#F8FAFC] dark:bg-[#0A1A2C] border border-slate-200 dark:border-slate-800 space-y-2">
                <div class="flex items-center gap-2 text-xs font-bold text-[#0074C8] dark:text-sky-400 uppercase tracking-wider">
                  <MapPin class="w-4 h-4" />
                  <span>{{ ui.tx('Company Address', 'អាសយដ្ឋានក្រុមហ៊ុន') }}</span>
                </div>
                <div class="text-sm font-bold text-[#0B2A4A] dark:text-white">{{ about.profile.companyName }}</div>
                <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {{ localizedProfile.address }}
                </p>
                <a
                  :href="about.profile.googleMapsUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-1 text-xs font-bold text-[#0074C8] dark:text-sky-400 hover:underline pt-1"
                >
                  <span>{{ ui.tx('Open in Google Maps', 'បើកក្នុង Google Maps') }}</span>
                  <ExternalLink class="w-3 h-3" />
                </a>
              </div>

              <div class="p-5 rounded-2xl bg-[#F8FAFC] dark:bg-[#0A1A2C] border border-slate-200 dark:border-slate-800 space-y-2">
                <div class="flex items-center gap-2 text-xs font-bold text-[#0074C8] dark:text-sky-400 uppercase tracking-wider">
                  <Phone class="w-4 h-4" />
                  <span>{{ ui.tx('Telephone & Telegram', 'ទូរស័ព្ទ & Telegram') }}</span>
                </div>
                <div class="space-y-1 text-xs text-slate-700 dark:text-slate-200 font-semibold">
                  <a :href="`tel:${about.profile.phonePrimary.replace(/[^\d+]/g, '')}`" class="block hover:text-[#0074C8]">
                    {{ about.profile.phonePrimary }}
                  </a>
                  <a :href="`tel:${about.profile.phoneSecondary.replace(/[^\d+]/g, '')}`" class="block hover:text-[#0074C8]">
                    {{ about.profile.phoneSecondary }}
                  </a>
                </div>
                <TelegramContactLink
                  class="inline-flex items-center gap-1.5 text-xs font-bold text-[#229ED9] hover:underline pt-1 cursor-pointer"
                >
                  <Send class="w-3.5 h-3.5" />
                  <span>{{ ui.tx('Connect on PLANEC Telegram', 'ភ្ជាប់តាម PLANEC Telegram') }}</span>
                </TelegramContactLink>
              </div>

              <div class="p-5 rounded-2xl bg-[#F8FAFC] dark:bg-[#0A1A2C] border border-slate-200 dark:border-slate-800 space-y-2">
                <div class="flex items-center gap-2 text-xs font-bold text-[#0074C8] dark:text-sky-400 uppercase tracking-wider">
                  <Mail class="w-4 h-4" />
                  <span>{{ ui.tx('Email & Website', 'អ៊ីមែល & គេហទំព័រ') }}</span>
                </div>
                <div class="space-y-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <a :href="`mailto:${about.profile.emailSales}`" class="block hover:text-[#0074C8]">
                    {{ about.profile.emailSales }}
                  </a>
                  <a :href="`mailto:${about.profile.emailInfo}`" class="block hover:text-[#0074C8]">
                    {{ about.profile.emailInfo }}
                  </a>
                  <div class="text-slate-500 dark:text-slate-400">{{ about.profile.website }}</div>
                </div>
              </div>

              <div class="p-5 rounded-2xl bg-[#F8FAFC] dark:bg-[#0A1A2C] border border-slate-200 dark:border-slate-800 space-y-2">
                <div class="flex items-center gap-2 text-xs font-bold text-[#0074C8] dark:text-sky-400 uppercase tracking-wider">
                  <Clock class="w-4 h-4" />
                  <span>{{ ui.tx('Business Hours', 'ម៉ោងធ្វើការ') }}</span>
                </div>
                <p class="text-xs sm:text-sm font-bold text-[#0B2A4A] dark:text-white">
                  {{ localizedProfile.businessHours }}
                </p>
                <p class="text-xs text-slate-500 dark:text-slate-400">
                  {{ ui.tx('Online inquiries are logged 24/7 via our Contact page.', 'សំណួរតាមអ៊ីនធឺណិតត្រូវបានកត់ត្រា ២៤/៧។') }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  Clock,
  Cpu,
  ExternalLink,
  Factory,
  Handshake,
  Headset,
  HeartHandshake,
  HelpCircle,
  Lightbulb,
  Mail,
  MapPin,
  Network,
  Package,
  Phone,
  Send,
  Server,
  Settings2,
  Share2,
  ShieldCheck,
  Users,
} from 'lucide-vue-next';
import PageBannerCarousel from '../components/PageBannerCarousel.vue';
import TelegramContactLink from '../components/TelegramContactLink.vue';
import { useAboutStore } from '../stores/about.js';
import { useAuthStore } from '../stores/auth.js';
import { usePageCmsStore } from '../stores/pageCms.js';
import { useUiStore } from '../stores/ui.js';
import { formatCardIndex, splitAccentHeadline } from '../utils/about.js';
import {
  translateAboutMilestone,
  translateAboutProfile,
  translateAboutStrength,
  translateAboutValue,
} from '../utils/i18n.js';

const about = useAboutStore();
const auth = useAuthStore();
const pageCms = usePageCmsStore();
const ui = useUiStore();

const ICON_MAP = {
  Award,
  BookOpen,
  Building2,
  Cpu,
  Factory,
  Handshake,
  Headset,
  HeartHandshake,
  Lightbulb,
  Network,
  Package,
  Server,
  ShieldCheck,
  Users,
};

function resolveIcon(name) {
  return ICON_MAP[name] || ShieldCheck;
}

const coreSystems = computed(() => [
  {
    title: ui.tx('Copper & Fiber Networks', 'បណ្តាញខ្សែស្ពាន់ & ខ្សែអុបទិក'),
    summary: ui.tx(
      'Structured Cat6/6A copper cabling, OM3/OM4/OS2 fiber optics, racks, and testing tools.',
      'ខ្សែកាបស្ពាន់ Cat6/6A, ខ្សែអុបទិក OM3/OM4/OS2, ទូ Rack និងឧបករណ៍ធ្វើតេស្តស្តង់ដារ។'
    ),
  },
  {
    title: ui.tx('Enterprise & Industrial IT', 'ប្រព័ន្ធបណ្តាញ IT សហគ្រាស & ឧស្សាហកម្ម'),
    summary: ui.tx(
      'Managed L2/L3 switches, PoE switching, industrial DIN-rail networking, and SFP optics.',
      'ស្វីតគ្រប់គ្រង L2/L3, ស្វីត PoE, បណ្តាញឧស្សាហកម្ម DIN-rail និងម៉ូឌុលអុបទិក SFP។'
    ),
  },
  {
    title: ui.tx('Building Security & ELV', 'សុវត្ថិភាពអគារ & ប្រព័ន្ធ ELV'),
    summary: ui.tx(
      'CCTV video management, physical access control, intrusion, and fire alarm systems.',
      'ប្រព័ន្ធគ្រប់គ្រងកាមេរ៉ា CCTV, គ្រប់គ្រងច្រកចូល, ការពារឈ្លានពាន និងប្រព័ន្ធអគ្គិភ័យ។'
    ),
  },
]);

const localizedProfile = computed(() => translateAboutProfile(about.profile, ui.language));
const localizedMilestones = computed(() =>
  (about.activeMilestones || []).map((m) => translateAboutMilestone(m, ui.language))
);
const localizedValues = computed(() =>
  (about.activeValues || []).map((v) => translateAboutValue(v, ui.language))
);
const localizedStrengths = computed(() =>
  (about.activeStrengths || []).map((s) => translateAboutStrength(s, ui.language))
);
const valuesHeadlineParts = computed(() =>
  splitAccentHeadline(
    ui.tx(
      pageCms.aboutSectionCopy.valuesTitleEn,
      pageCms.aboutSectionCopy.valuesTitleKh || pageCms.aboutSectionCopy.valuesTitleEn
    ),
    2
  )
);
const strengthsHeadlineParts = computed(() =>
  splitAccentHeadline(
    ui.tx(
      pageCms.aboutSectionCopy.strengthsTitleEn,
      pageCms.aboutSectionCopy.strengthsTitleKh || pageCms.aboutSectionCopy.strengthsTitleEn
    ),
    2
  )
);

onMounted(() => {
  about.loadPublicAbout();
  document.title = 'About Us | PLANEC Co., Ltd — ICT & Infrastructure Solutions in Cambodia';
});
</script>
