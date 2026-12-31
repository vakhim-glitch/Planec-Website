<template>
  <section id="project-architecture" class="scroll-mt-24 space-y-4">
    <div>
      <h2 class="text-xl font-black text-[#03142F] dark:text-white tracking-tight">
        {{ ui.tx('System Architecture & Signal Flow', 'ស្ថាបត្យកម្មប្រព័ន្ធ និងលំហូរសញ្ញា') }}
      </h2>
      <p class="text-xs text-slate-500 dark:text-slate-300 mt-0.5">
        {{
          ui.tx(
            'End-to-end engineering topology showing how field devices, switching infrastructure, and control systems interconnect.',
            'ដ្យាក្រាមវិស្វកម្មបង្ហាញពីការតភ្ជាប់រវាងឧបករណ៍ទីតាំង ស្វីតបណ្តាញ និងប្រព័ន្ធគ្រប់គ្រងកណ្តាល។'
          )
        }}
      </p>
    </div>

    <div
      v-for="(diagram, dIdx) in diagrams"
      :key="diagram.id || dIdx"
      class="rounded-2xl overflow-hidden bg-[#03142F] border border-[#16D9F5]/35 text-white shadow-lg"
    >
      <div class="px-5 py-4 border-b border-[#16D9F5]/20 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 class="text-sm sm:text-base font-extrabold text-white">
            {{ diagram.title }}
          </h3>
          <p v-if="diagram.description" class="text-xs text-sky-100/80 mt-0.5">
            {{ diagram.description }}
          </p>
        </div>
        <span
          v-if="diagram.isIllustration !== false"
          class="px-2.5 py-1 rounded-md bg-[#16D9F5]/15 border border-[#16D9F5]/40 text-[#16D9F5] text-[10px] font-extrabold uppercase tracking-wider"
        >
          {{ ui.tx('Reference Illustration', 'រូបភាពគំរូយោង') }}
        </span>
      </div>

      <!-- Mode A: Uploaded Architecture Diagram Image -->
      <div v-if="diagram.diagramType === 'image' && diagram.fileUrl" class="p-5 bg-[#061C3D]">
        <img
          :src="diagram.fileUrl"
          :alt="diagram.title"
          loading="lazy"
          class="w-full max-h-[460px] object-contain rounded-xl border border-[#16D9F5]/20 bg-[#03142F] cursor-zoom-in"
          @click="zoomedDiagram = diagram"
        />
      </div>

      <!-- Mode B: Visual Engineering Node Flow Diagram -->
      <div v-else class="p-6 sm:p-8 bg-gradient-to-br from-[#03142F] via-[#061C3D] to-[#03142F]">
        <div class="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          <template v-for="(node, idx) in diagram.flowNodes || []" :key="idx">
            <div
              class="flex-1 min-w-0 rounded-xl bg-[#03142F]/90 border border-[#16D9F5]/45 p-4 flex lg:flex-col items-center lg:text-center gap-3.5 lg:gap-2.5 shadow-[0_0_20px_rgba(22,217,245,0.12)]"
            >
              <div
                class="w-10 h-10 rounded-lg bg-[#16D9F5]/15 border border-[#16D9F5]/45 flex items-center justify-center shrink-0"
              >
                <component :is="resolveIcon(node.icon)" class="w-5 h-5 text-[#16D9F5]" />
              </div>
              <div class="min-w-0">
                <div class="text-xs sm:text-[13px] font-extrabold text-white leading-snug">
                  {{ node.title }}
                </div>
                <div v-if="node.subtitle" class="text-[11px] text-sky-200/80 mt-0.5 leading-snug">
                  {{ node.subtitle }}
                </div>
              </div>
            </div>

            <!-- Connector Arrow -->
            <div
              v-if="idx < (diagram.flowNodes || []).length - 1"
              class="flex items-center justify-center text-[#16D9F5] shrink-0"
              aria-hidden="true"
            >
              <ArrowRight class="hidden lg:block w-5 h-5" />
              <ArrowDown class="lg:hidden w-4 h-4" />
            </div>
          </template>
        </div>
      </div>
    </div>

    <!-- Full-screen image zoom modal -->
    <Teleport to="body">
      <div
        v-if="zoomedDiagram"
        role="dialog"
        aria-modal="true"
        :aria-label="ui.tx('Expanded system architecture diagram', 'ដ្យាក្រាមស្ថាបត្យកម្មប្រព័ន្ធពេញអេក្រង់')"
        class="fixed inset-0 z-50 bg-[#020B1C]/95 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8"
        @click.self="zoomedDiagram = null"
      >
        <div class="w-full max-w-5xl flex items-center justify-between text-white mb-3">
          <span class="text-sm font-bold">{{ zoomedDiagram.title }}</span>
          <button
            type="button"
            class="px-3.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer"
            @click="zoomedDiagram = null"
          >
            {{ ui.tx('Close', 'បិទ') }}
          </button>
        </div>
        <img
          :src="zoomedDiagram.fileUrl"
          :alt="zoomedDiagram.title"
          class="max-h-[80vh] max-w-full rounded-xl border border-[#16D9F5]/40 object-contain"
        />
      </div>
    </Teleport>
  </section>
</template>

<script setup>
import { ref } from 'vue';
import {
  ArrowRight,
  ArrowDown,
  Camera,
  Network,
  Cable,
  HardDrive,
  Monitor,
  KeyRound,
  Cpu,
  Lock,
  ShieldCheck,
  Flame,
  Bell,
  Volume2,
  Server,
  Zap,
  CheckCircle2,
  Globe,
  Wifi,
  Users,
  FileText,
} from 'lucide-vue-next';
import { useUiStore } from '../../stores/ui.js';

const ui = useUiStore();

defineProps({
  diagrams: { type: Array, default: () => [] },
});

const zoomedDiagram = ref(null);

const ICON_MAP = {
  Camera,
  Network,
  Cable,
  HardDrive,
  Monitor,
  KeyRound,
  Cpu,
  Lock,
  ShieldCheck,
  Flame,
  Bell,
  Volume2,
  Server,
  Zap,
  CheckCircle2,
  Globe,
  Wifi,
  Users,
  FileText,
};

function resolveIcon(name) {
  return ICON_MAP[name] || Cpu;
}
</script>
