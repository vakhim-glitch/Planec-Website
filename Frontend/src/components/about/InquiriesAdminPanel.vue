<template>
  <section class="space-y-5" data-testid="admin-inquiries-panel">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 class="text-lg font-extrabold text-slate-900">
          {{ ui.tx('Client Inquiries Inbox', 'ប្រអប់សំណួរអតិថិជន') }} ({{ about.inquiries.length }})
        </h2>
        <p class="text-xs text-slate-500">
          {{ ui.tx('Review incoming website inquiries, update follow-up status, and record internal staff notes.', 'ពិនិត្យសំណួរចូលពីគេហទំព័រ ធ្វើបច្ចុប្បន្នភាពស្ថានភាពតាមដាន និងកត់ត្រាផ្ទៃក្នុងសម្រាប់បុគ្គលិក។') }}
        </p>
      </div>
      <RouterLink
        to="/contact"
        target="_blank"
        class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-[#0B2A4A]"
      >
        {{ ui.tx('Open Contact Form →', 'បើកទម្រង់ទំនាក់ទំនង →') }}
      </RouterLink>
    </div>

    <!-- KPI Cards -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <div class="admin-surface-card p-4 rounded-2xl bg-white border border-slate-200">
        <div class="text-[11px] font-bold uppercase text-slate-500">{{ ui.tx('Total Inquiries', 'សំណួរសរុប') }}</div>
        <div class="text-xl font-black text-[#0B2A4A] mt-0.5">{{ about.inquiries.length }}</div>
      </div>
      <div class="admin-surface-card p-4 rounded-2xl bg-white border border-slate-200">
        <div class="text-[11px] font-bold uppercase text-sky-700">{{ translateInquiryStatus('New', ui.language) }}</div>
        <div class="text-xl font-black text-sky-700 mt-0.5">{{ countStatus('New') }}</div>
      </div>
      <div class="admin-surface-card p-4 rounded-2xl bg-white border border-slate-200">
        <div class="text-[11px] font-bold uppercase text-cyan-700">{{ translateInquiryStatus('In Progress', ui.language) }}</div>
        <div class="text-xl font-black text-cyan-600 mt-0.5">{{ countStatus('In Progress') }}</div>
      </div>
      <div class="admin-surface-card p-4 rounded-2xl bg-white border border-slate-200">
        <div class="text-[11px] font-bold uppercase text-emerald-700">{{ ui.tx('Replied / Closed', 'បានឆ្លើយតប / បិទ') }}</div>
        <div class="text-xl font-black text-emerald-700 mt-0.5">
          {{ countStatus('Replied') + countStatus('Closed') }}
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="admin-surface-card p-3.5 rounded-2xl bg-white border border-slate-200 flex flex-wrap items-center gap-2.5">
      <input
        v-model="searchQuery"
        type="search"
        data-testid="admin-inquiries-search"
        :placeholder="ui.tx('Search customer, email, subject, reference, or SKU...', 'ស្វែងរកអតិថិជន អ៊ីមែល ប្រធានបទ លេខយោង ឬ SKU...')"
        class="flex-1 min-w-[200px] px-3.5 py-2 text-xs rounded-xl border border-slate-200"
      />
      <select
        v-model="typeFilter"
        :aria-label="ui.tx('Filter by inquiry type', 'ត្រងតាមប្រភេទសំណួរ')"
        class="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-bold"
      >
        <option value="All">{{ ui.tx('All Inquiry Types', 'ប្រភេទសំណួរទាំងអស់') }}</option>
        <option v-for="t in INQUIRY_TYPES" :key="t" :value="t">{{ translateInquiryType(t, ui.language) }}</option>
      </select>
      <select
        v-model="statusFilter"
        :aria-label="ui.tx('Filter by status', 'ត្រងតាមស្ថានភាព')"
        class="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-bold"
      >
        <option value="All">{{ ui.tx('All Statuses', 'ស្ថានភាពទាំងអស់') }}</option>
        <option v-for="s in INQUIRY_STATUSES" :key="s" :value="s">{{ translateInquiryStatus(s, ui.language) }}</option>
      </select>
    </div>

    <!-- Split Inbox & Detail Inspector -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <!-- Left: Table -->
      <div class="lg:col-span-7 admin-surface-card rounded-2xl bg-white border border-slate-200 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="admin-data-table w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold uppercase text-slate-600">
                <th class="px-4 py-3">{{ ui.tx('Ref / Customer', 'លេខយោង / អតិថិជន') }}</th>
                <th class="px-4 py-3">{{ ui.tx('Subject & Type', 'ប្រធានបទ និងប្រភេទ') }}</th>
                <th class="px-4 py-3">{{ ui.tx('Status', 'ស្ថានភាព') }}</th>
                <th class="px-4 py-3 text-right">{{ ui.tx('Date', 'កាលបរិច្ឆេទ') }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200">
              <tr
                v-for="inq in filteredList"
                :key="inq.id"
                class="cursor-pointer transition"
                :class="
                  selectedInquiry?.id === inq.id
                    ? 'bg-sky-50/70'
                    : 'hover:bg-slate-50'
                "
                @click="selectInquiry(inq)"
              >
                <td class="px-4 py-3">
                  <div class="font-mono text-[11px] font-bold text-[#0074C8]">{{ inq.referenceCode }}</div>
                  <div class="font-bold text-slate-900">{{ inq.fullName }}</div>
                  <div class="text-[11px] text-slate-500 truncate max-w-[170px]">{{ inq.companyName || inq.email }}</div>
                </td>
                <td class="px-4 py-3">
                  <div class="font-bold text-slate-800 line-clamp-1">{{ inq.subject }}</div>
                  <div class="text-[11px] text-slate-500">
                    {{ translateInquiryType(inq.inquiryType, ui.language) }}
                    <span v-if="inq.relatedPartNumber" class="font-mono text-[#0B2A4A]"> · {{ inq.relatedPartNumber }}</span>
                  </div>
                </td>
                <td class="px-4 py-3">
                  <span
                    :class="[
                      'inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border whitespace-nowrap',
                      INQUIRY_STATUS_STYLE[inq.status] || 'bg-slate-100 text-slate-700 border-slate-200',
                    ]"
                  >
                    {{ translateInquiryStatus(inq.status, ui.language) }}
                  </span>
                </td>
                <td class="px-4 py-3 text-right text-[11px] text-slate-500 whitespace-nowrap">
                  {{ formatDate(inq.submittedAt) }}
                </td>
              </tr>
              <tr v-if="filteredList.length === 0">
                <td colspan="4" class="px-4 py-10 text-center text-slate-500">
                  {{ ui.tx('No client inquiries match the current filters.', 'មិនមានសំណួរអតិថិជនត្រូវនឹងតម្រងបច្ចុប្បន្នទេ។') }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Right: Detail Drawer -->
      <div class="lg:col-span-5 admin-surface-card rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
        <template v-if="selectedInquiry">
          <div class="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <div class="font-mono text-xs font-bold text-[#0074C8]">{{ selectedInquiry.referenceCode }}</div>
              <h3 class="text-base font-black text-[#0B2A4A] mt-0.5">{{ selectedInquiry.subject }}</h3>
              <div class="text-[11px] text-slate-500 mt-0.5">
                {{ ui.tx('Submitted', 'បានដាក់ស្នើ') }} {{ formatDateTime(selectedInquiry.submittedAt) }}
              </div>
            </div>
            <span
              :class="[
                'px-2.5 py-0.5 rounded-full text-[11px] font-bold border shrink-0',
                INQUIRY_STATUS_STYLE[selectedInquiry.status],
              ]"
            >
              {{ translateInquiryStatus(selectedInquiry.status, ui.language) }}
            </span>
          </div>

          <div class="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
            <div>
              <div class="text-[10px] font-bold uppercase text-slate-400">{{ ui.tx('Customer', 'អតិថិជន') }}</div>
              <div class="font-bold text-slate-900">{{ selectedInquiry.fullName }}</div>
            </div>
            <div>
              <div class="text-[10px] font-bold uppercase text-slate-400">{{ ui.tx('Company', 'ក្រុមហ៊ុន') }}</div>
              <div class="font-semibold text-slate-700">{{ selectedInquiry.companyName || '—' }}</div>
            </div>
            <div class="col-span-2">
              <div class="text-[10px] font-bold uppercase text-slate-400">{{ ui.tx('Email', 'អ៊ីមែល') }}</div>
              <a :href="`mailto:${selectedInquiry.email}`" class="font-bold text-[#0074C8] hover:underline break-words">
                {{ selectedInquiry.email }}
              </a>
            </div>
            <div class="col-span-2 sm:col-span-1">
              <div class="text-[10px] font-bold uppercase text-slate-400">{{ ui.tx('Phone', 'ទូរស័ព្ទ') }}</div>
              <div class="font-semibold text-slate-700">{{ selectedInquiry.phone || '—' }}</div>
            </div>
            <div>
              <div class="text-[10px] font-bold uppercase text-slate-400">{{ ui.tx('Inquiry Type', 'ប្រភេទសំណួរ') }}</div>
              <div class="font-bold text-slate-800">{{ translateInquiryType(selectedInquiry.inquiryType, ui.language) }}</div>
            </div>
            <div>
              <div class="text-[10px] font-bold uppercase text-slate-400">{{ ui.tx('Related Product / SKU', 'ផលិតផលពាក់ព័ន្ធ / SKU') }}</div>
              <div class="font-mono font-bold text-[#0B2A4A]">{{ selectedInquiry.relatedPartNumber || '—' }}</div>
            </div>
          </div>

          <div class="space-y-1">
            <div class="text-[11px] font-bold uppercase tracking-wider text-slate-500">{{ ui.tx('Customer Message', 'សាររបស់អតិថិជន') }}</div>
            <p class="text-xs text-slate-700 leading-relaxed whitespace-pre-line bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
              {{ selectedInquiry.message }}
            </p>
          </div>

          <form class="space-y-3 pt-2 border-t border-slate-200" @submit.prevent="saveInquiryUpdate">
            <div class="space-y-1">
              <label for="inq-status-select" class="block text-xs font-bold text-slate-700">{{ ui.tx('Workflow Status', 'ស្ថានភាពដំណើរការ') }}</label>
              <select
                id="inq-status-select"
                v-model="draftStatus"
                data-testid="admin-inquiry-status-select"
                class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-bold"
              >
                <option v-for="s in INQUIRY_STATUSES" :key="s" :value="s">{{ translateInquiryStatus(s, ui.language) }}</option>
              </select>
            </div>

            <div class="space-y-1">
              <label for="inq-internal-notes" class="block text-xs font-bold text-slate-700">{{ ui.tx('Internal Staff Notes', 'កំណត់ចំណាំផ្ទៃក្នុងបុគ្គលិក') }}</label>
              <textarea
                id="inq-internal-notes"
                v-model="draftNotes"
                data-testid="admin-inquiry-notes-input"
                rows="3"
                :placeholder="ui.tx('Add internal follow-up notes (not visible to customers)...', 'បន្ថែមកំណត់ចំណាំតាមដានផ្ទៃក្នុង (អតិថិជនមើលមិនឃើញ)...')"
                class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
            </div>

            <button
              type="submit"
              data-testid="admin-inquiry-save-btn"
              class="w-full px-4 py-2.5 rounded-xl bg-[#0B2A4A] hover:bg-[#133b66] text-white text-xs font-extrabold cursor-pointer"
            >
              {{ ui.tx('Save Status & Internal Notes', 'រក្សាទុកស្ថានភាព និងកំណត់ចំណាំ') }}
            </button>
          </form>
        </template>

        <div v-else class="py-12 text-center text-xs text-slate-500">
          {{ ui.tx('Select an inquiry from the list to inspect full details and update its status.', 'ជ្រើសរើសសំណួរមួយពីបញ្ជី ដើម្បីពិនិត្យព័ត៌មានលម្អិត និងកែប្រែស្ថានភាព។') }}
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';
import { useAboutStore } from '../../stores/about.js';
import { useUiStore } from '../../stores/ui.js';
import {
  filterInquiries,
  INQUIRY_STATUS_STYLE,
  INQUIRY_STATUSES,
  INQUIRY_TYPES,
} from '../../utils/about.js';
import { translateInquiryStatus, translateInquiryType } from '../../utils/i18n.js';

const about = useAboutStore();
const ui = useUiStore();

const searchQuery = ref('');
const typeFilter = ref('All');
const statusFilter = ref('All');
const selectedId = ref(null);
const draftStatus = ref('New');
const draftNotes = ref('');

const filteredList = computed(() =>
  filterInquiries(about.inquiries, {
    status: statusFilter.value,
    inquiryType: typeFilter.value,
    search: searchQuery.value,
  })
);

const selectedInquiry = computed(
  () => filteredList.value.find((i) => i.id === selectedId.value) || filteredList.value[0] || null
);

watch(
  selectedInquiry,
  (inq) => {
    if (!inq) return;
    selectedId.value = inq.id;
    draftStatus.value = inq.status;
    draftNotes.value = inq.internalNotes || '';
  },
  { immediate: true }
);

function selectInquiry(inq) {
  selectedId.value = inq.id;
}

function countStatus(status) {
  return about.inquiries.filter((i) => i.status === status).length;
}

function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

async function saveInquiryUpdate() {
  if (!selectedInquiry.value) return;
  await about.updateInquiry(selectedInquiry.value.id, {
    status: draftStatus.value,
    internalNotes: draftNotes.value,
  });
  ui.showToast(
    ui.tx(
      `Inquiry ${selectedInquiry.value.referenceCode} updated to ${draftStatus.value}.`,
      `សំណួរ ${selectedInquiry.value.referenceCode} ត្រូវបានកែប្រែទៅ ${translateInquiryStatus(draftStatus.value, 'KH')}។`
    )
  );
}

onMounted(() => {
  about.loadAdminInquiries();
});
</script>
