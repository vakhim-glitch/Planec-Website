<template>
  <div
    class="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
    role="dialog"
    aria-modal="true"
    :aria-label="ui.tx('Solution Project Editor', 'កម្មវិធីកែសម្រួលគម្រោងដំណោះស្រាយ')"
    @click.self="$emit('close')"
  >
    <div
      class="bg-white dark:bg-[#0B1F3A] border border-slate-200 dark:border-[#16D9F5]/35 rounded-2xl shadow-2xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden text-slate-900 dark:text-slate-100"
    >
      <!-- Modal Header -->
      <div class="px-5 py-4 bg-[#03142F] text-white flex items-center justify-between gap-3 shrink-0">
        <div>
          <h2 class="text-base font-black tracking-tight text-white">
            {{
              isEditing
                ? ui.tx('Edit Solution Project', 'កែសម្រួលគម្រោងដំណោះស្រាយ')
                : ui.tx('Create New Solution Project', 'បង្កើតគម្រោងដំណោះស្រាយថ្មី')
            }}
          </h2>
          <p class="text-[11px] text-sky-200/90">
            {{
              ui.tx(
                'Configure overview, gallery images, YouTube/Facebook/MP4 videos, PDF documents, system diagrams, catalog SKUs, and external links.',
                'កំណត់ព័ត៌មានទូទៅ រូបភាព វីដេអូ YouTube/Facebook/MP4 ឯកសារ PDF ដ្យាក្រាមប្រព័ន្ធ ផលិតផលក្នុងកាតាឡុក និងតំណភ្ជាប់ខាងក្រៅ។'
              )
            }}
          </p>
        </div>
        <button
          type="button"
          :aria-label="ui.tx('Close project editor', 'បិទផ្ទាំងកែសម្រួល')"
          class="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          @click="$emit('close')"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Editor Section Tabs -->
      <div
        class="px-5 pt-3 border-b border-slate-200 dark:border-slate-700 flex flex-wrap items-center gap-1.5 bg-slate-50 dark:bg-[#07162B] shrink-0"
      >
        <button
          v-for="tab in tabs"
          :key="tab.id"
          type="button"
          class="px-3 py-2 rounded-t-lg text-xs font-extrabold border-b-2 transition cursor-pointer"
          :class="
            activeTab === tab.id
              ? 'border-[#16D9F5] text-slate-900 dark:text-[#16D9F5] bg-white dark:bg-[#0B1F3A]'
              : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          "
          @click="activeTab = tab.id"
        >
          {{ ui.tx(tab.en, tab.kh) }}
        </button>
      </div>

      <!-- Validation Error Banner -->
      <div
        v-if="validationErrors.length > 0"
        class="mx-5 mt-3 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/80 border border-rose-300 dark:border-rose-600 text-xs text-rose-700 dark:text-rose-200 space-y-1 shrink-0"
      >
        <div class="font-extrabold">
          {{ ui.tx('Please resolve the following before saving:', 'សូមពិនិត្យ និងកែសម្រួលចំណុចខាងក្រោមមុនរក្សាទុក៖') }}
        </div>
        <ul class="list-disc pl-4 space-y-0.5">
          <li v-for="(err, i) in validationErrors" :key="i">{{ err }}</li>
        </ul>
      </div>

      <!-- Scrollable Tab Body -->
      <div class="flex-1 overflow-y-auto p-5 space-y-5">
        <!-- TAB 1: OVERVIEW & STATUS -->
        <div v-if="activeTab === 'overview'" class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label class="block space-y-1">
              <span class="text-xs font-bold text-slate-700 dark:text-slate-200">
                {{ ui.tx('Project Title *', 'ចំណងជើងគម្រោង *') }}
              </span>
              <input
                v-model="form.title"
                type="text"
                data-testid="editor-project-title"
                :placeholder="ui.tx('e.g., Enterprise 4K IP CCTV & NVR Installation', 'ឧ. ការដំឡើងប្រព័ន្ធកាមេរ៉ា IP CCTV 4K និង NVR')"
                class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs"
                @input="autoSyncSlug"
              />
            </label>

            <label class="block space-y-1">
              <span class="text-xs font-bold text-slate-700 dark:text-slate-200">
                {{ ui.tx('URL Slug', 'តំណភ្ជាប់ Slug') }}
              </span>
              <input
                v-model="form.slug"
                type="text"
                data-testid="editor-project-slug"
                placeholder="enterprise-4k-ip-cctv-nvr"
                class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-sky-200 text-xs font-mono"
              />
            </label>

            <label class="block space-y-1">
              <span class="text-xs font-bold text-slate-700 dark:text-slate-200">
                {{ ui.tx('Solution Category *', 'ប្រភេទដំណោះស្រាយ *') }}
              </span>
              <select
                v-model="form.categoryId"
                data-testid="editor-project-category"
                class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs font-semibold"
              >
                <option v-for="cat in categories" :key="cat.id" :value="cat.id">
                  {{ translateShowcaseCategory(cat.name, ui.language) }}
                </option>
              </select>
            </label>

            <div class="grid grid-cols-2 gap-3">
              <label class="block space-y-1">
                <span class="text-xs font-bold text-slate-700 dark:text-slate-200">
                  {{ ui.tx('Publication Status *', 'ស្ថានភាពផ្សព្វផ្សាយ *') }}
                </span>
                <select
                  v-model="form.status"
                  data-testid="editor-project-status"
                  class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs font-semibold"
                >
                  <option value="draft">{{ ui.tx('Draft (Admin Only)', 'សេចក្តីព្រាង (សម្រាប់តែ Admin)') }}</option>
                  <option value="demo">{{ ui.tx('Demo / Sample', 'គំរូ / តាំងបង្ហាញ') }}</option>
                  <option value="published">{{ ui.tx('Published Project', 'គម្រោងផ្សព្វផ្សាយផ្លូវការ') }}</option>
                </select>
              </label>

              <label class="block space-y-1">
                <span class="text-xs font-bold text-slate-700 dark:text-slate-200">
                  {{ ui.tx('Display Order', 'លំដាប់បង្ហាញ') }}
                </span>
                <input
                  v-model.number="form.displayOrder"
                  type="number"
                  min="0"
                  class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs"
                />
              </label>
            </div>

            <label class="block space-y-1">
              <span class="text-xs font-bold text-slate-700 dark:text-slate-200">
                {{ ui.tx('Verified Brand(s)', 'ម៉ាកដៃគូផ្លូវការ') }}
              </span>
              <input
                v-model="form.brandName"
                type="text"
                placeholder="e.g., PLANET / TYCO / Finen"
                class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs"
              />
            </label>

            <label class="block space-y-1">
              <span class="text-xs font-bold text-slate-700 dark:text-slate-200">
                {{ ui.tx('Technology Tags (comma separated)', 'ស្លាកបច្ចេកវិទ្យា (បំបែកដោយសញ្ញាក្បៀស)') }}
              </span>
              <input
                v-model="tagsInput"
                type="text"
                placeholder="IP CCTV, PoE+, 4K H.265, Networking"
                class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs"
              />
            </label>
          </div>

          <label class="inline-flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer">
            <input v-model="form.isFeatured" type="checkbox" class="rounded" />
            <span>{{ ui.tx('Mark as Featured Solution Project', 'កំណត់ជាគម្រោងដំណោះស្រាយលេចធ្លោ') }}</span>
          </label>

          <!-- Cover Image URL + Upload -->
          <div
            class="grid grid-cols-1 md:grid-cols-12 gap-4 items-center p-3.5 rounded-xl bg-slate-50 dark:bg-[#07162B] border border-slate-200 dark:border-slate-700"
          >
            <div class="md:col-span-3">
              <img
                :src="form.coverImage || '/assets/solutions/cctv-surveillance.jpg'"
                alt="Cover preview"
                class="w-full h-24 object-cover rounded-lg border border-slate-200 dark:border-slate-600"
              />
            </div>
            <div class="md:col-span-9 space-y-2">
              <label class="block space-y-1">
                <span class="text-xs font-bold text-slate-700 dark:text-slate-200">
                  {{ ui.tx('Cover Image URL or Upload (JPG/PNG/WebP, max 5MB)', 'តំណភ្ជាប់រូបភាពគម្រប ឬផ្ទុកឡើង (JPG/PNG/WebP អតិបរមា 5MB)') }}
                </span>
                <input
                  v-model="form.coverImage"
                  type="text"
                  placeholder="/assets/solutions/cctv-surveillance.jpg or https://..."
                  class="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs"
                />
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                class="text-xs text-slate-700 dark:text-slate-200"
                @change="handleCoverUpload"
              />
            </div>
          </div>

          <label class="block space-y-1">
            <span class="text-xs font-bold text-slate-700 dark:text-slate-200">
              {{ ui.tx('Short Description (Showcase Card) *', 'ការពិពណ៌នាសង្ខេប (លើកាតគម្រោង) *') }}
            </span>
            <textarea
              v-model="form.shortDescription"
              data-testid="editor-project-short-desc"
              rows="2"
              class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs"
            />
          </label>

          <label class="block space-y-1">
            <span class="text-xs font-bold text-slate-700 dark:text-slate-200">
              {{ ui.tx('Full Technical Overview', 'ទិដ្ឋភាពបច្ចេកទេសពេញលេញ') }}
            </span>
            <textarea
              v-model="form.fullDescription"
              rows="3"
              class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs"
            />
          </label>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
            <label class="block space-y-1">
              <span class="text-xs font-bold text-slate-700 dark:text-slate-200">
                {{ ui.tx('Problem Addressed', 'បញ្ហាដែលត្រូវដោះស្រាយ') }}
              </span>
              <textarea
                v-model="form.problemStatement"
                rows="3"
                class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs"
              />
            </label>
            <label class="block space-y-1">
              <span class="text-xs font-bold text-slate-700 dark:text-slate-200">
                {{ ui.tx('How the System Works', 'របៀបដំណើរការប្រព័ន្ធ') }}
              </span>
              <textarea
                v-model="form.howItWorks"
                rows="3"
                class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs"
              />
            </label>
            <label class="block space-y-1">
              <span class="text-xs font-bold text-slate-700 dark:text-slate-200">
                {{ ui.tx('Applicable Environments', 'ទីតាំងសមស្របសម្រាប់អនុវត្ត') }}
              </span>
              <textarea
                v-model="form.applicationsText"
                rows="3"
                class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs"
              />
            </label>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-700">
            <label class="block space-y-1">
              <span class="text-xs font-bold text-slate-700 dark:text-slate-200">
                {{ ui.tx('SEO Title', 'ចំណងជើង SEO') }}
              </span>
              <input
                v-model="form.seoTitle"
                type="text"
                class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs"
              />
            </label>
            <label class="block space-y-1">
              <span class="text-xs font-bold text-slate-700 dark:text-slate-200">
                {{ ui.tx('SEO Meta Description', 'ការពិពណ៌នា SEO') }}
              </span>
              <input
                v-model="form.seoDescription"
                type="text"
                class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs"
              />
            </label>
          </div>
        </div>

        <!-- TAB 2: GALLERY IMAGES -->
        <div v-if="activeTab === 'gallery'" class="space-y-4">
          <div class="p-4 rounded-xl bg-slate-50 dark:bg-[#07162B] border border-slate-200 dark:border-slate-700 space-y-3">
            <div class="text-xs font-extrabold text-slate-900 dark:text-white">
              {{ ui.tx('Add Gallery Image', 'បន្ថែមរូបភាពគម្រោង') }}
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                v-model="newImage.imageUrl"
                type="text"
                :placeholder="ui.tx('Image URL (/assets/... or https://...)', 'តំណភ្ជាប់រូបភាព (/assets/... ឬ https://...)')"
                class="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs"
              />
              <input
                v-model="newImage.caption"
                type="text"
                :placeholder="ui.tx('Image caption', 'ចំណងជើងរូបភាព')"
                class="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs"
              />
            </div>
            <div class="flex flex-wrap items-center justify-between gap-2">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                class="text-xs text-slate-700 dark:text-slate-200"
                @change="handleGalleryUpload"
              />
              <button
                type="button"
                class="px-4 py-2 rounded-lg bg-[#0B2A4A] dark:bg-sky-600 text-white text-xs font-extrabold cursor-pointer"
                @click="addGalleryImage"
              >
                + {{ ui.tx('Add Image', 'បន្ថែមរូបភាព') }}
              </button>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            <div
              v-for="(img, idx) in form.images"
              :key="img.id || idx"
              class="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-white dark:bg-[#07162B]"
            >
              <img :src="img.imageUrl" :alt="img.caption" class="w-full h-32 object-cover" />
              <div class="p-2.5 flex items-center justify-between gap-2">
                <span class="text-xs text-slate-800 dark:text-slate-100 truncate">
                  {{ img.caption || ui.tx('Gallery image', 'រូបភាពគម្រោង') }}
                </span>
                <button
                  type="button"
                  class="text-xs font-bold text-rose-600 dark:text-rose-300 hover:underline shrink-0 cursor-pointer"
                  @click="form.images.splice(idx, 1)"
                >
                  {{ ui.tx('Remove', 'ដកចេញ') }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- TAB 3: VIDEOS -->
        <div v-if="activeTab === 'videos'" class="space-y-4">
          <div class="p-4 rounded-xl bg-slate-50 dark:bg-[#07162B] border border-slate-200 dark:border-slate-700 space-y-3">
            <div class="text-xs font-extrabold text-slate-900 dark:text-white">
              {{
                ui.tx(
                  'Add Demonstration Video (YouTube, Facebook, MP4, or External)',
                  'បន្ថែមវីដេអូបង្ហាញ (YouTube, Facebook, MP4 ឬតំណខាងក្រៅ)'
                )
              }}
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                v-model="newVideo.title"
                type="text"
                :placeholder="ui.tx('Video title *', 'ចំណងជើងវីដេអូ *')"
                class="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs"
              />
              <select
                v-model="newVideo.platform"
                class="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs font-semibold"
              >
                <option value="youtube">{{ ui.tx('YouTube Video', 'វីដេអូ YouTube') }}</option>
                <option value="facebook">{{ ui.tx('Facebook Video', 'វីដេអូ Facebook') }}</option>
                <option value="mp4">{{ ui.tx('Uploaded MP4 Video', 'វីដេអូ MP4') }}</option>
                <option value="external">{{ ui.tx('External Video Link', 'តំណវីដេអូខាងក្រៅ') }}</option>
              </select>
              <input
                v-model="newVideo.videoUrl"
                type="url"
                placeholder="https://www.youtube.com/watch?v=... or Facebook/MP4 URL *"
                class="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs"
                @blur="autoDetectVideoPlatform"
              />
              <input
                v-model="newVideo.thumbnailUrl"
                type="text"
                :placeholder="ui.tx('Optional custom thumbnail URL', 'តំណរូបភាពគម្របវីដេអូ (ស្រេចចិត្ត)')"
                class="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs"
              />
            </div>
            <input
              v-model="newVideo.description"
              type="text"
              :placeholder="ui.tx('Short description of this video demonstration', 'ការពិពណ៌នាសង្ខេបអំពីវីដេអូនេះ')"
              class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs"
            />
            <div v-if="videoError" class="text-xs font-bold text-rose-600 dark:text-rose-300">{{ videoError }}</div>
            <button
              type="button"
              class="px-4 py-2 rounded-lg bg-[#0B2A4A] dark:bg-sky-600 text-white text-xs font-extrabold cursor-pointer"
              @click="addVideo"
            >
              + {{ ui.tx('Add Video', 'បន្ថែមវីដេអូ') }}
            </button>
          </div>

          <div class="space-y-2">
            <div
              v-for="(vid, idx) in form.videos"
              :key="vid.id || idx"
              class="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#07162B] flex items-center justify-between gap-3"
            >
              <div class="min-w-0">
                <div class="text-xs font-extrabold text-slate-900 dark:text-white">{{ vid.title }}</div>
                <div class="text-[11px] text-slate-500 dark:text-sky-300/80 truncate">
                  {{ vid.platform.toUpperCase() }} · {{ vid.videoUrl }}
                </div>
              </div>
              <button
                type="button"
                class="text-xs font-bold text-rose-600 dark:text-rose-300 hover:underline shrink-0 cursor-pointer"
                @click="form.videos.splice(idx, 1)"
              >
                {{ ui.tx('Remove', 'ដកចេញ') }}
              </button>
            </div>
          </div>
        </div>

        <!-- TAB 4: TECHNICAL DOCUMENTATION -->
        <div v-if="activeTab === 'documents'" class="space-y-4">
          <div class="p-4 rounded-xl bg-slate-50 dark:bg-[#07162B] border border-slate-200 dark:border-slate-700 space-y-3">
            <div class="text-xs font-extrabold text-slate-900 dark:text-white">
              {{
                ui.tx(
                  'Add Technical Document (PDF Datasheet, Brochure, Installation Guide)',
                  'បន្ថែមឯកសារបច្ចេកទេស (PDF Datasheet, ខិត្តប័ណ្ណ, ការណែនាំដំឡើង)'
                )
              }}
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                v-model="newDoc.title"
                type="text"
                :placeholder="ui.tx('Document title *', 'ចំណងជើងឯកសារ *')"
                class="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs"
              />
              <select
                v-model="newDoc.documentType"
                class="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs font-semibold"
              >
                <option v-for="dt in DOCUMENT_TYPES" :key="dt" :value="dt">
                  {{ translateDocumentType(dt, ui.language) }}
                </option>
              </select>
              <input
                v-model="newDoc.fileUrl"
                type="url"
                placeholder="PDF URL (https://... or /storage/...) *"
                class="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs"
              />
              <input
                v-model="newDoc.description"
                type="text"
                :placeholder="ui.tx('Document summary', 'សង្ខេបខ្លឹមសារឯកសារ')"
                class="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs"
              />
            </div>
            <div v-if="docError" class="text-xs font-bold text-rose-600 dark:text-rose-300">{{ docError }}</div>
            <button
              type="button"
              class="px-4 py-2 rounded-lg bg-[#0B2A4A] dark:bg-sky-600 text-white text-xs font-extrabold cursor-pointer"
              @click="addDocument"
            >
              + {{ ui.tx('Add Document', 'បន្ថែមឯកសារ') }}
            </button>
          </div>

          <div class="space-y-2">
            <div
              v-for="(doc, idx) in form.documents"
              :key="doc.id || idx"
              class="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#07162B] flex items-center justify-between gap-3"
            >
              <div class="min-w-0">
                <div class="text-xs font-extrabold text-slate-900 dark:text-white">{{ doc.title }}</div>
                <div class="text-[11px] text-slate-500 dark:text-sky-300/80 truncate">
                  {{ translateDocumentType(doc.documentType, ui.language) }} · {{ doc.fileUrl }}
                </div>
              </div>
              <button
                type="button"
                class="text-xs font-bold text-rose-600 dark:text-rose-300 hover:underline shrink-0 cursor-pointer"
                @click="form.documents.splice(idx, 1)"
              >
                {{ ui.tx('Remove', 'ដកចេញ') }}
              </button>
            </div>
          </div>
        </div>

        <!-- TAB 5: SYSTEM DIAGRAMS -->
        <div v-if="activeTab === 'diagrams'" class="space-y-4">
          <div class="p-4 rounded-xl bg-slate-50 dark:bg-[#07162B] border border-slate-200 dark:border-slate-700 space-y-3">
            <div class="text-xs font-extrabold text-slate-900 dark:text-white">
              {{ ui.tx('Add System Architecture Diagram', 'បន្ថែមដ្យាក្រាមស្ថាបត្យកម្មប្រព័ន្ធ') }}
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                v-model="newDiagram.title"
                type="text"
                :placeholder="ui.tx('Diagram title *', 'ចំណងជើងដ្យាក្រាម *')"
                class="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs"
              />
              <select
                v-model="newDiagram.diagramType"
                class="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs font-semibold"
              >
                <option value="flow">{{ ui.tx('Interactive Signal Flow Nodes', 'ដ្យាក្រាមលំហូរសញ្ញា') }}</option>
                <option value="image">{{ ui.tx('Uploaded Diagram Image (PNG/JPG/SVG)', 'រូបភាពដ្យាក្រាម (PNG/JPG/SVG)') }}</option>
              </select>
            </div>
            <input
              v-model="newDiagram.description"
              type="text"
              :placeholder="ui.tx('Diagram explanation', 'ការពន្យល់ដ្យាក្រាម')"
              class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs"
            />
            <div v-if="newDiagram.diagramType === 'flow'" class="space-y-1">
              <span class="text-[11px] font-bold text-slate-700 dark:text-slate-200">
                {{
                  ui.tx(
                    'Flow Steps (arrow or comma separated, e.g., IP Camera -> PoE Switch -> Network -> NVR -> Monitoring Screen)',
                    'ជំហានលំហូរ (បំបែកដោយ -> ឬក្បៀស ឧ. IP Camera -> PoE Switch -> Network -> NVR)'
                  )
                }}
              </span>
              <input
                v-model="newDiagram.flowNodesText"
                type="text"
                placeholder="IP Camera -> PoE Switch -> Fiber Backbone -> NVR -> Monitoring Screen"
                class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs"
              />
            </div>
            <div v-else class="space-y-2">
              <input
                v-model="newDiagram.fileUrl"
                type="text"
                :placeholder="ui.tx('Diagram image URL', 'តំណរូបភាពដ្យាក្រាម')"
                class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs"
              />
              <input
                type="file"
                accept="image/png,image/jpeg,image/svg+xml,image/webp"
                class="text-xs text-slate-700 dark:text-slate-200"
                @change="handleDiagramUpload"
              />
            </div>
            <button
              type="button"
              class="px-4 py-2 rounded-lg bg-[#0B2A4A] dark:bg-sky-600 text-white text-xs font-extrabold cursor-pointer"
              @click="addDiagram"
            >
              + {{ ui.tx('Add Diagram', 'បន្ថែមដ្យាក្រាម') }}
            </button>
          </div>

          <div class="space-y-2">
            <div
              v-for="(dg, idx) in form.diagrams"
              :key="dg.id || idx"
              class="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#07162B] flex items-center justify-between gap-3"
            >
              <div class="min-w-0">
                <div class="text-xs font-extrabold text-slate-900 dark:text-white">{{ dg.title }}</div>
                <div class="text-[11px] text-slate-500 dark:text-sky-300/80">
                  {{
                    dg.diagramType === 'image'
                      ? ui.tx('Image Diagram', 'រូបភាពដ្យាក្រាម')
                      : `${ui.tx('Flow', 'លំហូរ')} (${(dg.flowNodes || []).length} ${ui.tx('nodes', 'ចំណុច')})`
                  }}
                </div>
              </div>
              <button
                type="button"
                class="text-xs font-bold text-rose-600 dark:text-rose-300 hover:underline shrink-0 cursor-pointer"
                @click="form.diagrams.splice(idx, 1)"
              >
                {{ ui.tx('Remove', 'ដកចេញ') }}
              </button>
            </div>
          </div>
        </div>

        <!-- TAB 6: RELATED PRODUCTS & EXTERNAL LINKS -->
        <div v-if="activeTab === 'products_links'" class="space-y-6">
          <div class="space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div class="text-xs font-extrabold text-slate-900 dark:text-white">
                  {{ ui.tx('Linked PLANEC Catalog Products', 'ផលិតផលកាតាឡុក PLANEC ដែលបានភ្ជាប់') }}
                  ({{ form.productPartNumbers.length }})
                </div>
                <p class="text-[11px] text-slate-500 dark:text-slate-300">
                  {{
                    ui.tx(
                      'Select directly from existing PLANEC products — zero product duplication.',
                      'ជ្រើសរើសផ្ទាល់ពីផលិតផល PLANEC ដែលមានស្រាប់ ដោយមិនបង្កើតទិន្នន័យស្ទួន។'
                    )
                  }}
                </p>
              </div>
              <input
                v-model="productSearch"
                type="search"
                :placeholder="ui.tx('Search SKU, name, brand...', 'ស្វែងរកលេខកូដ SKU ឈ្មោះ ឬម៉ាក...')"
                class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs w-64"
              />
            </div>

            <div class="flex flex-wrap gap-2">
              <span
                v-for="sku in form.productPartNumbers"
                :key="sku"
                class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#03142F] border border-[#16D9F5]/40 text-[#16D9F5] text-xs font-mono font-bold"
              >
                {{ sku }}
                <button
                  type="button"
                  class="text-white/80 hover:text-white cursor-pointer"
                  :aria-label="`Unlink product ${sku}`"
                  @click="toggleProductSku(sku)"
                >
                  ×
                </button>
              </span>
            </div>

            <div
              class="max-h-48 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#07162B] divide-y divide-slate-100 dark:divide-slate-700/80"
            >
              <button
                v-for="p in filteredCatalogProducts"
                :key="p.partNumber"
                type="button"
                class="w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-[#10294C] text-slate-800 dark:text-slate-100 cursor-pointer"
                @click="toggleProductSku(p.partNumber)"
              >
                <div class="min-w-0 truncate">
                  <span class="font-mono font-bold text-slate-900 dark:text-[#16D9F5]">{{ p.partNumber }}</span>
                  <span class="mx-1.5 text-slate-400">·</span>
                  <span>{{ p.name || p.description }}</span>
                </div>
                <span
                  class="text-[11px] font-extrabold shrink-0"
                  :class="
                    form.productPartNumbers.includes(p.partNumber)
                      ? 'text-emerald-600 dark:text-emerald-300'
                      : 'text-slate-500 dark:text-slate-300'
                  "
                >
                  {{
                    form.productPartNumbers.includes(p.partNumber)
                      ? ui.tx('Linked ✓', 'បានភ្ជាប់ ✓')
                      : ui.tx('+ Link', '+ ភ្ជាប់')
                  }}
                </span>
              </button>
            </div>
          </div>

          <div class="p-4 rounded-xl bg-slate-50 dark:bg-[#07162B] border border-slate-200 dark:border-slate-700 space-y-3">
            <div class="text-xs font-extrabold text-slate-900 dark:text-white">
              {{
                ui.tx(
                  'External Resource & Application Links (HTTP/HTTPS only)',
                  'តំណភ្ជាប់ធនធាន និងកម្មវិធីខាងក្រៅ (តែ HTTP/HTTPS)'
                )
              }}
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                v-model="newLink.title"
                type="text"
                :placeholder="ui.tx('Resource title *', 'ចំណងជើងតំណភ្ជាប់ *')"
                class="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs"
              />
              <select
                v-model="newLink.platformType"
                class="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs font-semibold"
              >
                <option v-for="pt in EXTERNAL_LINK_PLATFORMS" :key="pt" :value="pt">
                  {{ translatePlatformType(pt, ui.language) }}
                </option>
              </select>
              <input
                v-model="newLink.url"
                type="url"
                placeholder="https://example.com *"
                class="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs"
              />
              <input
                v-model="newLink.description"
                type="text"
                :placeholder="ui.tx('Short description', 'ការពិពណ៌នាសង្ខេប')"
                class="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#06152B] text-slate-900 dark:text-white text-xs"
              />
            </div>
            <div v-if="linkError" class="text-xs font-bold text-rose-600 dark:text-rose-300">{{ linkError }}</div>
            <button
              type="button"
              class="px-4 py-2 rounded-lg bg-[#0B2A4A] dark:bg-sky-600 text-white text-xs font-extrabold cursor-pointer"
              @click="addExternalLink"
            >
              + {{ ui.tx('Add External Link', 'បន្ថែមតំណភ្ជាប់ខាងក្រៅ') }}
            </button>
          </div>

          <div class="space-y-2">
            <div
              v-for="(lnk, idx) in form.links"
              :key="lnk.id || idx"
              class="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#07162B] flex items-center justify-between gap-3"
            >
              <div class="min-w-0">
                <div class="text-xs font-extrabold text-slate-900 dark:text-white">{{ lnk.title }}</div>
                <div class="text-[11px] text-slate-500 dark:text-sky-300/80 truncate">
                  {{ translatePlatformType(lnk.platformType, ui.language) }} · {{ lnk.url }}
                </div>
              </div>
              <button
                type="button"
                class="text-xs font-bold text-rose-600 dark:text-rose-300 hover:underline shrink-0 cursor-pointer"
                @click="form.links.splice(idx, 1)"
              >
                {{ ui.tx('Remove', 'ដកចេញ') }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer Action Bar -->
      <div
        class="px-5 py-3.5 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#07162B] flex flex-wrap items-center justify-between gap-3 shrink-0"
      >
        <button
          type="button"
          class="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-500 text-slate-700 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold cursor-pointer"
          @click="$emit('close')"
        >
          {{ ui.tx('Cancel', 'បោះបង់') }}
        </button>

        <div class="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            data-testid="editor-preview-btn"
            class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-sky-500 dark:border-[#16D9F5] text-sky-700 dark:text-[#16D9F5] hover:bg-sky-50 dark:hover:bg-[#16D9F5]/15 text-xs font-extrabold cursor-pointer"
            @click="saveAndPreview"
          >
            <Eye class="w-3.5 h-3.5" />
            <span>{{ ui.tx('Save & Preview', 'រក្សាទុក & មើលជាមុន') }}</span>
          </button>

          <button
            type="button"
            data-testid="editor-save-btn"
            class="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white text-xs font-black cursor-pointer"
            @click="handleSave"
          >
            <Save class="w-3.5 h-3.5" />
            <span>
              {{
                isEditing
                  ? ui.tx('Update Project', 'ធ្វើបច្ចុប្បន្នភាពគម្រោង')
                  : ui.tx('Save Project', 'រក្សាទុកគម្រោង')
              }}
            </span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { X, Eye, Save } from 'lucide-vue-next';
import { useCatalogStore } from '../../stores/catalog.js';
import { useUiStore } from '../../stores/ui.js';
import {
  translateShowcaseCategory,
  translateDocumentType,
  translatePlatformType,
} from '../../utils/i18n.js';
import {
  DOCUMENT_TYPES,
  EXTERNAL_LINK_PLATFORMS,
  slugifyProject,
  detectVideoPlatform,
  validateProjectPayload,
  validateVideoPayload,
  validateDocumentPayload,
  validateExternalLinkPayload,
  isSafeHttpUrl,
} from '../../utils/solutionProjects.js';

const props = defineProps({
  project: { type: Object, default: null },
  categories: { type: Array, default: () => [] },
});

const emit = defineEmits(['close', 'save', 'save-and-preview']);

const catalog = useCatalogStore();
const ui = useUiStore();
const isEditing = computed(() => Boolean(props.project?.id));

const tabs = [
  { id: 'overview', en: '1. Overview & Status', kh: '១. ព័ត៌មានទូទៅ & ស្ថានភាព' },
  { id: 'gallery', en: '2. Gallery', kh: '២. រូបភាព' },
  { id: 'videos', en: '3. Videos', kh: '៣. វីដេអូ' },
  { id: 'documents', en: '4. Documentation', kh: '៤. ឯកសារ' },
  { id: 'diagrams', en: '5. Architecture', kh: '៥. ដ្យាក្រាម' },
  { id: 'products_links', en: '6. Products & Links', kh: '៦. ផលិតផល & តំណភ្ជាប់' },
];
const activeTab = ref('overview');
const validationErrors = ref([]);

function clonePlainArray(value) {
  if (!Array.isArray(value)) return [];
  try {
    return JSON.parse(JSON.stringify(value));
  } catch {
    return value.map((item) => (item && typeof item === 'object' ? { ...item } : item));
  }
}

const form = ref({
  id: props.project?.id || null,
  categoryId: props.project?.categoryId || props.categories[0]?.id || '',
  title: props.project?.title || '',
  slug: props.project?.slug || '',
  shortDescription: props.project?.shortDescription || '',
  fullDescription: props.project?.fullDescription || '',
  problemStatement: props.project?.problemStatement || '',
  howItWorks: props.project?.howItWorks || '',
  applicationsText: props.project?.applicationsText || '',
  coverImage: props.project?.coverImage || '/assets/solutions/cctv-surveillance.jpg',
  status: props.project?.status || 'draft',
  isFeatured: Boolean(props.project?.isFeatured),
  brandName: props.project?.brandName || '',
  seoTitle: props.project?.seoTitle || '',
  seoDescription: props.project?.seoDescription || '',
  displayOrder: Number(props.project?.displayOrder ?? 10),
  images: clonePlainArray(props.project?.images),
  videos: clonePlainArray(props.project?.videos),
  documents: clonePlainArray(props.project?.documents),
  diagrams: clonePlainArray(props.project?.diagrams),
  links: clonePlainArray(props.project?.links),
  productPartNumbers: clonePlainArray(props.project?.productPartNumbers),
});

const tagsInput = ref((props.project?.technologyTags || []).join(', '));
const slugTouched = ref(Boolean(props.project?.slug));

function autoSyncSlug() {
  if (!slugTouched.value && !isEditing.value) {
    form.value.slug = slugifyProject(form.value.title);
  }
}

function readImageAsDataUrl(file, maxMb, callback) {
  if (!file) return;
  if (file.size > maxMb * 1024 * 1024) {
    validationErrors.value = [
      ui.tx(`File exceeds maximum size of ${maxMb}MB.`, `ឯកសារមានទំហំធំជាងកំណត់ ${maxMb}MB។`),
    ];
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') callback(reader.result);
  };
  reader.readAsDataURL(file);
}

function handleCoverUpload(e) {
  const file = e.target?.files?.[0];
  readImageAsDataUrl(file, 5, (dataUrl) => {
    form.value.coverImage = dataUrl;
  });
}

const newImage = ref({ imageUrl: '', caption: '' });
function handleGalleryUpload(e) {
  const file = e.target?.files?.[0];
  readImageAsDataUrl(file, 5, (dataUrl) => {
    newImage.value.imageUrl = dataUrl;
  });
}
function addGalleryImage() {
  if (!isSafeHttpUrl(newImage.value.imageUrl, true)) {
    validationErrors.value = [
      ui.tx(
        'Please enter a valid image URL or upload an image file.',
        'សូមបញ្ចូលតំណភ្ជាប់រូបភាពត្រឹមត្រូវ ឬផ្ទុករូបភាពឡើង។'
      ),
    ];
    return;
  }
  validationErrors.value = [];
  form.value.images.push({
    id: `img-${Date.now()}`,
    imageUrl: newImage.value.imageUrl.trim(),
    caption: newImage.value.caption.trim(),
    altText: newImage.value.caption.trim() || form.value.title,
    displayOrder: form.value.images.length + 1,
  });
  newImage.value = { imageUrl: '', caption: '' };
}

const newVideo = ref({ title: '', platform: 'youtube', videoUrl: '', thumbnailUrl: '', description: '' });
const videoError = ref('');
function autoDetectVideoPlatform() {
  if (newVideo.value.videoUrl) {
    newVideo.value.platform = detectVideoPlatform(newVideo.value.videoUrl);
  }
}
function addVideo() {
  videoError.value = '';
  const check = validateVideoPayload(newVideo.value);
  if (!check.valid) {
    videoError.value = check.errors[0];
    return;
  }
  form.value.videos.push({
    id: `vid-${Date.now()}`,
    ...newVideo.value,
    displayOrder: form.value.videos.length + 1,
  });
  newVideo.value = { title: '', platform: 'youtube', videoUrl: '', thumbnailUrl: '', description: '' };
}

const newDoc = ref({ title: '', documentType: DOCUMENT_TYPES[0], fileUrl: '', description: '' });
const docError = ref('');
function addDocument() {
  docError.value = '';
  const check = validateDocumentPayload(newDoc.value);
  if (!check.valid) {
    docError.value = check.errors[0];
    return;
  }
  form.value.documents.push({
    id: `doc-${Date.now()}`,
    ...newDoc.value,
    fileName: `${slugifyProject(newDoc.value.title) || 'document'}.pdf`,
    fileSizeBytes: 512000,
    displayOrder: form.value.documents.length + 1,
  });
  newDoc.value = { title: '', documentType: DOCUMENT_TYPES[0], fileUrl: '', description: '' };
}

const newDiagram = ref({
  title: '',
  description: '',
  diagramType: 'flow',
  fileUrl: '',
  flowNodesText: '',
});
function handleDiagramUpload(e) {
  const file = e.target?.files?.[0];
  readImageAsDataUrl(file, 10, (dataUrl) => {
    newDiagram.value.fileUrl = dataUrl;
  });
}
function addDiagram() {
  if (!newDiagram.value.title.trim()) return;
  const flowNodes =
    newDiagram.value.diagramType === 'flow'
      ? newDiagram.value.flowNodesText
          .split(/->|→|,/)
          .map((s) => s.trim())
          .filter(Boolean)
          .map((title) => ({ title, subtitle: '', icon: 'Cpu' }))
      : [];
  form.value.diagrams.push({
    id: `diag-${Date.now()}`,
    title: newDiagram.value.title.trim(),
    description: newDiagram.value.description.trim(),
    diagramType: newDiagram.value.diagramType,
    fileUrl: newDiagram.value.diagramType === 'image' ? newDiagram.value.fileUrl : null,
    flowNodes,
    isIllustration: true,
    displayOrder: form.value.diagrams.length + 1,
  });
  newDiagram.value = { title: '', description: '', diagramType: 'flow', fileUrl: '', flowNodesText: '' };
}

const productSearch = ref('');
const filteredCatalogProducts = computed(() => {
  const q = productSearch.value.trim().toLowerCase();
  const list = catalog.products || [];
  if (!q) return list.slice(0, 25);
  return list
    .filter(
      (p) =>
        String(p.partNumber || '').toLowerCase().includes(q) ||
        String(p.name || p.description || '').toLowerCase().includes(q) ||
        String(p.brand || '').toLowerCase().includes(q)
    )
    .slice(0, 25);
});

function toggleProductSku(sku) {
  const idx = form.value.productPartNumbers.indexOf(sku);
  if (idx >= 0) form.value.productPartNumbers.splice(idx, 1);
  else form.value.productPartNumbers.push(sku);
}

const newLink = ref({ title: '', platformType: EXTERNAL_LINK_PLATFORMS[0], url: '', description: '' });
const linkError = ref('');
function addExternalLink() {
  linkError.value = '';
  const check = validateExternalLinkPayload(newLink.value);
  if (!check.valid) {
    linkError.value = check.errors[0];
    return;
  }
  form.value.links.push({
    id: `lnk-${Date.now()}`,
    ...newLink.value,
    icon: 'Globe',
    displayOrder: form.value.links.length + 1,
  });
  newLink.value = { title: '', platformType: EXTERNAL_LINK_PLATFORMS[0], url: '', description: '' };
}

function buildPayload() {
  return {
    ...form.value,
    slug: slugifyProject(form.value.slug || form.value.title),
    technologyTags: tagsInput.value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  };
}

function handleSave() {
  const payload = buildPayload();
  const check = validateProjectPayload(payload);
  if (!check.valid) {
    validationErrors.value = check.errors;
    activeTab.value = 'overview';
    return;
  }
  validationErrors.value = [];
  emit('save', payload);
}

function saveAndPreview() {
  const payload = buildPayload();
  const check = validateProjectPayload(payload);
  if (!check.valid) {
    validationErrors.value = check.errors;
    activeTab.value = 'overview';
    return;
  }
  validationErrors.value = [];
  emit('save-and-preview', payload);
}
</script>
