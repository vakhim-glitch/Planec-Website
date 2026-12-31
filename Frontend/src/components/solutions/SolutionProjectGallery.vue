<template>
  <section id="project-gallery" class="space-y-4">
    <div class="flex items-center justify-between gap-3">
      <div>
        <h2 class="text-xl font-black text-[#03142F] dark:text-white tracking-tight">
          {{ ui.tx('Project Image Gallery', 'វិចិត្រសាលរូបភាពគម្រោង') }}
        </h2>
        <p class="text-xs text-slate-500 dark:text-slate-300 mt-0.5">
          {{ ui.tx('Click any photo to open full-screen inspection view.', 'ចុចលើរូបភាពណាមួយ ដើម្បីមើលពេញអេក្រង់។') }}
        </p>
      </div>
      <span class="text-xs font-bold text-slate-500 dark:text-sky-200/80 tabular-nums">
        {{ activeIndex + 1 }} / {{ safeImages.length }}
      </span>
    </div>

    <!-- Primary Stage -->
    <div
      class="relative rounded-2xl overflow-hidden bg-[#03142F] border border-slate-200 dark:border-[#16D9F5]/25 aspect-[16/9] max-h-[480px] group"
    >
      <img
        :src="currentImage.imageUrl"
        :alt="currentImage.altText || currentImage.caption || projectTitle"
        class="w-full h-full object-cover cursor-zoom-in transition-transform duration-300"
        @click="openLightbox"
      />

      <!-- Caption Overlay -->
      <div
        class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#03142F]/95 via-[#03142F]/70 to-transparent px-5 py-4 flex items-end justify-between gap-4"
      >
        <p class="text-xs sm:text-sm font-semibold text-white">
          {{ currentImage.caption || projectTitle }}
        </p>
        <button
          type="button"
          :aria-label="ui.tx('Open full-screen gallery lightbox', 'បើកមើលរូបភាពពេញអេក្រង់')"
          class="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-bold backdrop-blur-xs transition cursor-pointer"
          @click="openLightbox"
        >
          <Maximize2 class="w-3.5 h-3.5 text-[#16D9F5]" />
          <span>{{ ui.tx('Full Screen', 'ពេញអេក្រង់') }}</span>
        </button>
      </div>

      <!-- Prev / Next Arrows -->
      <button
        v-if="safeImages.length > 1"
        type="button"
        :aria-label="ui.tx('Previous gallery image', 'រូបភាពមុន')"
        class="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#03142F]/80 hover:bg-[#03142F] border border-[#16D9F5]/40 text-white flex items-center justify-center transition cursor-pointer"
        @click="prev"
      >
        <ChevronLeft class="w-5 h-5" />
      </button>
      <button
        v-if="safeImages.length > 1"
        type="button"
        :aria-label="ui.tx('Next gallery image', 'រូបភាពបន្ទាប់')"
        class="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#03142F]/80 hover:bg-[#03142F] border border-[#16D9F5]/40 text-white flex items-center justify-center transition cursor-pointer"
        @click="next"
      >
        <ChevronRight class="w-5 h-5" />
      </button>
    </div>

    <!-- Thumbnails -->
    <div v-if="safeImages.length > 1" class="flex items-center gap-3 overflow-x-auto pb-1">
      <button
        v-for="(img, idx) in safeImages"
        :key="img.id || idx"
        type="button"
        :aria-label="`View image ${idx + 1}: ${img.caption || projectTitle}`"
        class="relative w-24 h-16 rounded-xl overflow-hidden shrink-0 border-2 transition cursor-pointer"
        :class="
          idx === activeIndex
            ? 'border-[#16D9F5] ring-2 ring-[#16D9F5]/30'
            : 'border-transparent opacity-70 hover:opacity-100'
        "
        @click="activeIndex = idx"
      >
        <img
          :src="img.imageUrl"
          :alt="img.altText || img.caption || `Thumbnail ${idx + 1}`"
          loading="lazy"
          class="w-full h-full object-cover"
        />
      </button>
    </div>

    <!-- Full-Screen Lightbox Modal -->
    <Teleport to="body">
      <div
        v-if="lightboxOpen"
        role="dialog"
        aria-modal="true"
        :aria-label="ui.tx('Full-screen project image lightbox', 'ផ្ទាំងមើលរូបភាពពេញអេក្រង់')"
        class="fixed inset-0 z-50 bg-[#020B1C]/95 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8"
        @click.self="closeLightbox"
      >
        <div class="w-full max-w-5xl flex items-center justify-between text-white mb-3">
          <div class="text-xs font-bold text-[#16D9F5] tabular-nums">
            {{
              ui.tx(
                `Image ${activeIndex + 1} of ${safeImages.length}`,
                `រូបភាពទី ${activeIndex + 1} ក្នុងចំណោម ${safeImages.length}`
              )
            }}
          </div>
          <button
            type="button"
            :aria-label="ui.tx('Close lightbox', 'បិទ')"
            class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold cursor-pointer"
            @click="closeLightbox"
          >
            <X class="w-4 h-4" />
            <span>{{ ui.tx('Close', 'បិទ') }}</span>
          </button>
        </div>

        <div class="relative w-full max-w-5xl flex items-center justify-center">
          <button
            v-if="safeImages.length > 1"
            type="button"
            :aria-label="ui.tx('Previous image in lightbox', 'រូបភាពមុន')"
            class="absolute left-2 sm:left-4 z-10 w-11 h-11 rounded-full bg-[#03142F]/90 border border-[#16D9F5]/50 text-white flex items-center justify-center cursor-pointer"
            @click="prev"
          >
            <ChevronLeft class="w-5 h-5" />
          </button>

          <img
            :src="currentImage.imageUrl"
            :alt="currentImage.altText || currentImage.caption || projectTitle"
            class="max-h-[75vh] w-auto max-w-full rounded-xl border border-[#16D9F5]/30 shadow-2xl object-contain"
          />

          <button
            v-if="safeImages.length > 1"
            type="button"
            :aria-label="ui.tx('Next image in lightbox', 'រូបភាពបន្ទាប់')"
            class="absolute right-2 sm:right-4 z-10 w-11 h-11 rounded-full bg-[#03142F]/90 border border-[#16D9F5]/50 text-white flex items-center justify-center cursor-pointer"
            @click="next"
          >
            <ChevronRight class="w-5 h-5" />
          </button>
        </div>

        <p class="mt-4 text-sm text-sky-100 text-center max-w-2xl">
          {{ currentImage.caption || projectTitle }}
        </p>
      </div>
    </Teleport>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-vue-next';
import { useUiStore } from '../../stores/ui.js';

const ui = useUiStore();

const props = defineProps({
  images: { type: Array, default: () => [] },
  fallbackImage: { type: String, default: '/assets/solutions/cctv-surveillance.jpg' },
  projectTitle: { type: String, default: 'Solution Project' },
});

const activeIndex = ref(0);
const lightboxOpen = ref(false);

const safeImages = computed(() => {
  if (Array.isArray(props.images) && props.images.length > 0) return props.images;
  return [{ id: 'fallback', imageUrl: props.fallbackImage, caption: props.projectTitle }];
});

const currentImage = computed(() => safeImages.value[activeIndex.value] || safeImages.value[0]);

function prev() {
  activeIndex.value = (activeIndex.value - 1 + safeImages.value.length) % safeImages.value.length;
}

function next() {
  activeIndex.value = (activeIndex.value + 1) % safeImages.value.length;
}

function openLightbox() {
  lightboxOpen.value = true;
}

function closeLightbox() {
  lightboxOpen.value = false;
}

function handleKeydown(e) {
  if (!lightboxOpen.value) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') prev();
  if (e.key === 'ArrowRight') next();
}

onMounted(() => window.addEventListener('keydown', handleKeydown));
onBeforeUnmount(() => window.removeEventListener('keydown', handleKeydown));
</script>
