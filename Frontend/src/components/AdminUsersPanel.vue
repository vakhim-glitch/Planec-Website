<template>
  <div class="space-y-5">
    <!-- Top Header & Actions -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 class="text-lg font-extrabold text-slate-900">
          {{
            auth.isAdmin
              ? ui.tx('User, Role & Re-seller Approval Management', 'ការគ្រប់គ្រងអ្នកប្រើប្រាស់ តួនាទី និងការអនុម័ត Re-seller')
              : ui.tx('Re-seller Registration Approvals', 'ការអនុម័តសំណើចុះឈ្មោះ Re-seller')
          }}
        </h2>
        <p class="text-xs text-slate-500">
          {{
            auth.isAdmin
              ? ui.tx('Review pending Re-seller registrations and manage Administrator, Sales, Accountant, End User, and Re-seller accounts.', 'ពិនិត្យសំណើចុះឈ្មោះ Re-seller និងគ្រប់គ្រងគណនី Administrator, Sales, Accountant, End User និង Re-seller របស់ PLANEC។')
              : ui.tx('Review and approve or decline incoming Re-seller partner registration requests.', 'ពិនិត្យ និងអនុម័ត ឬបដិសេធសំណើចុះឈ្មោះក្លាយជាដៃគូ Re-seller ថ្មី។')
          }}
        </p>
      </div>
      <div class="flex items-center gap-2">
        <button
          type="button"
          class="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 flex items-center gap-1.5 cursor-pointer"
          @click="loadUsers"
        >
          <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
          {{ ui.tx('Refresh', 'ផ្ទុកឡើងវិញ') }}
        </button>
        <button
          v-if="auth.isAdmin"
          type="button"
          class="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
          @click="openCreateModal"
        >
          <UserPlus class="w-4 h-4" />
          {{ ui.tx('Add User', 'បន្ថែមអ្នកប្រើប្រាស់') }}
        </button>
      </div>
    </div>

    <!-- Pending Re-seller Approval Queue (Admin & Staff) -->
    <div
      v-if="pendingResellerUsers.length > 0"
      data-testid="pending-reseller-queue"
      class="admin-surface-card rounded-2xl bg-sky-50/90 border border-sky-300 overflow-hidden shadow-xs"
    >
      <div class="px-5 py-3.5 bg-sky-100/80 border-b border-sky-200 flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2.5">
          <div class="w-8 h-8 rounded-xl bg-gradient-to-br from-[#0284c7] to-[#06b6d4] text-white flex items-center justify-center shrink-0">
            <Clock class="w-4 h-4" />
          </div>
          <div>
            <h3 class="text-sm font-black text-sky-950">
              {{ ui.tx(`Pending Re-seller Approvals (${pendingResellerUsers.length})`, `សំណើ Re-seller កំពុងរង់ចាំការអនុម័ត (${pendingResellerUsers.length})`) }}
            </h3>
            <p class="text-[11px] text-sky-900/80">
              {{ ui.tx('These users registered for Re-seller partner pricing and are waiting for Admin or Staff approval.', 'អ្នកប្រើប្រាស់ទាំងនេះបានចុះឈ្មោះសុំគណនី Re-seller ហើយកំពុងរង់ចាំការអនុម័តពី Admin ឬបុគ្គលិក។') }}
            </p>
          </div>
        </div>
      </div>

      <div class="divide-y divide-sky-200/70">
        <div
          v-for="applicant in pendingResellerUsers"
          :key="`pending-${applicant.id}`"
          :data-testid="`pending-reseller-row-${applicant.id}`"
          class="px-5 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white/80"
        >
          <div class="space-y-0.5 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-xs font-extrabold text-slate-900">{{ applicant.name }}</span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-sky-100 text-sky-800 border border-sky-300">
                {{ ui.tx('Waiting Approval', 'កំពុងរង់ចាំអនុម័ត') }}
              </span>
              <span v-if="applicant.company" class="text-[11px] font-bold text-[#0B2A4A]">
                · {{ applicant.company }}
              </span>
            </div>
            <div class="text-[11px] text-slate-600 flex flex-wrap items-center gap-x-3 gap-y-0.5">
              <span>{{ applicant.email }}</span>
              <span v-if="applicant.phone || applicant.telegram_phone">{{ applicant.phone || applicant.telegram_phone }}</span>
              <span v-if="applicant.telegram_username" class="text-sky-600">{{ applicant.telegram_username }}</span>
              <span v-if="applicant.resellerRequestedAt" class="text-slate-400">
                {{ ui.tx('Requested:', 'បានស្នើនៅ៖') }} {{ formatRequestDate(applicant.resellerRequestedAt) }}
              </span>
            </div>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="approve-reseller-btn"
              :disabled="busyId === applicant.id"
              class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-60"
              @click="reviewReseller(applicant, 'approve')"
            >
              <CheckCircle2 class="w-3.5 h-3.5" />
              {{ ui.tx('Approve Re-seller', 'អនុម័ត Re-seller') }}
            </button>
            <button
              type="button"
              data-testid="reject-reseller-btn"
              :disabled="busyId === applicant.id"
              class="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-1 transition cursor-pointer disabled:opacity-60"
              @click="openRejectModal(applicant)"
            >
              <XCircle class="w-3.5 h-3.5" />
              {{ ui.tx('Reject', 'បដិសេធ') }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- KPI Cards -->
    <div class="grid grid-cols-2 lg:grid-cols-5 gap-3">
      <div class="admin-surface-card p-4 rounded-xl bg-white border border-slate-200">
        <div class="text-[11px] font-bold text-slate-500 uppercase">{{ ui.tx('Total Accounts', 'គណនីសរុប') }}</div>
        <div class="text-2xl font-black text-[#0B2A4A] mt-1">{{ users.length }}</div>
      </div>
      <button
        type="button"
        class="admin-surface-card p-4 rounded-xl bg-white border text-left transition cursor-pointer"
        :class="tierFilter === 'pending_reseller' ? 'border-cyan-400 ring-2 ring-cyan-400/30' : 'border-slate-200 hover:border-sky-300'"
        @click="tierFilter = tierFilter === 'pending_reseller' ? 'all' : 'pending_reseller'"
      >
        <div class="text-[11px] font-bold text-sky-700 uppercase">{{ ui.tx('Pending Approval', 'កំពុងរង់ចាំអនុម័ត') }}</div>
        <div class="text-2xl font-black text-sky-600 mt-1" data-testid="kpi-pending-reseller-count">{{ pendingResellerUsers.length }}</div>
      </button>
      <div class="admin-surface-card p-4 rounded-xl bg-white border border-slate-200">
        <div class="text-[11px] font-bold text-slate-500 uppercase">{{ ui.tx('Staff (Admin/Sales/Acc)', 'បុគ្គលិក PLANEC') }}</div>
        <div class="text-2xl font-black text-indigo-700 mt-1">{{ staffCount }}</div>
      </div>
      <div class="admin-surface-card p-4 rounded-xl bg-white border border-slate-200">
        <div class="text-[11px] font-bold text-slate-500 uppercase">{{ ui.tx('Approved Re-sellers', 'Re-seller បានអនុម័ត') }}</div>
        <div class="text-2xl font-black text-emerald-700 mt-1">{{ resellerCount }}</div>
      </div>
      <div class="admin-surface-card p-4 rounded-xl bg-white border border-slate-200">
        <div class="text-[11px] font-bold text-slate-500 uppercase">{{ ui.tx('End User (List Price)', 'End User (តម្លៃបញ្ជី)') }}</div>
        <div class="text-2xl font-black text-sky-700 mt-1">{{ nUserCount }}</div>
      </div>
    </div>

    <!-- Search & Filters -->
    <div class="admin-surface-card p-4 rounded-xl bg-white border border-slate-200 flex flex-wrap items-center gap-3">
      <input
        v-model="search"
        type="search"
        :placeholder="ui.tx('Search name, email, position, phone, company...', 'ស្វែងរកឈ្មោះ អ៊ីមែល មុខតំណែង ទូរស័ព្ទ ក្រុមហ៊ុន...')"
        class="flex-1 min-w-[220px] px-3.5 py-2 text-xs rounded-lg border border-slate-200"
      />
      <select v-if="auth.isAdmin" v-model="roleFilter" class="px-3 py-2 text-xs rounded-lg border border-slate-200">
        <option value="all">{{ ui.tx('All Roles', 'តួនាទីទាំងអស់') }}</option>
        <option value="admin">{{ translateRole('admin', ui.language) }}</option>
        <option value="sales">{{ translateRole('sales', ui.language) }}</option>
        <option value="accountant">{{ translateRole('accountant', ui.language) }}</option>
        <option value="customer">{{ translateRole('customer', ui.language) }}</option>
      </select>
      <select v-model="tierFilter" data-testid="users-tier-filter" class="px-3 py-2 text-xs rounded-lg border border-slate-200">
        <option value="all">{{ ui.tx('All Tiers & Statuses', 'កម្រិត និងស្ថានភាពទាំងអស់') }}</option>
        <option value="pending_reseller">{{ ui.tx('Pending Re-seller Approval', 'កំពុងរង់ចាំការអនុម័ត Re-seller') }}</option>
        <option value="reseller">{{ ui.tx('Approved Re-seller', 'Re-seller បានអនុម័ត') }}</option>
        <option value="rejected_reseller">{{ ui.tx('Declined Re-seller', 'Re-seller ត្រូវបានបដិសេធ') }}</option>
        <option value="n-user">{{ ui.tx('End User (List Price)', 'អតិថិជនទូទៅ (End User)') }}</option>
      </select>
    </div>

    <div v-if="errorMsg" class="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
      {{ errorMsg }}
    </div>

    <!-- Users & Approvals Table -->
    <div class="admin-surface-card rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
      <div class="overflow-x-auto">
        <table class="admin-data-table w-full text-left border-collapse text-xs">
          <thead>
            <tr class="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
              <th class="px-4 py-3">{{ ui.tx('User', 'អ្នកប្រើប្រាស់') }}</th>
              <th class="px-4 py-3">{{ ui.tx('Role & Position', 'តួនាទី និងមុខតំណែង') }}</th>
              <th class="px-4 py-3">{{ ui.tx('Tier & Approval Status', 'កម្រិតតម្លៃ & ស្ថានភាពអនុម័ត') }}</th>
              <th class="px-4 py-3">{{ ui.tx('VAT Policy', 'គោលការណ៍ VAT') }}</th>
              <th class="px-4 py-3">{{ ui.tx('Contact / Telegram', 'ទំនាក់ទំនង / Telegram') }}</th>
              <th class="px-4 py-3 text-right">{{ ui.tx('Actions', 'សកម្មភាព') }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200">
            <tr
              v-for="u in filteredUsers"
              :key="u.id"
              :data-selected="selectedUserId === u.id ? 'true' : 'false'"
              class="transition-colors cursor-pointer"
              @click="selectedUserId = u.id"
            >
              <td class="px-4 py-3">
                <div class="font-bold text-slate-900">{{ u.name }}</div>
                <div class="text-[11px] text-slate-500">{{ u.email }}</div>
                <div v-if="u.company" class="text-[11px] text-slate-500">{{ u.company }}</div>
              </td>
              <td class="px-4 py-3">
                <span :class="['inline-block px-2.5 py-1 rounded-full text-[11px] font-bold border', roleBadgeClass(u.role)]">
                  {{ translateRole(u.role, ui.language) }}
                </span>
                <div v-if="u.position" class="text-[11px] font-semibold text-slate-600 mt-1">
                  {{ u.position }}
                </div>
              </td>
              <td class="px-4 py-3">
                <div class="flex flex-wrap items-center gap-1.5">
                  <template v-if="u.resellerStatus === 'pending'">
                    <span class="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-sky-50 text-sky-800 border border-sky-300">
                      {{ ui.tx('Pending Approval', 'កំពុងរង់ចាំអនុម័ត') }}
                    </span>
                  </template>
                  <template v-else-if="u.resellerStatus === 'rejected'">
                    <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                      {{ ui.tx('Re-seller Declined', 'បានបដិសេធ Re-seller') }}
                    </span>
                  </template>
                  <button
                    v-else-if="auth.isAdmin"
                    type="button"
                    :disabled="busyId === u.id"
                    class="px-2.5 py-1 rounded-full text-[11px] font-bold border transition cursor-pointer"
                    :class="
                      u.isReseller
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                        : 'bg-sky-50 text-sky-800 border-sky-200 hover:bg-sky-100'
                    "
                    @click.stop="toggleReseller(u)"
                  >
                    {{ u.isReseller ? ui.tx('Re-seller (Approved)', 'Re-seller (បានអនុម័ត)') : ui.tx('End User (List Price)', 'End User (តម្លៃបញ្ជី)') }}
                  </button>
                  <span
                    v-else
                    class="px-2.5 py-1 rounded-full text-[11px] font-bold border"
                    :class="
                      u.isReseller
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-sky-50 text-sky-800 border-sky-200'
                    "
                  >
                    {{ u.isReseller ? ui.tx('Re-seller (Approved)', 'Re-seller (បានអនុម័ត)') : ui.tx('End User (List Price)', 'End User (តម្លៃបញ្ជី)') }}
                  </span>
                </div>
                <div v-if="u.resellerReviewedBy" class="text-[10px] text-slate-400 mt-1">
                  {{ ui.tx('Reviewed by', 'ពិនិត្យដោយ') }} {{ u.resellerReviewedBy }}
                </div>
              </td>
              <td class="px-4 py-3 whitespace-nowrap">
                <button
                  type="button"
                  :disabled="busyId === u.id"
                  :aria-label="`Toggle VAT 10% policy for ${u.name}`"
                  :data-testid="`user-vat-toggle-${u.id}`"
                  class="px-2.5 py-1 rounded-full text-[11px] font-extrabold border transition cursor-pointer"
                  :class="
                    isUserVatEnabled(u)
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                      : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200'
                  "
                  @click.stop="toggleUserVat(u)"
                >
                  {{ isUserVatEnabled(u) ? ui.tx('VAT 10% Enabled', 'បើក VAT 10%') : ui.tx('No VAT (0%)', 'គ្មាន VAT (0%)') }}
                </button>
              </td>
              <td class="px-4 py-3 text-slate-600">
                <div>{{ u.telegram_phone || u.phone || '—' }}</div>
                <div
                  v-if="u.telegram && u.telegram !== (u.telegram_phone || u.phone)"
                  class="text-[11px] text-sky-600"
                >
                  {{ u.telegram }}
                </div>
              </td>
              <td class="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                <template v-if="u.resellerStatus === 'pending'">
                  <button
                    type="button"
                    :disabled="busyId === u.id"
                    class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition cursor-pointer"
                    @click.stop="reviewReseller(u, 'approve')"
                  >
                    {{ ui.tx('Approve', 'អនុម័ត') }}
                  </button>
                  <button
                    type="button"
                    :disabled="busyId === u.id"
                    class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold transition cursor-pointer"
                    @click.stop="openRejectModal(u)"
                  >
                    {{ ui.tx('Reject', 'បដិសេធ') }}
                  </button>
                </template>
                <button
                  v-else-if="u.resellerStatus === 'rejected'"
                  type="button"
                  :disabled="busyId === u.id"
                  class="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold transition cursor-pointer"
                  @click.stop="reviewReseller(u, 'approve')"
                >
                  {{ ui.tx('Approve', 'អនុម័ត') }}
                </button>
                <button
                  v-if="auth.isAdmin"
                  type="button"
                  class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition cursor-pointer"
                  @click.stop="openEditModal(u)"
                >
                  {{ ui.tx('Edit', 'កែ') }}
                </button>
                <button
                  v-if="auth.isAdmin && String(u.id) !== String(auth.user?.id)"
                  type="button"
                  class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold transition cursor-pointer"
                  @click.stop="confirmDelete(u)"
                >
                  {{ ui.tx('Delete', 'លុប') }}
                </button>
              </td>
            </tr>
            <tr v-if="filteredUsers.length === 0">
              <td colspan="6" class="px-4 py-10 text-center text-slate-500">
                {{ loading ? ui.tx('Loading users...', 'កំពុងផ្ទុកអ្នកប្រើប្រាស់...') : ui.tx('No users match your filter.', 'មិនមានអ្នកប្រើប្រាស់ត្រូវនឹងការស្វែងរក។') }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Reject Reseller Request Modal (Admin & Staff) -->
    <div
      v-if="rejectTargetUser"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Reject Re-seller Request"
      @click.self="rejectTargetUser = null"
    >
      <div class="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        <div class="px-5 py-3.5 bg-rose-700 text-white flex items-center justify-between">
          <h3 class="text-sm font-extrabold">
            {{ ui.tx('Decline Re-seller Application', 'បដិសេធសំណើគណនី Re-seller') }}
          </h3>
          <button type="button" aria-label="Close decline modal" class="p-1 text-rose-100 hover:text-white cursor-pointer" @click="rejectTargetUser = null">
            <X class="w-4 h-4" />
          </button>
        </div>
        <form class="p-5 space-y-3.5" @submit.prevent="confirmRejectReseller">
          <p class="text-xs text-slate-600">
            {{ ui.tx('Declining Re-seller request for', 'បដិសេធសំណើ Re-seller សម្រាប់') }}
            <strong class="text-slate-900">{{ rejectTargetUser.name }}</strong> ({{ rejectTargetUser.email }}).
            {{ ui.tx('They will remain on standard End User List Price.', 'គណនីនេះនឹងបន្តប្រើតម្លៃបញ្ជី End User ធម្មតា។') }}
          </p>
          <div>
            <label class="block text-[11px] font-bold text-slate-600 mb-1">
              {{ ui.tx('Reason / Note for Applicant (optional)', 'មូលហេតុ / កំណត់ចំណាំជូនអ្នកស្នើ (ស្រេចចិត្ត)') }}
            </label>
            <textarea
              v-model="rejectNote"
              rows="3"
              :placeholder="ui.tx('e.g. Please provide valid company registration or business phone number.', 'ឧ. សូមបញ្ចូលឈ្មោះក្រុមហ៊ុន និងលេខទូរស័ព្ទអាជីវកម្មឱ្យបានត្រឹមត្រូវ។')"
              class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
            />
          </div>
          <div class="flex justify-end gap-2 pt-1">
            <button type="button" class="px-4 py-2 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer" @click="rejectTargetUser = null">
              {{ ui.tx('Cancel', 'បោះបង់') }}
            </button>
            <button
              type="submit"
              data-testid="confirm-reject-reseller-btn"
              :disabled="busyId === rejectTargetUser.id"
              class="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold cursor-pointer"
            >
              {{ ui.tx('Confirm Decline', 'បញ្ជាក់ការបដិសេធ') }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Add / Edit User Modal (Admin Only) -->
    <div
      v-if="modalOpen && auth.isAdmin"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="User Account Editor"
      @click.self="modalOpen = false"
    >
      <div class="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        <div class="px-5 py-3.5 bg-[#0B2A4A] text-white flex items-center justify-between">
          <h3 class="text-sm font-extrabold">
            {{ editingUser ? ui.tx('Edit User Account', 'កែសម្រួលគណនីអ្នកប្រើប្រាស់') : ui.tx('Create New User', 'បង្កើតគណនីថ្មី') }}
          </h3>
          <button type="button" aria-label="Close user modal" class="p-1 text-slate-300 hover:text-white cursor-pointer" @click="modalOpen = false">
            <X class="w-4 h-4" />
          </button>
        </div>

        <form class="p-5 space-y-3" @submit.prevent="saveUser">
          <div>
            <label class="block text-[11px] font-bold text-slate-600 mb-1">{{ ui.tx('Full Name *', 'ឈ្មោះពេញ *') }}</label>
            <input v-model="userForm.name" required type="text" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200" />
          </div>
          <div>
            <label class="block text-[11px] font-bold text-slate-600 mb-1">{{ ui.tx('Email *', 'អ៊ីមែល *') }}</label>
            <input v-model="userForm.email" required type="email" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200" />
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">{{ ui.tx('Role *', 'តួនាទី *') }}</label>
              <select v-model="userForm.role" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200">
                <option value="customer">{{ translateRole('customer', ui.language) }}</option>
                <option value="sales">{{ translateRole('sales', ui.language) }}</option>
                <option value="accountant">{{ translateRole('accountant', ui.language) }}</option>
                <option value="admin">{{ translateRole('admin', ui.language) }}</option>
              </select>
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">{{ ui.tx('Pricing Tier', 'កម្រិតតម្លៃ') }}</label>
              <select v-model="userForm.is_reseller" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200">
                <option :value="false">{{ ui.tx('End User (List Price)', 'End User (តម្លៃបញ្ជី)') }}</option>
                <option :value="true">{{ ui.tx('Re-seller (Approved)', 'Re-seller (បានអនុម័ត)') }}</option>
              </select>
            </div>
          </div>
          <div>
            <label class="block text-[11px] font-bold text-slate-600 mb-1">{{ ui.tx('Position / Job Title', 'មុខតំណែង / តួនាទីការងារ') }}</label>
            <input
              v-model="userForm.position"
              type="text"
              :placeholder="ui.tx('e.g. CEO, Product Manager, Accountant, Sales Partner', 'ឧ. នាយកប្រតិបត្តិ អ្នកគ្រប់គ្រងផលិតផល គណនេយ្យករ...')"
              class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
            />
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">{{ ui.tx('Telegram / Phone', 'Telegram / ទូរស័ព្ទ') }}</label>
              <input v-model="userForm.phone" type="text" placeholder="+855 ..." class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200" />
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">{{ ui.tx('Company', 'ក្រុមហ៊ុន') }}</label>
              <input v-model="userForm.company" type="text" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200" />
            </div>
          </div>
          <div>
            <label class="block text-[11px] font-bold text-slate-600 mb-1">
              {{ editingUser ? ui.tx('New Password (optional)', 'ពាក្យសម្ងាត់ថ្មី (ស្រេចចិត្ត)') : ui.tx('Password *', 'ពាក្យសម្ងាត់ *') }}
            </label>
            <input
              v-model="userForm.password"
              :required="!editingUser"
              type="password"
              minlength="6"
              class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
            />
          </div>

          <label class="flex items-center gap-2 text-xs font-bold text-slate-700 pt-1 cursor-pointer">
            <input v-model="userForm.vat_enabled" type="checkbox" class="rounded accent-emerald-600" />
            <span>{{ ui.tx('Enable Default VAT (10%) for this user', 'បើកពន្ធ VAT (10%) លំនាំដើមសម្រាប់អ្នកប្រើនេះ') }}</span>
          </label>

          <div class="pt-2 flex justify-end gap-2">
            <button type="button" class="px-4 py-2 rounded-lg border border-slate-200 text-xs font-bold text-slate-600" @click="modalOpen = false">
              {{ ui.tx('Cancel', 'បោះបង់') }}
            </button>
            <button type="submit" :disabled="saving" class="px-5 py-2 rounded-lg bg-[#0B2A4A] text-white text-xs font-extrabold">
              {{ saving ? ui.tx('Saving...', 'កំពុងរក្សាទុក...') : ui.tx('Save Account', 'រក្សាទុកគណនី') }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Inline Delete Confirmation Modal (Admin Only) -->
    <div
      v-if="pendingDeleteUser && auth.isAdmin"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Confirm delete user"
      @click.self="pendingDeleteUser = null"
    >
      <div class="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-2xl p-5 space-y-4">
        <h3 class="text-sm font-extrabold text-slate-900">{{ ui.tx('Delete user account?', 'លុបគណនីអ្នកប្រើប្រាស់?') }}</h3>
        <p class="text-xs text-slate-600">
          {{ ui.tx('Remove', 'លុបគណនី') }} <strong>{{ pendingDeleteUser.name }}</strong> ({{ pendingDeleteUser.email }})?
          {{ ui.tx('This action cannot be undone.', 'សកម្មភាពនេះមិនអាចត្រឡប់វិញបានទេ។') }}
        </p>
        <div class="flex justify-end gap-2">
          <button type="button" class="px-4 py-2 rounded-lg border border-slate-200 text-xs font-bold text-slate-600" @click="pendingDeleteUser = null">
            {{ ui.tx('Cancel', 'បោះបង់') }}
          </button>
          <button type="button" class="px-4 py-2 rounded-lg bg-rose-600 text-white text-xs font-extrabold" @click="executeDelete">
            {{ ui.tx('Delete User', 'លុបអ្នកប្រើប្រាស់') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { CheckCircle2, Clock, RefreshCw, UserPlus, X, XCircle } from 'lucide-vue-next';
import { adminUserApi, isBackendOfflineError } from '../services/api.js';
import { normalizeUser } from '../utils/normalizers.js';
import { useUiStore } from '../stores/ui.js';
import { useAuthStore } from '../stores/auth.js';
import { useCatalogStore } from '../stores/catalog.js';
import { translateRole } from '../utils/i18n.js';
import { getPendingResellerUsers } from '../utils/resellerApproval.js';
import {
  createLocalAdminUser,
  deleteLocalAdminUser,
  listLocalAdminUsers,
  reviewLocalResellerRequest,
  updateLocalAdminUser,
} from '../utils/localAccounts.js';
import {
  loadUserVatPolicies,
  resolveUserVatEnabled,
  setUserVatPolicy,
} from '../utils/quotationOrders.js';

const ui = useUiStore();
const auth = useAuthStore();
const catalog = useCatalogStore();

const users = ref([]);
const loading = ref(false);
const saving = ref(false);
const busyId = ref('');
const errorMsg = ref('');
const search = ref('');
const roleFilter = ref('all');
const tierFilter = ref('all');
const selectedUserId = ref('');

const modalOpen = ref(false);
const editingUser = ref(null);
const pendingDeleteUser = ref(null);
const rejectTargetUser = ref(null);
const rejectNote = ref('');

const userVatPolicies = ref(loadUserVatPolicies());

const userForm = reactive({
  name: '',
  email: '',
  role: 'customer',
  position: '',
  is_reseller: false,
  vat_enabled: false,
  phone: '',
  company: '',
  password: '',
});

const pendingResellerUsers = computed(() => getPendingResellerUsers(users.value));
const staffCount = computed(() => users.value.filter((u) => ['admin', 'sales', 'accountant'].includes(u.role)).length);
const resellerCount = computed(() => users.value.filter((u) => u.isReseller).length);
const nUserCount = computed(() => users.value.filter((u) => !u.isReseller && u.resellerStatus !== 'pending').length);

const filteredUsers = computed(() => {
  const q = search.value.trim().toLowerCase();
  return users.value.filter((u) => {
    // Non-admin staff focus on customer/reseller accounts (never editing internal admins)
    if (!auth.isAdmin && u.role !== 'customer') return false;
    if (roleFilter.value !== 'all' && u.role !== roleFilter.value) return false;
    if (tierFilter.value === 'pending_reseller' && u.resellerStatus !== 'pending') return false;
    if (tierFilter.value === 'rejected_reseller' && u.resellerStatus !== 'rejected') return false;
    if (tierFilter.value === 'reseller' && !u.isReseller) return false;
    if (tierFilter.value === 'n-user' && (u.isReseller || u.resellerStatus === 'pending')) return false;
    if (q) {
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.position || '').toLowerCase().includes(q) ||
        (u.company || '').toLowerCase().includes(q) ||
        (u.phone || '').toLowerCase().includes(q) ||
        (u.telegram_phone || '').toLowerCase().includes(q)
      );
    }
    return true;
  });
});

function formatRequestDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString([], {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return String(iso);
  }
}

function roleBadgeClass(role) {
  switch (role) {
    case 'admin':
      return 'bg-purple-50 text-purple-800 border-purple-300';
    case 'accountant':
      return 'bg-cyan-50 text-cyan-800 border-cyan-200';
    case 'sales':
      return 'bg-blue-50 text-blue-800 border-blue-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

function syncPendingBadge() {
  auth.refreshPendingResellerCount(pendingResellerUsers.value.length);
}

async function loadUsers() {
  loading.value = true;
  errorMsg.value = '';
  try {
    const isOnline = catalog.backendOnline === null ? await catalog.ensureBackendChecked() : catalog.backendOnline;
    if (isOnline) {
      try {
        const res = await adminUserApi.list();
        const rows = Array.isArray(res) ? res : res?.users || res?.data || [];
        users.value = rows.map(normalizeUser).filter(Boolean);
        syncPendingBadge();
        return;
      } catch (err) {
        if (!isBackendOfflineError(err)) {
          errorMsg.value = err?.response?.data?.message || 'Unable to load user accounts.';
          return;
        }
        catalog.backendOnline = false;
      }
    }
    users.value = listLocalAdminUsers();
    syncPendingBadge();
  } finally {
    loading.value = false;
  }
}

function openRejectModal(applicant) {
  rejectTargetUser.value = applicant;
  rejectNote.value = '';
}

async function confirmRejectReseller() {
  if (!rejectTargetUser.value) return;
  const target = rejectTargetUser.value;
  const note = rejectNote.value.trim();
  rejectTargetUser.value = null;
  await reviewReseller(target, 'reject', note);
}

async function reviewReseller(u, decision, note = '') {
  busyId.value = u.id;
  errorMsg.value = '';
  const isApprove = decision === 'approve';
  const reviewerName = auth.user?.name || 'PLANEC Staff';
  const patch = {
    is_reseller: isApprove,
    reseller_status: isApprove ? 'approved' : 'rejected',
    reseller_reviewed_by: reviewerName,
    reseller_reviewed_at: new Date().toISOString(),
    reseller_note: note,
  };

  try {
    if (catalog.backendOnline !== false) {
      try {
        const res = await adminUserApi.update(u.id, patch);
        const updated = res?.data || res?.user ? normalizeUser(res.data || res.user) : null;
        if (updated) {
          const idx = users.value.findIndex((x) => String(x.id) === String(u.id));
          if (idx !== -1) users.value.splice(idx, 1, updated);
          auth.syncCurrentUser(updated);
        } else {
          await loadUsers();
        }
        syncPendingBadge();
        ui.showToast(
          isApprove
            ? ui.tx(`${u.name} approved as Re-seller!`, `បានអនុម័ត ${u.name} ជា Re-seller ហើយ!`)
            : ui.tx(`Declined Re-seller request for ${u.name}.`, `បានបដិសេធសំណើ Re-seller របស់ ${u.name}។`)
        );
        return;
      } catch (err) {
        if (!isBackendOfflineError(err)) {
          errorMsg.value = err?.response?.data?.message || ui.tx('Failed to process reseller review.', 'មិនអាចដំណើរការការអនុម័តបានទេ។');
          return;
        }
        catalog.backendOnline = false;
      }
    }

    const localRes = reviewLocalResellerRequest(u.id, decision, { reviewerName, note });
    if (!localRes.ok) {
      errorMsg.value = localRes.error;
      return;
    }
    users.value = listLocalAdminUsers();
    if (localRes.user) auth.syncCurrentUser(localRes.user);
    syncPendingBadge();
    ui.showToast(
      isApprove
        ? ui.tx(`${u.name} approved as Re-seller!`, `បានអនុម័ត ${u.name} ជា Re-seller ហើយ!`)
        : ui.tx(`Declined Re-seller request for ${u.name}.`, `បានបដិសេធសំណើ Re-seller របស់ ${u.name}។`)
    );
  } finally {
    busyId.value = '';
  }
}

function isUserVatEnabled(u) {
  // Reference userVatPolicies.value so Vue tracks policy updates reactively
  void userVatPolicies.value;
  return resolveUserVatEnabled(u);
}

async function toggleUserVat(u) {
  const nextVal = !isUserVatEnabled(u);
  const managedBy = auth.user?.name || 'PLANEC Staff';
  userVatPolicies.value = { ...setUserVatPolicy(u, nextVal, { managedBy }) };
  u.vatEnabled = nextVal;
  if (auth.user && String(auth.user.id) === String(u.id)) {
    auth.syncCurrentUser({ ...auth.user, vatEnabled: nextVal });
  }
  ui.showToast(
    nextVal
      ? ui.tx(`VAT (10%) enabled for ${u.name}.`, `បានបើកពន្ធ VAT (10%) សម្រាប់ ${u.name}។`)
      : ui.tx(`VAT set to 0% (No VAT) for ${u.name}.`, `បានកំណត់គ្មាន VAT (0%) សម្រាប់ ${u.name}។`)
  );
}

function openCreateModal() {
  editingUser.value = null;
  Object.assign(userForm, {
    name: '',
    email: '',
    role: 'customer',
    position: '',
    is_reseller: false,
    vat_enabled: false,
    phone: '',
    company: '',
    password: '',
  });
  modalOpen.value = true;
}

function openEditModal(u) {
  editingUser.value = u;
  Object.assign(userForm, {
    name: u.name,
    email: u.email,
    role: u.role,
    position: u.position || '',
    is_reseller: Boolean(u.isReseller),
    vat_enabled: isUserVatEnabled(u),
    phone: u.telegram_phone || u.phone || '',
    company: u.company || '',
    password: '',
  });
  modalOpen.value = true;
}

async function saveUser() {
  saving.value = true;
  errorMsg.value = '';
  try {
    const payload = {
      ...userForm,
      reseller_status: userForm.is_reseller ? 'approved' : 'none',
      telegram_phone: userForm.phone || '',
    };
    if (!payload.password) delete payload.password;

    const vatTarget = editingUser.value || { email: userForm.email };
    userVatPolicies.value = {
      ...setUserVatPolicy(vatTarget, Boolean(userForm.vat_enabled), {
        managedBy: auth.user?.name || 'PLANEC Admin',
      }),
    };

    if (catalog.backendOnline !== false) {
      try {
        if (editingUser.value) {
          const res = await adminUserApi.update(editingUser.value.id, payload);
          if (res?.user) auth.syncCurrentUser(res.user);
          ui.showToast(ui.tx('User account updated.', 'បានកែប្រែគណនីអ្នកប្រើប្រាស់។'));
        } else {
          await adminUserApi.create(payload);
          ui.showToast(ui.tx('User account created.', 'បានបង្កើតគណនីអ្នកប្រើប្រាស់។'));
        }
        modalOpen.value = false;
        await loadUsers();
        return;
      } catch (err) {
        if (!isBackendOfflineError(err)) {
          errorMsg.value = err?.response?.data?.message || ui.tx('Failed to save user.', 'មិនអាចរក្សាទុកអ្នកប្រើប្រាស់បានទេ។');
          return;
        }
        catalog.backendOnline = false;
      }
    }

    const localRes = editingUser.value
      ? updateLocalAdminUser(editingUser.value.id, payload)
      : createLocalAdminUser(payload);

    if (!localRes.ok) {
      errorMsg.value = localRes.error;
      return;
    }

    if (editingUser.value && localRes.user) {
      auth.syncCurrentUser(localRes.user);
    }
    ui.showToast(
      editingUser.value
        ? ui.tx('User account updated.', 'បានកែប្រែគណនីអ្នកប្រើប្រាស់។')
        : ui.tx('User account created.', 'បានបង្កើតគណនីអ្នកប្រើប្រាស់។')
    );
    modalOpen.value = false;
    users.value = listLocalAdminUsers();
    syncPendingBadge();
  } finally {
    saving.value = false;
  }
}

async function toggleReseller(u) {
  busyId.value = u.id;
  errorMsg.value = '';
  const nextVal = !u.isReseller;
  const patch = {
    is_reseller: nextVal,
    reseller_status: nextVal ? 'approved' : 'none',
  };
  try {
    if (catalog.backendOnline !== false) {
      try {
        const res = await adminUserApi.update(u.id, patch);
        u.isReseller = nextVal;
        u.resellerStatus = patch.reseller_status;
        if (res?.user) auth.syncCurrentUser(res.user);
        syncPendingBadge();
        ui.showToast(
          ui.tx(
            `${u.name} updated to ${u.isReseller ? 'Re-seller' : 'End User'}.`,
            `${u.name} ត្រូវបានប្តូរទៅ ${u.isReseller ? 'Re-seller' : 'End User'}។`
          )
        );
        return;
      } catch (err) {
        if (!isBackendOfflineError(err)) {
          errorMsg.value = err?.response?.data?.message || ui.tx('Failed to toggle pricing tier.', 'មិនអាចប្តូរកម្រិតតម្លៃបានទេ។');
          return;
        }
        catalog.backendOnline = false;
      }
    }

    const localRes = updateLocalAdminUser(u.id, patch);
    if (!localRes.ok) {
      errorMsg.value = localRes.error;
      return;
    }
    users.value = listLocalAdminUsers();
    if (localRes.user) auth.syncCurrentUser(localRes.user);
    syncPendingBadge();
    ui.showToast(
      ui.tx(
        `${u.name} updated to ${nextVal ? 'Re-seller' : 'End User'}.`,
        `${u.name} ត្រូវបានប្តូរទៅ ${nextVal ? 'Re-seller' : 'End User'}។`
      )
    );
  } finally {
    busyId.value = '';
  }
}

function confirmDelete(u) {
  pendingDeleteUser.value = u;
}

async function executeDelete() {
  if (!pendingDeleteUser.value) return;
  const target = pendingDeleteUser.value;
  try {
    if (catalog.backendOnline !== false) {
      try {
        await adminUserApi.delete(target.id);
        users.value = users.value.filter((x) => String(x.id) !== String(target.id));
        syncPendingBadge();
        ui.showToast(ui.tx('User deleted.', 'បានលុបអ្នកប្រើប្រាស់។'));
        return;
      } catch (err) {
        if (!isBackendOfflineError(err)) {
          errorMsg.value = err?.response?.data?.message || ui.tx('Failed to delete user.', 'មិនអាចលុបអ្នកប្រើប្រាស់បានទេ។');
          return;
        }
        catalog.backendOnline = false;
      }
    }

    const localRes = deleteLocalAdminUser(target.id);
    if (!localRes.ok) {
      errorMsg.value = localRes.error;
      return;
    }
    users.value = users.value.filter((x) => String(x.id) !== String(target.id));
    syncPendingBadge();
    ui.showToast(ui.tx('User deleted.', 'បានលុបអ្នកប្រើប្រាស់។'));
  } finally {
    pendingDeleteUser.value = null;
  }
}

onMounted(loadUsers);
</script>
