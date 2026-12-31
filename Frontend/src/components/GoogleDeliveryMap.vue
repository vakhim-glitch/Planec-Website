<template>
  <div
    data-testid="google-delivery-map-container"
    :data-map-engine="useFallback ? 'osm-fallback' : mapReady ? 'google-maps' : 'loading'"
    class="relative h-56 sm:h-60 w-full rounded-xl overflow-hidden border border-slate-600/80 bg-[#071628]"
  >
    <!-- Live Interactive Google Map Canvas -->
    <div
      v-if="!useFallback"
      ref="mapCanvasRef"
      data-testid="google-map-canvas"
      class="w-full h-full"
    />

    <!-- Fallback OpenStreetMap iframe only if Google Maps cannot initialize -->
    <iframe
      v-else
      :key="fallbackOsmUrl"
      :src="fallbackOsmUrl"
      title="Delivery location fallback map"
      data-testid="cart-osm-fallback-iframe"
      class="w-full h-full border-0 bg-slate-100"
      loading="lazy"
      referrerpolicy="no-referrer-when-downgrade"
    />

    <!-- Loading Indicator -->
    <div
      v-if="!useFallback && !mapReady"
      class="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#071628]/85 text-slate-200 text-xs font-semibold pointer-events-none"
    >
      <div class="w-5 h-5 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin" />
      <span>{{ ui.tx('Loading Google Maps...', 'កំពុងផ្ទុកផែនទី Google Maps...') }}</span>
    </div>

    <!-- Map Type Switcher & Center Control (Google Maps active) -->
    <div
      v-if="!useFallback && mapReady"
      class="absolute top-2.5 left-2.5 z-10 flex items-center gap-1 rounded-lg bg-[#081A2E]/90 border border-slate-600/80 p-0.5 shadow-md backdrop-blur-xs"
    >
      <button
        type="button"
        data-testid="gmap-type-roadmap-btn"
        class="px-2 py-1 rounded-md text-[10.5px] font-bold transition cursor-pointer"
        :class="
          mapType === 'roadmap'
            ? 'bg-sky-500 text-white'
            : 'text-slate-200 hover:bg-white/10'
        "
        @click="setMapType('roadmap')"
      >
        {{ ui.tx('Map', 'ផែនទី') }}
      </button>
      <button
        type="button"
        data-testid="gmap-type-hybrid-btn"
        class="px-2 py-1 rounded-md text-[10.5px] font-bold transition cursor-pointer"
        :class="
          mapType === 'hybrid'
            ? 'bg-sky-500 text-white'
            : 'text-slate-200 hover:bg-white/10'
        "
        @click="setMapType('hybrid')"
      >
        {{ ui.tx('Satellite', 'ផ្កាយរណប') }}
      </button>
    </div>

    <!-- Center Pin Button -->
    <button
      v-if="!useFallback && mapReady"
      type="button"
      :aria-label="ui.tx('Center map on delivery pin', 'កំណត់ចំណុចកណ្តាលផែនទីលើទីតាំងដឹកជញ្ជូន')"
      data-testid="gmap-center-pin-btn"
      class="absolute top-2.5 right-2.5 z-10 px-2.5 py-1 rounded-lg bg-[#081A2E]/90 hover:bg-[#102A47] border border-slate-600/80 text-white text-[10.5px] font-bold shadow-md transition cursor-pointer"
      @click="recenterOnPin"
    >
      {{ ui.tx('Center Pin', 'កណ្តាលម្ជុល') }}
    </button>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import {
  GMP_ATTRIBUTION_ID,
  GMP_DEMO_MAP_ID,
  loadGoogleMapsLibraries,
} from '../utils/googleMapsLoader.js';
import {
  buildOsmEmbedUrl,
  isQuotaExceededError,
  notifyGmpQuotaExceeded,
} from '../utils/deliveryMap.js';
import { useUiStore } from '../stores/ui.js';

const ui = useUiStore();

const props = defineProps({
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  zoom: { type: Number, default: 14 },
});

const emit = defineEmits(['pin-change', 'engine-ready']);

const mapCanvasRef = ref(null);
const mapReady = ref(false);
const useFallback = ref(false);
const mapType = ref('roadmap');

let mapInstance = null;
let markerInstance = null;
let clickListener = null;
let dragListener = null;
let isDestroyed = false;

const fallbackOsmUrl = computed(() => buildOsmEmbedUrl(props.lat, props.lng, props.zoom));

function setMapType(nextType) {
  mapType.value = nextType;
  if (mapInstance && typeof mapInstance.setMapTypeId === 'function') {
    mapInstance.setMapTypeId(nextType);
  }
}

function recenterOnPin() {
  if (!mapInstance) return;
  const target = { lat: Number(props.lat), lng: Number(props.lng) };
  mapInstance.panTo(target);
  if ((mapInstance.getZoom?.() || 13) < 15) {
    mapInstance.setZoom(15);
  }
}

function syncMarkerAndCamera(nextLat, nextLng, nextZoom) {
  const pos = { lat: Number(nextLat), lng: Number(nextLng) };
  if (markerInstance) {
    markerInstance.position = pos;
  }
  if (mapInstance) {
    mapInstance.panTo(pos);
    if (Number.isFinite(Number(nextZoom)) && mapInstance.getZoom?.() !== Number(nextZoom)) {
      mapInstance.setZoom(Number(nextZoom));
    }
  }
}

function handleQuotaEvent() {
  // Keep UI usable even if demo key hits daily quota
  if (!mapReady.value) {
    useFallback.value = true;
  }
}

async function initGoogleMap() {
  if (typeof window === 'undefined' || !mapCanvasRef.value) {
    useFallback.value = true;
    emit('engine-ready', 'osm-fallback');
    return;
  }

  try {
    const libs = await loadGoogleMapsLibraries();
    if (isDestroyed) return;
    if (!libs.ok || !libs.mapsLib?.Map || !libs.markerLib?.AdvancedMarkerElement) {
      useFallback.value = true;
      emit('engine-ready', 'osm-fallback');
      return;
    }

    const { Map } = libs.mapsLib;
    const { AdvancedMarkerElement, PinElement } = libs.markerLib;

    const initialCenter = { lat: Number(props.lat), lng: Number(props.lng) };
    mapInstance = new Map(mapCanvasRef.value, {
      center: initialCenter,
      zoom: Number(props.zoom) || 14,
      mapId: GMP_DEMO_MAP_ID,
      mapTypeId: mapType.value,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
      zoomControl: true,
      gestureHandling: 'greedy',
      internalUsageAttributionIds: [GMP_ATTRIBUTION_ID],
    });

    const pin = new PinElement({
      background: '#0ea5e9',
      borderColor: '#081A2E',
      glyphColor: '#ffffff',
      scale: 1.1,
    });

    markerInstance = new AdvancedMarkerElement({
      map: mapInstance,
      position: initialCenter,
      gmpDraggable: true,
      title: 'PLANEC Delivery Location Pin',
      content: pin,
    });

    clickListener = mapInstance.addListener('click', (event) => {
      const latLng = event?.latLng;
      if (!latLng) return;
      const lat = Math.round(latLng.lat() * 1000000) / 1000000;
      const lng = Math.round(latLng.lng() * 1000000) / 1000000;
      markerInstance.position = { lat, lng };
      mapInstance.panTo({ lat, lng });
      emit('pin-change', {
        lat,
        lng,
        zoom: mapInstance.getZoom?.() || props.zoom,
        source: 'map-click',
      });
    });

    const handleMarkerDragEnd = () => {
      if (!markerInstance || !mapInstance) return;
      const pos = markerInstance.position;
      if (!pos) return;
      const rawLat = typeof pos.lat === 'function' ? pos.lat() : Number(pos.lat);
      const rawLng = typeof pos.lng === 'function' ? pos.lng() : Number(pos.lng);
      if (!Number.isFinite(rawLat) || !Number.isFinite(rawLng)) return;
      const lat = Math.round(rawLat * 1000000) / 1000000;
      const lng = Math.round(rawLng * 1000000) / 1000000;
      mapInstance.panTo({ lat, lng });
      emit('pin-change', {
        lat,
        lng,
        zoom: mapInstance.getZoom?.() || props.zoom,
        source: 'marker-drag',
      });
    };

    if (typeof markerInstance.addEventListener === 'function') {
      markerInstance.addEventListener('gmp-dragend', handleMarkerDragEnd);
      dragListener = {
        remove: () => markerInstance?.removeEventListener?.('gmp-dragend', handleMarkerDragEnd),
      };
    } else if (typeof markerInstance.addListener === 'function') {
      dragListener = markerInstance.addListener('dragend', handleMarkerDragEnd);
    }

    mapReady.value = true;
    emit('engine-ready', 'google-maps');
  } catch (err) {
    if (isQuotaExceededError(err)) {
      notifyGmpQuotaExceeded();
    }
    useFallback.value = true;
    emit('engine-ready', 'osm-fallback');
  }
}

watch(
  () => [props.lat, props.lng, props.zoom],
  ([nextLat, nextLng, nextZoom]) => {
    if (!useFallback.value && mapReady.value) {
      syncMarkerAndCamera(nextLat, nextLng, nextZoom);
    }
  }
);

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('gmp-quota-exceeded', handleQuotaEvent);
  }
  initGoogleMap();
});

onBeforeUnmount(() => {
  isDestroyed = true;
  if (typeof window !== 'undefined') {
    window.removeEventListener('gmp-quota-exceeded', handleQuotaEvent);
  }
  if (clickListener && typeof clickListener.remove === 'function') {
    clickListener.remove();
  }
  if (dragListener && typeof dragListener.remove === 'function') {
    dragListener.remove();
  }
  if (markerInstance) {
    markerInstance.map = null;
    markerInstance = null;
  }
  mapInstance = null;
});
</script>
