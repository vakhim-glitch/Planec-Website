<template>
  <div data-testid="solution-technical-resources" class="space-y-5">
    <!-- Document Type Filter Tabs -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div
        role="tablist"
        aria-label="Filter technical resources by type"
        class="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#071526] border border-slate-200 dark:border-slate-800"
      >
        <button
          v-for="typeOption in documentTypes"
          :key="typeOption"
          type="button"
          role="tab"
          :aria-selected="activeType === typeOption"
          class="px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer"
          :class="
            activeType === typeOption
              ? 'bg-white dark:bg-[#0E243D] text-[#0B2A4A] dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          "
          @click="activeType = typeOption"
        >
          {{ typeOption }}
        </button>
      </div>

      <span class="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
        {{ filteredDocs.length }} {{ ui.tx('PDF resource(s)', 'ឯកសារ PDF') }}
      </span>
    </div>

    <!-- Resource Cards -->
    <div v-if="filteredDocs.length > 0" class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <article
        v-for="doc in filteredDocs"
        :key="doc.id"
        class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1C31] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition hover:border-sky-400/70"
      >
        <div class="flex items-start gap-3.5 min-w-0">
          <div class="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200/80 dark:border-sky-800/60 text-[#0B2A4A] dark:text-sky-300 flex items-center justify-center shrink-0">
            <FileText class="w-5 h-5" />
          </div>
          <div class="min-w-0 space-y-1">
            <div class="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <span class="font-semibold text-sky-700 dark:text-sky-400">{{ doc.documentType }}</span>
              <span aria-hidden="true">·</span>
              <span>{{ doc.brand }}</span>
              <template v-if="doc.partNumber">
                <span aria-hidden="true">·</span>
                <span class="font-mono">{{ doc.partNumber }}</span>
              </template>
            </div>
            <h4 class="text-sm font-bold text-[#0B2A4A] dark:text-white leading-snug">
              {{ doc.title }}
            </h4>
            <p v-if="doc.description" class="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
              {{ doc.description }}
            </p>
          </div>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            class="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#081728] hover:bg-slate-100 dark:hover:bg-slate-800 text-[#0B2A4A] dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
            @click="previewPdf(doc)"
          >
            <Eye class="w-3.5 h-3.5" />
            <span>{{ ui.tx('Preview', 'មើល') }}</span>
          </button>
          <a
            :href="doc.pdfUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="px-3 py-2 rounded-lg bg-[#0B2A4A] hover:bg-[#143d66] dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 transition whitespace-nowrap"
          >
            <ExternalLink class="w-3.5 h-3.5" />
            <span>{{ ui.tx('Open PDF', 'បើក PDF') }}</span>
          </a>
        </div>
      </article>
    </div>

    <div
      v-else
      class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1C31] p-8 text-center text-xs text-slate-500 dark:text-slate-400"
    >
      {{ ui.tx('No technical documents found for this document type.', 'មិនមានឯកសារបច្ចេកទេសសម្រាប់ប្រភេទនេះទេ។') }}
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import { ExternalLink, Eye, FileText } from 'lucide-vue-next';
import { useUiStore } from '../../stores/ui.js';

const props = defineProps({
  documents: { type: Array, default: () => [] },
});

const ui = useUiStore();
const activeType = ref('All');

const documentTypes = computed(() => {
  const set = new Set(['All']);
  for (const doc of props.documents) {
    if (doc.documentType) set.add(doc.documentType);
  }
  return Array.from(set);
});

const filteredDocs = computed(() => {
  if (activeType.value === 'All') return props.documents;
  return props.documents.filter((d) => d.documentType === activeType.value);
});

function previewPdf(doc) {
  ui.openPdfDocument({
    id: doc.id,
    title: doc.title,
    brand: doc.brand || 'PLANEC',
    fileType: doc.documentType || 'PDF',
    document_type: doc.documentType || 'Datasheet',
    fileUrl: doc.pdfUrl,
    source_url: doc.pdfUrl,
  });
}
</script>
