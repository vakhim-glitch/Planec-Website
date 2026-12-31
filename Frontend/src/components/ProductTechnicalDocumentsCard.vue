<template>
  <section
    data-testid="product-technical-documents-card"
    aria-labelledby="product-downloads-heading"
    class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4 transition-colors"
  >
    <!-- Card Header -->
    <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
      <div class="flex items-center gap-2.5 min-w-0">
        <div class="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800/70 flex items-center justify-center shrink-0">
          <FileText class="w-4 h-4 text-sky-600 dark:text-sky-400" />
        </div>
        <div class="min-w-0">
          <h2 id="product-downloads-heading" class="text-sm font-extrabold text-[#0B2A4A] dark:text-slate-100 leading-tight">
            {{ ui.tx('Downloads & Technical Documents', 'ទាញយក និងឯកសារបច្ចេកទេស') }}
          </h2>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            {{ ui.tx('Official vendor datasheet, manual & specification sheet', 'ឯកសារបច្ចេកទេស សៀវភៅណែនាំ និងលក្ខណៈសម្បត្តិផ្លូវការ') }}
          </p>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <span
          v-if="hasValidPdf"
          class="px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold"
        >
          {{ docEntry.documentType || 'Datasheet' }} · PDF
        </span>
        <span
          v-else
          class="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 text-[11px] font-semibold italic"
        >
          PDF Not Found
        </span>

        <button
          v-if="auth.isStaff"
          type="button"
          class="px-2.5 py-1 rounded-md bg-sky-50 hover:bg-sky-100 dark:bg-sky-950/60 dark:hover:bg-sky-900/60 border border-sky-200 dark:border-sky-800/70 text-sky-600 dark:text-sky-300 text-[11px] font-bold cursor-pointer inline-flex items-center gap-1 transition-colors"
          @click="toggleStaffEditor"
        >
          <Upload class="w-3 h-3" />
          <span>{{ editorOpen ? 'Close' : hasValidPdf ? 'Edit PDF' : 'Upload PDF' }}</span>
        </button>
      </div>
    </div>

    <!-- Available PDF Row & Action Buttons -->
    <div
      v-if="hasValidPdf"
      class="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5"
    >
      <div class="flex items-start gap-3 min-w-0">
        <div class="w-10 h-10 rounded-xl bg-[#0074C8]/10 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-800/60 flex items-center justify-center shrink-0 mt-0.5">
          <FileText class="w-5 h-5 text-sky-600 dark:text-sky-400" />
        </div>
        <div class="min-w-0">
          <div class="text-sm font-extrabold text-[#0B2A4A] dark:text-slate-100 leading-snug">
            {{ docEntry.title || `${product.partNumber} Technical Datasheet` }}
          </div>
          <div class="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span class="font-mono font-bold text-slate-700 dark:text-slate-200">{{ product.partNumber }}</span>
            <span>·</span>
            <span>{{ docEntry.brand || product.brand }}</span>
            <span>·</span>
            <span>{{ docEntry.documentType || 'Datasheet' }}</span>
          </div>
        </div>
      </div>

      <div class="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
        <a
          :href="docEntry.pdfUrl"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="`Read PDF for ${product.partNumber}`"
          class="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0074C8] hover:bg-[#005fa3] text-white text-xs font-extrabold shadow-xs transition-colors whitespace-nowrap"
        >
          <ExternalLink class="w-3.5 h-3.5 shrink-0" />
          <span>{{ ui.tx('Read PDF', 'អាន PDF') }}</span>
        </a>

        <button
          type="button"
          :aria-label="`Download PDF for ${product.partNumber}`"
          class="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 dark:bg-slate-800 dark:hover:bg-slate-700 border border-sky-200 dark:border-slate-700 text-[#0B2A4A] dark:text-slate-100 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap"
          @click="handleDownload"
        >
          <Download class="w-3.5 h-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
          <span>{{ ui.tx('Download PDF', 'ទាញយក PDF') }}</span>
        </button>
      </div>
    </div>

    <!-- Missing PDF State -->
    <div
      v-else
      class="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div class="flex items-start gap-3">
        <div class="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
          <FileX class="w-4 h-4 text-slate-400 dark:text-slate-500" />
        </div>
        <div>
          <div class="text-xs font-bold italic text-slate-600 dark:text-slate-300">PDF Not Found</div>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
            {{
              ui.tx(
                `No technical datasheet has been uploaded for ${product.partNumber} yet.`,
                `មិនទាន់មានឯកសារ PDF បច្ចេកទេសសម្រាប់ ${product.partNumber} នៅឡើយទេ។`
              )
            }}
          </p>
        </div>
      </div>

      <div class="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
        <RouterLink
          data-testid="request-datasheet-link"
          :to="{
            path: '/contact',
            query: {
              sku: product.partNumber,
              type: 'Technical Information',
              subject: `Datasheet Request: ${product.partNumber}`,
            },
          }"
          class="px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 dark:bg-slate-800 dark:hover:bg-slate-700 border border-sky-200 dark:border-slate-700 text-[#0B2A4A] dark:text-slate-100 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
        >
          <Mail class="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
          <span>{{ ui.tx('Request Datasheet', 'ស្នើសុំឯកសារបច្ចេកទេស') }}</span>
        </RouterLink>

        <button
          v-if="auth.isStaff && !editorOpen"
          type="button"
          class="px-3.5 py-2 rounded-xl bg-[#0074C8] hover:bg-[#005fa3] text-white text-xs font-extrabold cursor-pointer shrink-0 inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
          @click="toggleStaffEditor"
        >
          <Upload class="w-3.5 h-3.5" />
          <span>Attach PDF</span>
        </button>
      </div>
    </div>

    <!-- Inline Admin / Staff Quick Upload & Edit Drawer -->
    <form
      v-if="auth.isStaff && editorOpen"
      class="p-4 rounded-xl bg-sky-50/70 dark:bg-sky-950/35 border border-sky-200 dark:border-sky-800/60 space-y-3"
      @submit.prevent="handleStaffSave"
    >
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-extrabold text-[#0B2A4A] dark:text-slate-100">
          Attach or Update PDF for <span class="font-mono">{{ product.partNumber }}</span>
        </span>
        <div class="inline-flex items-center gap-1.5">
          <button
            type="button"
            class="px-2.5 py-1 rounded-md text-[11px] font-bold border cursor-pointer"
            :class="
              uploadMode === 'file'
                ? 'bg-[#0074C8] text-white border-[#0074C8]'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
            "
            @click="uploadMode = 'file'"
          >
            Upload PDF
          </button>
          <button
            type="button"
            class="px-2.5 py-1 rounded-md text-[11px] font-bold border cursor-pointer"
            :class="
              uploadMode === 'link'
                ? 'bg-[#0074C8] text-white border-[#0074C8]'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
            "
            @click="uploadMode = 'link'"
          >
            Direct Link
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div>
          <label for="pdp-doc-type" class="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">Document Type</label>
          <select
            id="pdp-doc-type"
            v-model="inlineType"
            class="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
          >
            <option v-for="t in DOCUMENT_TYPES" :key="t" :value="t">{{ t }}</option>
          </select>
        </div>

        <div v-if="uploadMode === 'file'" class="sm:col-span-2">
          <label for="pdp-pdf-file" class="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">PDF File (max 15 MB)</label>
          <input
            id="pdp-pdf-file"
            ref="inlineFileRef"
            type="file"
            accept=".pdf,application/pdf"
            class="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 file:mr-2 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-xs file:font-bold file:bg-sky-50 dark:file:bg-slate-800 file:text-[#0B2A4A] dark:file:text-sky-300"
            @change="onInlineFileChange"
          />
        </div>

        <div v-else class="sm:col-span-2">
          <label for="pdp-pdf-url" class="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">Direct PDF URL</label>
          <input
            id="pdp-pdf-url"
            v-model="inlineUrl"
            type="text"
            placeholder="https://vendor.com/datasheet.pdf"
            class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      <div v-if="inlineError" role="alert" class="text-xs font-semibold text-rose-600 dark:text-rose-400">
        {{ inlineError }}
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
        <button
          v-if="hasValidPdf"
          type="button"
          class="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 dark:hover:bg-rose-900/50 border border-rose-200 dark:border-rose-800/70 text-rose-700 dark:text-rose-300 text-xs font-bold cursor-pointer"
          @click="handleStaffDelete"
        >
          Remove PDF
        </button>
        <span v-else />

        <div class="flex items-center gap-2">
          <button
            type="button"
            class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
            @click="editorOpen = false"
          >
            Cancel
          </button>
          <button
            type="submit"
            :disabled="saving"
            class="px-4 py-1.5 rounded-lg bg-[#0B2A4A] hover:bg-[#143d6b] dark:bg-sky-600 dark:hover:bg-sky-500 disabled:opacity-60 text-white text-xs font-extrabold cursor-pointer"
          >
            {{ saving ? 'Saving...' : 'Save PDF' }}
          </button>
        </div>
      </div>
    </form>

    <!-- Reference footer -->
    <div class="pt-1 flex flex-wrap items-center justify-between gap-2 text-xs">
      <span class="text-[11px] text-slate-500 dark:text-slate-400">
        {{ ui.tx('Reference: PLANEC DSRP Price List – June 2026', 'ឯកសារយោង៖ បញ្ជីតម្លៃ DSRP ផ្លូវការ – មិថុនា ២០២៦') }}
      </span>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';
import { Download, ExternalLink, FileText, FileX, Mail, Upload } from 'lucide-vue-next';
import { useAuthStore } from '../stores/auth.js';
import { useDocumentsStore } from '../stores/documents.js';
import { useUiStore } from '../stores/ui.js';
import {
  DOCUMENT_TYPES,
  buildDownloadFilename,
  isSafeDocumentUrl,
  validatePdfFile,
} from '../utils/documents.js';

const props = defineProps({
  product: {
    type: Object,
    required: true,
  },
});

const auth = useAuthStore();
const ui = useUiStore();
const docStore = useDocumentsStore();

const editorOpen = ref(false);
const uploadMode = ref('file'); // 'file' | 'link'
const inlineType = ref('Datasheet');
const inlineUrl = ref('');
const inlineFile = ref(null);
const inlineFileRef = ref(null);
const inlineError = ref('');
const saving = ref(false);

const docEntry = computed(() => docStore.findByPartNumber(props.product?.partNumber));

const hasValidPdf = computed(() =>
  Boolean(docEntry.value?.pdfUrl && isSafeDocumentUrl(docEntry.value.pdfUrl))
);

watch(
  () => props.product?.partNumber,
  () => {
    editorOpen.value = false;
    inlineError.value = '';
    inlineFile.value = null;
  }
);

function toggleStaffEditor() {
  editorOpen.value = !editorOpen.value;
  inlineError.value = '';
  inlineFile.value = null;
  if (editorOpen.value) {
    inlineType.value = docEntry.value?.documentType || 'Datasheet';
    inlineUrl.value =
      docEntry.value?.pdfUrl && !docEntry.value.pdfUrl.startsWith('blob:')
        ? docEntry.value.pdfUrl
        : '';
    uploadMode.value = inlineUrl.value ? 'link' : 'file';
  }
}

function onInlineFileChange(event) {
  inlineError.value = '';
  const f = event.target.files?.[0];
  if (!f) {
    inlineFile.value = null;
    return;
  }
  const check = validatePdfFile(f);
  if (!check.valid) {
    inlineError.value = check.error;
    inlineFile.value = null;
    return;
  }
  inlineFile.value = f;
}

async function handleStaffSave() {
  inlineError.value = '';
  if (uploadMode.value === 'file' && !inlineFile.value) {
    inlineError.value = 'Please choose a PDF file to upload, or switch to Direct Link.';
    return;
  }
  if (uploadMode.value === 'link' && !isSafeDocumentUrl(inlineUrl.value)) {
    inlineError.value = 'Please enter a valid https:// PDF URL or /assets/... path.';
    return;
  }

  saving.value = true;
  try {
    await docStore.saveDocument({
      partNumber: props.product.partNumber,
      brand: props.product.brand,
      documentType: inlineType.value,
      file: uploadMode.value === 'file' ? inlineFile.value : null,
      pdfUrl: uploadMode.value === 'link' ? inlineUrl.value.trim() : '',
      editingId: docEntry.value?.id || null,
    });
    editorOpen.value = false;
    inlineFile.value = null;
    if (inlineFileRef.value) inlineFileRef.value.value = '';
    ui.showToast(`Saved ${inlineType.value} PDF for ${props.product.partNumber}.`);
  } catch (err) {
    inlineError.value = err?.message || 'Unable to save PDF.';
  } finally {
    saving.value = false;
  }
}

async function handleStaffDelete() {
  if (!docEntry.value) return;
  await docStore.deleteDocument(docEntry.value.id);
  editorOpen.value = false;
  ui.showToast(`Removed PDF for ${props.product.partNumber}.`);
}

function handleDownload() {
  if (!hasValidPdf.value) return;
  const targetUrl = docEntry.value.downloadUrl || docEntry.value.pdfUrl;
  if (!isSafeDocumentUrl(targetUrl)) return;

  const link = document.createElement('a');
  link.href = targetUrl;
  link.download = docEntry.value.fileName || buildDownloadFilename(docEntry.value);
  const isLocalOrBlob = targetUrl.startsWith('/') || targetUrl.startsWith('blob:');
  if (!isLocalOrBlob) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

onMounted(() => {
  if (!docStore.syncedWithBackend) {
    docStore.syncFromBackend();
  }
});
</script>
