<template>
  <section class="space-y-5 min-w-0" data-testid="admin-page-cms-dashboard">
    <!-- Dashboard Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div class="min-w-0">
        <h2 class="text-lg sm:text-xl font-black tracking-tight text-[#0B2A4A]">
          {{ ui.tx('Website Pages Dashboard', 'ផ្ទាំងគ្រប់គ្រងទំព័រគេហទំព័រ') }}
        </h2>
        <p class="text-xs text-slate-500 mt-0.5">
          {{
            ui.tx(
              'Edit titles, copy, images, and links, or add and delete items across Home, Products (Categories Hub), Partnership, Solutions, and About Us.',
              'កែសម្រួលចំណងជើង អត្ថបទ រូបភាព តំណភ្ជាប់ ឬបន្ថែម និងលុបផ្នែកលើទំព័រដើម ផលិតផល ភាពជាដៃគូ ដំណោះស្រាយ និងអំពីយើង។'
            )
          }}
        </p>
      </div>

      <RouterLink
        :to="activeLivePath"
        target="_blank"
        data-testid="page-cms-view-live-link"
        class="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-extrabold text-[#0B2A4A] transition whitespace-nowrap"
      >
        <span>{{ activeLiveLabel }}</span>
        <ExternalLink class="w-3.5 h-3.5 text-sky-600" />
      </RouterLink>
    </div>

    <!-- 5-Page Segmented Navigation Bar -->
    <div
      role="tablist"
      aria-label="Website page editors"
      class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 p-1.5 rounded-2xl bg-white border border-slate-200"
    >
      <button
        v-for="tab in pageTabs"
        :key="tab.id"
        type="button"
        role="tab"
        :aria-selected="activePage === tab.id"
        :data-testid="`page-cms-tab-${tab.id}`"
        class="px-3 py-2.5 rounded-xl text-left transition cursor-pointer flex items-center justify-between gap-2 min-w-0"
        :class="
          activePage === tab.id
            ? 'bg-[#0B2A4A] text-white shadow-xs'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
        "
        @click="selectPage(tab.id)"
      >
        <span class="flex items-center gap-2 min-w-0">
          <component :is="tab.icon" class="w-4 h-4 shrink-0" :class="activePage === tab.id ? 'text-cyan-300' : 'text-sky-600'" />
          <span class="text-xs font-extrabold truncate">{{ ui.tx(tab.en, tab.kh) }}</span>
        </span>
        <span
          class="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded shrink-0"
          :class="activePage === tab.id ? 'bg-white/15 text-cyan-200' : 'bg-slate-100 text-slate-500'"
        >
          {{ tab.count }}
        </span>
      </button>
    </div>

    <!-- ======================================================================
         TAB 1: HOME PAGE CMS (Hero Slides + Section Copy + Connected Our Product)
         ====================================================================== -->
    <div v-if="activePage === 'home'" data-testid="page-cms-panel-home" class="space-y-6">
      <!-- 1A. Home Hero Banner Slides -->
      <div class="admin-surface-card rounded-2xl bg-white border border-slate-200 overflow-hidden">
        <div class="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-sm font-extrabold text-[#0B2A4A]">
              {{ ui.tx('Home Hero Banner Slides', 'ផ្ទាំងរូបភាព Hero ទំព័រដើម') }} ({{ pageCms.homeSlides.length }})
            </h3>
            <p class="text-[11px] text-slate-500 mt-0.5">
              {{ ui.tx('Edit existing hero slides, upload custom banner photos, reorder, add new slides, or delete slides.', 'កែប្រែផ្ទាំង Hero បញ្ចូលរូបភាពថ្មី តម្រៀបលំដាប់ បន្ថែម ឬលុបផ្ទាំង Hero។') }}
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <template v-if="!confirmHomeReset">
              <button
                type="button"
                data-testid="home-cms-reset-btn"
                class="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer"
                @click="confirmHomeReset = true"
              >
                {{ ui.tx('Reset Home Defaults', 'កំណត់លំនាំដើម') }}
              </button>
            </template>
            <div v-else class="inline-flex items-center gap-1.5">
              <button
                type="button"
                data-testid="home-cms-confirm-reset-btn"
                class="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold cursor-pointer"
                @click="handleResetHome"
              >
                {{ ui.tx('Confirm Reset', 'បញ្ជាក់កំណត់ឡើងវិញ') }}
              </button>
              <button
                type="button"
                class="px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
                @click="confirmHomeReset = false"
              >
                {{ ui.tx('Cancel', 'បោះបង់') }}
              </button>
            </div>

            <button
              type="button"
              data-testid="home-cms-add-slide-btn"
              class="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:to-[#0891b2] text-white text-xs font-extrabold cursor-pointer"
              @click="openNewSlideEditor"
            >
              {{ ui.tx('+ Add New Hero Slide', '+ បន្ថែមផ្ទាំង Hero ថ្មី') }}
            </button>
          </div>
        </div>

        <!-- Slide Editor Drawer/Form -->
        <form
          v-if="slideEditorOpen"
          data-testid="home-slide-editor-form"
          class="p-5 bg-slate-50/90 border-b border-slate-200 space-y-4"
          @submit.prevent="handleSaveSlide"
        >
          <div class="flex items-center justify-between gap-2">
            <h4 class="text-xs font-black uppercase tracking-wider text-[#0B2A4A]">
              {{ slideForm.id ? ui.tx('Edit Hero Banner Slide', 'កែប្រែផ្ទាំង Hero') : ui.tx('New Hero Banner Slide', 'បង្កើតផ្ទាំង Hero ថ្មី') }}
            </h4>
            <button
              type="button"
              class="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
              @click="closeSlideEditor"
            >
              {{ ui.tx('Close', 'បិទ') }}
            </button>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <!-- Live 4:1 Preview -->
            <div class="lg:col-span-5 space-y-2">
              <div class="relative aspect-[16/6] rounded-xl overflow-hidden border border-slate-200 bg-[#041529]">
                <img
                  v-if="slideForm.image"
                  :src="slideForm.image"
                  :alt="slideForm.title || 'Slide preview'"
                  class="w-full h-full object-cover object-center"
                />
                <div
                  v-if="slideForm.isCustomTextOverlay"
                  class="absolute inset-0 bg-gradient-to-r from-[#041529]/90 via-[#041529]/60 to-transparent p-4 flex flex-col justify-center"
                >
                  <div class="text-[10px] font-extrabold tracking-wider text-cyan-300 uppercase">
                    {{ slideForm.brandPrimary || 'PLANEC' }} <span v-if="slideForm.brandSecondary">| {{ slideForm.brandSecondary }}</span>
                  </div>
                  <div class="text-sm font-black text-white leading-tight mt-0.5 line-clamp-1">
                    {{ slideForm.title || ui.tx('Hero Banner Title', 'ចំណងជើង Hero') }}
                  </div>
                  <div class="text-[11px] text-slate-200 line-clamp-1 mt-0.5">
                    {{ slideForm.subtitle }}
                  </div>
                </div>
              </div>

              <div class="flex flex-wrap items-center gap-2">
                <label
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B2A4A] hover:bg-[#143b66] text-white text-[11px] font-bold cursor-pointer"
                >
                  <Upload class="w-3.5 h-3.5 text-cyan-300" />
                  <span>{{ ui.tx('Upload Photo', 'បញ្ចូលរូបភាព') }}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    class="hidden"
                    @change="onSlideImageUpload"
                  />
                </label>

                <select
                  aria-label="Choose preset banner image"
                  class="flex-1 min-w-[150px] px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700"
                  @change="applyPresetTo($event, (url) => (slideForm.image = url))"
                >
                  <option value="">{{ ui.tx('Choose from PLANEC gallery...', 'ជ្រើសរូបភាពពីបណ្ណាល័យ...') }}</option>
                  <option v-for="preset in CMS_IMAGE_PRESETS" :key="preset.url" :value="preset.url">
                    {{ preset.label }}
                  </option>
                </select>
              </div>
              <input
                v-model="slideForm.image"
                type="text"
                :placeholder="ui.tx('Image URL (/assets/... or https://...)', 'តំណរូបភាព (/assets/... ឬ https://...)')"
                aria-label="Slide image URL"
                class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
              />
              <p v-if="slideErrors.image" class="text-[11px] font-bold text-rose-600">{{ slideErrors.image }}</p>
            </div>

            <!-- Slide Copy Fields -->
            <div class="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div class="space-y-1">
                <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Title (English) *', 'ចំណងជើង (អង់គ្លេស) *') }}</label>
                <input
                  v-model="slideForm.title"
                  data-testid="home-slide-title-input"
                  required
                  class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  placeholder="Enterprise Fiber Infrastructure"
                />
                <p v-if="slideErrors.title" class="text-[11px] font-bold text-rose-600">{{ slideErrors.title }}</p>
              </div>
              <div class="space-y-1">
                <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Title (Khmer)', 'ចំណងជើង (ខ្មែរ)') }}</label>
                <input
                  v-model="slideForm.titleKh"
                  class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  placeholder="ហេដ្ឋារចនាសម្ព័ន្ធខ្សែអុបទិក"
                />
              </div>
              <div class="space-y-1">
                <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Subtitle (English)', 'អត្ថបទរង (អង់គ្លេស)') }}</label>
                <input
                  v-model="slideForm.subtitle"
                  data-testid="home-slide-subtitle-input"
                  class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  placeholder="Reliable high-speed backbone connectivity"
                />
              </div>
              <div class="space-y-1">
                <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Subtitle (Khmer)', 'អត្ថបទរង (ខ្មែរ)') }}</label>
                <input
                  v-model="slideForm.subtitleKh"
                  class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                />
              </div>
              <div class="space-y-1">
                <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Primary Brand', 'ម៉ាកចម្បង') }}</label>
                <input v-model="slideForm.brandPrimary" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs" />
              </div>
              <div class="space-y-1">
                <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Secondary Brand', 'ម៉ាកបន្ទាប់បន្សំ') }}</label>
                <input v-model="slideForm.brandSecondary" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs" />
              </div>
              <div class="space-y-1">
                <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Button Label', 'អក្សរលើប៊ូតុង') }}</label>
                <input v-model="slideForm.ctaLabel" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs" />
              </div>
              <div class="space-y-1">
                <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Button Link', 'តំណភ្ជាប់ប៊ូតុង') }}</label>
                <input v-model="slideForm.ctaPath" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs" placeholder="/products" />
                <p v-if="slideErrors.ctaPath" class="text-[11px] font-bold text-rose-600">{{ slideErrors.ctaPath }}</p>
              </div>
              <label class="sm:col-span-2 inline-flex items-center gap-2 text-xs font-bold text-slate-700 pt-1">
                <input v-model="slideForm.isCustomTextOverlay" type="checkbox" class="rounded" />
                <span>{{ ui.tx('Display editable title & subtitle text overlay on desktop banner', 'បង្ហាញចំណងជើង និងអត្ថបទរងលើរូបភាព Hero លើកុំព្យូទ័រ') }}</span>
              </label>
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 cursor-pointer"
              @click="closeSlideEditor"
            >
              {{ ui.tx('Cancel', 'បោះបង់') }}
            </button>
            <button
              type="submit"
              data-testid="home-slide-save-btn"
              class="px-5 py-2 rounded-xl bg-[#0B2A4A] hover:bg-[#133b66] text-white text-xs font-extrabold cursor-pointer"
            >
              {{ slideForm.id ? ui.tx('Save Slide Changes', 'រក្សាទុកការកែប្រែ') : ui.tx('Add Slide to Home Page', 'បន្ថែមផ្ទាំងទៅទំព័រដើម') }}
            </button>
          </div>
        </form>

        <!-- Slides List -->
        <div class="divide-y divide-slate-200">
          <div
            v-for="(slide, idx) in pageCms.homeSlides"
            :key="slide.id"
            :data-testid="`home-slide-row-${slide.id}`"
            class="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div class="flex items-center gap-3.5 min-w-0">
              <div class="w-28 sm:w-36 aspect-[16/6] rounded-lg overflow-hidden border border-slate-200 bg-[#041529] shrink-0">
                <img :src="slide.image" :alt="slide.title" class="w-full h-full object-cover" />
              </div>
              <div class="min-w-0">
                <div class="flex items-center gap-2 text-[11px] font-bold text-sky-700">
                  <span class="font-mono text-slate-400">#{{ idx + 1 }}</span>
                  <span class="truncate">{{ slide.brandPrimary }}{{ slide.brandSecondary ? ` | ${slide.brandSecondary}` : '' }}</span>
                </div>
                <div class="text-sm font-extrabold text-[#0B2A4A] truncate">{{ slide.title }}</div>
                <div class="text-[11px] text-slate-500 truncate">{{ slide.subtitle }} · {{ slide.ctaPath }}</div>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-1.5 shrink-0">
              <button
                type="button"
                :disabled="idx === 0"
                :aria-label="`Move slide ${slide.title} up`"
                class="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-35 flex items-center justify-center text-slate-600 cursor-pointer"
                @click="pageCms.moveHomeSlide(idx, 'up')"
              >
                <ChevronUp class="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                :disabled="idx === pageCms.homeSlides.length - 1"
                :aria-label="`Move slide ${slide.title} down`"
                class="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-35 flex items-center justify-center text-slate-600 cursor-pointer"
                @click="pageCms.moveHomeSlide(idx, 'down')"
              >
                <ChevronDown class="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                :data-testid="`edit-home-slide-${slide.id}`"
                class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
                @click="openEditSlide(slide)"
              >
                {{ ui.tx('Edit', 'កែ') }}
              </button>
              <template v-if="pendingDeleteSlideId !== slide.id">
                <button
                  type="button"
                  :disabled="pageCms.homeSlides.length <= 1"
                  :data-testid="`delete-home-slide-${slide.id}`"
                  class="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 disabled:opacity-35 text-xs font-bold text-rose-700 cursor-pointer"
                  @click="pendingDeleteSlideId = slide.id"
                >
                  {{ ui.tx('Delete', 'លុប') }}
                </button>
              </template>
              <template v-else>
                <button
                  type="button"
                  :data-testid="`confirm-delete-home-slide-${slide.id}`"
                  class="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold cursor-pointer"
                  @click="confirmDeleteSlide(slide)"
                >
                  {{ ui.tx('Confirm', 'បញ្ជាក់') }}
                </button>
                <button
                  type="button"
                  class="px-2 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
                  @click="pendingDeleteSlideId = ''"
                >
                  {{ ui.tx('Cancel', 'បោះបង់') }}
                </button>
              </template>
            </div>
          </div>
        </div>
      </div>

      <!-- 1B. Home "Our Product" Section Copy -->
      <form
        class="admin-surface-card p-5 rounded-2xl bg-white border border-slate-200 space-y-4"
        @submit.prevent="handleSaveHomeCopy"
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-extrabold text-[#0B2A4A]">
              {{ ui.tx('Home "Our Product" Section Heading & Text', 'ចំណងជើង និងអត្ថបទផ្នែក "ផលិតផលរបស់យើង"') }}
            </h3>
            <p class="text-[11px] text-slate-500">
              {{ ui.tx('Updates the section title, badge, subtitle, and link label directly on the Home page.', 'ធ្វើបច្ចុប្បន្នភាពចំណងជើង ស្លាក និងការពិពណ៌នាដោយផ្ទាល់លើទំព័រដើម។') }}
            </p>
          </div>
          <button
            type="submit"
            data-testid="home-copy-save-btn"
            class="px-4 py-2 rounded-xl bg-[#0B2A4A] hover:bg-[#133b66] text-white text-xs font-extrabold cursor-pointer"
          >
            {{ ui.tx('Save Home Text', 'រក្សាទុកអត្ថបទទំព័រដើម') }}
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div class="space-y-1">
            <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Section Title (English)', 'ចំណងជើងផ្នែក (អង់គ្លេស)') }}</label>
            <input
              v-model="homeCopyForm.titleEn"
              data-testid="home-copy-title-input"
              required
              class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <div class="space-y-1">
            <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Section Title (Khmer)', 'ចំណងជើងផ្នែក (ខ្មែរ)') }}</label>
            <input v-model="homeCopyForm.titleKh" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>
          <div class="space-y-1">
            <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Badge Label (English)', 'ស្លាក (អង់គ្លេស)') }}</label>
            <input v-model="homeCopyForm.badgeEn" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>
          <div class="space-y-1">
            <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Explore Hub Link Label (English)', 'អក្សរតំណភ្ជាប់ Explore Hub') }}</label>
            <input v-model="homeCopyForm.exploreLabelEn" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>
          <div class="space-y-1 md:col-span-2">
            <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Section Description (English)', 'ការពិពណ៌នាផ្នែក (អង់គ្លេស)') }}</label>
            <textarea v-model="homeCopyForm.subtitleEn" rows="2" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>
        </div>
      </form>

      <!-- 1C. Our Product / Categories Hub Manager (Synced with Products Page) -->
      <div
        data-testid="home-categories-hub-manager"
        class="admin-surface-card rounded-2xl bg-white border border-slate-200 overflow-hidden"
      >
        <div class="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="text-sm font-extrabold text-[#0B2A4A]">
                {{ ui.tx('Our Product Cards — Connected to Products Categories Hub', 'កាតផលិតផលរបស់យើង — ភ្ជាប់ផ្ទាល់ទៅ Categories Hub') }} ({{ catalog.categories.length }})
              </h3>
              <span class="text-[10px] font-extrabold uppercase tracking-wider text-sky-700 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded-md">
                {{ ui.tx('Synced: Home ↔ Products', 'សមកាលកម្ម៖ ទំព័រដើម ↔ ផលិតផល') }}
              </span>
            </div>
            <p class="text-[11px] text-slate-500 mt-0.5">
              {{ ui.tx('Any category you add, edit, reorder, or delete here updates both Home ("Our Product") and Products (/products) immediately.', 'រាល់ការបន្ថែម កែប្រែ ឬលុបនៅទីនេះ នឹងធ្វើបច្ចុប្បន្នភាពលើទំព័រដើម និងទំព័រផលិតផលភ្លាមៗ។') }}
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <template v-if="!confirmCategoriesReset">
              <button
                type="button"
                data-testid="categories-reset-btn"
                class="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer"
                @click="confirmCategoriesReset = true"
              >
                {{ ui.tx('Reset Categories', 'កំណត់លំនាំដើម') }}
              </button>
            </template>
            <div v-else class="inline-flex items-center gap-1.5">
              <button
                type="button"
                data-testid="categories-confirm-reset-btn"
                class="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold cursor-pointer"
                @click="handleResetCategories"
              >
                {{ ui.tx('Confirm Reset', 'បញ្ជាក់') }}
              </button>
              <button
                type="button"
                class="px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
                @click="confirmCategoriesReset = false"
              >
                {{ ui.tx('Cancel', 'បោះបង់') }}
              </button>
            </div>
            <button
              type="button"
              data-testid="add-our-product-btn"
              class="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:to-[#0891b2] text-white text-xs font-extrabold cursor-pointer"
              @click="openNewCategoryEditor"
            >
              {{ ui.tx('+ Add New Our Product', '+ បន្ថែមប្រភេទផលិតផលថ្មី') }}
            </button>
          </div>
        </div>

        <!-- Category Add/Edit Form -->
        <form
          v-if="categoryEditorOpen"
          data-testid="category-editor-form"
          class="p-5 bg-slate-50/90 border-b border-slate-200 space-y-4"
          @submit.prevent="handleSaveCategory"
        >
          <div class="flex items-center justify-between gap-2">
            <h4 class="text-xs font-black uppercase tracking-wider text-[#0B2A4A]">
              {{ editingCategorySlug ? ui.tx('Edit Product Category', 'កែប្រែប្រភេទផលិតផល') : ui.tx('Add New Our Product Category', 'បន្ថែមប្រភេទផលិតផលថ្មី') }}
            </h4>
            <button type="button" class="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer" @click="closeCategoryEditor">
              {{ ui.tx('Close', 'បិទ') }}
            </button>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div class="lg:col-span-4 space-y-2">
              <div class="aspect-[16/10] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                <img
                  v-if="categoryForm.image"
                  :src="categoryForm.image"
                  :alt="categoryForm.name || 'Category photo'"
                  class="w-full h-full object-cover"
                />
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B2A4A] hover:bg-[#133b66] text-white text-[11px] font-bold cursor-pointer">
                  <Upload class="w-3.5 h-3.5 text-cyan-300" />
                  <span>{{ ui.tx('Upload Photo', 'បញ្ចូលរូបភាព') }}</span>
                  <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" class="hidden" @change="onCategoryImageUpload" />
                </label>
                <select
                  aria-label="Choose category image preset"
                  class="flex-1 min-w-[130px] px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700"
                  @change="applyPresetTo($event, (url) => (categoryForm.image = url))"
                >
                  <option value="">{{ ui.tx('Gallery preset...', 'ជ្រើសរូបភាព...') }}</option>
                  <option v-for="preset in CMS_IMAGE_PRESETS" :key="preset.url" :value="preset.url">{{ preset.label }}</option>
                </select>
              </div>
              <input
                v-model="categoryForm.image"
                type="text"
                aria-label="Category image URL"
                :placeholder="ui.tx('Image URL (/assets/... or https://...)', 'តំណរូបភាព (/assets/...)')"
                class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
              />
              <p v-if="categoryErrors.image" class="text-[11px] font-bold text-rose-600">{{ categoryErrors.image }}</p>
            </div>

            <div class="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div class="space-y-1">
                <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Category Title (English) *', 'ឈ្មោះប្រភេទ (អង់គ្លេស) *') }}</label>
                <input
                  v-model="categoryForm.name"
                  data-testid="category-name-input"
                  required
                  class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  placeholder="Smart UPS & Power Protection"
                />
                <p v-if="categoryErrors.name" class="text-[11px] font-bold text-rose-600">{{ categoryErrors.name }}</p>
              </div>
              <div class="space-y-1">
                <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Category Title (Khmer)', 'ឈ្មោះប្រភេទ (ខ្មែរ)') }}</label>
                <input
                  v-model="categoryForm.nameKh"
                  class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  placeholder="ប្រព័ន្ធ UPS និងការពារចរន្តអគ្គិសនី"
                />
              </div>
              <div class="space-y-1 sm:col-span-2">
                <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Short Description (English) *', 'ការពិពណ៌នាសង្ខេប (អង់គ្លេស) *') }}</label>
                <textarea
                  v-model="categoryForm.shortDesc"
                  data-testid="category-desc-input"
                  required
                  rows="2"
                  class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  placeholder="Online double-conversion UPS, rack PDUs, and surge protection for critical IT rooms."
                />
                <p v-if="categoryErrors.shortDesc" class="text-[11px] font-bold text-rose-600">{{ categoryErrors.shortDesc }}</p>
              </div>
              <div class="space-y-1 sm:col-span-2">
                <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Short Description (Khmer)', 'ការពិពណ៌នាសង្ខេប (ខ្មែរ)') }}</label>
                <input v-model="categoryForm.shortDescKh" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs" />
              </div>
              <div class="space-y-1 sm:col-span-2">
                <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Subcategories (comma separated)', 'ប្រភេទរង (បំបែកដោយសញ្ញាក្បៀស)') }}</label>
                <input
                  v-model="categoryForm.subcategoriesText"
                  data-testid="category-subcats-input"
                  class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  placeholder="Rack UPS, Tower UPS, Smart PDU, Surge Protection"
                />
              </div>
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 cursor-pointer"
              @click="closeCategoryEditor"
            >
              {{ ui.tx('Cancel', 'បោះបង់') }}
            </button>
            <button
              type="submit"
              data-testid="category-save-btn"
              class="px-5 py-2 rounded-xl bg-[#0B2A4A] hover:bg-[#133b66] text-white text-xs font-extrabold cursor-pointer"
            >
              {{ editingCategorySlug ? ui.tx('Save Category', 'រក្សាទុកការកែប្រែ') : ui.tx('Add to Home & Products Hub', 'បន្ថែមទៅទំព័រដើម & ផលិតផល') }}
            </button>
          </div>
        </form>

        <!-- Categories Grid -->
        <div class="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <article
            v-for="(cat, idx) in catalog.categories"
            :key="cat.slug"
            :data-testid="`cms-category-card-${cat.slug}`"
            class="rounded-xl border border-slate-200 bg-slate-50/70 overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div class="relative aspect-[16/9] bg-slate-200 overflow-hidden">
                <img :src="cat.image" :alt="cat.name" class="w-full h-full object-cover" />
                <span class="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-[#0B2A4A]/85 text-white text-[10px] font-bold">
                  {{ cat.count }} {{ ui.tx('SKUs', 'ម៉ូដែល') }}
                </span>
              </div>
              <div class="p-3.5 space-y-1">
                <div class="text-sm font-extrabold text-[#0B2A4A] line-clamp-1">{{ cat.name }}</div>
                <p class="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">{{ cat.shortDesc }}</p>
              </div>
            </div>

            <div class="px-3.5 py-2.5 border-t border-slate-200/80 bg-white flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-1">
                <button
                  type="button"
                  :disabled="idx === 0"
                  :aria-label="`Move ${cat.name} up`"
                  class="w-7 h-7 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-35 flex items-center justify-center text-slate-600 cursor-pointer"
                  @click="catalog.moveCategory(cat.slug, 'up')"
                >
                  <ChevronUp class="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  :disabled="idx === catalog.categories.length - 1"
                  :aria-label="`Move ${cat.name} down`"
                  class="w-7 h-7 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-35 flex items-center justify-center text-slate-600 cursor-pointer"
                  @click="catalog.moveCategory(cat.slug, 'down')"
                >
                  <ChevronDown class="w-3.5 h-3.5" />
                </button>
              </div>
              <div class="flex items-center gap-1.5">
                <button
                  type="button"
                  :data-testid="`edit-category-${cat.slug}`"
                  class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-bold text-slate-700 cursor-pointer"
                  @click="openEditCategory(cat)"
                >
                  {{ ui.tx('Edit', 'កែ') }}
                </button>
                <template v-if="pendingDeleteCategorySlug !== cat.slug">
                  <button
                    type="button"
                    :disabled="catalog.categories.length <= 1"
                    :data-testid="`delete-category-${cat.slug}`"
                    class="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 disabled:opacity-35 text-[11px] font-bold text-rose-700 cursor-pointer"
                    @click="pendingDeleteCategorySlug = cat.slug"
                  >
                    {{ ui.tx('Delete', 'លុប') }}
                  </button>
                </template>
                <template v-else>
                  <button
                    type="button"
                    :data-testid="`confirm-delete-category-${cat.slug}`"
                    class="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-extrabold cursor-pointer"
                    @click="confirmDeleteCategory(cat)"
                  >
                    {{ ui.tx('Confirm', 'បញ្ជាក់') }}
                  </button>
                  <button
                    type="button"
                    class="px-2 py-1.5 rounded-lg border border-slate-200 text-[11px] font-bold text-slate-600 cursor-pointer"
                    @click="pendingDeleteCategorySlug = ''"
                  >
                    {{ ui.tx('Cancel', 'បោះបង់') }}
                  </button>
                </template>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>

    <!-- ======================================================================
         TAB 2: PRODUCTS PAGE CMS (Hero Banner + Connected Categories Hub)
         ====================================================================== -->
    <div v-if="activePage === 'products'" data-testid="page-cms-panel-products" class="space-y-6">
      <!-- Products Banner Editor -->
      <form
        class="admin-surface-card p-5 rounded-2xl bg-white border border-slate-200 space-y-4"
        @submit.prevent="savePageBanner('products')"
      >
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-sm font-extrabold text-[#0B2A4A]">
              {{ ui.tx('Products Page Hero Banner', 'ផ្ទាំង Hero ទំព័រផលិតផល') }}
            </h3>
            <p class="text-[11px] text-slate-500">
              {{ ui.tx('Update the headline, subtitle, CTA link, or background artwork shown at the top of /products.', 'កែប្រែចំណងជើង អត្ថបទរង តំណភ្ជាប់ ឬរូបភាពផ្ទាំង Hero របស់ទំព័រ /products។') }}
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              class="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer"
              @click="resetPageBanner('products')"
            >
              {{ ui.tx('Reset Banner', 'កំណត់លំនាំដើម') }}
            </button>
            <button
              type="submit"
              data-testid="products-banner-save-btn"
              class="px-4 py-2 rounded-xl bg-[#0B2A4A] hover:bg-[#133b66] text-white text-xs font-extrabold cursor-pointer"
            >
              {{ ui.tx('Save Products Banner', 'រក្សាទុកផ្ទាំងផលិតផល') }}
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div class="lg:col-span-5 space-y-2">
            <div class="relative aspect-[16/5] rounded-xl overflow-hidden border border-slate-200 bg-[#041836]">
              <img :src="bannerForms.products.image" alt="Products banner preview" class="w-full h-full object-cover" />
              <div
                v-if="bannerForms.products.isCustomTextOverlay"
                class="absolute inset-0 bg-gradient-to-r from-[#041836]/90 via-[#041836]/60 to-transparent p-3.5 flex flex-col justify-center"
              >
                <span class="text-[9px] font-extrabold uppercase tracking-wider text-cyan-300">{{ bannerForms.products.eyebrow }}</span>
                <span class="text-xs font-black text-white leading-tight">{{ bannerForms.products.headlineLine1 }} {{ bannerForms.products.headlineLine2 }}</span>
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B2A4A] text-white text-[11px] font-bold cursor-pointer">
                <Upload class="w-3.5 h-3.5 text-cyan-300" />
                <span>{{ ui.tx('Upload Banner', 'បញ្ចូលរូបភាព') }}</span>
                <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" class="hidden" @change="(e) => onBannerImageUpload(e, 'products')" />
              </label>
              <select
                aria-label="Products banner preset"
                class="flex-1 min-w-[140px] px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold"
                @change="applyPresetTo($event, (url) => (bannerForms.products.image = url))"
              >
                <option value="">{{ ui.tx('Gallery preset...', 'ជ្រើសរូបភាព...') }}</option>
                <option v-for="preset in CMS_IMAGE_PRESETS" :key="preset.url" :value="preset.url">{{ preset.label }}</option>
              </select>
            </div>
            <input v-model="bannerForms.products.image" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" placeholder="/assets/banners/page-banner-products.png" />
          </div>

          <div class="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="space-y-1">
              <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Headline Line 1', 'ចំណងជើងជួរទី ១') }}</label>
              <input v-model="bannerForms.products.headlineLine1" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
            </div>
            <div class="space-y-1">
              <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Headline Line 2', 'ចំណងជើងជួរទី ២') }}</label>
              <input v-model="bannerForms.products.headlineLine2" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
            </div>
            <div class="space-y-1 sm:col-span-2">
              <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Subtitle', 'អត្ថបទរង') }}</label>
              <input v-model="bannerForms.products.subtitle" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
            </div>
            <div class="space-y-1">
              <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Eyebrow Label', 'ស្លាកខាងលើ') }}</label>
              <input v-model="bannerForms.products.eyebrow" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
            </div>
            <div class="space-y-1">
              <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('CTA Link', 'តំណភ្ជាប់ប៊ូតុង') }}</label>
              <input v-model="bannerForms.products.ctaTo" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
            </div>
            <label class="sm:col-span-2 inline-flex items-center gap-2 text-xs font-bold text-slate-700">
              <input v-model="bannerForms.products.isCustomTextOverlay" type="checkbox" class="rounded" />
              <span>{{ ui.tx('Overlay edited headline & subtitle text over desktop banner image', 'បង្ហាញចំណងជើងដែលបានកែលើរូបភាព Banner កុំព្យូទ័រ') }}</span>
            </label>
          </div>
        </div>
      </form>

      <!-- Synced Categories Hub (Same Live Store as Home -> Our Product) -->
      <div class="admin-surface-card rounded-2xl bg-white border border-slate-200 overflow-hidden">
        <div class="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="text-sm font-extrabold text-[#0B2A4A]">
                {{ ui.tx('Categories Hub — Live Synced with Home Page "Our Product"', 'Categories Hub — ភ្ជាប់ផ្ទាល់ជាមួយ "ផលិតផលរបស់យើង" លើទំព័រដើម') }} ({{ catalog.categories.length }})
              </h3>
            </div>
            <p class="text-[11px] text-slate-500 mt-0.5">
              {{ ui.tx('Add, edit, or remove product categories shown on both /products and the Home page.', 'បន្ថែម កែប្រែ ឬលុបប្រភេទផលិតផលដែលបង្ហាញទាំងលើ /products និងទំព័រដើម។') }}
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-[#0B2A4A] cursor-pointer"
              @click="emit('open-tab', 'products')"
            >
              {{ ui.tx('Manage Individual SKUs →', 'គ្រប់គ្រងម៉ូដែល SKU →') }}
            </button>
            <button
              type="button"
              data-testid="products-tab-add-category-btn"
              class="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] text-white text-xs font-extrabold cursor-pointer"
              @click="openNewCategoryEditor"
            >
              {{ ui.tx('+ Add New Category', '+ បន្ថែមប្រភេទថ្មី') }}
            </button>
          </div>
        </div>

        <!-- Same Category Form inside Products Tab when opened -->
        <form
          v-if="categoryEditorOpen"
          class="p-5 bg-slate-50/90 border-b border-slate-200 space-y-4"
          @submit.prevent="handleSaveCategory"
        >
          <div class="flex items-center justify-between gap-2">
            <h4 class="text-xs font-black uppercase tracking-wider text-[#0B2A4A]">
              {{ editingCategorySlug ? ui.tx('Edit Product Category', 'កែប្រែប្រភេទផលិតផល') : ui.tx('Add New Category', 'បន្ថែមប្រភេទផលិតផលថ្មី') }}
            </h4>
            <button type="button" class="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer" @click="closeCategoryEditor">
              {{ ui.tx('Close', 'បិទ') }}
            </button>
          </div>
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div class="lg:col-span-4 space-y-2">
              <div class="aspect-[16/10] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                <img v-if="categoryForm.image" :src="categoryForm.image" :alt="categoryForm.name || 'Category'" class="w-full h-full object-cover" />
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B2A4A] text-white text-[11px] font-bold cursor-pointer">
                  <Upload class="w-3.5 h-3.5 text-cyan-300" />
                  <span>{{ ui.tx('Upload Photo', 'បញ្ចូលរូបភាព') }}</span>
                  <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" class="hidden" @change="onCategoryImageUpload" />
                </label>
                <select
                  aria-label="Choose category preset"
                  class="flex-1 min-w-[130px] px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold"
                  @change="applyPresetTo($event, (url) => (categoryForm.image = url))"
                >
                  <option value="">{{ ui.tx('Gallery preset...', 'ជ្រើសរូបភាព...') }}</option>
                  <option v-for="preset in CMS_IMAGE_PRESETS" :key="preset.url" :value="preset.url">{{ preset.label }}</option>
                </select>
              </div>
              <input v-model="categoryForm.image" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs" />
            </div>
            <div class="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div class="space-y-1">
                <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Category Title (English) *', 'ឈ្មោះប្រភេទ (អង់គ្លេស) *') }}</label>
                <input v-model="categoryForm.name" required class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs" />
              </div>
              <div class="space-y-1">
                <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Category Title (Khmer)', 'ឈ្មោះប្រភេទ (ខ្មែរ)') }}</label>
                <input v-model="categoryForm.nameKh" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs" />
              </div>
              <div class="space-y-1 sm:col-span-2">
                <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Short Description (English) *', 'ការពិពណ៌នាសង្ខេប *') }}</label>
                <textarea v-model="categoryForm.shortDesc" required rows="2" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs" />
              </div>
              <div class="space-y-1 sm:col-span-2">
                <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Subcategories (comma separated)', 'ប្រភេទរង') }}</label>
                <input v-model="categoryForm.subcategoriesText" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs" />
              </div>
            </div>
          </div>
          <div class="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button type="button" class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold cursor-pointer" @click="closeCategoryEditor">
              {{ ui.tx('Cancel', 'បោះបង់') }}
            </button>
            <button type="submit" class="px-5 py-2 rounded-xl bg-[#0B2A4A] text-white text-xs font-extrabold cursor-pointer">
              {{ editingCategorySlug ? ui.tx('Save Category', 'រក្សាទុក') : ui.tx('Add Category', 'បន្ថែមប្រភេទ') }}
            </button>
          </div>
        </form>

        <!-- Categories Table/List View -->
        <div class="divide-y divide-slate-200">
          <div
            v-for="(cat, idx) in catalog.categories"
            :key="cat.slug"
            class="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div class="flex items-center gap-3.5 min-w-0">
              <img :src="cat.image" :alt="cat.name" class="w-16 h-12 rounded-lg object-cover border border-slate-200 shrink-0" />
              <div class="min-w-0">
                <div class="flex items-center gap-2">
                  <span class="text-sm font-extrabold text-[#0B2A4A] truncate">{{ cat.name }}</span>
                  <span class="text-[10px] font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded shrink-0">{{ cat.count }} SKUs</span>
                </div>
                <p class="text-[11px] text-slate-500 line-clamp-1">{{ cat.shortDesc }}</p>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-1.5 shrink-0">
              <button
                type="button"
                :disabled="idx === 0"
                class="w-7 h-7 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-35 flex items-center justify-center text-slate-600 cursor-pointer"
                @click="catalog.moveCategory(cat.slug, 'up')"
              >
                <ChevronUp class="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                :disabled="idx === catalog.categories.length - 1"
                class="w-7 h-7 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-35 flex items-center justify-center text-slate-600 cursor-pointer"
                @click="catalog.moveCategory(cat.slug, 'down')"
              >
                <ChevronDown class="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
                @click="openEditCategory(cat)"
              >
                {{ ui.tx('Edit', 'កែ') }}
              </button>
              <template v-if="pendingDeleteCategorySlug !== cat.slug">
                <button
                  type="button"
                  :disabled="catalog.categories.length <= 1"
                  class="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 disabled:opacity-35 text-xs font-bold text-rose-700 cursor-pointer"
                  @click="pendingDeleteCategorySlug = cat.slug"
                >
                  {{ ui.tx('Delete', 'លុប') }}
                </button>
              </template>
              <template v-else>
                <button
                  type="button"
                  class="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-extrabold cursor-pointer"
                  @click="confirmDeleteCategory(cat)"
                >
                  {{ ui.tx('Confirm', 'បញ្ជាក់') }}
                </button>
                <button
                  type="button"
                  class="px-2 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
                  @click="pendingDeleteCategorySlug = ''"
                >
                  {{ ui.tx('Cancel', 'បោះបង់') }}
                </button>
              </template>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ======================================================================
         TAB 3: PARTNERSHIP PAGE CMS (Hero Banner + Copy + Partners Full CRUD)
         ====================================================================== -->
    <div v-if="activePage === 'partnership'" data-testid="page-cms-panel-partnership" class="space-y-6">
      <!-- 3A. Partnership Hero Banner & Section Text -->
      <form
        class="admin-surface-card p-5 rounded-2xl bg-white border border-slate-200 space-y-4"
        @submit.prevent="savePartnershipHeaderAndBanner"
      >
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-sm font-extrabold text-[#0B2A4A]">
              {{ ui.tx('Partnership Hero Banner, Link & Section Headings', 'ផ្ទាំង Banner តំណភ្ជាប់ និងចំណងជើងទំព័រភាពជាដៃគូ') }}
            </h3>
            <p class="text-[11px] text-slate-500">
              {{ ui.tx('Edit the Partnership top banner image, headline, CTA link, and "Become a Partner" section text shown live on /partnership.', 'កែប្រែរូបភាព Banner ចំណងជើង តំណភ្ជាប់ប៊ូតុង និងអត្ថបទផ្នែកក្លាយជាដៃគូសហការលើ /partnership។') }}
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="partnership-banner-reset-btn"
              class="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer"
              @click="resetPartnershipHeaderAndBanner"
            >
              {{ ui.tx('Reset Defaults', 'កំណត់លំនាំដើម') }}
            </button>
            <button
              type="submit"
              data-testid="partnership-banner-save-btn"
              class="px-4 py-2 rounded-xl bg-[#0B2A4A] hover:bg-[#133b66] text-white text-xs font-extrabold cursor-pointer"
            >
              {{ ui.tx('Save Banner & Text', 'រក្សាទុកការកែប្រែ') }}
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div class="lg:col-span-5 space-y-2">
            <div class="relative aspect-[16/5] rounded-xl overflow-hidden border border-slate-200 bg-[#041836]">
              <img
                :src="bannerForms.partnership.image"
                alt="Partnership banner preview"
                class="w-full h-full object-cover"
              />
              <div
                v-if="bannerForms.partnership.isCustomTextOverlay"
                class="absolute inset-0 bg-gradient-to-r from-[#041836]/90 via-[#041836]/60 to-transparent p-3.5 flex flex-col justify-center"
              >
                <span class="text-[9px] font-extrabold uppercase tracking-wider text-cyan-300">
                  {{ bannerForms.partnership.eyebrow }}
                </span>
                <span class="text-xs font-black text-white leading-tight line-clamp-1">
                  {{ bannerForms.partnership.headlineLine1 }} {{ bannerForms.partnership.headlineLine2 }}
                </span>
                <span class="text-[10px] text-slate-200 line-clamp-1 mt-0.5">
                  {{ bannerForms.partnership.subtitle }}
                </span>
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B2A4A] hover:bg-[#133b66] text-white text-[11px] font-bold cursor-pointer">
                <Upload class="w-3.5 h-3.5 text-cyan-300" />
                <span>{{ ui.tx('Upload Banner', 'បញ្ចូលរូបភាព') }}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  class="hidden"
                  @change="(e) => onBannerImageUpload(e, 'partnership')"
                />
              </label>
              <select
                aria-label="Partnership banner preset"
                class="flex-1 min-w-[140px] px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700"
                @change="applyPresetTo($event, (url) => (bannerForms.partnership.image = url))"
              >
                <option value="">{{ ui.tx('Gallery preset...', 'ជ្រើសរូបភាព...') }}</option>
                <option v-for="preset in CMS_IMAGE_PRESETS" :key="preset.url" :value="preset.url">
                  {{ preset.label }}
                </option>
              </select>
            </div>
            <input
              v-model="bannerForms.partnership.image"
              aria-label="Partnership banner image URL"
              class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              placeholder="/assets/aistudio/image_65f77324.png"
            />
            <label class="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
              <input v-model="bannerForms.partnership.isCustomTextOverlay" type="checkbox" class="rounded" />
              <span>{{ ui.tx('Overlay edited headline & subtitle over desktop banner', 'បង្ហាញចំណងជើងដែលបានកែលើរូបភាព Banner កុំព្យូទ័រ') }}</span>
            </label>
          </div>

          <div class="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="space-y-1">
              <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Banner Headline Line 1', 'ចំណងជើង Banner ជួរ ១') }}</label>
              <input
                v-model="bannerForms.partnership.headlineLine1"
                data-testid="partnership-banner-h1-input"
                class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div class="space-y-1">
              <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Banner Headline Line 2', 'ចំណងជើង Banner ជួរ ២') }}</label>
              <input
                v-model="bannerForms.partnership.headlineLine2"
                class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div class="space-y-1">
              <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Banner CTA Label', 'អក្សរលើប៊ូតុង Banner') }}</label>
              <input
                v-model="bannerForms.partnership.ctaLabel"
                class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div class="space-y-1">
              <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Banner CTA Link', 'តំណភ្ជាប់ប៊ូតុង Banner') }}</label>
              <input
                v-model="bannerForms.partnership.ctaTo"
                data-testid="partnership-banner-link-input"
                class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                placeholder="#partner-directory or https://..."
              />
            </div>
            <div class="space-y-1">
              <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Welcome Section Title (English)', 'ចំណងជើងស្វាគមន៍ (អង់គ្លេស)') }}</label>
              <input
                v-model="partnershipCopyForm.welcomeTitleEn"
                data-testid="partnership-welcome-title-input"
                class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div class="space-y-1">
              <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Welcome Section Title (Khmer)', 'ចំណងជើងស្វាគមន៍ (ខ្មែរ)') }}</label>
              <input
                v-model="partnershipCopyForm.welcomeTitleKh"
                class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div class="space-y-1">
              <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Become a Partner Card Heading', 'ចំណងជើងប្រអប់ស្នើសុំជាដៃគូ') }}</label>
              <input
                v-model="partnershipCopyForm.cardTitleEn"
                data-testid="partnership-card-title-input"
                class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div class="space-y-1">
              <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Banner Subtitle', 'អត្ថបទរង Banner') }}</label>
              <input
                v-model="bannerForms.partnership.subtitle"
                class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div class="space-y-1 sm:col-span-2">
              <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Welcome Description (English)', 'ការពិពណ៌នាស្វាគមន៍ (អង់គ្លេស)') }}</label>
              <textarea
                v-model="partnershipCopyForm.welcomeSubtitleEn"
                rows="2"
                class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div class="space-y-1 sm:col-span-2">
              <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Application Card Description (English)', 'ការពិពណ៌នាប្រអប់ស្នើសុំ (អង់គ្លេស)') }}</label>
              <textarea
                v-model="partnershipCopyForm.cardSubtitleEn"
                rows="2"
                class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          </div>
        </div>
      </form>

      <!-- 3B. Authorized Partners Directory CRUD (Edit Title/Text/Image/Link, Add New, Reorder, Delete) -->
      <div
        data-testid="partnership-cms-partners-manager"
        class="admin-surface-card rounded-2xl bg-white border border-slate-200 overflow-hidden"
      >
        <div class="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-sm font-extrabold text-[#0B2A4A]">
              {{ ui.tx('Authorized Partners Directory', 'បញ្ជីដៃគូផ្លូវការ') }} ({{ catalog.partners.length }})
            </h3>
            <p class="text-[11px] text-slate-500 mt-0.5">
              {{ ui.tx('Add new partners, edit brand titles, descriptions, logos, and official website links, reorder, or delete entries.', 'បន្ថែមដៃគូថ្មី កែប្រែឈ្មោះ ការពិពណ៌នា ឡូហ្គោ តំណគេហទំព័រ តម្រៀបលំដាប់ ឬលុបដៃគូ។') }}
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              class="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-[#0B2A4A] cursor-pointer"
              @click="emit('open-tab', 'partners')"
            >
              {{ ui.tx('Manage Brand Strip →', 'គ្រប់គ្រងរបារម៉ាក →') }}
            </button>

            <template v-if="!confirmPartnersReset">
              <button
                type="button"
                data-testid="cms-partners-reset-btn"
                class="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer"
                @click="confirmPartnersReset = true"
              >
                {{ ui.tx('Reset Partners', 'កំណត់លំនាំដើម') }}
              </button>
            </template>
            <div v-else class="inline-flex items-center gap-1.5">
              <button
                type="button"
                data-testid="cms-partners-confirm-reset-btn"
                class="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold cursor-pointer"
                @click="handleResetPartners"
              >
                {{ ui.tx('Confirm Reset', 'បញ្ជាក់') }}
              </button>
              <button
                type="button"
                class="px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
                @click="confirmPartnersReset = false"
              >
                {{ ui.tx('Cancel', 'បោះបង់') }}
              </button>
            </div>

            <button
              type="button"
              data-testid="cms-add-partner-btn"
              class="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:to-[#0891b2] text-white text-xs font-extrabold cursor-pointer"
              @click="openNewPartnerEditor"
            >
              {{ ui.tx('+ Add New Partner', '+ បន្ថែមដៃគូថ្មី') }}
            </button>
          </div>
        </div>

        <!-- Inline Add/Edit Partner Form -->
        <form
          v-if="partnerEditorOpen"
          data-testid="cms-partner-form"
          class="p-5 bg-slate-50/90 border-b border-slate-200 space-y-4"
          @submit.prevent="handleSavePartnerCms"
        >
          <div class="flex items-center justify-between gap-2">
            <h4 class="text-xs font-black uppercase tracking-wider text-[#0B2A4A]">
              {{ partnerForm.id ? ui.tx('Edit Partner Card', 'កែប្រែកាតដៃគូ') : ui.tx('Add New Partner Card', 'បន្ថែមកាតដៃគូថ្មី') }}
            </h4>
            <button
              type="button"
              class="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
              @click="closePartnerEditor"
            >
              {{ ui.tx('Close', 'បិទ') }}
            </button>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <!-- Logo / Image Uploader -->
            <div class="lg:col-span-4 space-y-2">
              <div class="h-28 w-full rounded-xl border border-slate-200 bg-white flex items-center justify-center p-3 overflow-hidden">
                <img
                  v-if="partnerForm.logo"
                  :src="partnerForm.logo"
                  :alt="partnerForm.name || 'Partner logo preview'"
                  class="max-h-20 max-w-full object-contain"
                />
                <span v-else class="text-xs font-bold text-slate-400">
                  {{ ui.tx('No logo selected yet', 'មិនទាន់មានឡូហ្គោ') }}
                </span>
              </div>

              <div class="flex flex-wrap items-center gap-2">
                <label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B2A4A] hover:bg-[#133b66] text-white text-[11px] font-bold cursor-pointer">
                  <Upload class="w-3.5 h-3.5 text-cyan-300" />
                  <span>{{ ui.tx('Upload Logo', 'បញ្ចូលឡូហ្គោ') }}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    class="hidden"
                    @change="onPartnerLogoUpload"
                  />
                </label>
                <select
                  aria-label="Choose partner image preset"
                  class="flex-1 min-w-[130px] px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700"
                  @change="applyPresetTo($event, (url) => (partnerForm.logo = url))"
                >
                  <option value="">{{ ui.tx('Gallery preset...', 'ជ្រើសរូបភាព...') }}</option>
                  <option v-for="preset in CMS_IMAGE_PRESETS" :key="preset.url" :value="preset.url">
                    {{ preset.label }}
                  </option>
                </select>
              </div>
              <input
                v-model="partnerForm.logo"
                data-testid="cms-partner-logo-input"
                type="text"
                aria-label="Partner logo image URL"
                :placeholder="ui.tx('Logo URL (/assets/... or https://...)', 'តំណឡូហ្គោ (/assets/... ឬ https://...)')"
                class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
              />
              <p v-if="partnerErrors.logo" class="text-[11px] font-bold text-rose-600">{{ partnerErrors.logo }}</p>
            </div>

            <!-- Partner Text & Link Fields -->
            <div class="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div class="space-y-1">
                <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Partner Name / Title *', 'ឈ្មោះដៃគូ *') }}</label>
                <input
                  v-model="partnerForm.name"
                  data-testid="cms-partner-name-input"
                  required
                  class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  placeholder="e.g. MikroTik Enterprise"
                />
                <p v-if="partnerErrors.name" class="text-[11px] font-bold text-rose-600">{{ partnerErrors.name }}</p>
              </div>

              <div class="space-y-1">
                <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Partnership Tier / Badge', 'ប្រភេទភាពជាដៃគូ') }}</label>
                <select
                  v-model="partnerForm.badge"
                  aria-label="Partnership tier badge"
                  class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                >
                  <option value="Authorized Distributor">Authorized Distributor</option>
                  <option value="Authorized Partner">Authorized Partner</option>
                  <option value="Gold Partner">Gold Partner</option>
                  <option value="Technology Partner">Technology Partner</option>
                  <option value="System Integrator">System Integrator</option>
                </select>
              </div>

              <div class="space-y-1">
                <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Country / Origin', 'ប្រទេស') }}</label>
                <input
                  v-model="partnerForm.country"
                  data-testid="cms-partner-country-input"
                  class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  placeholder="e.g. USA, France, Taiwan, Cambodia"
                />
              </div>

              <div class="space-y-1">
                <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Official Website Link', 'តំណគេហទំព័រផ្លូវការ') }}</label>
                <input
                  v-model="partnerForm.website"
                  data-testid="cms-partner-website-input"
                  type="text"
                  class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  placeholder="https://example.com"
                />
                <p v-if="partnerErrors.website" class="text-[11px] font-bold text-rose-600">{{ partnerErrors.website }}</p>
              </div>

              <div class="space-y-1 sm:col-span-2">
                <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Specialization / Description Text', 'អត្ថបទពិពណ៌នាដៃគូ') }}</label>
                <textarea
                  v-model="partnerForm.tagline"
                  data-testid="cms-partner-tagline-input"
                  rows="2"
                  class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  placeholder="Enterprise routing, fiber switching, and wireless backhaul systems."
                />
              </div>
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 cursor-pointer"
              @click="closePartnerEditor"
            >
              {{ ui.tx('Cancel', 'បោះបង់') }}
            </button>
            <button
              type="submit"
              data-testid="cms-partner-save-btn"
              class="px-5 py-2 rounded-xl bg-[#0B2A4A] hover:bg-[#133b66] text-white text-xs font-extrabold cursor-pointer"
            >
              {{ partnerForm.id ? ui.tx('Save Partner Changes', 'រក្សាទុកការកែប្រែ') : ui.tx('Add Partner to /partnership', 'បន្ថែមដៃគូទៅ /partnership') }}
            </button>
          </div>
        </form>

        <!-- Partner Cards Grid -->
        <div class="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <article
            v-for="(partner, idx) in catalog.partners"
            :key="partner.id"
            :data-testid="`cms-partner-card-${partner.id}`"
            class="rounded-xl border border-slate-200 bg-slate-50/70 overflow-hidden flex flex-col justify-between"
          >
            <div class="p-3.5 space-y-3">
              <div class="h-16 w-full rounded-lg border border-slate-200 bg-white flex items-center justify-center px-3 py-2 overflow-hidden">
                <img
                  v-if="partner.logo"
                  :src="partner.logo"
                  :alt="`${partner.name} logo`"
                  class="max-h-10 max-w-[85%] object-contain"
                />
                <span v-else class="text-xs font-black text-[#0B2A4A] tracking-tight truncate">
                  {{ partner.name }}
                </span>
              </div>

              <div class="space-y-1">
                <div class="flex items-center justify-between gap-2">
                  <span class="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-extrabold uppercase truncate">
                    {{ partner.badge || 'Authorized Partner' }}
                  </span>
                  <span class="text-[11px] font-semibold text-slate-500 shrink-0">{{ partner.country || 'Global' }}</span>
                </div>
                <div class="text-sm font-extrabold text-[#0B2A4A] truncate">{{ partner.name }}</div>
                <p class="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                  {{ partner.tagline || partner.description }}
                </p>
                <a
                  v-if="partner.website"
                  :href="partner.website"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-1 text-[11px] font-bold text-sky-600 hover:underline truncate max-w-full"
                >
                  <span class="truncate">{{ partner.website }}</span>
                  <ExternalLink class="w-3 h-3 shrink-0" />
                </a>
              </div>
            </div>

            <div class="px-3.5 py-2.5 border-t border-slate-200/80 bg-white flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-1">
                <button
                  type="button"
                  :disabled="idx === 0"
                  :aria-label="`Move partner ${partner.name} up`"
                  class="w-7 h-7 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-35 flex items-center justify-center text-slate-600 cursor-pointer"
                  @click="catalog.movePartner(partner.id, 'up')"
                >
                  <ChevronUp class="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  :disabled="idx === catalog.partners.length - 1"
                  :aria-label="`Move partner ${partner.name} down`"
                  class="w-7 h-7 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-35 flex items-center justify-center text-slate-600 cursor-pointer"
                  @click="catalog.movePartner(partner.id, 'down')"
                >
                  <ChevronDown class="w-3.5 h-3.5" />
                </button>
              </div>
              <div class="flex items-center gap-1.5">
                <button
                  type="button"
                  :data-testid="`cms-edit-partner-${partner.id}`"
                  class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-bold text-slate-700 cursor-pointer"
                  @click="openEditPartnerEditor(partner)"
                >
                  {{ ui.tx('Edit', 'កែ') }}
                </button>
                <template v-if="pendingDeletePartnerId !== String(partner.id)">
                  <button
                    type="button"
                    :data-testid="`cms-delete-partner-${partner.id}`"
                    class="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-[11px] font-bold text-rose-700 cursor-pointer"
                    @click="pendingDeletePartnerId = String(partner.id)"
                  >
                    {{ ui.tx('Delete', 'លុប') }}
                  </button>
                </template>
                <template v-else>
                  <button
                    type="button"
                    :data-testid="`cms-confirm-delete-partner-${partner.id}`"
                    class="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-extrabold cursor-pointer"
                    @click="confirmDeletePartnerCms(partner)"
                  >
                    {{ ui.tx('Confirm', 'បញ្ជាក់') }}
                  </button>
                  <button
                    type="button"
                    class="px-2 py-1.5 rounded-lg border border-slate-200 text-[11px] font-bold text-slate-600 cursor-pointer"
                    @click="pendingDeletePartnerId = ''"
                  >
                    {{ ui.tx('Cancel', 'បោះបង់') }}
                  </button>
                </template>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>

    <!-- ======================================================================
         TAB 4: SOLUTIONS PAGE CMS (Hero Banner + Section Copy + Full Solutions CRUD)
         ====================================================================== -->
    <div v-if="activePage === 'solutions'" data-testid="page-cms-panel-solutions" class="space-y-6">
      <form
        class="admin-surface-card p-5 rounded-2xl bg-white border border-slate-200 space-y-4"
        @submit.prevent="saveSolutionsHeaderAndBanner"
      >
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-sm font-extrabold text-[#0B2A4A]">
              {{ ui.tx('Solutions Page Banner & Section Headings', 'ផ្ទាំង Banner និងចំណងជើងទំព័រដំណោះស្រាយ') }}
            </h3>
            <p class="text-[11px] text-slate-500">
              {{ ui.tx('Edit the Solutions hero banner image/text and page section headings, then add, edit, or delete individual Solutions below.', 'កែប្រែរូបភាព Banner និងចំណងជើងទំព័រដំណោះស្រាយ បន្ទាប់មកបន្ថែម កែ ឬលុបដំណោះស្រាយខាងក្រោម។') }}
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="solutions-copy-reset-btn"
              class="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer"
              @click="resetSolutionsHeaderAndBanner"
            >
              {{ ui.tx('Reset Defaults', 'កំណត់លំនាំដើម') }}
            </button>
            <button
              type="submit"
              data-testid="solutions-copy-save-btn"
              class="px-4 py-2 rounded-xl bg-[#0B2A4A] hover:bg-[#133b66] text-white text-xs font-extrabold cursor-pointer"
            >
              {{ ui.tx('Save Banner & Headings', 'រក្សាទុកការកែប្រែ') }}
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div class="lg:col-span-5 space-y-2">
            <div class="relative aspect-[16/5] rounded-xl overflow-hidden border border-slate-200 bg-[#041836]">
              <img :src="bannerForms.solutions.image" alt="Solutions banner preview" class="w-full h-full object-cover" />
              <div
                v-if="bannerForms.solutions.isCustomTextOverlay"
                class="absolute inset-0 bg-gradient-to-r from-[#041836]/90 via-[#041836]/60 to-transparent p-3.5 flex flex-col justify-center"
              >
                <span class="text-[9px] font-extrabold uppercase tracking-wider text-cyan-300">{{ bannerForms.solutions.eyebrow }}</span>
                <span class="text-xs font-black text-white leading-tight">{{ bannerForms.solutions.headlineLine1 }} {{ bannerForms.solutions.headlineLine2 }}</span>
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B2A4A] text-white text-[11px] font-bold cursor-pointer">
                <Upload class="w-3.5 h-3.5 text-cyan-300" />
                <span>{{ ui.tx('Upload Banner', 'បញ្ចូលរូបភាព') }}</span>
                <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" class="hidden" @change="(e) => onBannerImageUpload(e, 'solutions')" />
              </label>
              <select
                aria-label="Solutions banner preset"
                class="flex-1 min-w-[140px] px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold"
                @change="applyPresetTo($event, (url) => (bannerForms.solutions.image = url))"
              >
                <option value="">{{ ui.tx('Gallery preset...', 'ជ្រើសរូបភាព...') }}</option>
                <option v-for="preset in CMS_IMAGE_PRESETS" :key="preset.url" :value="preset.url">{{ preset.label }}</option>
              </select>
            </div>
            <input v-model="bannerForms.solutions.image" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
            <label class="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
              <input v-model="bannerForms.solutions.isCustomTextOverlay" type="checkbox" class="rounded" />
              <span>{{ ui.tx('Overlay custom banner text on desktop', 'បង្ហាញអត្ថបទលើ Banner កុំព្យូទ័រ') }}</span>
            </label>
          </div>

          <div class="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="space-y-1">
              <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Page Main Title (English)', 'ចំណងជើងធំ (អង់គ្លេស)') }}</label>
              <input
                v-model="solutionsCopyForm.titleEn"
                data-testid="solutions-main-title-input"
                class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div class="space-y-1">
              <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Page Main Title (Khmer)', 'ចំណងជើងធំ (ខ្មែរ)') }}</label>
              <input v-model="solutionsCopyForm.titleKh" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
            </div>
            <div class="space-y-1 sm:col-span-2">
              <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Page Intro Subtitle (English)', 'ការពិពណ៌នាទំព័រ (អង់គ្លេស)') }}</label>
              <textarea v-model="solutionsCopyForm.subtitleEn" rows="2" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
            </div>
            <div class="space-y-1">
              <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Banner Headline Line 1', 'ចំណងជើង Banner ជួរ ១') }}</label>
              <input v-model="bannerForms.solutions.headlineLine1" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
            </div>
            <div class="space-y-1">
              <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('CTA Section Title', 'ចំណងជើងផ្នែកប្រឹក្សា') }}</label>
              <input v-model="solutionsCopyForm.ctaTitleEn" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
            </div>
          </div>
        </div>
      </form>

      <!-- Full Embedded Solutions CRUD (Add New, Edit Title/Text/Image, Delete) -->
      <SolutionsAdminPanel />
    </div>

    <!-- ======================================================================
         TAB 4: ABOUT US PAGE CMS (Hero Banner + Section Headings + Full About CRUD)
         ====================================================================== -->
    <div v-if="activePage === 'about'" data-testid="page-cms-panel-about" class="space-y-6">
      <form
        class="admin-surface-card p-5 rounded-2xl bg-white border border-slate-200 space-y-4"
        @submit.prevent="saveAboutHeaderAndBanner"
      >
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-sm font-extrabold text-[#0B2A4A]">
              {{ ui.tx('About Us Hero Banner & Section Titles', 'ផ្ទាំង Banner និងចំណងជើងផ្នែកអំពីយើង') }}
            </h3>
            <p class="text-[11px] text-slate-500">
              {{ ui.tx('Edit the About Us top banner image/text and Story/Values/Strengths headings, then edit overview photo or add/delete items below.', 'កែប្រែរូបភាព Banner និងចំណងជើងផ្នែកអំពីយើង ព្រមទាំងបន្ថែម ឬលុបព្រឹត្តិការណ៍ គុណតម្លៃ និងចំណុចខ្លាំងខាងក្រោម។') }}
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="about-banner-reset-btn"
              class="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer"
              @click="resetAboutHeaderAndBanner"
            >
              {{ ui.tx('Reset Defaults', 'កំណត់លំនាំដើម') }}
            </button>
            <button
              type="submit"
              data-testid="about-banner-save-btn"
              class="px-4 py-2 rounded-xl bg-[#0B2A4A] hover:bg-[#133b66] text-white text-xs font-extrabold cursor-pointer"
            >
              {{ ui.tx('Save Banner & Titles', 'រក្សាទុកការកែប្រែ') }}
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div class="lg:col-span-5 space-y-2">
            <div class="relative aspect-[16/5] rounded-xl overflow-hidden border border-slate-200 bg-[#041836]">
              <img :src="bannerForms.aboutUs.image" alt="About Us banner preview" class="w-full h-full object-cover" />
              <div
                v-if="bannerForms.aboutUs.isCustomTextOverlay"
                class="absolute inset-0 bg-gradient-to-r from-[#041836]/90 via-[#041836]/60 to-transparent p-3.5 flex flex-col justify-center"
              >
                <span class="text-[9px] font-extrabold uppercase tracking-wider text-cyan-300">{{ bannerForms.aboutUs.eyebrow }}</span>
                <span class="text-xs font-black text-white leading-tight">{{ bannerForms.aboutUs.headlineLine1 }} {{ bannerForms.aboutUs.headlineLine2 }}</span>
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B2A4A] text-white text-[11px] font-bold cursor-pointer">
                <Upload class="w-3.5 h-3.5 text-cyan-300" />
                <span>{{ ui.tx('Upload Banner', 'បញ្ចូលរូបភាព') }}</span>
                <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" class="hidden" @change="(e) => onBannerImageUpload(e, 'aboutUs')" />
              </label>
              <select
                aria-label="About Us banner preset"
                class="flex-1 min-w-[140px] px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold"
                @change="applyPresetTo($event, (url) => (bannerForms.aboutUs.image = url))"
              >
                <option value="">{{ ui.tx('Gallery preset...', 'ជ្រើសរូបភាព...') }}</option>
                <option v-for="preset in CMS_IMAGE_PRESETS" :key="preset.url" :value="preset.url">{{ preset.label }}</option>
              </select>
            </div>
            <input v-model="bannerForms.aboutUs.image" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
            <label class="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
              <input v-model="bannerForms.aboutUs.isCustomTextOverlay" type="checkbox" class="rounded" />
              <span>{{ ui.tx('Overlay custom banner text on desktop', 'បង្ហាញអត្ថបទលើ Banner កុំព្យូទ័រ') }}</span>
            </label>
          </div>

          <div class="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="space-y-1">
              <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Story Section Title (English)', 'ចំណងជើងដំណើររឿង') }}</label>
              <input v-model="aboutCopyForm.storyTitleEn" data-testid="about-story-title-input" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
            </div>
            <div class="space-y-1">
              <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Values Section Title', 'ចំណងជើងគុណតម្លៃ') }}</label>
              <input v-model="aboutCopyForm.valuesTitleEn" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
            </div>
            <div class="space-y-1">
              <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Strengths Section Title', 'ចំណងជើងចំណុចខ្លាំង') }}</label>
              <input v-model="aboutCopyForm.strengthsTitleEn" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
            </div>
            <div class="space-y-1">
              <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Banner Headline Line 1', 'ចំណងជើង Banner ជួរ ១') }}</label>
              <input v-model="bannerForms.aboutUs.headlineLine1" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
            </div>
            <div class="space-y-1 sm:col-span-2">
              <label class="block text-[11px] font-bold text-slate-700">{{ ui.tx('Story Intro Text (English)', 'អត្ថបទណែនាំដំណើររឿង') }}</label>
              <textarea v-model="aboutCopyForm.storySubtitleEn" rows="2" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
            </div>
          </div>
        </div>
      </form>

      <!-- Full Embedded About Us & Knowledge Base CRUD (Overview Photo/Text, Milestones, Values, Strengths, FAQs) -->
      <AboutAdminPanel />
    </div>
  </section>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import {
  Building2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Handshake,
  Home,
  Layers,
  Package,
  Upload,
} from 'lucide-vue-next';
import AboutAdminPanel from './about/AboutAdminPanel.vue';
import SolutionsAdminPanel from './solutions/SolutionsAdminPanel.vue';
import { useAboutStore } from '../stores/about.js';
import { useCatalogStore } from '../stores/catalog.js';
import { usePageCmsStore } from '../stores/pageCms.js';
import { useSolutionsStore } from '../stores/solutions.js';
import { useUiStore } from '../stores/ui.js';
import {
  CMS_IMAGE_PRESETS,
  compressUploadedImage,
  validateCategoryItem,
  validateHomeSlide,
  validatePartnerCmsItem,
} from '../utils/pageCms.js';

const emit = defineEmits(['open-tab']);

const route = useRoute();
const router = useRouter();
const ui = useUiStore();
const pageCms = usePageCmsStore();
const catalog = useCatalogStore();
const solutionsStore = useSolutionsStore();
const aboutStore = useAboutStore();

const VALID_PAGES = ['home', 'products', 'partnership', 'solutions', 'about'];
const initialPage =
  typeof route.query.page === 'string' && VALID_PAGES.includes(route.query.page)
    ? route.query.page
    : 'home';
const activePage = ref(initialPage);

watch(
  () => route.query.page,
  (next) => {
    if (typeof next === 'string' && VALID_PAGES.includes(next)) {
      activePage.value = next;
    }
  }
);

function selectPage(pageId) {
  activePage.value = pageId;
  router.replace({
    path: route.path,
    query: { ...route.query, tab: 'page-cms', page: pageId },
  });
}

const pageTabs = computed(() => [
  { id: 'home', en: 'Home', kh: 'ទំព័រដើម', icon: Home, count: pageCms.homeSlides.length },
  { id: 'products', en: 'Products Hub', kh: 'ផលិតផល', icon: Package, count: catalog.categories.length },
  { id: 'partnership', en: 'Partnership', kh: 'ភាពជាដៃគូ', icon: Handshake, count: catalog.partners.length },
  { id: 'solutions', en: 'Solutions', kh: 'ដំណោះស្រាយ', icon: Layers, count: solutionsStore.solutions.length },
  { id: 'about', en: 'About Us', kh: 'អំពីយើង', icon: Building2, count: aboutStore.milestones.length },
]);

const activeLivePath = computed(() => {
  if (activePage.value === 'products') return '/products';
  if (activePage.value === 'partnership') return '/partnership';
  if (activePage.value === 'solutions') return '/solutions';
  if (activePage.value === 'about') return '/about';
  return '/';
});

const activeLiveLabel = computed(() => {
  if (activePage.value === 'products') return ui.tx('Open Live /products', 'មើល /products');
  if (activePage.value === 'partnership') return ui.tx('Open Live /partnership', 'មើល /partnership');
  if (activePage.value === 'solutions') return ui.tx('Open Live /solutions', 'មើល /solutions');
  if (activePage.value === 'about') return ui.tx('Open Live /about', 'មើល /about');
  return ui.tx('Open Live Home', 'មើលទំព័រដើម');
});

// ---------------------------------------------------------------------------
// 1. HOME SLIDES & COPY
// ---------------------------------------------------------------------------
const confirmHomeReset = ref(false);
const slideEditorOpen = ref(false);
const pendingDeleteSlideId = ref('');
const slideErrors = ref({});

const slideForm = reactive({
  id: '',
  brandPrimary: 'PLANEC',
  brandSecondary: 'Solutions',
  title: '',
  titleKh: '',
  subtitle: '',
  subtitleKh: '',
  ctaLabel: 'Explore solutions',
  ctaLabelKh: 'ស្វែងយល់ដំណោះស្រាយ',
  ctaPath: '/products',
  image: '/assets/aistudio/image_6ca4de5a.png',
  isCustomTextOverlay: true,
});

function openNewSlideEditor() {
  Object.assign(slideForm, {
    id: '',
    brandPrimary: 'PLANEC',
    brandSecondary: 'Enterprise',
    title: '',
    titleKh: '',
    subtitle: '',
    subtitleKh: '',
    ctaLabel: 'Explore solutions',
    ctaLabelKh: 'ស្វែងយល់ដំណោះស្រាយ',
    ctaPath: '/products',
    image: '/assets/aistudio/image_6ca4de5a.png',
    isCustomTextOverlay: true,
  });
  slideErrors.value = {};
  slideEditorOpen.value = true;
}

function openEditSlide(slide) {
  Object.assign(slideForm, {
    id: slide.id,
    brandPrimary: slide.brandPrimary || '',
    brandSecondary: slide.brandSecondary || '',
    title: slide.title || '',
    titleKh: slide.titleKh || '',
    subtitle: slide.subtitle || '',
    subtitleKh: slide.subtitleKh || '',
    ctaLabel: slide.ctaLabel || 'Learn more',
    ctaLabelKh: slide.ctaLabelKh || 'ស្វែងយល់បន្ថែម',
    ctaPath: slide.ctaPath || '/products',
    image: slide.image || '/assets/aistudio/image_6ca4de5a.png',
    isCustomTextOverlay: Boolean(slide.isCustomTextOverlay),
  });
  slideErrors.value = {};
  slideEditorOpen.value = true;
}

function closeSlideEditor() {
  slideEditorOpen.value = false;
  slideErrors.value = {};
}

async function onSlideImageUpload(event) {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  try {
    slideForm.image = await compressUploadedImage(file, 1600);
    slideForm.isCustomTextOverlay = true;
    ui.showToast(ui.tx('Banner photo uploaded.', 'បានបញ្ចូលរូបភាព Banner។'));
  } catch (err) {
    ui.showToast(err?.message || 'Image upload failed.', 'error');
  }
}

function handleSaveSlide() {
  const check = validateHomeSlide(slideForm);
  if (!check.valid) {
    slideErrors.value = check.errors;
    return;
  }
  const isEditing = Boolean(slideForm.id);
  pageCms.upsertHomeSlide({ ...slideForm });
  slideEditorOpen.value = false;
  ui.showToast(
    isEditing
      ? ui.tx('Home hero slide updated.', 'បានកែប្រែផ្ទាំង Hero ទំព័រដើម។')
      : ui.tx('New hero slide added to Home page.', 'បានបន្ថែមផ្ទាំង Hero ថ្មីលើទំព័រដើម។')
  );
}

function confirmDeleteSlide(slide) {
  const ok = pageCms.deleteHomeSlide(slide.id);
  pendingDeleteSlideId.value = '';
  if (ok) {
    ui.showToast(ui.tx(`Deleted slide "${slide.title}".`, `បានលុបផ្ទាំង "${slide.title}"។`));
  }
}

const homeCopyForm = reactive({ ...pageCms.homeCopy });

function handleSaveHomeCopy() {
  pageCms.saveHomeCopy({ ...homeCopyForm });
  ui.showToast(ui.tx('Home page section text saved.', 'បានរក្សាទុកអត្ថបទទំព័រដើម។'));
}

function handleResetHome() {
  pageCms.resetHomeDefaults();
  Object.assign(homeCopyForm, pageCms.homeCopy);
  confirmHomeReset.value = false;
  slideEditorOpen.value = false;
  ui.showToast(ui.tx('Home hero slides and text restored to defaults.', 'បានកំណត់ទំព័រដើមទៅលំនាំដើមវិញ។'));
}

// ---------------------------------------------------------------------------
// 2. OUR PRODUCT / CATEGORIES HUB (SYNCED HOME <-> PRODUCTS)
// ---------------------------------------------------------------------------
const confirmCategoriesReset = ref(false);
const categoryEditorOpen = ref(false);
const editingCategorySlug = ref('');
const pendingDeleteCategorySlug = ref('');
const categoryErrors = ref({});

const categoryForm = reactive({
  name: '',
  nameKh: '',
  shortDesc: '',
  shortDescKh: '',
  image: '/assets/catalog/cabling.jpg',
  subcategoriesText: '',
});

function openNewCategoryEditor() {
  editingCategorySlug.value = '';
  Object.assign(categoryForm, {
    name: '',
    nameKh: '',
    shortDesc: '',
    shortDescKh: '',
    image: '/assets/catalog/cabling.jpg',
    subcategoriesText: '',
  });
  categoryErrors.value = {};
  categoryEditorOpen.value = true;
}

function openEditCategory(cat) {
  editingCategorySlug.value = cat.slug;
  Object.assign(categoryForm, {
    name: cat.name || '',
    nameKh: cat.nameKh || '',
    shortDesc: cat.shortDesc || '',
    shortDescKh: cat.shortDescKh || '',
    image: cat.image || '/assets/catalog/cabling.jpg',
    subcategoriesText: Array.isArray(cat.subcategories) ? cat.subcategories.join(', ') : '',
  });
  categoryErrors.value = {};
  categoryEditorOpen.value = true;
}

function closeCategoryEditor() {
  categoryEditorOpen.value = false;
  editingCategorySlug.value = '';
  categoryErrors.value = {};
}

async function onCategoryImageUpload(event) {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  try {
    categoryForm.image = await compressUploadedImage(file, 1200);
    ui.showToast(ui.tx('Category image uploaded.', 'បានបញ្ចូលរូបភាពប្រភេទផលិតផល។'));
  } catch (err) {
    ui.showToast(err?.message || 'Image upload failed.', 'error');
  }
}

function handleSaveCategory() {
  const payload = {
    name: categoryForm.name,
    nameKh: categoryForm.nameKh,
    shortDesc: categoryForm.shortDesc,
    shortDescKh: categoryForm.shortDescKh,
    image: categoryForm.image,
    subcategories: categoryForm.subcategoriesText,
  };
  const check = validateCategoryItem(payload);
  if (!check.valid) {
    categoryErrors.value = check.errors;
    return;
  }
  const res = catalog.upsertCategory(payload, editingCategorySlug.value);
  if (!res.ok) {
    ui.showToast(res.error || 'Failed to save category.', 'error');
    return;
  }
  const wasEditing = Boolean(editingCategorySlug.value);
  closeCategoryEditor();
  ui.showToast(
    wasEditing
      ? ui.tx(`Updated "${res.saved.name}" across Home & Products.`, `បានកែប្រែ "${res.saved.name}" លើទំព័រដើម និងផលិតផល។`)
      : ui.tx(`Added "${res.saved.name}" to Home & Products Hub.`, `បានបន្ថែម "${res.saved.name}" ទៅទំព័រដើម និង Categories Hub។`)
  );
}

function confirmDeleteCategory(cat) {
  const res = catalog.deleteCategory(cat.slug);
  pendingDeleteCategorySlug.value = '';
  if (!res.ok) {
    ui.showToast(res.error, 'error');
    return;
  }
  ui.showToast(ui.tx(`Deleted "${cat.name}" from Home & Products Hub.`, `បានលុប "${cat.name}" ចេញពីទំព័រដើម និងផលិតផល។`));
}

function handleResetCategories() {
  catalog.resetCategoriesToDefaults();
  confirmCategoriesReset.value = false;
  closeCategoryEditor();
  ui.showToast(ui.tx('Categories Hub restored to default 12 categories.', 'បានកំណត់ប្រភេទផលិតផលទៅលំនាំដើម 12 វិញ។'));
}

// ---------------------------------------------------------------------------
// 3. PAGE HERO BANNERS & SECTION HEADINGS (PRODUCTS / PARTNERSHIP / SOLUTIONS / ABOUT US)
// ---------------------------------------------------------------------------
const bannerForms = reactive({
  products: { ...pageCms.getBannerOverride('products') },
  partnership: { ...pageCms.getBannerOverride('partnership') },
  solutions: { ...pageCms.getBannerOverride('solutions') },
  aboutUs: { ...pageCms.getBannerOverride('aboutUs') },
});

const partnershipCopyForm = reactive({ ...pageCms.partnershipPageCopy });
const solutionsCopyForm = reactive({ ...pageCms.solutionsPageCopy });
const aboutCopyForm = reactive({ ...pageCms.aboutSectionCopy });

function applyPresetTo(event, setter) {
  const val = event.target.value;
  if (val) {
    setter(val);
    event.target.value = '';
  }
}

async function onBannerImageUpload(event, pageKey) {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  try {
    bannerForms[pageKey].image = await compressUploadedImage(file, 1600);
    bannerForms[pageKey].isCustomTextOverlay = true;
    ui.showToast(ui.tx('Banner image uploaded.', 'បានបញ្ចូលរូបភាព Banner។'));
  } catch (err) {
    ui.showToast(err?.message || 'Image upload failed.', 'error');
  }
}

function savePageBanner(pageKey) {
  pageCms.saveBannerOverride(pageKey, { ...bannerForms[pageKey] });
  ui.showToast(ui.tx('Page banner updated.', 'បានកែប្រែផ្ទាំង Banner។'));
}

function resetPageBanner(pageKey) {
  pageCms.resetBannerOverride(pageKey);
  Object.assign(bannerForms[pageKey], pageCms.getBannerOverride(pageKey));
  ui.showToast(ui.tx('Banner restored to default.', 'បានកំណត់ Banner ទៅលំនាំដើម។'));
}

function savePartnershipHeaderAndBanner() {
  pageCms.saveBannerOverride('partnership', { ...bannerForms.partnership });
  pageCms.savePartnershipPageCopy({ ...partnershipCopyForm });
  ui.showToast(ui.tx('Partnership banner and text saved.', 'បានរក្សាទុកផ្ទាំង និងអត្ថបទទំព័រភាពជាដៃគូ។'));
}

function resetPartnershipHeaderAndBanner() {
  pageCms.resetPartnershipBannerAndCopy();
  Object.assign(bannerForms.partnership, pageCms.getBannerOverride('partnership'));
  Object.assign(partnershipCopyForm, pageCms.partnershipPageCopy);
  ui.showToast(ui.tx('Partnership banner and text restored to defaults.', 'បានកំណត់ទំព័រភាពជាដៃគូទៅលំនាំដើម។'));
}

// ---------------------------------------------------------------------------
// 4. AUTHORIZED PARTNERS DIRECTORY CRUD (TITLE, TEXT, IMAGE, LINK, ADD, DELETE)
// ---------------------------------------------------------------------------
const confirmPartnersReset = ref(false);
const partnerEditorOpen = ref(false);
const pendingDeletePartnerId = ref('');
const partnerErrors = ref({});
const partnerLogoFile = ref(null);

const partnerForm = reactive({
  id: '',
  name: '',
  badge: 'Authorized Distributor',
  country: 'Cambodia',
  website: '',
  tagline: '',
  logo: '',
});

function openNewPartnerEditor() {
  partnerLogoFile.value = null;
  Object.assign(partnerForm, {
    id: '',
    name: '',
    badge: 'Authorized Distributor',
    country: 'Cambodia',
    website: '',
    tagline: '',
    logo: '',
  });
  partnerErrors.value = {};
  partnerEditorOpen.value = true;
}

function openEditPartnerEditor(partner) {
  partnerLogoFile.value = null;
  Object.assign(partnerForm, {
    id: partner.id || '',
    name: partner.name || '',
    badge: partner.badge || 'Authorized Distributor',
    country: partner.country || 'Cambodia',
    website: partner.website || '',
    tagline: partner.tagline || partner.description || '',
    logo: partner.logo || '',
  });
  partnerErrors.value = {};
  partnerEditorOpen.value = true;
}

function closePartnerEditor() {
  partnerEditorOpen.value = false;
  partnerLogoFile.value = null;
  partnerErrors.value = {};
}

async function onPartnerLogoUpload(event) {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  try {
    partnerLogoFile.value = file;
    partnerForm.logo = await compressUploadedImage(file, 900);
    ui.showToast(ui.tx('Partner logo uploaded.', 'បានបញ្ចូលឡូហ្គោដៃគូ។'));
  } catch (err) {
    ui.showToast(err?.message || 'Logo upload failed.', 'error');
  }
}

async function handleSavePartnerCms() {
  const check = validatePartnerCmsItem(partnerForm);
  if (!check.valid) {
    partnerErrors.value = check.errors;
    return;
  }
  const isEditing = Boolean(partnerForm.id);
  try {
    await catalog.savePartner(
      {
        id: partnerForm.id || null,
        name: partnerForm.name.trim(),
        badge: partnerForm.badge || 'Authorized Distributor',
        country: partnerForm.country.trim() || 'Global',
        website: partnerForm.website.trim(),
        tagline: partnerForm.tagline.trim(),
        description: partnerForm.tagline.trim(),
        logo: partnerForm.logo.trim(),
      },
      partnerLogoFile.value || null,
      partnerForm.logo.trim()
    );
    const savedName = partnerForm.name.trim();
    closePartnerEditor();
    ui.showToast(
      isEditing
        ? ui.tx(`Updated partner "${savedName}".`, `បានកែប្រែដៃគូ "${savedName}"។`)
        : ui.tx(`Added partner "${savedName}" to Partnership page.`, `បានបន្ថែមដៃគូ "${savedName}" ទៅទំព័រភាពជាដៃគូ។`)
    );
  } catch (err) {
    ui.showToast(err?.message || 'Unable to save partner.', 'error');
  }
}

async function confirmDeletePartnerCms(partner) {
  try {
    await catalog.deletePartner(partner.id);
    pendingDeletePartnerId.value = '';
    ui.showToast(ui.tx(`Deleted partner "${partner.name}".`, `បានលុបដៃគូ "${partner.name}"។`));
  } catch (err) {
    ui.showToast(err?.message || 'Unable to delete partner.', 'error');
  }
}

function handleResetPartners() {
  catalog.resetPartnersToDefaults();
  confirmPartnersReset.value = false;
  closePartnerEditor();
  ui.showToast(ui.tx('Partners directory restored to defaults.', 'បានកំណត់បញ្ជីដៃគូទៅលំនាំដើមវិញ។'));
}

function saveSolutionsHeaderAndBanner() {
  pageCms.saveBannerOverride('solutions', { ...bannerForms.solutions });
  pageCms.saveSolutionsPageCopy({ ...solutionsCopyForm });
  ui.showToast(ui.tx('Solutions page banner and headings saved.', 'បានរក្សាទុកផ្ទាំង និងចំណងជើងទំព័រដំណោះស្រាយ។'));
}

function resetSolutionsHeaderAndBanner() {
  pageCms.resetSolutionsPageCopy();
  Object.assign(bannerForms.solutions, pageCms.getBannerOverride('solutions'));
  Object.assign(solutionsCopyForm, pageCms.solutionsPageCopy);
  ui.showToast(ui.tx('Solutions banner and headings restored to defaults.', 'បានកំណត់ទំព័រដំណោះស្រាយទៅលំនាំដើម។'));
}

function saveAboutHeaderAndBanner() {
  pageCms.saveBannerOverride('aboutUs', { ...bannerForms.aboutUs });
  pageCms.saveAboutSectionCopy({ ...aboutCopyForm });
  ui.showToast(ui.tx('About Us banner and section titles saved.', 'បានរក្សាទុកផ្ទាំង និងចំណងជើងទំព័រអំពីយើង។'));
}

function resetAboutHeaderAndBanner() {
  pageCms.resetAboutBannerAndCopy();
  Object.assign(bannerForms.aboutUs, pageCms.getBannerOverride('aboutUs'));
  Object.assign(aboutCopyForm, pageCms.aboutSectionCopy);
  ui.showToast(ui.tx('About Us banner and titles restored to defaults.', 'បានកំណត់ទំព័រអំពីយើងទៅលំនាំដើម។'));
}
</script>
