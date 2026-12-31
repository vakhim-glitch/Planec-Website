<template>
  <div data-testid="solution-detail-page" class="bg-slate-50 dark:bg-[#061221] text-slate-900 dark:text-slate-100">
    <!-- Graceful Not Found State -->
    <section
      v-if="!solution"
      class="max-w-3xl mx-auto px-4 sm:px-6 py-24 text-center space-y-5"
    >
      <p class="text-xs font-semibold text-sky-700 dark:text-sky-400">
        {{ ui.tx('PLANEC Solutions', 'ដំណោះស្រាយ PLANEC') }}
      </p>
      <h1 class="text-2xl sm:text-4xl font-extrabold text-[#0B2A4A] dark:text-white">
        {{ ui.tx('Solution Not Found', 'រកមិនឃើញដំណោះស្រាយនេះទេ') }}
      </h1>
      <p class="text-sm text-slate-600 dark:text-slate-300">
        {{
          ui.tx(
            'The requested solution page is unavailable or currently unpublished. Explore our active ICT solution domains below.',
            'ទំព័រដំណោះស្រាយដែលអ្នកស្វែងរកមិនអាចប្រើបានទេ។ សូមត្រឡប់ទៅមើលប្រភេទដំណោះស្រាយទាំងអស់របស់ PLANEC។'
          )
        }}
      </p>
      <RouterLink
        to="/solutions"
        class="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0B2A4A] text-white text-xs font-bold hover:bg-[#143d66] transition"
      >
        <ArrowLeft class="w-4 h-4" />
        <span>{{ ui.tx('Back to All Solutions', 'ត្រឡប់ទៅដំណោះស្រាយទាំងអស់') }}</span>
      </RouterLink>
    </section>

    <template v-else>
      <!-- 1. CLASSIC 4:1 SOLUTIONS BANNER -->
      <PageBannerCarousel
        :slides="PAGE_BANNERS.solutions"
        aria-label="PLANEC Solutions Banner"
        :sr-heading="solution.heroTitle || solution.title"
      />

      <!-- COMPACT SOLUTION HEADER & ACTION STRIP -->
      <section
        data-testid="solution-detail-header"
        class="bg-white dark:bg-[#081627] border-b border-slate-200/80 dark:border-slate-800/80"
      >
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9">
          <nav aria-label="Breadcrumb" class="mb-3 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <RouterLink to="/" class="hover:text-[#0B2A4A] dark:hover:text-white transition">
              {{ ui.tx('Home', 'ទំព័រដើម') }}
            </RouterLink>
            <ChevronRight class="w-3.5 h-3.5 text-slate-400" />
            <RouterLink to="/solutions" class="hover:text-[#0B2A4A] dark:hover:text-white transition">
              {{ ui.tx('Solutions', 'ដំណោះស្រាយ') }}
            </RouterLink>
            <ChevronRight class="w-3.5 h-3.5 text-slate-400" />
            <span class="text-[#0074C8] dark:text-sky-400 font-semibold">
              {{ ui.tx(solution.title, solution.titleKh || solution.title) }}
            </span>
          </nav>

          <div class="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
            <div class="max-w-3xl space-y-2">
              <p v-if="solution.subtitle" class="text-xs font-semibold text-[#0074C8] dark:text-sky-400">
                {{ solution.subtitle }}
              </p>
              <h1 class="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0B2A4A] dark:text-white leading-tight">
                {{ ui.tx(solution.heroTitle || solution.title, solution.titleKh || solution.title) }}
              </h1>
              <p class="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                {{ solution.heroDescription || solution.shortDescription }}
              </p>
            </div>

            <div class="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                class="h-10 px-5 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 shadow-[0_6px_18px_rgba(14,165,233,0.35)] transition cursor-pointer"
                @click="consultationOpen = true"
              >
                <FileText class="w-4 h-4" />
                <span>{{ ui.tx('Request a Quotation', 'ស្នើសុំសម្រង់តម្លៃ') }}</span>
              </button>

              <a
                href="#solution-subcategories"
                class="h-10 px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0D2138] hover:border-[#0074C8] text-[#0B2A4A] dark:text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition"
              >
                <span>{{ ui.tx('Explore Subcategories', 'មើលប្រភេទរង') }}</span>
                <ArrowDownRight class="w-4 h-4" />
              </a>

              <a
                href="#solution-products"
                class="h-10 px-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-[#0074C8] text-slate-600 dark:text-slate-300 hover:text-[#0B2A4A] dark:hover:text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition"
              >
                <span>{{ ui.tx('Related Products', 'ផលិតផលពាក់ព័ន្ធ') }}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <!-- 2 & 3 & 4. SOLUTION INTRODUCTION, CUSTOMER CHALLENGES & PLANEC SOLUTION OVERVIEW -->
      <section class="bg-white dark:bg-[#081627] border-b border-slate-200/80 dark:border-slate-800/80">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-12">
          <!-- Introduction & Overview -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div class="lg:col-span-5 space-y-3">
              <p class="text-xs font-semibold text-sky-700 dark:text-sky-400">
                {{ ui.tx('PLANEC Solution Overview', 'ទិដ្ឋភាពទូទៅនៃដំណោះស្រាយ PLANEC') }}
              </p>
              <h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B2A4A] dark:text-white leading-tight">
                {{ ui.tx(`Built for ${solution.title}`, `រចនាឡើងសម្រាប់ ${solution.titleKh || solution.title}`) }}
              </h2>
            </div>

            <div class="lg:col-span-7 space-y-4">
              <p class="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {{ solution.overview || solution.shortDescription }}
              </p>
              <div v-if="solution.keyTechnologies.length > 0" class="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs font-semibold text-[#0B2A4A] dark:text-sky-300">
                <span
                  v-for="tech in solution.keyTechnologies"
                  :key="tech"
                  class="inline-flex items-center gap-1.5"
                >
                  <Check class="w-3.5 h-3.5 text-sky-500 dark:text-cyan-400" />
                  <span>{{ tech }}</span>
                </span>
              </div>
            </div>
          </div>

          <!-- Customer Challenges vs Key Benefits -->
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <!-- Customer Challenges -->
            <div
              v-if="solution.challenges.length > 0"
              class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1C31] p-6 sm:p-7 space-y-4"
            >
              <div class="flex items-center gap-2.5">
                <div class="w-9 h-9 rounded-lg bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-cyan-400 flex items-center justify-center shrink-0">
                  <AlertTriangle class="w-4 h-4" />
                </div>
                <h3 class="text-base font-extrabold text-[#0B2A4A] dark:text-white">
                  {{ ui.tx('Common Customer Challenges', 'បញ្ហាប្រឈមទូទៅរបស់អតិថិជន') }}
                </h3>
              </div>
              <ul class="space-y-3">
                <li
                  v-for="(item, idx) in solution.challenges"
                  :key="idx"
                  class="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed"
                >
                  <span class="font-mono text-xs font-bold text-sky-600 dark:text-cyan-400 mt-0.5 shrink-0">
                    {{ String(idx + 1).padStart(2, '0') }}
                  </span>
                  <span>{{ item }}</span>
                </li>
              </ul>
            </div>

            <!-- PLANEC Solution Benefits -->
            <div
              v-if="solution.benefits.length > 0"
              class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1C31] p-6 sm:p-7 space-y-4"
            >
              <div class="flex items-center gap-2.5">
                <div class="w-9 h-9 rounded-lg bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-400 flex items-center justify-center shrink-0">
                  <CheckCircle2 class="w-4 h-4" />
                </div>
                <h3 class="text-base font-extrabold text-[#0B2A4A] dark:text-white">
                  {{ ui.tx('How PLANEC Delivers Reliability', 'របៀបដែល PLANEC ផ្តល់ភាពជឿជាក់') }}
                </h3>
              </div>
              <ul class="space-y-3">
                <li
                  v-for="(item, idx) in solution.benefits"
                  :key="idx"
                  class="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed"
                >
                  <Check class="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-1 shrink-0" />
                  <span>{{ item }}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <!-- 5. SUBCATEGORY NAVIGATION (Interactive Filter for Related Products) -->
      <section
        id="solution-subcategories"
        data-testid="solution-subcategories-section"
        class="py-14 sm:py-18 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8"
      >
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div class="space-y-2 max-w-2xl">
            <p class="text-xs font-semibold text-sky-700 dark:text-sky-400">
              {{ ui.tx('Solution Subcategories', 'ប្រភេទរងនៃដំណោះស្រាយ') }}
            </p>
            <h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B2A4A] dark:text-white">
              {{ ui.tx('Explore System Subcategories', 'ស្វែងយល់ពីប្រភេទប្រព័ន្ធរង') }}
            </h2>
            <p class="text-sm text-slate-600 dark:text-slate-300">
              {{
                ui.tx(
                  'Select a subcategory to focus on its scope and filter the connected catalog products below.',
                  'ជ្រើសរើសប្រភេទរងដើម្បីមើលព័ត៌មានលម្អិត និងច្រោះផលិតផលពាក់ព័ន្ធខាងក្រោម។'
                )
              }}
            </p>
          </div>

          <button
            v-if="activeSubcategorySlug !== 'all'"
            type="button"
            class="self-start px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1C31] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            @click="selectSubcategory('all')"
          >
            {{ ui.tx('Show All Subcategories', 'បង្ហាញប្រភេទរងទាំងអស់') }}
          </button>
        </div>

        <!-- Subcategory Filter Grid (Native Buttons with role="tab") -->
        <div
          role="tablist"
          :aria-label="`${solution.title} subcategories`"
          class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5"
        >
          <button
            type="button"
            role="tab"
            :aria-selected="activeSubcategorySlug === 'all'"
            data-testid="subcategory-tab-all"
            class="p-4 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between gap-2"
            :class="
              activeSubcategorySlug === 'all'
                ? 'bg-[#0B2A4A] border-[#0B2A4A] text-white shadow-md dark:bg-sky-500 dark:border-sky-400 dark:text-slate-950'
                : 'bg-white dark:bg-[#0B1C31] border-slate-200 dark:border-slate-800 hover:border-sky-400/70 text-[#0B2A4A] dark:text-white'
            "
            @click="selectSubcategory('all')"
          >
            <div class="flex items-center justify-between gap-2">
              <Layers class="w-4 h-4 shrink-0" />
              <span class="text-[11px] font-mono opacity-80">{{ solution.categories.length }}</span>
            </div>
            <div>
              <div class="text-sm font-bold leading-snug">
                {{ ui.tx('All Subcategories', 'ប្រភេទរងទាំងអស់') }}
              </div>
              <p
                class="text-xs mt-1 line-clamp-2"
                :class="activeSubcategorySlug === 'all' ? 'text-white/80 dark:text-slate-900/80' : 'text-slate-500 dark:text-slate-400'"
              >
                {{ ui.tx('View complete product and system scope across all areas.', 'មើលផលិតផល និងវិសាលភាពប្រព័ន្ធទាំងអស់។') }}
              </p>
            </div>
          </button>

          <button
            v-for="sub in solution.categories"
            :key="sub.id"
            type="button"
            role="tab"
            :aria-selected="activeSubcategorySlug === sub.slug"
            :data-testid="`subcategory-tab-${sub.slug}`"
            class="p-4 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between gap-2"
            :class="
              activeSubcategorySlug === sub.slug
                ? 'bg-[#0B2A4A] border-[#0B2A4A] text-white shadow-md dark:bg-sky-500 dark:border-sky-400 dark:text-slate-950'
                : 'bg-white dark:bg-[#0B1C31] border-slate-200 dark:border-slate-800 hover:border-sky-400/70 text-[#0B2A4A] dark:text-white'
            "
            @click="selectSubcategory(sub.slug)"
          >
            <div class="flex items-center justify-between gap-2">
              <component :is="resolveIcon(sub.icon)" class="w-4 h-4 shrink-0" />
              <img
                v-if="sub.imageUrl"
                :src="sub.imageUrl"
                :alt="sub.name"
                class="w-7 h-7 rounded-md object-cover border border-white/20"
              />
            </div>
            <div>
              <div class="text-sm font-bold leading-snug">
                {{ ui.tx(sub.name, sub.nameKh || sub.name) }}
              </div>
              <p
                class="text-xs mt-1 line-clamp-2"
                :class="activeSubcategorySlug === sub.slug ? 'text-white/85 dark:text-slate-900/80' : 'text-slate-500 dark:text-slate-400'"
              >
                {{ sub.description }}
              </p>
            </div>
          </button>
        </div>

        <!-- Active Subcategory Focus Strip -->
        <div
          v-if="activeSubcategory"
          class="rounded-2xl border border-sky-200 dark:border-sky-800/70 bg-sky-50/70 dark:bg-[#0B1C31] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div class="space-y-1">
            <div class="text-xs font-semibold text-sky-700 dark:text-sky-400">
              {{ ui.tx('Active Subcategory Filter', 'ប្រភេទរងដែលកំពុងជ្រើសរើស') }}
            </div>
            <h3 class="text-base font-extrabold text-[#0B2A4A] dark:text-white">
              {{ ui.tx(activeSubcategory.name, activeSubcategory.nameKh || activeSubcategory.name) }}
            </h3>
            <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {{ activeSubcategory.description }}
            </p>
          </div>
          <a
            href="#solution-products"
            class="px-4 py-2.5 rounded-xl bg-[#0B2A4A] dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
          >
            <span>{{ ui.tx('Jump to Matching Products', 'មើលផលិតផលពាក់ព័ន្ធ') }}</span>
            <ArrowDownRight class="w-3.5 h-3.5" />
          </a>
        </div>
      </section>

      <!-- 6. SYSTEM COMPONENTS, TECHNOLOGIES & ARCHITECTURE DIAGRAMS -->
      <section class="bg-white dark:bg-[#081627] border-y border-slate-200/80 dark:border-slate-800/80 py-14 sm:py-20">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div class="max-w-2xl space-y-2">
            <p class="text-xs font-semibold text-sky-700 dark:text-sky-400">
              {{ ui.tx('Components & Reference Topology', 'សមាសធាតុប្រព័ន្ធ និងស្ថាបត្យកម្មគំរូ') }}
            </p>
            <h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B2A4A] dark:text-white">
              {{ ui.tx('System Components & Technologies', 'សមាសធាតុ និងបច្ចេកវិទ្យាប្រព័ន្ធ') }}
            </h2>
          </div>

          <!-- Components Grid -->
          <div v-if="solution.components.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <article
              v-for="comp in solution.components"
              :key="comp.id"
              class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1C31] p-5 space-y-3"
            >
              <div class="w-10 h-10 rounded-xl bg-white dark:bg-[#081728] border border-slate-200 dark:border-slate-700 text-[#0B2A4A] dark:text-sky-300 flex items-center justify-center">
                <component :is="resolveIcon(comp.icon)" class="w-5 h-5" />
              </div>
              <div class="space-y-1">
                <div v-if="comp.role" class="text-[11px] font-semibold text-sky-700 dark:text-sky-400">
                  {{ comp.role }}
                </div>
                <h3 class="text-sm font-bold text-[#0B2A4A] dark:text-white leading-snug">
                  {{ comp.name }}
                </h3>
                <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {{ comp.description }}
                </p>
              </div>
            </article>
          </div>

          <!-- Responsive Reference System Architecture Diagrams -->
          <SystemArchitectureDiagram
            v-if="solution.diagrams.length > 0"
            :diagrams="solution.diagrams"
          />
        </div>
      </section>

      <!-- 7. RELATED PRODUCTS (Reuses Real Catalog Products Filtered by Subcategory & Brand) -->
      <section
        id="solution-products"
        data-testid="solution-detail-products"
        class="py-14 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8"
      >
        <div class="max-w-2xl space-y-2">
          <p class="text-xs font-semibold text-sky-700 dark:text-sky-400">
            {{ ui.tx('Catalog Hardware', 'ផលិតផលកាតាឡុក') }}
          </p>
          <h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B2A4A] dark:text-white">
            {{ ui.tx('Related Products', 'ផលិតផលពាក់ព័ន្ធ') }}
          </h2>
          <p class="text-sm text-slate-600 dark:text-slate-300">
            {{
              ui.tx(
                'Verified SKUs from the PLANEC product catalog. Click any item for technical specifications or add it directly to your quotation request.',
                'ផលិតផលពិតប្រាកដពីកាតាឡុក PLANEC។ ចុចមើលលក្ខណៈបច្ចេកទេស ឬបន្ថែមទៅកន្ត្រកសម្រង់តម្លៃភ្លាមៗ។'
              )
            }}
          </p>
        </div>

        <SolutionRelatedProducts
          :products="filteredProducts"
          :available-brands="availableBrands"
          :selected-brand="selectedBrand"
          :active-subcategory-name="activeSubcategory ? ui.tx(activeSubcategory.name, activeSubcategory.nameKh || activeSubcategory.name) : ''"
          @update:selected-brand="selectedBrand = $event"
        />
      </section>

      <!-- 8. RELEVANT BRANDS (Verified Partner Directory Records Only) -->
      <section
        v-if="relevantBrands.length > 0"
        data-testid="solution-detail-brands"
        class="bg-white dark:bg-[#081627] border-y border-slate-200/80 dark:border-slate-800/80 py-14 sm:py-18"
      >
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
          <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div class="space-y-1.5">
              <p class="text-xs font-semibold text-sky-700 dark:text-sky-400">
                {{ ui.tx('Verified Ecosystem Partners', 'ដៃគូបច្ចេកវិទ្យាផ្លូវការ') }}
              </p>
              <h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B2A4A] dark:text-white">
                {{ ui.tx('Relevant Brands', 'ម៉ាកផលិតផលពាក់ព័ន្ធ') }}
              </h2>
            </div>
            <RouterLink
              to="/partnership"
              class="text-xs font-bold text-[#0B2A4A] dark:text-sky-400 hover:underline inline-flex items-center gap-1"
            >
              <span>{{ ui.tx('All PLANEC Partners', 'ដៃគូ PLANEC ទាំងអស់') }}</span>
              <ArrowRight class="w-3.5 h-3.5" />
            </RouterLink>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            <div
              v-for="partner in relevantBrands"
              :key="partner.id"
              class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1C31] p-4 flex flex-col justify-between gap-3"
            >
              <div class="h-14 rounded-xl bg-white border border-slate-200/80 px-2.5 py-2 flex items-center justify-center overflow-hidden">
                <img
                  v-if="partner.logo && !brokenBrandLogos[partner.id]"
                  :src="partner.logo"
                  :alt="`${partner.name} logo`"
                  loading="lazy"
                  class="max-h-9 max-w-full object-contain"
                  @error="brokenBrandLogos[partner.id] = true"
                />
                <span v-else class="text-xs font-extrabold text-[#0B2A4A] text-center leading-tight">
                  {{ partner.name }}
                </span>
              </div>
              <div>
                <div class="text-xs font-bold text-[#0B2A4A] dark:text-white truncate">{{ partner.name }}</div>
                <div class="text-[11px] text-slate-500 dark:text-slate-400 truncate">{{ partner.badge || partner.country }}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 9. APPLICATIONS & INDUSTRIES -->
      <section
        v-if="solution.applications.length > 0"
        data-testid="solution-detail-applications"
        class="py-14 sm:py-18 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8"
      >
        <div class="max-w-2xl space-y-2">
          <p class="text-xs font-semibold text-sky-700 dark:text-sky-400">
            {{ ui.tx('Typical Environments', 'បរិយាកាសអនុវត្តទូទៅ') }}
          </p>
          <h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B2A4A] dark:text-white">
            {{ ui.tx('Applications & Industries', 'ការអនុវត្ត និងវិស័យឧស្សាហកម្ម') }}
          </h2>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <article
            v-for="app in solution.applications"
            :key="app.id"
            class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1C31] p-5 space-y-3"
          >
            <div class="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200/80 dark:border-sky-800/60 text-[#0B2A4A] dark:text-sky-300 flex items-center justify-center">
              <component :is="resolveIcon(app.icon)" class="w-5 h-5" />
            </div>
            <div class="space-y-1">
              <div v-if="app.industry" class="text-[11px] font-semibold text-sky-700 dark:text-sky-400">
                {{ app.industry }}
              </div>
              <h3 class="text-sm font-bold text-[#0B2A4A] dark:text-white">
                {{ app.title }}
              </h3>
              <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {{ app.description }}
              </p>
            </div>
          </article>
        </div>
      </section>

      <!-- 10. TECHNICAL DOCUMENTS -->
      <section
        data-testid="solution-detail-documents"
        class="bg-white dark:bg-[#081627] border-y border-slate-200/80 dark:border-slate-800/80 py-14 sm:py-18"
      >
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div class="max-w-2xl space-y-2">
            <p class="text-xs font-semibold text-sky-700 dark:text-sky-400">
              {{ ui.tx('Datasheets & Specifications', 'ឯកសារបច្ចេកទេស និង Datasheet') }}
            </p>
            <h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B2A4A] dark:text-white">
              {{ ui.tx('Technical Documents', 'ឯកសារបច្ចេកទេស') }}
            </h2>
          </div>

          <SolutionTechnicalResources :documents="solutionDocuments" />
        </div>
      </section>

      <!-- 11. RELATED SOLUTIONS -->
      <section
        v-if="relatedSolutions.length > 0"
        data-testid="solution-detail-related-solutions"
        class="py-14 sm:py-18 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8"
      >
        <div class="flex items-end justify-between gap-4">
          <div class="space-y-1.5">
            <p class="text-xs font-semibold text-sky-700 dark:text-sky-400">
              {{ ui.tx('Explore More Domains', 'ស្វែងយល់ពីដំណោះស្រាយផ្សេងទៀត') }}
            </p>
            <h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B2A4A] dark:text-white">
              {{ ui.tx('Related Solutions', 'ដំណោះស្រាយពាក់ព័ន្ធផ្សេងទៀត') }}
            </h2>
          </div>
          <RouterLink
            to="/solutions"
            class="text-xs font-bold text-[#0B2A4A] dark:text-sky-400 hover:underline inline-flex items-center gap-1"
          >
            <span>{{ ui.tx('All Solutions', 'ដំណោះស្រាយទាំងអស់') }}</span>
            <ArrowRight class="w-3.5 h-3.5" />
          </RouterLink>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <RouterLink
            v-for="rel in relatedSolutions"
            :key="rel.id"
            :to="`/solutions/${rel.slug}`"
            class="group rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1C31] grid grid-cols-1 sm:grid-cols-5 hover:border-sky-400/70 transition"
          >
            <div class="sm:col-span-2 aspect-[16/10] sm:aspect-auto bg-[#071A30] overflow-hidden">
              <img
                :src="rel.coverImage"
                :alt="rel.title"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div class="sm:col-span-3 p-5 flex flex-col justify-between gap-3">
              <div class="space-y-1.5">
                <h3 class="text-base font-extrabold text-[#0B2A4A] dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-300 transition-colors">
                  {{ ui.tx(rel.title, rel.titleKh || rel.title) }}
                </h3>
                <p class="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                  {{ rel.shortDescription }}
                </p>
              </div>
              <span class="text-xs font-bold text-sky-700 dark:text-sky-400 inline-flex items-center gap-1">
                <span>{{ ui.tx('Explore Solution', 'មើលដំណោះស្រាយ') }}</span>
                <ArrowRight class="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </div>
          </RouterLink>
        </div>
      </section>

      <!-- 12. REQUEST QUOTATION CTA -->
      <section class="planec-cta-band">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
          <div class="rounded-3xl planec-cta-card p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div class="max-w-2xl space-y-2">
              <p class="text-xs font-semibold planec-surface-eyebrow">
                {{ ui.tx('Project Quotation & Consultation', 'សម្រង់តម្លៃ និងការប្រឹក្សាគម្រោង') }}
              </p>
              <h2 class="text-2xl sm:text-3xl font-extrabold planec-surface-title leading-tight">
                {{ ui.tx(`Planning a ${solution.title.replace(/\s+Solutions$/i, '')} Project?`, `កំពុងរៀបចំគម្រោង ${solution.titleKh || solution.title}?`) }}
              </h2>
              <p class="text-sm planec-surface-body leading-relaxed">
                {{
                  ui.tx(
                    'Send your project scope or bill of materials to the PLANEC sales engineering desk for verified pricing, datasheets, and stock confirmation.',
                    'ផ្ញើវិសាលភាពគម្រោង ឬបញ្ជីសម្ភារៈទៅក្រុមវិស្វកម្មលក់ PLANEC ដើម្បីទទួលបានតម្លៃ ឯកសារបច្ចេកទេស និងការបញ្ជាក់ស្តុក។'
                  )
                }}
              </p>
            </div>

            <div class="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                class="h-11 px-6 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 shadow-[0_6px_22px_rgba(14,165,233,0.4)] transition cursor-pointer"
                @click="consultationOpen = true"
              >
                <FileText class="w-4 h-4" />
                <span>{{ ui.tx('Request a Quotation', 'ស្នើសុំសម្រង់តម្លៃ') }}</span>
              </button>

              <TelegramContactLink
                class="h-11 px-5 rounded-xl bg-[#229ED9] hover:bg-[#1a8fc6] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition cursor-pointer"
              >
                <Send class="w-4 h-4" />
                <span>{{ ui.tx('Contact on Telegram', 'ទាក់ទងតាម Telegram') }}</span>
              </TelegramContactLink>
            </div>
          </div>
        </div>
      </section>

      <!-- Consultation Modal -->
      <SolutionConsultationModal
        :is-open="consultationOpen"
        :solution-title="solution.title"
        @close="consultationOpen = false"
      />
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Building2,
  Cable,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  Cpu,
  Factory,
  FileText,
  Flame,
  Gauge,
  Globe,
  HardDrive,
  Hospital,
  Hotel,
  Landmark,
  Layers,
  Network,
  Radar,
  Radio,
  Send,
  Server,
  ShieldCheck,
  Thermometer,
  Volume2,
  Waypoints,
  Wifi,
  Zap,
} from 'lucide-vue-next';
import { useUiStore } from '../stores/ui.js';
import { useCatalogStore } from '../stores/catalog.js';
import { useDocumentsStore } from '../stores/documents.js';
import { useSolutionsStore } from '../stores/solutions.js';
import { useAuthStore } from '../stores/auth.js';
import {
  resolveSolutionBrands,
  resolveSolutionDocuments,
  resolveSolutionProducts,
} from '../utils/solutions.js';
import { PAGE_BANNERS } from '../data/pageBanners.js';
import PageBannerCarousel from '../components/PageBannerCarousel.vue';
import SystemArchitectureDiagram from '../components/solutions/SystemArchitectureDiagram.vue';
import SolutionRelatedProducts from '../components/solutions/SolutionRelatedProducts.vue';
import SolutionTechnicalResources from '../components/solutions/SolutionTechnicalResources.vue';
import SolutionConsultationModal from '../components/solutions/SolutionConsultationModal.vue';
import TelegramContactLink from '../components/TelegramContactLink.vue';

const route = useRoute();
const ui = useUiStore();
const auth = useAuthStore();
const catalog = useCatalogStore();
const documentsStore = useDocumentsStore();
const solutionsStore = useSolutionsStore();

const activeSubcategorySlug = ref('all');
const selectedBrand = ref('All');
const consultationOpen = ref(false);
const brokenBrandLogos = reactive({});

const ICON_MAP = {
  Activity,
  Briefcase,
  Building2,
  Cable,
  Camera,
  Cpu,
  Factory,
  Flame,
  Gauge,
  Globe,
  HardDrive,
  Hospital,
  Hotel,
  Landmark,
  Layers,
  Network,
  Radar,
  Radio,
  Server,
  ShieldCheck,
  Thermometer,
  Volume2,
  Waypoints,
  Wifi,
  Zap,
};

function resolveIcon(name) {
  return ICON_MAP[name] || Layers;
}

const solution = computed(() => {
  const found = solutionsStore.findBySlug(route.params.slug);
  if (!found) return null;
  // Unpublished solutions are hidden from public visitors (staff can still preview)
  if (!found.isPublished && !auth.isStaff) return null;
  return found;
});

const activeSubcategory = computed(() => {
  if (!solution.value || activeSubcategorySlug.value === 'all') return null;
  return solution.value.categories.find((c) => c.slug === activeSubcategorySlug.value) || null;
});

const poolProducts = computed(() => {
  if (!solution.value) return [];
  return resolveSolutionProducts(solution.value, catalog.products, {
    subcategorySlug: activeSubcategorySlug.value,
    limit: 36,
  });
});

const availableBrands = computed(() => {
  const set = new Set();
  for (const p of poolProducts.value) {
    if (p.brand) set.add(p.brand);
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
});

const filteredProducts = computed(() => {
  if (!solution.value) return [];
  return resolveSolutionProducts(solution.value, catalog.products, {
    subcategorySlug: activeSubcategorySlug.value,
    brand: selectedBrand.value,
    limit: 12,
  });
});

const relevantBrands = computed(() => {
  if (!solution.value) return [];
  return resolveSolutionBrands(solution.value, catalog.partners);
});

const solutionDocuments = computed(() => {
  if (!solution.value) return [];
  return resolveSolutionDocuments(solution.value, documentsStore.entries, poolProducts.value, 14);
});

const relatedSolutions = computed(() => {
  if (!solution.value) return [];
  const published = solutionsStore.publishedSolutions.filter((s) => s.slug !== solution.value.slug);
  if (solution.value.relatedSlugs.length === 0) return published.slice(0, 2);
  const bySlug = new Map(published.map((s) => [s.slug, s]));
  const ordered = solution.value.relatedSlugs.map((slug) => bySlug.get(slug)).filter(Boolean);
  return ordered.length > 0 ? ordered : published.slice(0, 2);
});

function selectSubcategory(slug) {
  activeSubcategorySlug.value = slug;
  selectedBrand.value = 'All';
}

function updateSeoMeta(sol) {
  const title = sol?.seoTitle || (sol ? `${sol.title} | Planec Co., Ltd` : 'Solutions | Planec Co., Ltd');
  const desc =
    sol?.seoDescription ||
    sol?.shortDescription ||
    'PLANEC enterprise ICT, networking, security, and infrastructure solutions.';
  document.title = title;

  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', desc);
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute('content', title);
  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) ogDesc.setAttribute('content', desc);
}

watch(
  () => route.params.slug,
  () => {
    activeSubcategorySlug.value = 'all';
    selectedBrand.value = 'All';
    updateSeoMeta(solution.value);
  },
  { immediate: true }
);

watch(solution, (val) => {
  updateSeoMeta(val);
});

onMounted(() => {
  solutionsStore.syncFromBackend(auth.isStaff);
});
</script>
