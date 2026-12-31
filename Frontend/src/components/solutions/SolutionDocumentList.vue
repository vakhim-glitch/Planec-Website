<template>
  <section id="project-documents" class="scroll-mt-24 space-y-4">
    <div>
      <h2 class="text-xl font-black text-[#03142F] dark:text-white tracking-tight">
        {{ ui.tx('Technical Documentation & Downloads', 'ឯកសារបច្ចេកទេស និងការទាញយក') }}
      </h2>
      <p class="text-xs text-slate-500 dark:text-slate-300 mt-0.5">
        {{
          ui.tx(
            'PDF datasheets, brochures, installation guides, system architecture diagrams, and user manuals.',
            'សន្លឹកទិន្នន័យ PDF ខិត្តប័ណ្ណ ការណែនាំការដំឡើង ដ្យាក្រាមប្រព័ន្ធ និងសៀវភៅណែនាំអ្នកប្រើប្រាស់។'
          )
        }}
      </p>
    </div>

    <div
      v-if="documents.length === 0"
      class="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-sm text-slate-500 dark:text-slate-300"
    >
      {{ ui.tx('No technical documents uploaded for this project yet.', 'មិនទាន់មានឯកសារបច្ចេកទេសសម្រាប់គម្រោងនេះនៅឡើយទេ។') }}
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <article
        v-for="(doc, idx) in documents"
        :key="doc.id || idx"
        class="rounded-2xl bg-white dark:bg-[#061C3D] border border-slate-200 dark:border-[#16D9F5]/25 hover:border-[#16D9F5] p-5 flex flex-col justify-between gap-4 transition"
      >
        <div class="flex items-start gap-3.5">
          <div
            class="w-11 h-11 rounded-xl bg-[#03142F] border border-[#16D9F5]/40 flex items-center justify-center shrink-0"
          >
            <FileText class="w-5 h-5 text-[#16D9F5]" />
          </div>
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2 text-[11px] font-bold">
              <span class="text-sky-700 dark:text-[#16D9F5] uppercase tracking-wider">
                {{ translateDocumentType(doc.documentType || 'Technical Documentation', ui.language) }}
              </span>
              <span class="text-slate-400">·</span>
              <span class="text-slate-500 dark:text-slate-300 font-mono">
                {{ formatFileSize(doc.fileSizeBytes) }}
              </span>
            </div>

            <h3 class="mt-1 text-sm font-extrabold text-[#03142F] dark:text-white leading-snug">
              {{ doc.title }}
            </h3>
            <p v-if="doc.description" class="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {{ doc.description }}
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-white/10">
          <button
            type="button"
            class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#03142F] hover:bg-[#08244f] dark:bg-[#16D9F5] dark:hover:bg-[#3ee3fa] text-white dark:text-[#03142F] text-xs font-extrabold transition cursor-pointer"
            @click="previewDoc(doc)"
          >
            <Eye class="w-3.5 h-3.5" />
            <span>{{ ui.tx('Preview PDF', 'មើល PDF') }}</span>
          </button>

          <a
            v-if="isSafeHttpUrl(doc.fileUrl, true)"
            :href="doc.fileUrl"
            :download="doc.fileName || undefined"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-[#16D9F5]/35 text-xs font-bold text-[#03142F] dark:text-sky-100 hover:border-[#16D9F5] transition"
          >
            <Download class="w-3.5 h-3.5 text-[#16D9F5]" />
            <span>{{ ui.tx('Download', 'ទាញយក') }}</span>
          </a>

          <a
            v-if="isSafeHttpUrl(doc.fileUrl, true)"
            :href="doc.fileUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-white/15 text-xs font-bold text-slate-600 dark:text-slate-200 hover:text-[#03142F] dark:hover:text-white transition"
          >
            <ExternalLink class="w-3.5 h-3.5" />
            <span>{{ ui.tx('New Tab', 'ផ្ទាំងថ្មី') }}</span>
          </a>
        </div>
      </article>
    </div>
  </section>
</template>

<script setup>
import { FileText, Eye, Download, ExternalLink } from 'lucide-vue-next';
import { useUiStore } from '../../stores/ui.js';
import { translateDocumentType } from '../../utils/i18n.js';
import { formatFileSize, isSafeHttpUrl } from '../../utils/solutionProjects.js';

const props = defineProps({
  documents: { type: Array, default: () => [] },
  brandName: { type: String, default: 'PLANEC' },
});

const ui = useUiStore();

function previewDoc(doc) {
  ui.openPdfDocument({
    id: doc.id,
    title: doc.title,
    brand: props.brandName || 'PLANEC',
    fileType: doc.documentType || 'Technical Documentation',
    document_type: doc.documentType || 'Technical Documentation',
    fileSize: doc.fileSizeBytes,
    url: doc.fileUrl,
    fileUrl: doc.fileUrl,
    source_url: doc.fileUrl,
    fileName: doc.fileName || `${doc.title}.pdf`,
  });
}
</script>
