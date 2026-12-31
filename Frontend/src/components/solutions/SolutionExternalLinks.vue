<template>
  <section id="project-links" class="scroll-mt-24 space-y-4">
    <div>
      <h2 class="text-xl font-black text-[#03142F] dark:text-white tracking-tight">
        {{ ui.tx('External Resources & Applications', 'ធនធាន និងកម្មវិធីខាងក្រៅ') }}
      </h2>
      <p class="text-xs text-slate-500 dark:text-slate-300 mt-0.5">
        {{
          ui.tx(
            'Verified manufacturer portals, companion technical software, YouTube demonstrations, and Facebook updates.',
            'គេហទំព័រផ្លូវការរបស់រោងចក្រ កម្មវិធីបច្ចេកទេស វីដេអូ YouTube និងព័ត៌មានបច្ចុប្បន្នភាពលើ Facebook។'
          )
        }}
      </p>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <a
        v-for="(link, idx) in safeLinks"
        :key="link.id || idx"
        :href="link.url"
        target="_blank"
        rel="noopener noreferrer"
        class="group rounded-2xl bg-white dark:bg-[#061C3D] border border-slate-200 dark:border-[#16D9F5]/25 hover:border-[#16D9F5] p-5 flex flex-col justify-between gap-4 transition-all hover:shadow-md"
      >
        <div class="space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <div
              class="w-9 h-9 rounded-lg bg-[#03142F] border border-[#16D9F5]/40 flex items-center justify-center text-[#16D9F5]"
            >
              <component :is="resolveIcon(link.icon, link.platformType)" class="w-4 h-4" />
            </div>
            <span class="text-[10px] font-extrabold uppercase tracking-wider text-sky-700 dark:text-[#16D9F5]">
              {{ translatePlatformType(link.platformType, ui.language) }}
            </span>
          </div>

          <h3
            class="text-sm font-extrabold text-[#03142F] dark:text-white group-hover:text-sky-600 dark:group-hover:text-[#16D9F5] transition-colors"
          >
            {{ link.title }}
          </h3>
          <p v-if="link.description" class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {{ link.description }}
          </p>
        </div>

        <div class="inline-flex items-center gap-1.5 text-xs font-bold text-[#03142F] dark:text-[#16D9F5]">
          <span>{{ ui.tx('Open Resource', 'បើកធនធាន') }}</span>
          <ExternalLink class="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
        </div>
      </a>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue';
import {
  ExternalLink,
  Globe,
  Monitor,
  Share2,
  ShieldCheck,
  Flame,
  Wrench,
  Youtube,
  AppWindow,
} from 'lucide-vue-next';
import { useUiStore } from '../../stores/ui.js';
import { translatePlatformType } from '../../utils/i18n.js';
import { isSafeHttpUrl } from '../../utils/solutionProjects.js';

const ui = useUiStore();

const props = defineProps({
  links: { type: Array, default: () => [] },
});

// Strict client-side guard: only render validated http:// or https:// external links
const safeLinks = computed(() =>
  (props.links || []).filter((l) => isSafeHttpUrl(l?.url, false))
);

const ICON_MAP = {
  Globe,
  Monitor,
  Share2,
  ShieldCheck,
  Flame,
  Wrench,
  Youtube,
  AppWindow,
  ExternalLink,
};

function resolveIcon(iconName, platformType = '') {
  if (ICON_MAP[iconName]) return ICON_MAP[iconName];
  const lower = String(platformType).toLowerCase();
  if (lower.includes('youtube')) return Youtube;
  if (lower.includes('facebook')) return Share2;
  if (lower.includes('software') || lower.includes('application')) return AppWindow;
  return Globe;
}
</script>
