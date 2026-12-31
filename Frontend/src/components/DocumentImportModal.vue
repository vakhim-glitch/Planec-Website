<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="doc-import-modal-title"
      data-testid="document-import-modal"
      @click.self="handleClose"
    >
      <div class="w-full max-w-5xl max-h-[92vh] rounded-2xl bg-white dark:bg-[#0D1E33] border border-slate-200 dark:border-slate-700 shadow-2xl flex flex-col overflow-hidden">
        <!-- Modal Header -->
        <div class="px-5 py-4 bg-[#0B2A4A] text-white flex items-center justify-between gap-3 shrink-0">
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-9 h-9 rounded-xl bg-cyan-400/20 border border-cyan-400/40 text-cyan-300 flex items-center justify-center shrink-0">
              <FileUp class="w-4.5 h-4.5" />
            </div>
            <div class="min-w-0">
              <h2 id="doc-import-modal-title" class="text-sm sm:text-base font-black truncate">
                {{ ui.tx('Import Documents File (.pdf / .xlsx / .csv / .json)', 'នាំចូលឯកសារផលិតផល (.pdf / .xlsx / .csv / .json)') }}
              </h2>
              <p class="text-[11px] text-sky-200/90 truncate">
                {{
                  ui.tx(
                    'Import a PLANEC Documentation Directory PDF (with clickable links), Excel workbook, CSV, or JSON file.',
                    'នាំចូលឯកសារបញ្ជី PDF របស់ PLANEC (ដែលមានតំណភ្ជាប់), Excel (.xlsx), CSV ឬ JSON។'
                  )
                }}
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close document import modal"
            class="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer shrink-0"
            @click="handleClose"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <!-- Modal Body -->
        <div class="p-5 overflow-y-auto space-y-4 flex-1">
          <!-- Template & Export Helper Strip -->
          <div class="p-3.5 rounded-xl bg-sky-50 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/30 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div class="text-xs text-slate-700 dark:text-sky-100 leading-relaxed space-y-1">
              <div class="font-extrabold text-[#0B2A4A] dark:text-cyan-300">
                {{ ui.tx('Supported File Formats & Columns', 'ទម្រង់ឯកសារ និងជួរឈរដែលគាំទ្រ') }}
              </div>
              <p class="text-[11px]">
                {{
                  ui.tx(
                    'Directory PDF (auto-extracts Part Numbers & clickable PDF links) · Excel .xlsx (reads cell URLs & hyperlinks) · CSV / TSV · JSON',
                    'PDF បញ្ជីឯកសារ (ទាញយកលេខកូដ និងតំណ PDF ដោយស្វ័យប្រវត្តិ) · Excel .xlsx · CSV / TSV · JSON'
                  )
                }}
              </p>
            </div>
            <div class="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                data-testid="doc-import-template-xlsx-btn"
                class="px-3 py-2 rounded-xl border border-sky-300 dark:border-cyan-500/40 bg-white dark:bg-[#09182B] hover:bg-sky-100/70 dark:hover:bg-sky-900/40 text-[#0B2A4A] dark:text-cyan-300 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition"
                @click="$emit('download-template-xlsx')"
              >
                <FileSpreadsheet class="w-3.5 h-3.5" />
                <span>{{ ui.tx('Template (.xlsx)', 'គំរូ (.xlsx)') }}</span>
              </button>
              <button
                type="button"
                data-testid="doc-import-template-csv-btn"
                class="px-3 py-2 rounded-xl border border-sky-300 dark:border-cyan-500/40 bg-white dark:bg-[#09182B] hover:bg-sky-100/70 dark:hover:bg-sky-900/40 text-[#0B2A4A] dark:text-cyan-300 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition"
                @click="$emit('download-template-csv')"
              >
                <FileText class="w-3.5 h-3.5" />
                <span>{{ ui.tx('Template (.csv)', 'គំរូ (.csv)') }}</span>
              </button>
              <button
                type="button"
                data-testid="doc-import-export-current-btn"
                class="px-3 py-2 rounded-xl bg-[#0B2A4A] hover:bg-[#143d6b] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition"
                @click="$emit('export-current-xlsx')"
              >
                <Download class="w-3.5 h-3.5 text-cyan-400" />
                <span>{{ ui.tx('Export Current (.xlsx)', 'ទាញយកតារាងបច្ចុប្បន្ន (.xlsx)') }}</span>
              </button>
            </div>
          </div>

          <!-- Drag & Drop Upload Zone -->
          <div
            class="rounded-2xl border-2 border-dashed p-5 text-center transition"
            :class="
              isDragging
                ? 'border-cyan-400 bg-cyan-50/70 dark:bg-cyan-500/10'
                : 'border-slate-300 dark:border-slate-600 bg-slate-50/70 dark:bg-[#09182B]'
            "
            @dragover.prevent="isDragging = true"
            @dragleave.prevent="isDragging = false"
            @drop.prevent="onFileDrop"
          >
            <input
              ref="fileInputRef"
              type="file"
              accept=".pdf,.xlsx,.csv,.tsv,.json"
              data-testid="doc-import-file-input"
              class="sr-only"
              @change="onFileSelected"
            />

            <div class="flex flex-col items-center gap-2">
              <div class="w-11 h-11 rounded-2xl bg-sky-100 dark:bg-sky-500/20 text-sky-600 dark:text-cyan-300 flex items-center justify-center">
                <FileUp class="w-5 h-5" />
              </div>
              <div v-if="selectedFileName" class="text-xs font-extrabold text-[#0B2A4A] dark:text-white flex items-center gap-2">
                <span>{{ selectedFileName }}</span>
                <span
                  v-if="detectedFormat"
                  class="px-1.5 py-0.5 rounded bg-sky-100 dark:bg-sky-500/20 text-sky-700 dark:text-cyan-300 text-[10px] font-black uppercase"
                >
                  {{ detectedFormat }}
                </span>
              </div>
              <div v-else class="text-xs font-bold text-slate-700 dark:text-slate-200">
                {{
                  ui.tx(
                    'Drop your Documents Directory file (.pdf, .xlsx, .csv, or .json) here, or click to browse',
                    'ទម្លាក់ឯកសារបញ្ជី (.pdf, .xlsx, .csv ឬ .json) នៅទីនេះ ឬចុចដើម្បីជ្រើសរើស'
                  )
                }}
              </div>
              <div class="text-[11px] text-slate-500 dark:text-slate-400">
                {{
                  ui.tx(
                    'Matches existing SKUs automatically to update/attach PDF links, and adds new SKUs cleanly.',
                    'ផ្គូផ្គងលេខកូដ SKU មានស្រាប់ដោយស្វ័យប្រវត្តិដើម្បីធ្វើបច្ចុប្បន្នភាពតំណ PDF និងបន្ថែម SKU ថ្មី។'
                  )
                }}
              </div>
              <div class="pt-1 flex items-center gap-2">
                <button
                  type="button"
                  data-testid="doc-import-browse-btn"
                  :disabled="parsing"
                  class="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:to-[#0891b2] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-60"
                  @click="triggerFilePicker"
                >
                  <Upload class="w-3.5 h-3.5" />
                  <span>
                    {{
                      parsing
                        ? ui.tx('Parsing Documents File...', 'កំពុងអានឯកសារ...')
                        : selectedFileName
                          ? ui.tx('Choose Different File', 'ជ្រើសឯកសារផ្សេង')
                          : ui.tx('Select Documents File', 'ជ្រើសឯកសារបញ្ជី')
                    }}
                  </span>
                </button>
                <button
                  v-if="plan || parseError"
                  type="button"
                  class="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  @click="resetState"
                >
                  {{ ui.tx('Clear', 'សម្អាត') }}
                </button>
              </div>
            </div>
          </div>

          <!-- Parse Error Banner -->
          <div
            v-if="parseError"
            data-testid="doc-import-error"
            role="alert"
            class="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/40 text-rose-700 dark:text-rose-200 text-xs font-semibold flex items-start gap-2.5"
          >
            <AlertCircle class="w-4 h-4 shrink-0 mt-0.5" />
            <span>{{ parseError }}</span>
          </div>

          <!-- Parsed Import Preview -->
          <template v-if="plan">
            <!-- KPI Summary Strip -->
            <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5" data-testid="doc-import-summary">
              <div class="p-3 rounded-xl bg-slate-50 dark:bg-[#09182B] border border-slate-200 dark:border-slate-700">
                <div class="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                  {{ ui.tx('Parsed Rows', 'សរុបដែលអានបាន') }}
                </div>
                <div class="text-lg font-black font-mono text-slate-900 dark:text-white mt-0.5" data-testid="doc-import-total-count">
                  {{ plan.summary.totalCount }}
                </div>
              </div>
              <div class="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/35">
                <div class="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                  {{ ui.tx('New Entries', 'បន្ថែមថ្មី') }}
                </div>
                <div class="text-lg font-black font-mono text-emerald-800 dark:text-emerald-200 mt-0.5" data-testid="doc-import-new-count">
                  {{ plan.summary.newCount }}
                </div>
              </div>
              <div class="p-3 rounded-xl bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-500/35">
                <div class="text-[10px] font-bold uppercase text-sky-700 dark:text-cyan-300">
                  {{ ui.tx('To Update', 'ត្រូវធ្វើបច្ចុប្បន្នភាព') }}
                </div>
                <div class="text-lg font-black font-mono text-[#0B2A4A] dark:text-white mt-0.5" data-testid="doc-import-update-count">
                  {{ plan.summary.updateCount }}
                </div>
              </div>
              <div class="p-3 rounded-xl bg-slate-50 dark:bg-[#09182B] border border-slate-200 dark:border-slate-700">
                <div class="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                  {{ ui.tx('PDFs Linked', 'មានតំណ PDF') }}
                </div>
                <div class="text-lg font-black font-mono text-sky-700 dark:text-cyan-300 mt-0.5" data-testid="doc-import-linked-count">
                  {{ plan.summary.linkedCount }}
                </div>
              </div>
              <div class="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/35">
                <div class="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-300">
                  {{ ui.tx('Missing PDF', 'គ្មាន PDF') }}
                </div>
                <div class="text-lg font-black font-mono text-amber-800 dark:text-amber-200 mt-0.5">
                  {{ plan.summary.missingUrlCount }}
                </div>
              </div>
              <div
                class="p-3 rounded-xl border"
                :class="
                  plan.summary.invalidCount > 0
                    ? 'bg-rose-50 dark:bg-rose-500/15 border-rose-200 dark:border-rose-500/35'
                    : 'bg-slate-50 dark:bg-[#09182B] border-slate-200 dark:border-slate-700'
                "
              >
                <div class="text-[10px] font-bold uppercase text-slate-600 dark:text-slate-300">
                  {{ ui.tx('Issues', 'កំហុស') }}
                </div>
                <div
                  class="text-lg font-black font-mono mt-0.5"
                  :class="plan.summary.invalidCount > 0 ? 'text-rose-700 dark:text-rose-300' : 'text-slate-900 dark:text-white'"
                >
                  {{ plan.summary.invalidCount }}
                </div>
              </div>
            </div>

            <!-- Optional Catalog Sync Toggle -->
            <div
              v-if="plan.summary.missingInCatalogCount > 0"
              class="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/35 flex items-start gap-3"
            >
              <input
                id="doc-import-sync-catalog"
                v-model="syncCatalog"
                type="checkbox"
                data-testid="doc-import-sync-catalog-checkbox"
                class="mt-0.5 w-4 h-4 rounded border-amber-400 text-sky-600 focus:ring-sky-500 cursor-pointer"
              />
              <label for="doc-import-sync-catalog" class="text-xs text-amber-950 dark:text-amber-100 cursor-pointer leading-relaxed">
                <span class="font-extrabold">
                  {{
                    ui.tx(
                      `Also add ${plan.summary.missingInCatalogCount} missing Part Number(s) to the Shop & Product Catalog (as "Wait for Update")`,
                      `បន្ថែមលេខកូដផលិតផលថ្មីចំនួន ${plan.summary.missingInCatalogCount} ទៅក្នុងហាងទំនិញ និងកាតាឡុក (ជាស្ថានភាព "រង់ចាំការធ្វើបច្ចុប្បន្នភាព")`
                    )
                  }}
                </span>
                <span class="block text-[11px] text-amber-800 dark:text-amber-200/80 mt-0.5">
                  {{
                    ui.tx(
                      'New SKUs will appear on the Shop page with "Wait for Update" pricing until official prices are entered.',
                      'ផលិតផលថ្មីនឹងបង្ហាញលើទំព័រហាងទំនិញជាមួយស្លាក "រង់ចាំការធ្វើបច្ចុប្បន្នភាព" រហូតដល់តម្លៃផ្លូវការត្រូវបានកំណត់។'
                    )
                  }}
                </span>
              </label>
            </div>

            <!-- Filter Tabs & Preview Table -->
            <div class="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
              <div class="px-3.5 py-2.5 bg-slate-100 dark:bg-[#123252] border-b border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
                <div class="flex flex-wrap items-center gap-1.5">
                  <button
                    v-for="tab in previewTabs"
                    :key="tab.id"
                    type="button"
                    class="px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer"
                    :class="
                      activeTab === tab.id
                        ? 'bg-[#0B2A4A] dark:bg-sky-500 text-white'
                        : 'bg-white dark:bg-[#09182B] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                    "
                    @click="activeTab = tab.id"
                  >
                    {{ tab.label }} ({{ tab.count }})
                  </button>
                </div>
                <input
                  v-model="previewSearch"
                  type="search"
                  :placeholder="ui.tx('Filter preview...', 'ស្វែងរកក្នុងតារាង...')"
                  class="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09182B] text-xs text-slate-900 dark:text-white w-44 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div class="overflow-x-auto max-h-72 overflow-y-auto">
                <table class="w-full text-xs text-left" data-testid="doc-import-preview-table">
                  <thead class="bg-slate-50 dark:bg-[#0f2944] text-[10px] font-extrabold uppercase text-slate-600 dark:text-slate-200 sticky top-0 z-10">
                    <tr>
                      <th class="px-3 py-2 whitespace-nowrap">{{ ui.tx('Action', 'សកម្មភាព') }}</th>
                      <th class="px-3 py-2 whitespace-nowrap">{{ ui.tx('Part Number', 'លេខកូដ SKU') }}</th>
                      <th class="px-3 py-2 whitespace-nowrap">{{ ui.tx('Brand', 'ម៉ាក') }}</th>
                      <th class="px-3 py-2 whitespace-nowrap">{{ ui.tx('Type', 'ប្រភេទ') }}</th>
                      <th class="px-3 py-2">{{ ui.tx('Document Link / Status', 'តំណឯកសារ / ស្ថានភាព') }}</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100 dark:divide-slate-700/80">
                    <tr
                      v-for="row in visiblePreviewRows.slice(0, 120)"
                      :key="`${row.rowNumber}-${row.partNumber}`"
                      class="bg-white dark:bg-[#0D1E33] hover:bg-slate-50 dark:hover:bg-[#152C49]"
                    >
                      <td class="px-3 py-2 whitespace-nowrap align-top">
                        <span
                          class="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-black uppercase"
                          :class="actionBadgeClass(row.action)"
                        >
                          {{ actionLabel(row.action) }}
                        </span>
                      </td>
                      <td class="px-3 py-2 whitespace-nowrap align-top">
                        <div class="font-mono font-extrabold text-[#0B2A4A] dark:text-cyan-300">
                          {{ row.partNumber }}
                        </div>
                        <div v-if="!row.existsInCatalog" class="text-[10px] font-semibold text-amber-600 dark:text-amber-300">
                          {{ ui.tx('Not in Shop yet', 'មិនទាន់មានក្នុងហាង') }}
                        </div>
                      </td>
                      <td class="px-3 py-2 whitespace-nowrap align-top font-semibold text-slate-700 dark:text-slate-200">
                        {{ row.brand }}
                      </td>
                      <td class="px-3 py-2 whitespace-nowrap align-top text-slate-600 dark:text-slate-300">
                        {{ row.documentType }}
                      </td>
                      <td class="px-3 py-2 align-top max-w-[340px]">
                        <div v-if="row.action === 'invalid'" class="text-rose-600 dark:text-rose-300 font-semibold">
                          {{ row.reason }}
                        </div>
                        <template v-else-if="row.pdfUrl">
                          <a
                            :href="row.pdfUrl"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="text-[#0074C8] dark:text-cyan-300 hover:underline font-medium break-all line-clamp-1"
                          >
                            {{ row.pdfUrl }}
                          </a>
                          <div class="text-[10px] text-slate-500 dark:text-slate-400">{{ row.reason }}</div>
                        </template>
                        <div v-else class="italic text-slate-400">
                          {{ ui.tx('No PDF link yet (PDF Not Found)', 'មិនទាន់មានតំណ PDF') }}
                        </div>
                      </td>
                    </tr>
                    <tr v-if="visiblePreviewRows.length === 0">
                      <td colspan="5" class="px-4 py-6 text-center text-slate-500 dark:text-slate-400">
                        {{ ui.tx('No rows match this preview filter.', 'មិនមានជួរទិន្នន័យត្រូវនឹងតម្រងនេះទេ។') }}
                      </td>
                    </tr>
                    <tr v-if="visiblePreviewRows.length > 120">
                      <td colspan="5" class="px-4 py-2 text-center text-[11px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-[#09182B]">
                        {{ ui.tx(`Showing first 120 of ${visiblePreviewRows.length} rows — all valid rows will be imported when you click Apply Import.`, `បង្ហាញ 120 ជួរដំបូងក្នុងចំណោម ${visiblePreviewRows.length} ជួរ — ទិន្នន័យត្រឹមត្រូវទាំងអស់នឹងត្រូវនាំចូល។`) }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </template>
        </div>

        <!-- Modal Footer -->
        <div class="px-5 py-3.5 bg-slate-50 dark:bg-[#09182B] border-t border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div class="text-[11px] text-slate-500 dark:text-slate-400">
            <template v-if="plan">
              {{
                ui.tx(
                  `Ready to import ${applyTargetCount} document row(s) from ${selectedFileName}`,
                  `រួចរាល់សម្រាប់នាំចូលឯកសារចំនួន ${applyTargetCount} ពី ${selectedFileName}`
                )
              }}
            </template>
            <template v-else>
              {{ ui.tx('Supports .pdf (Directory), .xlsx (Excel), .csv, .tsv, and .json', 'គាំទ្រ .pdf, .xlsx, .csv, .tsv និង .json') }}
            </template>
          </div>
          <div class="flex items-center gap-2">
            <button
              type="button"
              class="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              @click="handleClose"
            >
              {{ ui.tx('Cancel', 'បោះបង់') }}
            </button>
            <button
              type="button"
              data-testid="doc-import-apply-btn"
              :disabled="!plan || applyTargetCount === 0 || applying"
              class="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:to-[#0891b2] disabled:opacity-45 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition"
              @click="applyImport"
            >
              <CheckCircle2 class="w-4 h-4" />
              <span>
                {{
                  applying
                    ? ui.tx('Importing Documents...', 'កំពុងនាំចូលឯកសារ...')
                    : ui.tx(`Apply Import (${applyTargetCount} Documents)`, `អនុវត្តការនាំចូល (${applyTargetCount} ឯកសារ)`)
                }}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  FileUp,
  Upload,
  X,
} from 'lucide-vue-next';
import { useUiStore } from '../stores/ui.js';
import { parseDocumentsFile, planDocumentImport } from '../utils/documentFileImport.js';

const props = defineProps({
  open: { type: Boolean, default: false },
  existingDocs: { type: Array, default: () => [] },
  existingProducts: { type: Array, default: () => [] },
  applying: { type: Boolean, default: false },
});

const emit = defineEmits([
  'close',
  'apply',
  'download-template-xlsx',
  'download-template-csv',
  'export-current-xlsx',
]);

const ui = useUiStore();
const fileInputRef = ref(null);
const isDragging = ref(false);
const parsing = ref(false);
const parseError = ref('');
const selectedFileName = ref('');
const detectedFormat = ref('');
const plan = ref(null);
const syncCatalog = ref(true);
const activeTab = ref('all');
const previewSearch = ref('');

const previewTabs = computed(() => {
  if (!plan.value) return [];
  const s = plan.value.summary;
  return [
    { id: 'all', label: ui.tx('All', 'ទាំងអស់'), count: s.totalCount },
    { id: 'changes', label: ui.tx('New & Updated', 'ថ្មី & កែប្រែ'), count: s.newCount + s.updateCount },
    { id: 'missing', label: ui.tx('Missing PDF', 'គ្មាន PDF'), count: s.missingUrlCount },
    { id: 'invalid', label: ui.tx('Issues', 'កំហុស'), count: s.invalidCount },
  ];
});

const visiblePreviewRows = computed(() => {
  if (!plan.value) return [];
  let list = plan.value.rows;
  if (activeTab.value === 'changes') {
    list = list.filter((r) => r.action === 'new' || r.action === 'update');
  } else if (activeTab.value === 'missing') {
    list = list.filter((r) => !r.pdfUrl && r.action !== 'invalid');
  } else if (activeTab.value === 'invalid') {
    list = list.filter((r) => r.action === 'invalid');
  }
  const q = previewSearch.value.trim().toLowerCase();
  if (q) {
    list = list.filter(
      (r) =>
        r.partNumber.toLowerCase().includes(q) ||
        r.brand.toLowerCase().includes(q) ||
        String(r.pdfUrl || '').toLowerCase().includes(q)
    );
  }
  return list;
});

const applyTargetRows = computed(() => {
  if (!plan.value) return [];
  // Import all non-invalid rows that either change documents OR need catalog sync when enabled
  return plan.value.rows.filter((r) => {
    if (r.action === 'invalid') return false;
    if (r.action === 'new' || r.action === 'update') return true;
    if (r.action === 'missing-url' && !r.previousUrl) return true;
    if (syncCatalog.value && !r.existsInCatalog) return true;
    return false;
  });
});

const applyTargetCount = computed(() => applyTargetRows.value.length);

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) resetState();
  }
);

function resetState() {
  isDragging.value = false;
  parsing.value = false;
  parseError.value = '';
  selectedFileName.value = '';
  detectedFormat.value = '';
  plan.value = null;
  activeTab.value = 'all';
  previewSearch.value = '';
  if (fileInputRef.value) fileInputRef.value.value = '';
}

function handleClose() {
  if (props.applying) return;
  emit('close');
}

function triggerFilePicker() {
  fileInputRef.value?.click();
}

function onFileDrop(event) {
  isDragging.value = false;
  const file = event.dataTransfer?.files?.[0];
  if (file) processFile(file);
}

function onFileSelected(event) {
  const file = event.target?.files?.[0];
  if (file) processFile(file);
}

async function processFile(file) {
  parsing.value = true;
  parseError.value = '';
  plan.value = null;
  selectedFileName.value = file.name || 'documents-import';
  detectedFormat.value = '';

  try {
    const buffer = await file.arrayBuffer();
    const parsed = await parseDocumentsFile(buffer, file.name);
    detectedFormat.value = parsed.format || '';
    plan.value = planDocumentImport(parsed.rows, props.existingDocs, props.existingProducts);
  } catch (err) {
    parseError.value =
      err?.message ||
      'Unable to parse the selected documents file. Please upload a valid .pdf, .xlsx, .csv, or .json file.';
  } finally {
    parsing.value = false;
  }
}

function actionLabel(action) {
  if (action === 'new') return ui.tx('New', 'ថ្មី');
  if (action === 'update') return ui.tx('Update', 'កែប្រែ');
  if (action === 'missing-url') return ui.tx('No PDF', 'គ្មាន PDF');
  if (action === 'invalid') return ui.tx('Invalid', 'មិនត្រឹមត្រូវ');
  return ui.tx('Same', 'ដូចដើម');
}

function actionBadgeClass(action) {
  if (action === 'new') {
    return 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300';
  }
  if (action === 'update') {
    return 'bg-sky-100 dark:bg-sky-500/20 text-sky-700 dark:text-cyan-300';
  }
  if (action === 'missing-url') {
    return 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300';
  }
  if (action === 'invalid') {
    return 'bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300';
  }
  return 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300';
}

function applyImport() {
  if (!plan.value || applyTargetCount.value === 0 || props.applying) return;
  emit('apply', {
    rows: applyTargetRows.value,
    syncCatalog: syncCatalog.value,
    fileName: selectedFileName.value,
  });
}
</script>
