<template>
  <div>
    <!-- 4-Banner Corporate Hero Slider -->
    <PageBannerCarousel
      :slides="PAGE_BANNERS.events"
      aria-label="PLANEC Events & Training Banners"
      sr-heading="PLANEC Events"
    />

    <!-- Events Section -->
    <section id="events-grid" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6 scroll-mt-24">
      <!-- Admin & Staff Event Management Bar (Visible ONLY to Admin & Staff) -->
      <div
        v-if="canEditEvents"
        data-testid="staff-events-toolbar"
        class="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-slate-50 border border-slate-200"
      >
        <div class="flex items-center gap-2.5">
          <span class="px-2.5 py-1 rounded-lg bg-[#0B2A4A] text-cyan-300 text-[10px] font-black uppercase tracking-wider">
            {{ translateRole(auth.user?.role, ui.language) }}
          </span>
          <span class="text-xs sm:text-sm font-bold text-[#0B2A4A]">
            {{
              ui.tx(
                'Event Management — Add, edit, or remove events shown to visitors.',
                'ការគ្រប់គ្រងព្រឹត្តិការណ៍ — បន្ថែម កែប្រែ ឬលុបព្រឹត្តិការណ៍ដែលបង្ហាញដល់អ្នកទស្សនា។'
              )
            }}
          </span>
        </div>

        <button
          type="button"
          data-testid="add-event-btn"
          class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white text-xs font-extrabold transition cursor-pointer shadow-[0_4px_14px_rgba(14,165,233,0.3)]"
          @click="openAddModal"
        >
          <Plus class="w-4 h-4" />
          <span>{{ ui.tx('Add Event', 'បន្ថែមព្រឹត្តិការណ៍') }}</span>
        </button>
      </div>

      <!-- Empty State -->
      <div
        v-if="eventsStore.events.length === 0"
        class="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3"
      >
        <Calendar class="w-10 h-10 text-slate-300 mx-auto" />
        <h2 class="text-base font-extrabold text-[#0B2A4A]">
          {{ ui.tx('No Events Available', 'មិនទាន់មានព្រឹត្តិការណ៍នៅឡើយទេ') }}
        </h2>
        <p class="text-xs text-slate-500 max-w-md mx-auto">
          {{
            ui.tx(
              'Upcoming PLANEC workshops, seminars, and product showcases will appear here.',
              'សិក្ខាសាលា និងព្រឹត្តិការណ៍ថ្មីៗរបស់ PLANEC នឹងបង្ហាញនៅទីនេះ។'
            )
          }}
        </p>
        <button
          v-if="canEditEvents"
          type="button"
          class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B2A4A] hover:bg-[#123c66] text-white text-xs font-bold transition cursor-pointer"
          @click="openAddModal"
        >
          <Plus class="w-3.5 h-3.5" />
          <span>{{ ui.tx('Add First Event', 'បន្ថែមព្រឹត្តិការណ៍ដំបូង') }}</span>
        </button>
      </div>

      <!-- Clean User View Event Cards: Image, Date/Time, Location, Title, Information -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <article
          v-for="ev in eventsStore.events"
          :key="ev.id"
          :data-testid="`event-card-${ev.id}`"
          class="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition flex flex-col"
        >
          <!-- 1. Event Image -->
          <button
            type="button"
            class="aspect-[16/10] w-full bg-slate-100 relative overflow-hidden block text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-inset focus:ring-sky-500"
            :aria-label="`${ui.tx('View event details:', 'មើលព័ត៌មានព្រឹត្តិការណ៍៖')} ${displayEvent(ev).title}`"
            @click="openViewModal(ev)"
          >
            <img
              :src="ev.image"
              :alt="displayEvent(ev).title"
              class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </button>

          <!-- Card Body -->
          <div class="p-5 flex-1 flex flex-col justify-between space-y-4">
            <div class="space-y-2.5">
              <!-- 2. Date / Time -->
              <div class="flex items-start gap-2 text-xs font-bold text-slate-600">
                <Calendar class="w-3.5 h-3.5 text-sky-500 shrink-0 mt-0.5" />
                <span>{{ displayEvent(ev).date }}</span>
              </div>

              <!-- 3. Location -->
              <div class="flex items-start gap-2 text-xs font-semibold text-slate-500">
                <MapPin class="w-3.5 h-3.5 text-sky-600 shrink-0 mt-0.5" />
                <span>{{ displayEvent(ev).location }}</span>
              </div>

              <!-- 4. Title -->
              <h2 class="text-base font-extrabold text-[#0B2A4A] leading-snug pt-0.5">
                <button
                  type="button"
                  class="text-left hover:text-sky-600 transition cursor-pointer"
                  @click="openViewModal(ev)"
                >
                  {{ displayEvent(ev).title }}
                </button>
              </h2>

              <!-- 5. Information -->
              <p class="text-xs text-slate-600 leading-relaxed whitespace-pre-line line-clamp-4">
                {{ displayEvent(ev).information }}
              </p>
            </div>

            <!-- Card Footer: Clean Information Link + Admin/Staff Controls -->
            <div class="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <button
                type="button"
                :data-testid="`view-event-btn-${ev.id}`"
                class="inline-flex items-center gap-1 text-xs font-extrabold text-sky-600 hover:text-sky-700 transition cursor-pointer"
                @click="openViewModal(ev)"
              >
                <span>{{ ui.tx('Read Information', 'អានព័ត៌មានលម្អិត') }}</span>
                <ArrowRight class="w-3.5 h-3.5" />
              </button>

              <!-- Admin & Staff Inline Edit / Delete Actions -->
              <div v-if="canEditEvents" class="flex items-center gap-1.5">
                <button
                  type="button"
                  :data-testid="`edit-event-btn-${ev.id}`"
                  :aria-label="`${ui.tx('Edit event', 'កែប្រែព្រឹត្តិការណ៍')} ${displayEvent(ev).title}`"
                  class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-sky-50 text-slate-700 hover:text-sky-700 border border-slate-200 text-[11px] font-bold transition cursor-pointer"
                  @click="openEditModal(ev)"
                >
                  <Pencil class="w-3 h-3" />
                  <span>{{ ui.tx('Edit', 'កែប្រែ') }}</span>
                </button>
                <button
                  type="button"
                  :data-testid="`delete-event-btn-${ev.id}`"
                  :aria-label="`${ui.tx('Delete event', 'លុបព្រឹត្តិការណ៍')} ${displayEvent(ev).title}`"
                  class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold transition cursor-pointer"
                  @click="requestDelete(ev)"
                >
                  <Trash2 class="w-3 h-3" />
                  <span>{{ ui.tx('Delete', 'លុប') }}</span>
                </button>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>

    <!-- Read-Only Event Information Modal (User View: Image, Title, Date/Time, Location, Information ONLY) -->
    <div
      v-if="viewingEvent"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      :aria-label="displayEvent(viewingEvent).title"
      data-testid="event-detail-modal"
      @click.self="closeViewModal"
    >
      <div class="w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <!-- Full Event Image Header -->
        <div class="relative aspect-[16/9] max-h-64 w-full bg-slate-100 shrink-0 overflow-hidden">
          <img
            :src="viewingEvent.image"
            :alt="displayEvent(viewingEvent).title"
            class="w-full h-full object-cover"
          />
          <button
            type="button"
            :aria-label="ui.tx('Close event details', 'បិទព័ត៌មានព្រឹត្តិការណ៍')"
            class="absolute top-3 right-3 p-2 rounded-full bg-slate-950/65 hover:bg-slate-950/85 text-white transition cursor-pointer"
            @click="closeViewModal"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <!-- Event Title, Date/Time, Location, Information -->
        <div class="p-6 overflow-y-auto space-y-4">
          <div class="space-y-2">
            <h3 class="text-lg font-extrabold text-[#0B2A4A] leading-snug">
              {{ displayEvent(viewingEvent).title }}
            </h3>
            <div class="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-slate-600 pt-1">
              <div class="inline-flex items-center gap-1.5">
                <Calendar class="w-4 h-4 text-sky-500 shrink-0" />
                <span>{{ displayEvent(viewingEvent).date }}</span>
              </div>
              <div class="inline-flex items-center gap-1.5">
                <MapPin class="w-4 h-4 text-sky-600 shrink-0" />
                <span>{{ displayEvent(viewingEvent).location }}</span>
              </div>
            </div>
          </div>

          <div class="pt-4 border-t border-slate-200">
            <div class="text-sm text-slate-700 whitespace-pre-line leading-relaxed">
              {{ displayEvent(viewingEvent).information }}
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2">
          <button
            v-if="canEditEvents"
            type="button"
            class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-sky-50 text-sky-700 border border-slate-200 text-xs font-bold transition cursor-pointer"
            @click="switchViewToEdit"
          >
            <Pencil class="w-3.5 h-3.5" />
            <span>{{ ui.tx('Edit Event', 'កែប្រែព្រឹត្តិការណ៍') }}</span>
          </button>
          <span v-else />
          <button
            type="button"
            class="px-4 py-2 rounded-xl bg-[#0B2A4A] hover:bg-[#123c66] text-white text-xs font-bold transition cursor-pointer"
            @click="closeViewModal"
          >
            {{ ui.tx('Close', 'បិទ') }}
          </button>
        </div>
      </div>
    </div>

    <!-- Admin & Staff Add / Edit Event Modal -->
    <EventEditorModal
      :open="editorOpen"
      :event="editingEvent"
      @close="closeEditorModal"
      @save="handleSaveEvent"
    />

    <!-- Admin & Staff Delete Confirmation Modal -->
    <div
      v-if="deletingEvent"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      :aria-label="ui.tx('Confirm Delete Event', 'បញ្ជាក់ការលុបព្រឹត្តិការណ៍')"
      data-testid="event-delete-modal"
      @click.self="deletingEvent = null"
    >
      <div class="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        <div class="p-6 space-y-3">
          <h3 class="text-base font-extrabold text-[#0B2A4A]">
            {{ ui.tx('Delete Event?', 'លុបព្រឹត្តិការណ៍នេះមែនទេ?') }}
          </h3>
          <p class="text-xs text-slate-600 leading-relaxed">
            {{
              ui.tx(
                `Are you sure you want to remove "${deletingEvent.title}" from the Events page? This action cannot be undone.`,
                `តើអ្នកពិតជាចង់លុប "${deletingEvent.title}" ចេញពីទំព័រព្រឹត្តិការណ៍មែនទេ?`
              )
            }}
          </p>
        </div>
        <div class="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
          <button
            type="button"
            class="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold transition cursor-pointer"
            @click="deletingEvent = null"
          >
            {{ ui.tx('Cancel', 'បោះបង់') }}
          </button>
          <button
            type="button"
            data-testid="confirm-delete-event-btn"
            class="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold transition cursor-pointer"
            @click="confirmDelete"
          >
            {{ ui.tx('Delete Event', 'លុបព្រឹត្តិការណ៍') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import { ArrowRight, Calendar, MapPin, Pencil, Plus, Trash2, X } from 'lucide-vue-next';
import PageBannerCarousel from '../components/PageBannerCarousel.vue';
import EventEditorModal from '../components/EventEditorModal.vue';
import { PAGE_BANNERS } from '../data/pageBanners.js';
import { useUiStore } from '../stores/ui.js';
import { useAuthStore } from '../stores/auth.js';
import { useEventsStore } from '../stores/events.js';
import { translateEvent, translateRole } from '../utils/i18n.js';
import { canManageEvents } from '../utils/events.js';

const ui = useUiStore();
const auth = useAuthStore();
const eventsStore = useEventsStore();

const canEditEvents = computed(() => canManageEvents(auth.user, auth.isAuthenticated));

const viewingEvent = ref(null);
const editorOpen = ref(false);
const editingEvent = ref(null);
const deletingEvent = ref(null);

function displayEvent(ev) {
  if (!ev) return { title: '', date: '', location: '', information: '', image: '' };
  return translateEvent(ev, ui.language);
}

function openViewModal(ev) {
  viewingEvent.value = ev;
}

function closeViewModal() {
  viewingEvent.value = null;
}

function openAddModal() {
  if (!canEditEvents.value) return;
  editingEvent.value = null;
  editorOpen.value = true;
}

function openEditModal(ev) {
  if (!canEditEvents.value) return;
  editingEvent.value = ev;
  editorOpen.value = true;
}

function switchViewToEdit() {
  if (!canEditEvents.value || !viewingEvent.value) return;
  const target = viewingEvent.value;
  viewingEvent.value = null;
  openEditModal(target);
}

function closeEditorModal() {
  editorOpen.value = false;
  editingEvent.value = null;
}

function handleSaveEvent({ id, payload }) {
  if (!canEditEvents.value) return;
  const res = id ? eventsStore.updateEvent(id, payload) : eventsStore.addEvent(payload);
  if (!res.ok) return;

  editorOpen.value = false;
  editingEvent.value = null;
  ui.showToast(
    id
      ? ui.tx('Event updated successfully.', 'បានកែប្រែព្រឹត្តិការណ៍ដោយជោគជ័យ។')
      : ui.tx('New event published successfully.', 'បានផ្សព្វផ្សាយព្រឹត្តិការណ៍ថ្មីដោយជោគជ័យ។')
  );
}

function requestDelete(ev) {
  if (!canEditEvents.value) return;
  deletingEvent.value = ev;
}

function confirmDelete() {
  if (!canEditEvents.value || !deletingEvent.value) return;
  const targetId = deletingEvent.value.id;
  eventsStore.deleteEvent(targetId);
  if (viewingEvent.value?.id === targetId) {
    viewingEvent.value = null;
  }
  deletingEvent.value = null;
  ui.showToast(ui.tx('Event removed.', 'បានលុបព្រឹត្តិការណ៍។'));
}
</script>
