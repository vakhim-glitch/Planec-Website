<template>
  <article
    class="group flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-[#061C3D] border border-slate-200 dark:border-[#16D9F5]/25 hover:border-[#16D9F5]/80 shadow-sm hover:shadow-[0_12px_32px_rgba(3,20,47,0.14)] dark:hover:shadow-[0_12px_32px_rgba(22,217,245,0.16)] transition-all duration-300"
  >
    <!-- Project Cover Photo -->
    <RouterLink
      :to="projectUrl"
      class="relative aspect-[16/10] w-full overflow-hidden bg-[#03142F] block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16D9F5]"
    >
      <img
        :src="project.coverImage || '/assets/solutions/cctv-surveillance.jpg'"
        :alt="project.title"
        loading="lazy"
        class="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
      />
      <div
        class="absolute inset-0 bg-gradient-to-t from-[#03142F]/85 via-[#03142F]/15 to-transparent"
      />

      <!-- Top Status Indicator (explicit Demo / Sample vs Published) -->
      <div class="absolute top-3 left-3 flex items-center gap-2">
        <span
          v-if="project.status === 'demo'"
          class="px-2.5 py-0.5 rounded-md bg-[#03142F]/85 border border-[#16D9F5]/50 text-[#16D9F5] text-[10px] font-extrabold uppercase tracking-wider backdrop-blur-xs"
        >
          {{ statusLabel }}
        </span>
        <span
          v-else-if="project.status === 'draft'"
          class="px-2.5 py-0.5 rounded-md bg-sky-500/90 text-white text-[10px] font-black uppercase tracking-wider"
        >
          {{ statusLabel }}
        </span>
        <span
          v-else
          class="px-2.5 py-0.5 rounded-md bg-emerald-600/90 text-white text-[10px] font-extrabold uppercase tracking-wider"
        >
          {{ statusLabel }}
        </span>
        <span
          v-if="project.isFeatured"
          class="px-2 py-0.5 rounded-md bg-gradient-to-r from-[#0284c7] to-[#06b6d4] text-white text-[10px] font-black uppercase tracking-wider"
        >
          {{ ui.tx('Featured', 'ពិសេស') }}
        </span>
      </div>

      <!-- Bottom-left Media Availability Strip -->
      <div class="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-semibold text-sky-100/90">
        <span class="truncate">{{ translatedProject.categoryName }}</span>
        <span class="shrink-0 flex items-center gap-2.5 text-sky-200/90">
          <span v-if="videoCount > 0" class="inline-flex items-center gap-1">
            <PlayCircle class="w-3.5 h-3.5 text-[#16D9F5]" />
            {{ videoCount }}
          </span>
          <span v-if="docCount > 0" class="inline-flex items-center gap-1">
            <FileText class="w-3.5 h-3.5 text-[#16D9F5]" />
            {{ docCount }}
          </span>
        </span>
      </div>
    </RouterLink>

    <!-- Card Body -->
    <div class="p-5 flex-1 flex flex-col">
      <!-- Verified Brand Metadata -->
      <div
        v-if="project.brandName"
        class="text-[11px] font-bold uppercase tracking-wider text-sky-700 dark:text-[#16D9F5] mb-1.5"
      >
        {{ project.brandName }}
      </div>

      <RouterLink :to="projectUrl" class="group/title">
        <h3
          class="text-base font-extrabold text-[#03142F] dark:text-white leading-snug line-clamp-2 group-hover/title:text-sky-600 dark:group-hover/title:text-[#16D9F5] transition-colors"
        >
          {{ translatedProject.title }}
        </h3>
      </RouterLink>

      <p class="mt-2 text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
        {{ translatedProject.shortDescription }}
      </p>

      <!-- Clean Typographic Technology Tags (Zero-Pill Discipline) -->
      <div
        v-if="(project.technologyTags || []).length > 0"
        class="mt-3.5 pt-3 border-t border-slate-100 dark:border-white/10 text-[11px] font-semibold text-slate-500 dark:text-sky-200/80 truncate"
      >
        {{ project.technologyTags.slice(0, 4).join('  ·  ') }}
      </div>

      <!-- Action Row -->
      <div class="mt-4 pt-3 border-t border-slate-100 dark:border-white/10 flex flex-wrap items-center gap-2">
        <RouterLink
          :to="projectUrl"
          class="flex-1 min-w-[120px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#03142F] hover:bg-[#08244f] dark:bg-[#16D9F5] dark:hover:bg-[#3ee3fa] text-white dark:text-[#03142F] text-xs font-extrabold transition"
        >
          <span>{{ ui.tx('View Project', 'មើលគម្រោង') }}</span>
          <ArrowRight class="w-3.5 h-3.5" />
        </RouterLink>

        <RouterLink
          v-if="videoCount > 0"
          :to="`${projectUrl}#project-videos`"
          class="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-[#16D9F5]/35 text-slate-700 dark:text-sky-100 hover:border-[#16D9F5] hover:text-sky-700 dark:hover:text-[#16D9F5] text-xs font-bold transition"
          :title="ui.tx(`Watch demonstration video for ${translatedProject.title}`, `មើលវីដេអូបង្ហាញសម្រាប់ ${translatedProject.title}`)"
        >
          <PlayCircle class="w-3.5 h-3.5 text-[#16D9F5]" />
          <span>{{ ui.tx('Watch Demo', 'មើលវីដេអូ') }}</span>
        </RouterLink>

        <RouterLink
          v-if="docCount > 0"
          :to="`${projectUrl}#project-documents`"
          class="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-[#16D9F5]/35 text-slate-700 dark:text-sky-100 hover:border-[#16D9F5] hover:text-sky-700 dark:hover:text-[#16D9F5] text-xs font-bold transition"
          :title="ui.tx(`View technical documentation for ${translatedProject.title}`, `មើលឯកសារបច្ចេកទេសសម្រាប់ ${translatedProject.title}`)"
        >
          <FileText class="w-3.5 h-3.5 text-[#16D9F5]" />
          <span>{{ ui.tx('Docs', 'ឯកសារ') }}</span>
        </RouterLink>
      </div>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue';
import { ArrowRight, PlayCircle, FileText } from 'lucide-vue-next';
import { useUiStore } from '../../stores/ui.js';
import { translateShowcaseProject, translateProjectStatus } from '../../utils/i18n.js';

const ui = useUiStore();

const props = defineProps({
  project: { type: Object, required: true },
});

const translatedProject = computed(() => translateShowcaseProject(props.project, ui.language));
const statusLabel = computed(() => translateProjectStatus(props.project?.status, ui.language));

const projectUrl = computed(() => `/solutions/projects/${props.project.slug}`);
const videoCount = computed(() =>
  Array.isArray(props.project.videos)
    ? props.project.videos.length
    : Number(props.project.videosCount || 0)
);
const docCount = computed(() =>
  Array.isArray(props.project.documents)
    ? props.project.documents.length
    : Number(props.project.documentsCount || 0)
);
</script>
