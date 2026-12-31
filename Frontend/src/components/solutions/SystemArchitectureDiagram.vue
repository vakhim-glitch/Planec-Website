<template>
  <div
    v-if="diagrams.length > 0"
    data-testid="system-architecture-section"
    class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1C31] p-6 sm:p-8 space-y-6"
  >
    <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
      <div class="space-y-1.5 max-w-2xl">
        <p class="text-xs font-semibold text-sky-700 dark:text-sky-400">
          {{ ui.tx('System Architecture', 'ស្ថាបត្យកម្មប្រព័ន្ធ') }}
        </p>
        <h3 class="text-xl sm:text-2xl font-bold tracking-tight text-[#0B2A4A] dark:text-white">
          {{ activeDiagram.title }}
        </h3>
        <p v-if="activeDiagram.subtitle" class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {{ activeDiagram.subtitle }}
        </p>
      </div>

      <!-- Diagram Selector (when multiple diagrams exist) -->
      <div
        v-if="diagrams.length > 1"
        role="tablist"
        aria-label="Reference system architecture diagrams"
        class="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#071526] border border-slate-200 dark:border-slate-800 self-start"
      >
        <button
          v-for="(diag, idx) in diagrams"
          :key="diag.id || idx"
          type="button"
          role="tab"
          :aria-selected="activeIndex === idx"
          class="px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer"
          :class="
            activeIndex === idx
              ? 'bg-[#0B2A4A] text-white shadow-xs dark:bg-sky-500 dark:text-slate-950'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          "
          @click="activeIndex = idx"
        >
          {{ shortLabel(diag.title) }}
        </button>
      </div>
    </div>

    <!-- Responsive Visual Node Flow -->
    <div
      class="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-[#071526] p-5 sm:p-7"
    >
      <!-- Desktop / Tablet Horizontal Architecture Flow -->
      <ol
        class="hidden md:flex items-stretch justify-between gap-2 lg:gap-3"
        :aria-label="`${activeDiagram.title} flow`"
      >
        <template v-for="(node, idx) in activeDiagram.nodes" :key="`${activeDiagram.id}-d-${idx}`">
          <li
            class="flex-1 min-w-0 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#0E243D] p-4 flex flex-col items-center text-center justify-center gap-2.5 transition-transform duration-200 hover:-translate-y-0.5"
          >
            <div class="flex items-center justify-start w-full">
              <span class="text-[11px] font-mono tabular-nums font-semibold text-slate-400">
                {{ String(idx + 1).padStart(2, '0') }}
              </span>
            </div>
            <div
              class="w-11 h-11 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200/80 dark:border-sky-800/60 text-[#0B2A4A] dark:text-sky-300 flex items-center justify-center"
            >
              <component :is="resolveIcon(node.icon)" class="w-5 h-5" />
            </div>
            <div class="space-y-0.5">
              <div class="text-xs lg:text-[13px] font-bold text-[#0B2A4A] dark:text-white leading-snug">
                {{ node.label }}
              </div>
              <div v-if="node.sublabel" class="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                {{ node.sublabel }}
              </div>
            </div>
          </li>

          <!-- Connector Arrow -->
          <li
            v-if="idx < activeDiagram.nodes.length - 1"
            aria-hidden="true"
            class="flex items-center justify-center shrink-0 text-sky-600 dark:text-sky-400"
          >
            <ArrowRight class="w-4 h-4 lg:w-5 lg:h-5" />
          </li>
        </template>
      </ol>

      <!-- Mobile Vertical Architecture Stepper (Zero Horizontal Overflow) -->
      <ol
        class="md:hidden space-y-2.5"
        :aria-label="`${activeDiagram.title} mobile flow`"
      >
        <template v-for="(node, idx) in activeDiagram.nodes" :key="`${activeDiagram.id}-m-${idx}`">
          <li
            class="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#0E243D] p-3.5 flex items-center gap-3.5"
          >
            <div
              class="w-10 h-10 rounded-lg bg-sky-50 dark:bg-sky-950/60 border border-sky-200/80 dark:border-sky-800/60 text-[#0B2A4A] dark:text-sky-300 flex items-center justify-center shrink-0"
            >
              <component :is="resolveIcon(node.icon)" class="w-5 h-5" />
            </div>
            <div class="min-w-0 flex-1">
              <div class="text-xs font-bold text-[#0B2A4A] dark:text-white">
                {{ String(idx + 1).padStart(2, '0') }}. {{ node.label }}
              </div>
              <div v-if="node.sublabel" class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {{ node.sublabel }}
              </div>
            </div>
          </li>

          <li
            v-if="idx < activeDiagram.nodes.length - 1"
            aria-hidden="true"
            class="flex justify-center text-sky-600 dark:text-sky-400 py-0.5"
          >
            <ArrowDown class="w-4 h-4" />
          </li>
        </template>
      </ol>
    </div>

    <!-- Clear Reference Disclaimer -->
    <p class="text-xs text-slate-500 dark:text-slate-400 flex items-start gap-2">
      <Info class="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
      <span>
        {{
          activeDiagram.disclaimer ||
          ui.tx(
            'Reference system architecture diagram for conceptual planning. Final topology depends on site assessment and project specifications.',
            'ដ្យាក្រាមស្ថាបត្យកម្មប្រព័ន្ធគំរូសម្រាប់ការរៀបចំផែនការប៉ុណ្ណោះ។ រចនាសម្ព័ន្ធចុងក្រោយអាស្រ័យលើការវាយតម្លៃទីតាំងជាក់ស្តែង។'
          )
        }}
      </span>
    </p>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import {
  Activity,
  ArrowDown,
  ArrowRight,
  BellRing,
  Building2,
  Cable,
  Camera,
  Cpu,
  CreditCard,
  Factory,
  Flame,
  Globe,
  HardDrive,
  Info,
  Layers,
  Lock,
  Monitor,
  Network,
  Radio,
  Router,
  Server,
  ShieldCheck,
  Volume2,
  Waypoints,
  Wifi,
  Zap,
} from 'lucide-vue-next';
import { useUiStore } from '../../stores/ui.js';

const props = defineProps({
  diagrams: {
    type: Array,
    default: () => [],
  },
});

const ui = useUiStore();
const activeIndex = ref(0);

watch(
  () => props.diagrams,
  () => {
    activeIndex.value = 0;
  }
);

const activeDiagram = computed(() => props.diagrams[activeIndex.value] || props.diagrams[0] || { nodes: [] });

const ICON_MAP = {
  Activity,
  BellRing,
  Building2,
  Cable,
  Camera,
  Cpu,
  CreditCard,
  Factory,
  Flame,
  Globe,
  HardDrive,
  Layers,
  Lock,
  Monitor,
  Network,
  Radio,
  Router,
  Server,
  ShieldCheck,
  Volume2,
  Waypoints,
  Wifi,
  Zap,
};

function resolveIcon(name) {
  return ICON_MAP[name] || Cpu;
}

function shortLabel(title = '') {
  return String(title)
    .replace(/\s*(Reference\s+)?Architecture$/i, '')
    .replace(/\s*System$/i, '')
    .trim();
}
</script>
