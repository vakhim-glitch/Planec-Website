<template>
  <button
    type="button"
    :aria-label="`Explore ${category.name} solutions`"
    class="group relative w-full text-left overflow-hidden rounded-2xl border transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16D9F5] lg:-skew-x-6 lg:h-[330px] xl:h-[350px] h-[250px] bg-[#061C3D]"
    :class="
      active
        ? 'border-[#16D9F5] shadow-[0_0_32px_rgba(22,217,245,0.45)] -translate-y-1'
        : 'border-[#16D9F5]/45 hover:border-[#16D9F5] shadow-[0_0_20px_rgba(22,217,245,0.18)] hover:shadow-[0_0_34px_rgba(22,217,245,0.42)] hover:-translate-y-1.5'
    "
    @click="$emit('select', category.slug)"
  >
    <!-- Full-bleed background technology photo (counter-skewed slightly wider to avoid corner gaps) -->
    <div class="absolute inset-0 lg:-inset-x-6 lg:skew-x-6 overflow-hidden">
      <img
        :src="category.coverImage"
        :alt="category.name"
        loading="eager"
        class="w-full h-full object-cover object-bottom transition-transform duration-500 ease-out group-hover:scale-105"
      />
      <!-- Deep navy top-to-bottom overlay so icon, title & description are razor-sharp -->
      <div
        class="absolute inset-0 bg-gradient-to-b from-[#03142F]/95 via-[#061C3D]/72 to-[#03142F]/25 group-hover:via-[#061C3D]/60 transition-colors duration-300"
      />
      <!-- Bottom dark-navy scrim + subtle cyan rim so bottom link is always high contrast -->
      <div
        class="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#03142F]/95 via-[#03142F]/55 to-transparent"
      />
    </div>

    <!-- Upright content layer (counter-skewed on lg+) -->
    <div class="relative z-10 h-full flex flex-col items-center text-center px-4 xl:px-5 pt-6 pb-5 lg:skew-x-6">
      <!-- White Technology Icon -->
      <div
        class="w-11 h-11 rounded-xl bg-white/10 border border-[#16D9F5]/40 flex items-center justify-center text-white mb-3 group-hover:bg-[#16D9F5]/20 group-hover:border-[#16D9F5] transition-colors shrink-0"
      >
        <component :is="iconComponent" class="w-6 h-6 text-white" :stroke-width="1.8" />
      </div>

      <!-- Category Title (consistent height keeps descriptions aligned horizontally) -->
      <h3 class="text-[15px] xl:text-base font-extrabold text-white tracking-tight leading-snug min-h-[2.5rem] flex items-center justify-center">
        {{ displayName }}
      </h3>

      <!-- Short Description -->
      <p class="mt-1.5 text-xs text-sky-100/90 leading-relaxed line-clamp-3 max-w-[205px]">
        {{ displayShortDesc }}
      </p>

      <!-- Subtle bottom action hint with crisp dark backdrop -->
      <span
        class="mt-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#03142F]/75 border border-[#16D9F5]/35 text-[11px] font-bold uppercase tracking-wider text-[#16D9F5] backdrop-blur-xs group-hover:bg-[#03142F]/90 group-hover:border-[#16D9F5] transition"
      >
        <span>
          {{ projectCount }}
          {{ ui.tx(projectCount === 1 ? 'Project' : 'Projects', 'គម្រោង') }}
        </span>
        <ArrowRight class="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
      </span>
    </div>
  </button>
</template>

<script setup>
import { computed } from 'vue';
import {
  Camera,
  ShieldCheck,
  Flame,
  Server,
  KeyRound,
  Network,
  Building2,
  Cpu,
  ArrowRight,
} from 'lucide-vue-next';
import { useUiStore } from '../../stores/ui.js';
import {
  translateShowcaseCategory,
  translateShowcaseCategoryShortDesc,
} from '../../utils/i18n.js';

const ui = useUiStore();

const props = defineProps({
  category: { type: Object, required: true },
  projectCount: { type: Number, default: 0 },
  active: { type: Boolean, default: false },
});

defineEmits(['select']);

const ICON_MAP = {
  Camera,
  ShieldCheck,
  KeyRound,
  Flame,
  Server,
  Network,
  Building2,
  Cpu,
};

const iconComponent = computed(() => ICON_MAP[props.category?.icon] || ShieldCheck);
const displayName = computed(() => translateShowcaseCategory(props.category?.name || '', ui.language));
const displayShortDesc = computed(() =>
  translateShowcaseCategoryShortDesc(
    props.category?.slug,
    props.category?.shortDescription || props.category?.description || '',
    ui.language
  )
);
</script>
