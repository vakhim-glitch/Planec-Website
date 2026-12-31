<template>
  <div
    v-if="doc"
    class="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-xs"
    role="dialog"
    aria-modal="true"
    :aria-label="`${ui.tx('PDF Preview', 'មើល PDF ជាមុន')}: ${doc.title}`"
    @click="ui.closePdfDocument()"
  >
    <div
      ref="containerRef"
      class="bg-white border border-slate-200 shadow-2xl flex flex-col overflow-hidden transition-all"
      :class="
        isFullscreen || isExpanded
          ? 'w-full h-full rounded-none sm:rounded-xl'
          : 'w-full max-w-6xl h-[90vh] rounded-2xl'
      "
      @click.stop
    >
      <!-- Top Title Bar -->
      <div class="px-4 sm:px-6 py-3 bg-[#0B2A4A] text-white flex items-center justify-between gap-3 shrink-0">
        <div class="flex items-center gap-3 min-w-0">
          <div class="w-9 h-9 rounded-lg bg-gradient-to-br from-[#0284c7] to-[#06b6d4] text-white flex items-center justify-center shrink-0">
            <FileText class="w-4 h-4" />
          </div>
          <div class="min-w-0">
            <h3 class="text-sm font-bold text-white truncate">{{ doc.title }}</h3>
            <p class="text-[11px] text-slate-300 truncate font-mono tabular-nums">
              {{ doc.brand || doc.brand_id || 'PLANEC' }} ·
              {{ translateDocumentType(doc.fileType || doc.document_type || 'PDF', ui.language) }}
              <template v-if="formattedSize"> · {{ formattedSize }}</template>
              <template v-if="doc.version"> · {{ doc.version }}</template>
            </p>
          </div>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <a
            v-if="doc.source_url && String(doc.source_url).startsWith('http')"
            :href="doc.source_url"
            target="_blank"
            rel="noopener noreferrer"
            class="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold transition-colors"
            :title="doc.source_url"
          >
            <ExternalLink class="w-3.5 h-3.5" />
            <span>{{ ui.tx('Official Source', 'ប្រភពផ្លូវការ') }}</span>
          </a>
          <button
            type="button"
            class="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            :aria-label="ui.tx('Close PDF preview', 'បិទការមើល PDF')"
            @click="ui.closePdfDocument()"
          >
            <X class="w-5 h-5" />
          </button>
        </div>
      </div>

      <!-- Viewer Controls Toolbar -->
      <div class="px-4 py-2.5 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0 text-xs">
        <div class="flex items-center gap-1.5">
          <button
            type="button"
            :disabled="!baseFileUrl || page <= 1"
            class="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold disabled:opacity-40 flex items-center gap-1 cursor-pointer"
            :title="ui.tx('Previous Page', 'ទំព័រមុន')"
            @click="page = Math.max(1, page - 1)"
          >
            <ChevronLeft class="w-3.5 h-3.5" />
            <span class="hidden sm:inline">{{ ui.tx('Prev', 'មុន') }}</span>
          </button>
          <div class="flex items-center gap-1 px-2 py-1 bg-white border border-slate-200 rounded-lg">
            <span class="text-[11px] text-slate-500">{{ ui.tx('Page', 'ទំព័រ') }}</span>
            <input
              v-model.number="page"
              type="number"
              min="1"
              class="w-12 text-center font-mono font-bold text-slate-900 focus:outline-none tabular-nums"
              :aria-label="ui.tx('Page number', 'លេខទំព័រ')"
              @change="page = Math.max(1, Number(page) || 1)"
            />
          </div>
          <button
            type="button"
            :disabled="!baseFileUrl"
            class="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold disabled:opacity-40 flex items-center gap-1 cursor-pointer"
            :title="ui.tx('Next Page', 'ទំព័របន្ទាប់')"
            @click="page = page + 1"
          >
            <span class="hidden sm:inline">{{ ui.tx('Next', 'បន្ទាប់') }}</span>
            <ChevronRight class="w-3.5 h-3.5" />
          </button>
        </div>

        <div class="flex items-center gap-1.5 flex-wrap">
          <div class="flex items-center bg-white border border-slate-200 rounded-lg overflow-hidden">
            <button
              type="button"
              :disabled="!baseFileUrl || zoom <= 50"
              class="px-2.5 py-1.5 hover:bg-slate-50 text-slate-700 disabled:opacity-40 cursor-pointer"
              :title="ui.tx('Zoom Out', 'បង្រួម')"
              :aria-label="ui.tx('Zoom out', 'បង្រួម')"
              @click="zoom = Math.max(50, zoom - 25)"
            >
              <ZoomOut class="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              class="px-2.5 py-1.5 text-[11px] font-mono font-bold text-slate-800 border-x border-slate-200 hover:bg-slate-50 tabular-nums cursor-pointer"
              :title="ui.tx('Reset Zoom to 100%', 'កំណត់ទំហំឡើងវិញ 100%')"
              @click="zoom = 100"
            >
              {{ zoom }}%
            </button>
            <button
              type="button"
              :disabled="!baseFileUrl || zoom >= 250"
              class="px-2.5 py-1.5 hover:bg-slate-50 text-slate-700 disabled:opacity-40 cursor-pointer"
              :title="ui.tx('Zoom In', 'ពង្រីក')"
              :aria-label="ui.tx('Zoom in', 'ពង្រីក')"
              @click="zoom = Math.min(250, zoom + 25)"
            >
              <ZoomIn class="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            class="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold flex items-center gap-1.5 cursor-pointer"
            :title="ui.tx('Toggle Full-Screen View', 'បិទបើកអេក្រង់ពេញ')"
            @click="handleToggleFullscreen"
          >
            <Minimize2 v-if="isFullscreen || isExpanded" class="w-3.5 h-3.5" />
            <Maximize2 v-else class="w-3.5 h-3.5" />
            <span class="hidden sm:inline">
              {{
                isFullscreen || isExpanded
                  ? ui.tx('Exit Full Screen', 'ចាកចេញពីអេក្រង់ពេញ')
                  : ui.tx('Full Screen', 'អេក្រង់ពេញ')
              }}
            </span>
          </button>

          <a
            v-if="baseFileUrl"
            :href="downloadUrl"
            :download="doc.original_filename || `${doc.id || 'document'}.pdf`"
            target="_blank"
            rel="noopener noreferrer"
            class="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white font-bold flex items-center gap-1.5 shadow-2xs transition-colors"
          >
            <Download class="w-3.5 h-3.5" />
            <span>{{ ui.tx('Download PDF', 'ទាញយក PDF') }}</span>
          </a>
        </div>
      </div>

      <!-- PDF Canvas -->
      <div class="flex-1 bg-slate-800 relative overflow-hidden">
        <iframe
          v-if="baseFileUrl"
          :key="`${doc.id || doc.title}-${page}-${zoom}`"
          :src="inlineUrl"
          :title="doc.title"
          class="w-full h-full border-0 bg-slate-700"
        />
        <div
          v-else
          class="h-full flex flex-col items-center justify-center p-8 text-center text-white space-y-3"
        >
          <AlertCircle class="w-12 h-12 text-cyan-400" />
          <h4 class="text-base font-bold">{{ ui.tx('Document Not Available', 'ឯកសារមិនទាន់មានទេ') }}</h4>
          <p class="text-xs text-slate-300 max-w-md leading-relaxed">
            {{
              doc.description ||
              ui.tx(
                'No verified manufacturer PDF is currently attached to this record. Please upload an official PDF file in Admin Product Documents.',
                'មិនទាន់មានឯកសារ PDF ផ្លូវការពីរោងចក្រភ្ជាប់ជាមួយកំណត់ត្រានេះទេ។ សូមបង្ហោះឯកសារ PDF ផ្លូវការក្នុងផ្នែក ឯកសារផលិតផល Admin។'
              )
            }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  Maximize2,
  Minimize2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-vue-next';
import { useUiStore } from '../stores/ui.js';
import { documentApi } from '../services/api.js';
import { translateDocumentType } from '../utils/i18n.js';

const ui = useUiStore();
const page = ref(1);
const zoom = ref(100);
const isFullscreen = ref(false);
const isExpanded = ref(false);
const containerRef = ref(null);

const doc = computed(() => ui.activePdfDocument);

const baseFileUrl = computed(() => {
  if (!doc.value) return '';
  if (doc.value.fileUrl || doc.value.file_url) {
    return doc.value.fileUrl || doc.value.file_url;
  }
  if (doc.value.id) {
    return documentApi.fileUrl(doc.value.id);
  }
  return '';
});

const inlineUrl = computed(() => {
  if (!baseFileUrl.value) return '';
  return `${baseFileUrl.value}#page=${page.value}&zoom=${zoom.value}`;
});

const downloadUrl = computed(() => {
  if (!baseFileUrl.value) return '';
  if (baseFileUrl.value.includes('/api/documents/')) {
    return `${baseFileUrl.value}?download=1`;
  }
  return baseFileUrl.value;
});

const formattedSize = computed(() => {
  const bytes = Number(doc.value?.file_size || doc.value?.fileSize || 0);
  if (!bytes || Number.isNaN(bytes)) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
});

watch(doc, (nextDoc) => {
  if (nextDoc) {
    page.value = 1;
    zoom.value = 100;
    isExpanded.value = false;
  }
});

async function handleToggleFullscreen() {
  if (document.fullscreenElement) {
    try {
      await document.exitFullscreen();
    } catch {
      isExpanded.value = !isExpanded.value;
    }
    return;
  }
  if (containerRef.value?.requestFullscreen) {
    try {
      await containerRef.value.requestFullscreen();
    } catch {
      isExpanded.value = !isExpanded.value;
    }
  } else {
    isExpanded.value = !isExpanded.value;
  }
}

function handleFsChange() {
  isFullscreen.value = Boolean(document.fullscreenElement);
}

function handleKeydown(event) {
  if (event.key === 'Escape' && doc.value && !document.fullscreenElement) {
    ui.closePdfDocument();
  }
}

onMounted(() => {
  document.addEventListener('fullscreenchange', handleFsChange);
  window.addEventListener('keydown', handleKeydown);
});

onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', handleFsChange);
  window.removeEventListener('keydown', handleKeydown);
});
</script>
