<template>
  <section id="project-videos" class="scroll-mt-24 space-y-4">
    <div>
      <h2 class="text-xl font-black text-[#03142F] dark:text-white tracking-tight">
        {{ ui.tx('Demonstration Videos', 'វីដេអូបង្ហាញប្រព័ន្ធ') }}
      </h2>
      <p class="text-xs text-slate-500 dark:text-slate-300 mt-0.5">
        {{
          ui.tx(
            'System walkthroughs, installation demonstrations, and partner technical videos. Videos load on demand for fast page performance.',
            'វីដេអូណែនាំប្រព័ន្ធ ការបង្ហាញការដំឡើង និងវីដេអូបច្ចេកទេសពីដៃគូ។ វីដេអូផ្ទុកនៅពេលចុចមើល ដើម្បីឱ្យទំព័រដំណើរការលឿន។'
          )
        }}
      </p>
    </div>

    <div
      v-if="videos.length === 0"
      class="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-sm text-slate-500 dark:text-slate-300"
    >
      {{
        ui.tx(
          'No demonstration videos have been attached to this solution yet. Contact PLANEC engineering for a live system walkthrough.',
          'មិនទាន់មានវីដេអូបង្ហាញសម្រាប់ដំណោះស្រាយនេះនៅឡើយទេ។ សូមទាក់ទងវិស្វករ PLANEC ដើម្បីទទួលការបង្ហាញផ្ទាល់។'
        )
      }}
    </div>

    <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <!-- Primary Video Stage -->
      <div class="lg:col-span-8 space-y-3">
        <div
          class="relative rounded-2xl overflow-hidden bg-[#03142F] border border-slate-200 dark:border-[#16D9F5]/30 aspect-video"
        >
          <!-- 1. Active Embedded YouTube Player -->
          <iframe
            v-if="isPlaying && currentVideo.platform === 'youtube' && youtubeEmbedUrl"
            :src="`${youtubeEmbedUrl}&autoplay=1`"
            :title="currentVideo.title"
            class="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
          />

          <!-- 2. Uploaded MP4 Native Video Player -->
          <video
            v-else-if="isPlaying && currentVideo.platform === 'mp4'"
            :src="currentVideo.videoUrl"
            :poster="currentThumbnail"
            controls
            playsinline
            class="w-full h-full object-contain bg-black"
          />

          <!-- 3. Active Facebook Embedded Video Plugin (with fallback link below) -->
          <iframe
            v-else-if="isPlaying && currentVideo.platform === 'facebook' && facebookEmbedUrl"
            :src="facebookEmbedUrl"
            :title="currentVideo.title"
            class="w-full h-full border-0 bg-[#03142F]"
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
            allowfullscreen
          />

          <!-- 4. Lazy Thumbnail Preview Card (Default before clicking Play) -->
          <div v-else class="relative w-full h-full group">
            <img
              :src="currentThumbnail"
              :alt="currentVideo.title"
              loading="lazy"
              class="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-[#03142F]/95 via-[#03142F]/45 to-[#03142F]/25" />

            <!-- Platform Badge + Play Action -->
            <div class="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
              <button
                v-if="canEmbedInline"
                type="button"
                :aria-label="`Play video: ${currentVideo.title}`"
                class="w-16 h-16 rounded-full bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white flex items-center justify-center shadow-[0_0_32px_rgba(34,211,238,0.5)] transition-transform hover:scale-105 cursor-pointer"
                @click="isPlaying = true"
              >
                <Play class="w-7 h-7 fill-current ml-0.5" />
              </button>

              <a
                v-else-if="safeExternalUrl"
                :href="safeExternalUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white text-sm font-black shadow-lg transition"
              >
                <ExternalLink class="w-4 h-4" />
                <span>{{ externalCtaLabel }}</span>
              </a>

              <p class="mt-4 text-sm sm:text-base font-extrabold text-white max-w-lg">
                {{ currentVideo.title }}
              </p>
              <span class="mt-1 text-[11px] font-bold uppercase tracking-wider text-[#16D9F5]">
                {{ platformLabel(currentVideo.platform) }}
              </span>
            </div>
          </div>
        </div>

        <!-- Video Caption + Safe External Link Fallback -->
        <div
          class="rounded-xl bg-slate-50 dark:bg-[#061C3D] border border-slate-200 dark:border-[#16D9F5]/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div class="min-w-0">
            <h3 class="text-sm font-extrabold text-[#03142F] dark:text-white">
              {{ currentVideo.title }}
            </h3>
            <p v-if="currentVideo.description" class="text-xs text-slate-600 dark:text-slate-300 mt-1">
              {{ currentVideo.description }}
            </p>
          </div>
          <a
            v-if="safeExternalUrl"
            :href="safeExternalUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-[#16D9F5]/40 text-xs font-bold text-[#03142F] dark:text-[#16D9F5] hover:bg-white dark:hover:bg-[#03142F] transition"
          >
            <ExternalLink class="w-3.5 h-3.5" />
            <span>{{ externalCtaLabel }}</span>
          </a>
        </div>
      </div>

      <!-- Playlist Selector (supports multiple videos per project) -->
      <div class="lg:col-span-4 space-y-2.5">
        <div class="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-sky-200/80">
          {{ ui.tx(`Playlist (${videos.length})`, `បញ្ជីវីដេអូ (${videos.length})`) }}
        </div>
        <button
          v-for="(vid, idx) in videos"
          :key="vid.id || idx"
          type="button"
          class="w-full text-left p-3 rounded-xl border transition flex items-start gap-3 cursor-pointer"
          :class="
            idx === activeIndex
              ? 'bg-[#03142F] text-white border-[#16D9F5] shadow-md'
              : 'bg-white dark:bg-[#061C3D] text-slate-800 dark:text-slate-100 border-slate-200 dark:border-white/10 hover:border-[#16D9F5]/60'
          "
          @click="selectVideo(idx)"
        >
          <div class="w-16 h-11 rounded-lg overflow-hidden bg-slate-900 shrink-0 relative">
            <img
              :src="vid.thumbnailUrl || fallbackThumbnail"
              :alt="vid.title"
              loading="lazy"
              class="w-full h-full object-cover opacity-85"
            />
            <span class="absolute inset-0 flex items-center justify-center">
              <Play class="w-4 h-4 text-white fill-current drop-shadow" />
            </span>
          </div>
          <div class="min-w-0 flex-1">
            <div class="text-xs font-extrabold line-clamp-2 leading-snug">
              {{ vid.title }}
            </div>
            <div
              class="mt-1 text-[10px] font-bold uppercase tracking-wider"
              :class="idx === activeIndex ? 'text-[#16D9F5]' : 'text-slate-500 dark:text-slate-300'"
            >
              {{ platformLabel(vid.platform) }}
            </div>
          </div>
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed } from 'vue';
import { Play, ExternalLink } from 'lucide-vue-next';
import { useUiStore } from '../../stores/ui.js';
import {
  buildYouTubeEmbedUrl,
  buildYouTubeThumbnailUrl,
  buildFacebookEmbedUrl,
  isSafeHttpUrl,
} from '../../utils/solutionProjects.js';

const ui = useUiStore();

const props = defineProps({
  videos: { type: Array, default: () => [] },
  fallbackThumbnail: { type: String, default: '/assets/solutions/cctv-surveillance.jpg' },
});

const activeIndex = ref(0);
const isPlaying = ref(false);

const currentVideo = computed(() => props.videos[activeIndex.value] || props.videos[0] || {});

const youtubeEmbedUrl = computed(() =>
  currentVideo.value.platform === 'youtube'
    ? buildYouTubeEmbedUrl(currentVideo.value.youtubeVideoId || currentVideo.value.videoUrl)
    : null
);

const facebookEmbedUrl = computed(() =>
  currentVideo.value.platform === 'facebook'
    ? buildFacebookEmbedUrl(currentVideo.value.videoUrl)
    : null
);

const canEmbedInline = computed(() => {
  if (currentVideo.value.platform === 'youtube') return Boolean(youtubeEmbedUrl.value);
  if (currentVideo.value.platform === 'mp4') return isSafeHttpUrl(currentVideo.value.videoUrl, true);
  if (currentVideo.value.platform === 'facebook') return Boolean(facebookEmbedUrl.value);
  return false;
});

const currentThumbnail = computed(() => {
  if (currentVideo.value.thumbnailUrl) return currentVideo.value.thumbnailUrl;
  if (currentVideo.value.platform === 'youtube') {
    return (
      buildYouTubeThumbnailUrl(currentVideo.value.youtubeVideoId || currentVideo.value.videoUrl) ||
      props.fallbackThumbnail
    );
  }
  return props.fallbackThumbnail;
});

const safeExternalUrl = computed(() =>
  isSafeHttpUrl(currentVideo.value.videoUrl, false) ? currentVideo.value.videoUrl : null
);

const externalCtaLabel = computed(() => {
  if (currentVideo.value.platform === 'youtube') return ui.tx('Open on YouTube', 'បើកនៅលើ YouTube');
  if (currentVideo.value.platform === 'facebook') return ui.tx('Open on Facebook', 'បើកនៅលើ Facebook');
  return ui.tx('Watch Video', 'មើលវីដេអូ');
});

function platformLabel(platform) {
  if (platform === 'youtube') return 'YouTube';
  if (platform === 'facebook') return ui.tx('Facebook Video', 'វីដេអូ Facebook');
  if (platform === 'mp4') return ui.tx('Uploaded MP4', 'ឯកសារ MP4');
  return ui.tx('External Video', 'វីដេអូខាងក្រៅ');
}

function selectVideo(idx) {
  activeIndex.value = idx;
  isPlaying.value = false;
}
</script>
