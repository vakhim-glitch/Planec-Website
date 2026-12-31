<template>
  <section data-testid="solutions-admin-panel" class="space-y-6">
    <!-- Header Bar -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 class="text-lg font-extrabold text-slate-900 dark:text-white">
          {{ ui.tx('Solutions Management', 'ការគ្រប់គ្រងទំព័រដំណោះស្រាយ') }} ({{ solutionsStore.orderedSolutions.length }})
        </h2>
        <p class="text-xs text-slate-500 dark:text-slate-400">
          {{
            ui.tx(
              'Create and edit solution pages, subcategories, architecture diagrams, linked catalog products, verified brands, technical PDFs, SEO fields, and workflow steps.',
              'បង្កើត និងកែសម្រួលទំព័រដំណោះស្រាយ ប្រភេទរង ដ្យាក្រាមស្ថាបត្យកម្ម ផលិតផលភ្ជាប់ក្នុងកាតាឡុក ម៉ាកផ្លូវការ ឯកសារ PDF បច្ចេកទេស ទិន្នន័យ SEO និងជំហានការងារ។'
            )
          }}
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <div class="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1C31] p-1">
          <button
            type="button"
            class="px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer"
            :class="
              adminMode === 'solutions'
                ? 'bg-[#0B2A4A] text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            "
            @click="adminMode = 'solutions'"
          >
            {{ ui.tx('Solutions', 'ដំណោះស្រាយ') }} ({{ solutionsStore.orderedSolutions.length }})
          </button>
          <button
            type="button"
            data-testid="admin-process-steps-tab"
            class="px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer"
            :class="
              adminMode === 'process'
                ? 'bg-[#0B2A4A] text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            "
            @click="adminMode = 'process'"
          >
            {{ ui.tx('Solution Process', 'ដំណើរការដំណោះស្រាយ') }} ({{ processDraft.length }})
          </button>
        </div>

        <button
          v-if="adminMode === 'solutions'"
          type="button"
          data-testid="admin-create-solution-btn"
          class="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
          @click="startCreateSolution"
        >
          <Plus class="w-4 h-4" />
          <span>{{ ui.tx('New Solution', 'ដំណោះស្រាយថ្មី') }}</span>
        </button>
      </div>
    </div>

    <!-- MODE A: MANAGE SOLUTIONS LIST + EDITOR -->
    <template v-if="adminMode === 'solutions'">
      <!-- Solutions List Table -->
      <div v-if="!editingDraft" class="admin-surface-card rounded-2xl bg-white dark:bg-[#0B1C31] border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="admin-data-table w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-slate-50 dark:bg-[#081728] border-b border-slate-200 dark:border-slate-800 text-[11px] font-extrabold uppercase text-slate-600 dark:text-slate-300">
                <th class="px-4 py-3">{{ ui.tx('Order', 'លំដាប់') }}</th>
                <th class="px-4 py-3">{{ ui.tx('Solution', 'ដំណោះស្រាយ') }}</th>
                <th class="px-4 py-3">{{ ui.tx('Subcategories', 'ប្រភេទរង') }}</th>
                <th class="px-4 py-3">{{ ui.tx('Linked Catalog', 'កាតាឡុកភ្ជាប់') }}</th>
                <th class="px-4 py-3">{{ ui.tx('Status', 'ស្ថានភាព') }}</th>
                <th class="px-4 py-3 text-right">{{ ui.tx('Actions', 'សកម្មភាព') }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200 dark:divide-slate-800">
              <tr
                v-for="(sol, idx) in solutionsStore.orderedSolutions"
                :key="sol.id"
                class="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
              >
                <td class="px-4 py-3 whitespace-nowrap">
                  <div class="inline-flex items-center gap-1">
                    <span class="font-mono font-bold text-[#0B2A4A] dark:text-sky-300 w-5">{{ sol.displayOrder }}</span>
                    <button
                      type="button"
                      :disabled="idx === 0"
                      :aria-label="`Move ${sol.title} up`"
                      class="p-1 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                      @click="moveSolutionOrder(sol.id, 'up')"
                    >
                      <ArrowUp class="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      :disabled="idx === solutionsStore.orderedSolutions.length - 1"
                      :aria-label="`Move ${sol.title} down`"
                      class="p-1 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                      @click="moveSolutionOrder(sol.id, 'down')"
                    >
                      <ArrowDown class="w-3 h-3" />
                    </button>
                  </div>
                </td>

                <td class="px-4 py-3">
                  <div class="flex items-center gap-3">
                    <img
                      :src="sol.coverImage"
                      :alt="sol.title"
                      class="w-14 h-10 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                    />
                    <div class="min-w-0">
                      <div class="font-bold text-slate-900 dark:text-white">{{ ui.language === 'KH' && sol.titleKh ? sol.titleKh : sol.title }}</div>
                      <div class="text-[11px] font-mono text-slate-500 dark:text-slate-400">/solutions/{{ sol.slug }}</div>
                    </div>
                  </div>
                </td>

                <td class="px-4 py-3 text-slate-600 dark:text-slate-300">
                  {{ sol.categories.length }} {{ ui.tx('subcategories', 'ប្រភេទរង') }} · {{ sol.diagrams.length }} {{ ui.tx('diagram(s)', 'ដ្យាក្រាម') }}
                </td>

                <td class="px-4 py-3 text-slate-600 dark:text-slate-300">
                  {{ sol.assignedPartNumbers.length }} {{ ui.tx('SKUs', 'ម៉ូដែល') }} · {{ sol.brandNames.length }} {{ ui.tx('brands', 'ម៉ាក') }} · {{ sol.documents.length }} PDF
                </td>

                <td class="px-4 py-3">
                  <button
                    type="button"
                    :data-testid="`admin-toggle-publish-${sol.slug}`"
                    class="px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer transition"
                    :class="
                      sol.isPublished
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                        : 'bg-slate-100 text-slate-600 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                    "
                    @click="handleTogglePublish(sol)"
                  >
                    {{ sol.isPublished ? ui.tx('Published', 'បានផ្សព្វផ្សាយ') : ui.tx('Unpublished', 'មិនទាន់ផ្សព្វផ្សាយ') }}
                  </button>
                </td>

                <td class="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                  <RouterLink
                    :to="`/solutions/${sol.slug}`"
                    class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold"
                  >
                    <ExternalLink class="w-3 h-3" />
                    <span>{{ ui.tx('View', 'មើល') }}</span>
                  </RouterLink>
                  <button
                    type="button"
                    :data-testid="`admin-edit-solution-${sol.slug}`"
                    class="px-2.5 py-1 rounded-lg bg-[#0B2A4A] hover:bg-[#143d66] text-white font-bold cursor-pointer"
                    @click="startEditSolution(sol)"
                  >
                    {{ ui.tx('Edit', 'កែសម្រួល') }}
                  </button>
                  <button
                    type="button"
                    :data-testid="`admin-delete-solution-${sol.slug}`"
                    class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold cursor-pointer"
                    @click="handleDeleteSolution(sol)"
                  >
                    {{ ui.tx('Delete', 'លុប') }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Full Multi-Tab Solution Editor -->
      <div
        v-else
        data-testid="admin-solution-editor"
        class="admin-surface-card rounded-2xl bg-white dark:bg-[#0B1C31] border border-slate-200 dark:border-slate-800 overflow-hidden"
      >
        <div class="px-5 py-4 bg-[#0B2A4A] text-white flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-sm font-extrabold">
              {{
                editingDraft.id
                  ? `${ui.tx('Edit Solution', 'កែសម្រួលដំណោះស្រាយ')}: ${editingDraft.title || ui.tx('Untitled', 'គ្មានចំណងជើង')}`
                  : ui.tx('Create New Solution', 'បង្កើតដំណោះស្រាយថ្មី')
              }}
            </h3>
            <p class="text-[11px] text-slate-300">
              {{ ui.tx('URL Route', 'តំណភ្ជាប់ URL') }}: /solutions/{{ slugPreview }}
            </p>
          </div>
          <div class="flex items-center gap-2">
            <button
              type="button"
              class="px-3.5 py-1.5 rounded-lg border border-white/25 hover:bg-white/10 text-xs font-bold cursor-pointer"
              @click="cancelEdit"
            >
              {{ ui.tx('Cancel', 'បោះបង់') }}
            </button>
            <button
              type="button"
              data-testid="admin-save-solution-btn"
              class="px-4 py-1.5 rounded-lg bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white text-xs font-extrabold cursor-pointer"
              @click="handleSaveSolution"
            >
              {{ ui.tx('Save Solution', 'រក្សាទុកដំណោះស្រាយ') }}
            </button>
          </div>
        </div>

        <!-- Editor Sub-Tabs -->
        <div class="px-5 pt-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap gap-1">
          <button
            v-for="tab in EDITOR_TABS"
            :key="tab.id"
            type="button"
            class="px-3.5 py-2 text-xs font-bold border-b-2 transition cursor-pointer"
            :class="
              editorTab === tab.id
                ? 'border-[#0B2A4A] text-[#0B2A4A] dark:border-sky-400 dark:text-sky-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
            "
            @click="editorTab = tab.id"
          >
            {{ ui.tx(tab.label, tab.kh) }}
          </button>
        </div>

        <div class="p-5 space-y-5">
          <div
            v-if="validationErrors.length > 0"
            class="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 space-y-1"
          >
            <div v-for="err in validationErrors" :key="err" class="font-semibold">{{ err }}</div>
          </div>

          <!-- EDITOR TAB 1: GENERAL & HERO -->
          <div v-if="editorTab === 'general'" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">{{ ui.tx('Title (EN) *', 'ចំណងជើង (អង់គ្លេស) *') }}</label>
                <input
                  v-model="editingDraft.title"
                  data-testid="editor-title-input"
                  type="text"
                  class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#081728]"
                  placeholder="Data Center Solutions"
                />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">{{ ui.tx('Title (KH)', 'ចំណងជើង (ខ្មែរ)') }}</label>
                <input
                  v-model="editingDraft.titleKh"
                  type="text"
                  class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#081728]"
                />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">{{ ui.tx('URL Slug *', 'តំណភ្ជាប់ URL Slug *') }}</label>
                <input
                  v-model="editingDraft.slug"
                  data-testid="editor-slug-input"
                  type="text"
                  class="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#081728]"
                  placeholder="data-center"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              <div class="md:col-span-2">
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">{{ ui.tx('Subtitle', 'ចំណងជើងរង') }}</label>
                <input
                  v-model="editingDraft.subtitle"
                  type="text"
                  class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#081728]"
                />
              </div>
              <div class="flex items-end gap-4">
                <div class="w-24">
                  <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">{{ ui.tx('Order', 'លំដាប់') }}</label>
                  <input
                    v-model.number="editingDraft.displayOrder"
                    type="number"
                    min="1"
                    class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#081728]"
                  />
                </div>
                <label class="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200 pb-2 cursor-pointer">
                  <input v-model="editingDraft.isPublished" type="checkbox" class="rounded" />
                  <span>{{ ui.tx('Published', 'ផ្សព្វផ្សាយ') }}</span>
                </label>
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">{{ ui.tx('Short Description (Landing Card) *', 'ការពិពណ៌នាខ្លី (កាតទំព័រដើម) *') }}</label>
              <textarea
                v-model="editingDraft.shortDescription"
                data-testid="editor-short-desc-input"
                rows="2"
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#081728]"
              />
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">{{ ui.tx('Hero Headline', 'ចំណងជើងផ្ទាំងបង្ហាញ') }}</label>
                <input
                  v-model="editingDraft.heroTitle"
                  type="text"
                  class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#081728]"
                />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">{{ ui.tx('Cover / Hero Image URL or Upload', 'តំណភ្ជាប់រូបភាពគម្រប ឬផ្ទុកឡើង') }}</label>
                <div class="flex items-center gap-2">
                  <input
                    v-model="editingDraft.coverImage"
                    type="text"
                    class="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#081728]"
                    placeholder="/assets/solutions/data-center-cover.jpg"
                  />
                  <label class="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer shrink-0">
                    {{ ui.tx('Upload', 'ផ្ទុកឡើង') }}
                    <input
                      type="file"
                      accept=".png,.jpg,.jpeg,.webp"
                      class="hidden"
                      @change="handleCoverImageUpload"
                    />
                  </label>
                </div>
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">{{ ui.tx('Hero Description', 'ការពិពណ៌នាផ្ទាំងបង្ហាញ') }}</label>
              <textarea
                v-model="editingDraft.heroDescription"
                rows="2"
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#081728]"
              />
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">{{ ui.tx('Solution Overview', 'ទិដ្ឋភាពទូទៅនៃដំណោះស្រាយ') }}</label>
              <textarea
                v-model="editingDraft.overview"
                rows="3"
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#081728]"
              />
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">{{ ui.tx('Key Technologies (1 per line)', 'បច្ចេកវិទ្យាសំខាន់ៗ (១ ក្នុង ១ ជួរ)') }}</label>
                <textarea
                  v-model="keyTechText"
                  rows="4"
                  class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#081728]"
                />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">{{ ui.tx('Customer Challenges (1 per line)', 'បញ្ហាប្រឈមរបស់អតិថិជន (១ ក្នុង ១ ជួរ)') }}</label>
                <textarea
                  v-model="challengesText"
                  rows="4"
                  class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#081728]"
                />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">{{ ui.tx('Key Benefits (1 per line)', 'អត្ថប្រយោជន៍សំខាន់ៗ (១ ក្នុង ១ ជួរ)') }}</label>
                <textarea
                  v-model="benefitsText"
                  rows="4"
                  class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#081728]"
                />
              </div>
            </div>
          </div>

          <!-- EDITOR TAB 2: SUBCATEGORIES -->
          <div v-if="editorTab === 'subcategories'" class="space-y-4">
            <div class="flex items-center justify-between">
              <p class="text-xs text-slate-500">
                {{
                  ui.tx(
                    'Manage solution subcategories displayed on the detail page and used to filter related catalog products.',
                    'គ្រប់គ្រងប្រភេទរងនៃដំណោះស្រាយដែលបង្ហាញលើទំព័រលម្អិត និងប្រើសម្រាប់ត្រងផលិតផលពាក់ព័ន្ធ។'
                  )
                }}
              </p>
              <button
                type="button"
                class="px-3 py-1.5 rounded-lg bg-[#0B2A4A] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                @click="addSubcategory"
              >
                <Plus class="w-3.5 h-3.5" />
                <span>{{ ui.tx('Add Subcategory', 'បន្ថែមប្រភេទរង') }}</span>
              </button>
            </div>

            <div class="space-y-3">
              <div
                v-for="(sub, idx) in editingDraft.categories"
                :key="sub.id || idx"
                class="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#081728] space-y-2.5"
              >
                <div class="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  <input
                    v-model="sub.name"
                    type="text"
                    :placeholder="ui.tx('Subcategory Name *', 'ឈ្មោះប្រភេទរង *')"
                    class="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1C31]"
                  />
                  <input
                    v-model="sub.nameKh"
                    type="text"
                    :placeholder="ui.tx('Khmer Name (optional)', 'ឈ្មោះភាសាខ្មែរ (ជាជម្រើស)')"
                    class="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1C31]"
                  />
                  <div class="flex items-center gap-2">
                    <input
                      v-model="sub.imageUrl"
                      type="text"
                      :placeholder="ui.tx('Optional image URL', 'តំណភ្ជាប់រូបភាព (ជាជម្រើស)')"
                      class="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1C31]"
                    />
                    <label class="px-2.5 py-2 rounded-lg bg-slate-200 dark:bg-slate-700 text-[11px] font-bold cursor-pointer shrink-0">
                      {{ ui.tx('Img', 'រូប') }}
                      <input
                        type="file"
                        accept=".png,.jpg,.jpeg,.webp"
                        class="hidden"
                        @change="handleSubcategoryImageUpload($event, idx)"
                      />
                    </label>
                    <button
                      type="button"
                      class="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                      :aria-label="ui.tx('Remove subcategory', 'លុបប្រភេទរង')"
                      @click="editingDraft.categories.splice(idx, 1)"
                    >
                      <Trash2 class="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <textarea
                  v-model="sub.description"
                  rows="2"
                  :placeholder="ui.tx('Subcategory description...', 'ការពិពណ៌នាប្រភេទរង...')"
                  class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1C31]"
                />
              </div>
            </div>
          </div>

          <!-- EDITOR TAB 3: COMPONENTS & ARCHITECTURE DIAGRAMS -->
          <div v-if="editorTab === 'components'" class="space-y-6">
            <!-- System Components -->
            <div class="space-y-3">
              <div class="flex items-center justify-between">
                <h4 class="text-xs font-extrabold uppercase tracking-wider text-[#0B2A4A] dark:text-sky-300">
                  {{ ui.tx('System Components', 'សមាសធាតុប្រព័ន្ធ') }} ({{ editingDraft.components.length }})
                </h4>
                <button
                  type="button"
                  class="px-3 py-1.5 rounded-lg bg-[#0B2A4A] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  @click="addComponent"
                >
                  <Plus class="w-3.5 h-3.5" />
                  <span>{{ ui.tx('Add Component', 'បន្ថែមសមាសធាតុ') }}</span>
                </button>
              </div>
              <div
                v-for="(comp, idx) in editingDraft.components"
                :key="comp.id || idx"
                class="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#081728] grid grid-cols-1 md:grid-cols-12 gap-2.5 items-start"
              >
                <input
                  v-model="comp.name"
                  :placeholder="ui.tx('Component Name', 'ឈ្មោះសមាសធាតុ')"
                  class="md:col-span-4 px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1C31]"
                />
                <input
                  v-model="comp.role"
                  :placeholder="ui.tx('Layer / Role', 'តួនាទី / ស្រទាប់')"
                  class="md:col-span-3 px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1C31]"
                />
                <input
                  v-model="comp.description"
                  :placeholder="ui.tx('Short description', 'ការពិពណ៌នាខ្លី')"
                  class="md:col-span-4 px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1C31]"
                />
                <button
                  type="button"
                  class="md:col-span-1 p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 flex items-center justify-center cursor-pointer"
                  :aria-label="ui.tx('Remove component', 'លុបសមាសធាតុ')"
                  @click="editingDraft.components.splice(idx, 1)"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <!-- Visual Reference Diagrams -->
            <div class="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div class="flex items-center justify-between">
                <h4 class="text-xs font-extrabold uppercase tracking-wider text-[#0B2A4A] dark:text-sky-300">
                  {{ ui.tx('Reference Architecture Diagrams', 'ដ្យាក្រាមស្ថាបត្យកម្មយោង') }} ({{ editingDraft.diagrams.length }})
                </h4>
                <button
                  type="button"
                  class="px-3 py-1.5 rounded-lg bg-[#0B2A4A] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  @click="addDiagram"
                >
                  <Plus class="w-3.5 h-3.5" />
                  <span>{{ ui.tx('Add Diagram', 'បន្ថែមដ្យាក្រាម') }}</span>
                </button>
              </div>
              <div
                v-for="(diag, dIdx) in editingDraft.diagrams"
                :key="diag.id || dIdx"
                class="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#081728] space-y-3"
              >
                <div class="flex flex-wrap items-center gap-2">
                  <input
                    v-model="diag.title"
                    :placeholder="ui.tx('Diagram Title', 'ចំណងជើងដ្យាក្រាម')"
                    class="flex-1 min-w-[200px] px-3 py-2 text-xs font-bold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1C31]"
                  />
                  <button
                    type="button"
                    class="px-2.5 py-2 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-bold cursor-pointer"
                    @click="diag.nodes.push({ label: 'New Node', sublabel: 'Layer', icon: 'Cpu' })"
                  >
                    {{ ui.tx('+ Node', '+ ចំណុច') }}
                  </button>
                  <button
                    type="button"
                    class="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                    :aria-label="ui.tx('Remove diagram', 'លុបដ្យាក្រាម')"
                    @click="editingDraft.diagrams.splice(dIdx, 1)"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  <div
                    v-for="(node, nIdx) in diag.nodes"
                    :key="nIdx"
                    class="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1C31] flex items-center gap-2"
                  >
                    <div class="flex-1 space-y-1">
                      <input
                        v-model="node.label"
                        :placeholder="ui.tx('Node label', 'ឈ្មោះចំណុច')"
                        class="w-full px-2 py-1 text-xs font-semibold rounded border border-slate-200 dark:border-slate-700"
                      />
                      <input
                        v-model="node.sublabel"
                        :placeholder="ui.tx('Sublabel', 'ព័ត៌មានរង')"
                        class="w-full px-2 py-1 text-[11px] rounded border border-slate-200 dark:border-slate-700"
                      />
                    </div>
                    <button
                      type="button"
                      class="p-1 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                      :aria-label="ui.tx('Remove node', 'លុបចំណុច')"
                      @click="diag.nodes.splice(nIdx, 1)"
                    >
                      <X class="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- EDITOR TAB 4: ASSIGN EXISTING PRODUCTS & VERIFIED BRANDS (ZERO DUPLICATES) -->
          <div v-if="editorTab === 'links'" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <!-- Existing Catalog Products Picker -->
            <div class="space-y-3">
              <div>
                <h4 class="text-xs font-extrabold uppercase tracking-wider text-[#0B2A4A] dark:text-sky-300">
                  {{ ui.tx('Assigned Catalog Products', 'ផលិតផលកាតាឡុកដែលបានភ្ជាប់') }} ({{ editingDraft.assignedPartNumbers.length }} {{ ui.tx('selected', 'បានជ្រើស') }})
                </h4>
                <p class="text-[11px] text-slate-500">
                  {{ ui.tx('Links existing SKUs from the PLANEC product catalog without creating duplicates.', 'ភ្ជាប់ម៉ូដែលផលិតផលដែលមានស្រាប់ពីកាតាឡុក PLANEC ដោយមិនបង្កើតស្ទួន។') }}
                </p>
              </div>
              <input
                v-model="productPickerSearch"
                type="search"
                :placeholder="ui.tx('Search SKU, name, or brand...', 'ស្វែងរកម៉ូដែល ឈ្មោះ ឬម៉ាក...')"
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#081728]"
              />
              <div class="max-h-72 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-800">
                <div
                  v-for="prod in pickerProducts"
                  :key="prod.partNumber"
                  class="px-3 py-2 flex items-center justify-between gap-2 text-xs hover:bg-slate-50 dark:hover:bg-slate-800/50"
                >
                  <label class="flex items-center gap-2 min-w-0 flex-1 cursor-pointer">
                    <input
                      type="checkbox"
                      :checked="editingDraft.assignedPartNumbers.includes(prod.partNumber)"
                      @change="toggleProductAssignment(prod.partNumber)"
                    />
                    <span class="font-mono font-bold text-[#0B2A4A] dark:text-sky-300 shrink-0">{{ prod.partNumber }}</span>
                    <span class="text-slate-600 dark:text-slate-300 truncate">{{ prod.description }}</span>
                  </label>
                  <select
                    v-if="editingDraft.assignedPartNumbers.includes(prod.partNumber) && editingDraft.categories.length > 0"
                    :value="editingDraft.productSubcategoryMap[prod.partNumber] || ''"
                    :aria-label="ui.tx('Assign product to subcategory', 'កំណត់ផលិតផលទៅប្រភេទរង')"
                    class="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1C31] text-[11px] max-w-[140px]"
                    @change="setProductSubcategory(prod.partNumber, $event.target.value)"
                  >
                    <option value="">{{ ui.tx('All / Auto', 'ទាំងអស់ / ស្វ័យប្រវត្តិ') }}</option>
                    <option v-for="c in editingDraft.categories" :key="c.slug" :value="c.slug">
                      {{ c.name }}
                    </option>
                  </select>
                </div>
              </div>
            </div>

            <!-- Existing Verified Brands Picker + Related Solutions -->
            <div class="space-y-5">
              <div class="space-y-2.5">
                <div>
                  <h4 class="text-xs font-extrabold uppercase tracking-wider text-[#0B2A4A] dark:text-sky-300">
                    {{ ui.tx('Assigned Verified Brands', 'ម៉ាកផ្លូវការដែលបានភ្ជាប់') }} ({{ editingDraft.brandNames.length }} {{ ui.tx('selected', 'បានជ្រើស') }})
                  </h4>
                  <p class="text-[11px] text-slate-500">
                    {{ ui.tx('Reuses existing verified brands from the PLANEC Partnership Directory.', 'ប្រើប្រាស់ម៉ាកផ្លូវការដែលមានស្រាប់ពីបញ្ជីដៃគូសហការ PLANEC។') }}
                  </p>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto p-1">
                  <label
                    v-for="partner in catalog.partners"
                    :key="partner.id"
                    class="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-[#081728] flex items-center gap-2 text-xs cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      :checked="editingDraft.brandNames.includes(partner.name)"
                      @change="toggleBrandAssignment(partner.name)"
                    />
                    <span class="font-semibold truncate">{{ partner.name }}</span>
                  </label>
                </div>
              </div>

              <div class="space-y-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <h4 class="text-xs font-extrabold uppercase tracking-wider text-[#0B2A4A] dark:text-sky-300">
                  {{ ui.tx('Related Solutions', 'ដំណោះស្រាយពាក់ព័ន្ធ') }}
                </h4>
                <div class="flex flex-wrap gap-2">
                  <label
                    v-for="other in otherSolutions"
                    :key="other.id"
                    class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center gap-2 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      :checked="editingDraft.relatedSlugs.includes(other.slug)"
                      @change="toggleRelatedSolution(other.slug)"
                    />
                    <span>{{ other.title }}</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <!-- EDITOR TAB 5: APPLICATIONS & TECHNICAL DOCUMENTS -->
          <div v-if="editorTab === 'resources'" class="space-y-6">
            <!-- Technical Documents -->
            <div class="space-y-3">
              <div class="flex items-center justify-between">
                <h4 class="text-xs font-extrabold uppercase tracking-wider text-[#0B2A4A] dark:text-sky-300">
                  {{ ui.tx('Technical Resources & PDFs', 'ឯកសារបច្ចេកទេស និង PDF') }} ({{ editingDraft.documents.length }})
                </h4>
                <button
                  type="button"
                  class="px-3 py-1.5 rounded-lg bg-[#0B2A4A] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  @click="addDocument"
                >
                  <Plus class="w-3.5 h-3.5" />
                  <span>{{ ui.tx('Add PDF Resource', 'បន្ថែមឯកសារ PDF') }}</span>
                </button>
              </div>
              <div
                v-for="(doc, idx) in editingDraft.documents"
                :key="doc.id || idx"
                class="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#081728] grid grid-cols-1 md:grid-cols-12 gap-2 items-center"
              >
                <input
                  v-model="doc.title"
                  :placeholder="ui.tx('Document Title *', 'ចំណងជើងឯកសារ *')"
                  class="md:col-span-4 px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1C31]"
                />
                <select
                  v-model="doc.documentType"
                  class="md:col-span-2 px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1C31]"
                >
                  <option value="Datasheet">{{ ui.tx('Datasheet', 'តារាងលក្ខណៈបច្ចេកទេស') }}</option>
                  <option value="Technical Specification">{{ ui.tx('Technical Specification', 'លក្ខណៈបច្ចេកទេស') }}</option>
                  <option value="Product Catalog">{{ ui.tx('Product Catalog', 'កាតាឡុកផលិតផល') }}</option>
                  <option value="Solution Brochure">{{ ui.tx('Solution Brochure', 'ខិត្តប័ណ្ណដំណោះស្រាយ') }}</option>
                </select>
                <input
                  v-model="doc.brandName"
                  :placeholder="ui.tx('Brand', 'ម៉ាក')"
                  class="md:col-span-2 px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1C31]"
                />
                <input
                  v-model="doc.pdfUrl"
                  placeholder="/assets/documents/file.pdf or https://..."
                  class="md:col-span-3 px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1C31]"
                />
                <button
                  type="button"
                  class="md:col-span-1 p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 flex items-center justify-center cursor-pointer"
                  :aria-label="ui.tx('Remove technical document', 'លុបឯកសារបច្ចេកទេស')"
                  @click="editingDraft.documents.splice(idx, 1)"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <!-- Project Applications -->
            <div class="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div class="flex items-center justify-between">
                <h4 class="text-xs font-extrabold uppercase tracking-wider text-[#0B2A4A] dark:text-sky-300">
                  {{ ui.tx('Applications & Industries', 'កម្មវិធីប្រើប្រាស់ និងវិស័យឧស្សាហកម្ម') }} ({{ editingDraft.applications.length }})
                </h4>
                <button
                  type="button"
                  class="px-3 py-1.5 rounded-lg bg-[#0B2A4A] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  @click="addApplication"
                >
                  <Plus class="w-3.5 h-3.5" />
                  <span>{{ ui.tx('Add Application', 'បន្ថែមកម្មវិធី') }}</span>
                </button>
              </div>
              <div
                v-for="(app, idx) in editingDraft.applications"
                :key="app.id || idx"
                class="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#081728] grid grid-cols-1 md:grid-cols-12 gap-2 items-center"
              >
                <input
                  v-model="app.title"
                  :placeholder="ui.tx('Application Title', 'ចំណងជើងកម្មវិធី')"
                  class="md:col-span-4 px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1C31]"
                />
                <input
                  v-model="app.industry"
                  :placeholder="ui.tx('Industry Label', 'វិស័យឧស្សាហកម្ម')"
                  class="md:col-span-3 px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1C31]"
                />
                <input
                  v-model="app.description"
                  :placeholder="ui.tx('Description', 'ការពិពណ៌នា')"
                  class="md:col-span-4 px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1C31]"
                />
                <button
                  type="button"
                  class="md:col-span-1 p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 flex items-center justify-center cursor-pointer"
                  :aria-label="ui.tx('Remove application', 'លុបកម្មវិធី')"
                  @click="editingDraft.applications.splice(idx, 1)"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          <!-- EDITOR TAB 6: SEO FIELDS -->
          <div v-if="editorTab === 'seo'" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">{{ ui.tx('SEO Title', 'ចំណងជើង SEO') }}</label>
                <input
                  v-model="editingDraft.seoTitle"
                  type="text"
                  class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#081728]"
                  placeholder="Data Center Solutions | Planec Co., Ltd"
                />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">{{ ui.tx('OpenGraph Image URL', 'តំណភ្ជាប់រូបភាព OpenGraph') }}</label>
                <input
                  v-model="editingDraft.seoImage"
                  type="text"
                  class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#081728]"
                />
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">{{ ui.tx('SEO Meta Description', 'ការពិពណ៌នា Meta SEO') }}</label>
              <textarea
                v-model="editingDraft.seoDescription"
                rows="3"
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#081728]"
              />
            </div>

            <!-- Live Search Result Preview -->
            <div class="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#081728] space-y-1">
              <div class="text-[11px] text-slate-500 font-mono">https://planec.com.kh/solutions/{{ slugPreview }}</div>
              <div class="text-sm font-bold text-sky-700 dark:text-sky-400">
                {{ editingDraft.seoTitle || `${editingDraft.title || 'Solution'} | Planec Co., Ltd` }}
              </div>
              <p class="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                {{ editingDraft.seoDescription || editingDraft.shortDescription }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- MODE B: EDIT SECTION 5 SOLUTION PROCESS STEPS -->
    <div
      v-else
      data-testid="admin-process-editor"
      class="admin-surface-card rounded-2xl bg-white dark:bg-[#0B1C31] border border-slate-200 dark:border-slate-800 p-5 space-y-4"
    >
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 class="text-sm font-extrabold text-[#0B2A4A] dark:text-white">
            {{ ui.tx('Edit "Our Solution Process" Steps (Solutions Landing Page — Section 5)', 'កែសម្រួលជំហាន "ដំណើរការដំណោះស្រាយរបស់យើង"') }}
          </h3>
          <p class="text-xs text-slate-500 dark:text-slate-400">
            {{ ui.tx('Update step titles and descriptions shown on the public Solutions landing page.', 'កែសម្រួលចំណងជើង និងការពិពណ៌នាជំហានដែលបង្ហាញលើទំព័រដំណោះស្រាយសាធារណៈ។') }}
          </p>
        </div>
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer"
            @click="addProcessStep"
          >
            {{ ui.tx('+ Add Step', '+ បន្ថែមជំហាន') }}
          </button>
          <button
            type="button"
            data-testid="admin-save-process-btn"
            class="px-4 py-1.5 rounded-lg bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white text-xs font-extrabold cursor-pointer"
            @click="handleSaveProcessSteps"
          >
            {{ ui.tx('Save Process Steps', 'រក្សាទុកជំហានដំណើរការ') }}
          </button>
        </div>
      </div>

      <div class="space-y-3">
        <div
          v-for="(step, idx) in processDraft"
          :key="step.id || idx"
          class="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#081728] space-y-2.5"
        >
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-mono font-extrabold text-sky-700 dark:text-sky-400">
              {{ ui.tx('Step', 'ជំហាន') }} {{ String(idx + 1).padStart(2, '0') }}
            </span>
            <button
              v-if="processDraft.length > 1"
              type="button"
              class="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
              :aria-label="ui.tx('Remove process step', 'លុបជំហានដំណើរការ')"
              @click="processDraft.splice(idx, 1)"
            >
              <Trash2 class="w-3.5 h-3.5" />
            </button>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            <input
              v-model="step.title"
              :placeholder="ui.tx('Step Title (EN) *', 'ចំណងជើងជំហាន (អង់គ្លេស) *')"
              class="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1C31]"
            />
            <input
              v-model="step.titleKh"
              :placeholder="ui.tx('Step Title (KH)', 'ចំណងជើងជំហាន (ខ្មែរ)')"
              class="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1C31]"
            />
          </div>
          <textarea
            v-model="step.description"
            rows="2"
            :placeholder="ui.tx('Step description...', 'ការពិពណ៌នាជំហាន...')"
            class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1C31]"
          />
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { ArrowDown, ArrowUp, ExternalLink, Plus, Trash2, X } from 'lucide-vue-next';
import { useCatalogStore } from '../../stores/catalog.js';
import { useSolutionsStore } from '../../stores/solutions.js';
import { useUiStore } from '../../stores/ui.js';
import { validateProductImageFile } from '../../utils/inventory.js';
import { slugifySolution, validateSolutionPayload } from '../../utils/solutions.js';

const catalog = useCatalogStore();
const solutionsStore = useSolutionsStore();
const ui = useUiStore();

const adminMode = ref('solutions');
const editingDraft = ref(null);
const editorTab = ref('general');
const validationErrors = ref([]);
const productPickerSearch = ref('');

const keyTechText = ref('');
const challengesText = ref('');
const benefitsText = ref('');

const processDraft = ref(solutionsStore.processSteps.map((s) => ({ ...s })));

const EDITOR_TABS = [
  { id: 'general', label: 'General & Hero', kh: 'ទូទៅ និងផ្ទាំងបង្ហាញ' },
  { id: 'subcategories', label: 'Subcategories', kh: 'ប្រភេទរង' },
  { id: 'components', label: 'Components & Diagrams', kh: 'សមាសធាតុ និងដ្យាក្រាម' },
  { id: 'links', label: 'Products & Brands', kh: 'ផលិតផល និងម៉ាក' },
  { id: 'resources', label: 'Documents & Applications', kh: 'ឯកសារ និងកម្មវិធី' },
  { id: 'seo', label: 'SEO', kh: 'SEO' },
];

const slugPreview = computed(() =>
  slugifySolution(editingDraft.value?.slug || editingDraft.value?.title || 'new-solution')
);

const otherSolutions = computed(() => {
  const currentSlug = editingDraft.value?.slug || '';
  return solutionsStore.orderedSolutions.filter((s) => s.slug !== currentSlug);
});

const pickerProducts = computed(() => {
  const q = productPickerSearch.value.trim().toLowerCase();
  const list = q
    ? catalog.products.filter((p) =>
        `${p.partNumber} ${p.description} ${p.brand} ${p.category}`.toLowerCase().includes(q)
      )
    : catalog.products;
  return list.slice(0, 60);
});

function startCreateSolution() {
  validationErrors.value = [];
  editorTab.value = 'general';
  editingDraft.value = {
    id: null,
    title: '',
    titleKh: '',
    slug: '',
    subtitle: '',
    shortDescription: '',
    heroTitle: '',
    heroDescription: '',
    heroImage: '/assets/solutions/solutions-hero.jpg',
    coverImage: '/assets/solutions/solutions-hero.jpg',
    overview: '',
    benefits: [],
    challenges: [],
    keyTechnologies: [],
    categories: [],
    components: [],
    diagrams: [],
    applications: [],
    documents: [],
    assignedPartNumbers: [],
    productSubcategoryMap: {},
    catalogCategories: [],
    brandNames: [],
    relatedSlugs: [],
    seoTitle: '',
    seoDescription: '',
    seoImage: '/assets/solutions/solutions-hero.jpg',
    isPublished: true,
    displayOrder: solutionsStore.orderedSolutions.length + 1,
  };
  keyTechText.value = '';
  challengesText.value = '';
  benefitsText.value = '';
}

function startEditSolution(sol) {
  validationErrors.value = [];
  editorTab.value = 'general';
  editingDraft.value = JSON.parse(JSON.stringify(sol));
  keyTechText.value = (sol.keyTechnologies || []).join('\n');
  challengesText.value = (sol.challenges || []).join('\n');
  benefitsText.value = (sol.benefits || []).join('\n');
}

function cancelEdit() {
  editingDraft.value = null;
  validationErrors.value = [];
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

async function handleCoverImageUpload(event) {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file || !editingDraft.value) return;
  const check = validateProductImageFile(file);
  if (!check.ok) {
    ui.showToast(check.error);
    return;
  }
  const dataUrl = await readFileAsDataUrl(file);
  editingDraft.value.coverImage = dataUrl;
  editingDraft.value.heroImage = dataUrl;
  ui.showToast(ui.tx('Solution banner image updated.', 'បានធ្វើបច្ចុប្បន្នភាពរូបភាពផ្ទាំងដំណោះស្រាយ។'));
}

async function handleSubcategoryImageUpload(event, idx) {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file || !editingDraft.value?.categories?.[idx]) return;
  const check = validateProductImageFile(file);
  if (!check.ok) {
    ui.showToast(check.error);
    return;
  }
  editingDraft.value.categories[idx].imageUrl = await readFileAsDataUrl(file);
}

function addSubcategory() {
  if (!editingDraft.value) return;
  editingDraft.value.categories.push({
    id: `sub-${Date.now()}`,
    slug: '',
    name: '',
    nameKh: '',
    description: '',
    imageUrl: '',
    icon: 'Layers',
    catalogCategories: [],
    keywords: [],
  });
}

function addComponent() {
  if (!editingDraft.value) return;
  editingDraft.value.components.push({
    id: `comp-${Date.now()}`,
    name: '',
    role: '',
    description: '',
    icon: 'Cpu',
  });
}

function addDiagram() {
  if (!editingDraft.value) return;
  editingDraft.value.diagrams.push({
    id: `diag-${Date.now()}`,
    title: 'Reference System Architecture',
    subtitle: '',
    disclaimer: 'Reference system architecture diagram for conceptual planning.',
    nodes: [
      { label: 'Core Node', sublabel: 'Primary Layer', icon: 'Network' },
      { label: 'Distribution', sublabel: 'Switching / Cabling', icon: 'Cable' },
      { label: 'Edge Devices', sublabel: 'Endpoints', icon: 'Monitor' },
    ],
  });
}

function addDocument() {
  if (!editingDraft.value) return;
  editingDraft.value.documents.push({
    id: `doc-${Date.now()}`,
    title: '',
    documentType: 'Datasheet',
    brandName: 'PLANEC',
    pdfUrl: '',
    description: '',
  });
}

function addApplication() {
  if (!editingDraft.value) return;
  editingDraft.value.applications.push({
    id: `app-${Date.now()}`,
    title: '',
    industry: '',
    description: '',
    icon: 'Building2',
  });
}

function toggleProductAssignment(partNumber) {
  if (!editingDraft.value) return;
  const idx = editingDraft.value.assignedPartNumbers.indexOf(partNumber);
  if (idx === -1) {
    editingDraft.value.assignedPartNumbers.push(partNumber);
  } else {
    editingDraft.value.assignedPartNumbers.splice(idx, 1);
    delete editingDraft.value.productSubcategoryMap[partNumber];
  }
}

function setProductSubcategory(partNumber, subSlug) {
  if (!editingDraft.value) return;
  if (!subSlug) {
    delete editingDraft.value.productSubcategoryMap[partNumber];
  } else {
    editingDraft.value.productSubcategoryMap[partNumber] = subSlug;
  }
}

function toggleBrandAssignment(brandName) {
  if (!editingDraft.value) return;
  const idx = editingDraft.value.brandNames.indexOf(brandName);
  if (idx === -1) editingDraft.value.brandNames.push(brandName);
  else editingDraft.value.brandNames.splice(idx, 1);
}

function toggleRelatedSolution(slug) {
  if (!editingDraft.value) return;
  const idx = editingDraft.value.relatedSlugs.indexOf(slug);
  if (idx === -1) editingDraft.value.relatedSlugs.push(slug);
  else editingDraft.value.relatedSlugs.splice(idx, 1);
}

async function handleSaveSolution() {
  if (!editingDraft.value) return;

  const parseLines = (txt) =>
    String(txt || '')
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

  const payload = {
    ...editingDraft.value,
    slug: slugifySolution(editingDraft.value.slug || editingDraft.value.title),
    heroImage: editingDraft.value.heroImage || editingDraft.value.coverImage,
    keyTechnologies: parseLines(keyTechText.value),
    challenges: parseLines(challengesText.value),
    benefits: parseLines(benefitsText.value),
    categories: (editingDraft.value.categories || [])
      .filter((c) => String(c.name || '').trim())
      .map((c, idx) => ({
        ...c,
        slug: slugifySolution(c.slug || c.name),
        displayOrder: idx + 1,
      })),
    components: (editingDraft.value.components || []).filter((c) => String(c.name || '').trim()),
    applications: (editingDraft.value.applications || []).filter((a) => String(a.title || '').trim()),
    documents: (editingDraft.value.documents || []).filter((d) => String(d.title || '').trim()),
  };

  const check = validateSolutionPayload(payload);
  if (!check.valid) {
    validationErrors.value = check.errors;
    editorTab.value = 'general';
    return;
  }

  validationErrors.value = [];
  const saved = await solutionsStore.saveSolution(payload);
  editingDraft.value = null;
  ui.showToast(ui.tx(`Saved solution "${saved.title}".`, `បានរក្សាទុកដំណោះស្រាយ "${saved.title}"។`));
}

async function handleTogglePublish(sol) {
  const updated = await solutionsStore.togglePublish(sol.id);
  if (updated) {
    ui.showToast(
      ui.tx(
        `${updated.title} is now ${updated.isPublished ? 'Published' : 'Unpublished'}.`,
        `${updated.title} ឥឡូវនេះ${updated.isPublished ? 'បានផ្សព្វផ្សាយ' : 'មិនទាន់ផ្សព្វផ្សាយ'}។`
      )
    );
  }
}

async function moveSolutionOrder(id, dir) {
  await solutionsStore.moveOrder(id, dir);
  ui.showToast(ui.tx('Solution display order updated.', 'បានធ្វើបច្ចុប្បន្នភាពលំដាប់បង្ហាញដំណោះស្រាយ។'));
}

async function handleDeleteSolution(sol) {
  await solutionsStore.deleteSolution(sol.id);
  ui.showToast(ui.tx(`Deleted solution "${sol.title}".`, `បានលុបដំណោះស្រាយ "${sol.title}"។`));
}

function addProcessStep() {
  processDraft.value.push({
    id: `step-${Date.now()}`,
    step: processDraft.value.length + 1,
    title: '',
    titleKh: '',
    description: '',
    descriptionKh: '',
  });
}

async function handleSaveProcessSteps() {
  const saved = await solutionsStore.saveProcessSteps(processDraft.value);
  processDraft.value = saved.map((s) => ({ ...s }));
  ui.showToast(ui.tx('Solution Process workflow steps saved.', 'បានរក្សាទុកជំហានដំណើរការដំណោះស្រាយ។'));
}
</script>
