<template>
  <section class="space-y-4">
    <!-- Main Quotation Orders Management Container -->
    <div
      class="rounded-2xl border overflow-hidden shadow-sm"
      :class="ui.darkMode ? 'bg-[#0D1B2E] border-slate-700/70 text-slate-100' : 'bg-white border-slate-200 text-slate-900'"
    >
      <!-- Header Row -->
      <div
        class="px-5 py-5 border-b flex flex-wrap items-start justify-between gap-4"
        :class="ui.darkMode ? 'border-slate-700/70' : 'border-slate-200'"
      >
        <div class="space-y-1">
          <h2 class="text-xl font-black tracking-tight" :class="ui.darkMode ? 'text-white' : 'text-[#0B2A4A]'">
            {{ ui.tx('Quotation Orders Management', 'ការគ្រប់គ្រងសម្រង់តម្លៃ និងការបញ្ជាទិញ') }}
          </h2>
          <p class="text-xs" :class="ui.darkMode ? 'text-slate-400' : 'text-slate-500'">
            {{
              ui.tx(
                'Search by reference or customer, edit prices/discounts, update 6-stage status, reprint PDF, and resend to Telegram',
                'ស្វែងរកតាមលេខយោង ឬអតិថិជន កែតម្លៃ/បញ្ចុះតម្លៃ ធ្វើបច្ចុប្បន្នភាពស្ថានភាព ៦ ដំណាក់កាល បោះពុម្ព PDF និងផ្ញើទៅ Telegram'
              )
            }}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            :disabled="loading"
            class="px-3.5 py-2 rounded-xl border text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer disabled:opacity-60"
            :class="ui.darkMode ? 'bg-slate-800 border-slate-600 text-slate-100 hover:bg-slate-700' : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'"
            @click="$emit('refresh')"
          >
            <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
            <span>{{ loading ? ui.tx('Loading...', 'កំពុងផ្ទុក...') : ui.tx('Refresh', 'ផ្ទុកឡើងវិញ') }}</span>
          </button>
          <!-- Reset All (Admin Only) -->
          <button
            v-if="auth.isAdmin"
            type="button"
            class="px-3.5 py-2 rounded-xl border text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer"
            :class="
              ui.darkMode
                ? 'bg-rose-950/50 border-rose-500/45 text-rose-200 hover:bg-rose-900/60'
                : 'bg-rose-50 border-rose-300 text-rose-700 hover:bg-rose-100'
            "
            @click="resetModalOpen = true"
          >
            <Trash2 class="w-3.5 h-3.5" />
            <span>{{ ui.tx('Reset All', 'សម្អាតទាំងអស់') }}</span>
          </button>

          <!-- Export Excel CSV (Downloads Styled PLANEC Excel with Logo/Title/Color) -->
          <button
            type="button"
            :disabled="exporting"
            class="px-3.5 py-2 rounded-xl border text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer disabled:opacity-60"
            :class="
              ui.darkMode
                ? 'bg-[#162742] border-slate-600/80 text-white hover:bg-[#1e3457]'
                : 'bg-[#0B2A4A] border-[#0B2A4A] text-white hover:bg-[#143d6b]'
            "
            @click="$emit('export-excel')"
          >
            <Download class="w-3.5 h-3.5 text-cyan-400" />
            <span>{{ exporting ? ui.tx('Exporting...', 'កំពុងនាំចេញ...') : ui.tx('Export Excel CSV', 'នាំចេញ Excel / CSV') }}</span>
          </button>
        </div>
      </div>

      <!-- Search + Date Range + 6-Stage Filter Pills -->
      <div class="px-5 py-4 space-y-3.5">
        <div v-if="error" class="px-3 py-2 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-xs font-semibold">{{ error }}</div>
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
          <!-- Search Input -->
          <div class="lg:col-span-6 relative">
            <Search
              class="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              :class="ui.darkMode ? 'text-slate-400' : 'text-slate-400'"
            />
            <input
              v-model="searchQuery"
              type="search"
              aria-label="Search quotation orders"
              :placeholder="ui.tx('Search Reference (QT-...), Customer Name, Company, Email, or Phone...', 'ស្វែងរកលេខយោង (QT-...) ឈ្មោះអតិថិជន ក្រុមហ៊ុន អ៊ីមែល ឬទូរស័ព្ទ...')"
              class="w-full pl-10 pr-3.5 py-2.5 text-xs rounded-xl border focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              :class="
                ui.darkMode
                  ? 'bg-[#091426] border-slate-700/80 text-slate-100 placeholder-slate-500'
                  : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
              "
            />
          </div>

          <!-- From / To Date Filters -->
          <div class="lg:col-span-6 flex flex-wrap sm:flex-nowrap items-center gap-2.5">
            <label class="flex items-center gap-2 flex-1 text-xs font-semibold">
              <span class="shrink-0" :class="ui.darkMode ? 'text-slate-400' : 'text-slate-500'">{{ ui.tx('From:', 'ពីថ្ងៃ៖') }}</span>
              <input
                v-model="dateFrom"
                type="date"
                aria-label="Filter from date"
                class="w-full px-3 py-2 text-xs rounded-xl border focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                :class="
                  ui.darkMode
                    ? 'bg-[#091426] border-slate-700/80 text-slate-100'
                    : 'bg-slate-50 border-slate-200 text-slate-900'
                "
              />
            </label>
            <label class="flex items-center gap-2 flex-1 text-xs font-semibold">
              <span class="shrink-0" :class="ui.darkMode ? 'text-slate-400' : 'text-slate-500'">{{ ui.tx('To:', 'ដល់ថ្ងៃ៖') }}</span>
              <input
                v-model="dateTo"
                type="date"
                aria-label="Filter to date"
                class="w-full px-3 py-2 text-xs rounded-xl border focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                :class="
                  ui.darkMode
                    ? 'bg-[#091426] border-slate-700/80 text-slate-100'
                    : 'bg-slate-50 border-slate-200 text-slate-900'
                "
              />
            </label>
            <button
              v-if="hasActiveFilters"
              type="button"
              class="px-2.5 py-2 rounded-xl text-[11px] font-bold shrink-0 cursor-pointer"
              :class="ui.darkMode ? 'text-cyan-300 hover:bg-slate-800' : 'text-[#0074C8] hover:bg-slate-100'"
              @click="clearFilters"
            >
              {{ ui.tx('Clear', 'សម្អាត') }}
            </button>
          </div>
        </div>

        <!-- 6-Stage Status Filter Pills + Auto Telegram Notify Toggle -->
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter quotations by status">
            <button
              v-for="pill in statusPills"
              :key="pill"
              type="button"
              role="tab"
              :aria-selected="statusFilter === pill"
              class="px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer inline-flex items-center gap-1.5"
              :class="
                statusFilter === pill
                  ? ui.darkMode
                    ? 'bg-[#1D3B63] text-white border border-sky-400/50 shadow-xs'
                    : 'bg-[#0B2A4A] text-white border border-[#0B2A4A] shadow-xs'
                  : ui.darkMode
                    ? 'bg-[#12223A] text-slate-300 border border-slate-700/70 hover:bg-[#192f4f]'
                    : 'bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200/80'
              "
              @click="statusFilter = pill"
            >
              <span>{{ pill === 'All' ? ui.tx('All', 'ទាំងអស់') : translateQuotationStatus(pill, ui.language) }}</span>
              <span
                class="text-[10px] px-1.5 py-0.5 rounded-full font-bold"
                :class="
                  statusFilter === pill
                    ? 'bg-white/20 text-white'
                    : ui.darkMode
                      ? 'bg-slate-800 text-slate-400'
                      : 'bg-white text-slate-500'
                "
              >
                {{ stageCounts[pill] ?? 0 }}
              </span>
            </button>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <!-- VAT Filter Pill for Pending VAT Requests -->
            <button
              type="button"
              data-testid="filter-vat-requested-btn"
              class="px-3 py-1.5 rounded-xl border text-[11px] font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer"
              :class="
                vatFilter === 'requested'
                  ? ui.darkMode
                    ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                    : 'bg-amber-100 border-amber-400 text-amber-900'
                  : vatRequestedCount > 0
                    ? ui.darkMode
                      ? 'bg-amber-500/10 border-amber-500/40 text-amber-300 hover:bg-amber-500/20'
                      : 'bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100'
                    : ui.darkMode
                      ? 'bg-slate-800/60 border-slate-700 text-slate-400 hover:bg-slate-800'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
              "
              @click="vatFilter = vatFilter === 'requested' ? 'all' : 'requested'"
            >
              <Receipt class="w-3.5 h-3.5" />
              <span>{{ ui.tx('VAT Requests', 'សំណើសុំ VAT') }}</span>
              <span class="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-amber-500/20">
                {{ vatRequestedCount }}
              </span>
            </button>

            <label
              class="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[11px] font-bold cursor-pointer select-none"
              :class="
                autoNotifyTelegram
                  ? ui.darkMode
                    ? 'bg-sky-500/15 border-sky-500/40 text-sky-200'
                    : 'bg-sky-50 border-sky-200 text-sky-800'
                  : ui.darkMode
                    ? 'bg-slate-800/60 border-slate-700 text-slate-400'
                    : 'bg-slate-50 border-slate-200 text-slate-500'
              "
            >
              <input v-model="autoNotifyTelegram" type="checkbox" class="rounded accent-sky-500" />
              <Send class="w-3 h-3" />
              <span>{{ ui.tx('Auto-notify Telegram on status update', 'ជូនដំណឹង Telegram ស្វ័យប្រវត្តិពេលប្តូរស្ថានភាព') }}</span>
            </label>
          </div>
        </div>
      </div>

      <!-- 8-Column Quotation Orders Table -->
      <div class="overflow-x-auto">
        <table class="quotation-orders-table w-full text-left border-collapse text-xs">
          <thead>
            <tr
              class="border-y text-[11px] font-extrabold"
              :class="
                ui.darkMode
                  ? 'bg-[#10223A] border-slate-700/70 text-slate-200'
                  : 'bg-slate-50 border-slate-200 text-slate-600'
              "
            >
              <th class="px-4 py-3 whitespace-nowrap">{{ ui.tx('Quotation ID & Date', 'លេខសម្រង់តម្លៃ & កាលបរិច្ឆេទ') }}</th>
              <th class="px-3 py-3 whitespace-nowrap">{{ ui.tx('Customer / Company', 'អតិថិជន / ក្រុមហ៊ុន') }}</th>
              <th class="px-3 py-3 whitespace-nowrap">{{ ui.tx('Telegram / Phone', 'Telegram / ទូរស័ព្ទ') }}</th>
              <th class="px-2.5 py-3 text-center whitespace-nowrap">{{ ui.tx('Items', 'មុខទំនិញ') }}</th>
              <th class="px-3 py-3 whitespace-nowrap">{{ ui.tx('VAT (10%)', 'ពន្ធ VAT (10%)') }}</th>
              <th class="px-3 py-3 text-right whitespace-nowrap">{{ ui.tx('Total USD', 'សរុប (USD)') }}</th>
              <th class="px-3 py-3 whitespace-nowrap">{{ ui.tx('Status', 'ស្ថានភាព') }}</th>
              <th class="px-4 py-3 text-right whitespace-nowrap">{{ ui.tx('Actions', 'សកម្មភាព') }}</th>
            </tr>
          </thead>

          <tbody class="divide-y" :class="ui.darkMode ? 'divide-slate-700/60' : 'divide-slate-200'">
            <tr
              v-for="q in filteredOrders"
              :key="q.id"
              class="transition-colors"
            >
              <!-- Quotation ID & Date -->
              <td class="px-4 py-3.5 whitespace-nowrap">
                <button
                  type="button"
                  class="font-mono font-extrabold hover:underline text-left cursor-pointer block"
                  :class="ui.darkMode ? 'text-white' : 'text-[#0B2A4A]'"
                  @click="ui.openPdfQuotation(q)"
                >
                  {{ q.id }}
                </button>
                <div class="font-mono text-[10.5px] mt-0.5" :class="ui.darkMode ? 'text-slate-400' : 'text-slate-500'">
                  {{ formatOrderDateCell(q.dateStr, q.createdAt) }}
                </div>
              </td>

              <!-- Customer / Company -->
              <td class="px-3 py-3.5">
                <div class="font-extrabold" :class="ui.darkMode ? 'text-white' : 'text-slate-900'">
                  {{ q.customerName }}
                </div>
                <div class="text-[11px]" :class="ui.darkMode ? 'text-slate-300' : 'text-slate-600'">
                  {{ q.company || ui.tx('Walk-in Customer', 'អតិថិជនទូទៅ') }}
                </div>
              </td>

              <!-- Telegram / Phone -->
              <td class="px-3 py-3.5 font-mono text-[11px] whitespace-nowrap" :class="ui.darkMode ? 'text-slate-200' : 'text-slate-700'">
                {{ q.telegram || q.phone || '—' }}
              </td>

              <!-- Items Count -->
              <td class="px-2.5 py-3.5 text-center font-extrabold whitespace-nowrap" :class="ui.darkMode ? 'text-white' : 'text-slate-900'">
                {{ Array.isArray(q.items) ? q.items.length : 0 }}
              </td>

              <!-- VAT Management Cell (Admin & Staff Control + Approve Customer VAT Requests) -->
              <td class="px-3 py-3.5 whitespace-nowrap">
                <div class="flex flex-col items-start gap-1.5">
                  <template v-if="q.vatRequestStatus === 'requested'">
                    <span
                      class="px-2 py-0.5 rounded-full text-[10px] font-extrabold border inline-flex items-center gap-1"
                      :class="
                        ui.darkMode
                          ? 'bg-amber-500/20 text-amber-200 border-amber-400/60'
                          : 'bg-amber-50 text-amber-800 border-amber-300'
                      "
                    >
                      <Receipt class="w-3 h-3" />
                      {{ ui.tx('VAT Requested', 'ស្នើសុំ VAT') }}
                    </span>
                    <div class="flex items-center gap-1">
                      <button
                        type="button"
                        :aria-label="`Approve VAT 10% for ${q.id}`"
                        :data-testid="`approve-vat-${q.id}`"
                        class="px-2 py-0.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-extrabold cursor-pointer transition"
                        @click="emitVatToggle(q, true, 'approve')"
                      >
                        {{ ui.tx('Approve 10%', 'អនុម័ត 10%') }}
                      </button>
                      <button
                        type="button"
                        :aria-label="`Decline VAT request for ${q.id}`"
                        class="px-2 py-0.5 rounded-md border text-[10px] font-bold cursor-pointer transition"
                        :class="
                          ui.darkMode
                            ? 'border-slate-600 text-slate-300 hover:bg-slate-800'
                            : 'border-slate-300 text-slate-600 hover:bg-slate-100'
                        "
                        @click="emitVatToggle(q, false, 'decline')"
                      >
                        {{ ui.tx('No VAT', 'មិនដាក់ VAT') }}
                      </button>
                    </div>
                  </template>
                  <template v-else>
                    <button
                      type="button"
                      :aria-label="`Toggle VAT 10% for ${q.id}`"
                      :data-testid="`toggle-vat-${q.id}`"
                      class="px-2.5 py-1 rounded-full text-[10.5px] font-extrabold border inline-flex items-center gap-1 cursor-pointer transition"
                      :class="
                        hasOrderVat(q)
                          ? ui.darkMode
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/45 hover:bg-emerald-500/25'
                            : 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                          : ui.darkMode
                            ? 'bg-slate-800/80 text-slate-300 border-slate-600 hover:bg-slate-700'
                            : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200'
                      "
                      @click="emitVatToggle(q, !hasOrderVat(q), hasOrderVat(q) ? 'remove' : 'approve')"
                    >
                      <Receipt class="w-3 h-3" />
                      <span>
                        {{
                          hasOrderVat(q)
                            ? `VAT 10% (${formatUSD(q.vatAmount)})`
                            : ui.tx('No VAT · +10%', 'គ្មាន VAT · +10%')
                        }}
                      </span>
                    </button>
                  </template>
                </div>
              </td>

              <!-- Total USD -->
              <td class="px-3 py-3.5 text-right font-mono font-extrabold whitespace-nowrap" :class="ui.darkMode ? 'text-white' : 'text-[#0B2A4A]'">
                {{ formatUSD(q.total) }}
              </td>

              <!-- 6-Stage Color-Coded Inline Status Dropdown -->
              <td class="px-3 py-3.5 whitespace-nowrap">
                <select
                  :value="q.status"
                  :aria-label="`Change status for ${q.id}`"
                  class="status-pill-select px-2.5 py-1.5 rounded-full border text-xs font-extrabold cursor-pointer focus:outline-none focus:ring-2 focus:ring-sky-500/50 transition"
                  :class="getStatusPillClasses(q.status, ui.darkMode)"
                  @change="$emit('status-change', { quotation: q, status: $event.target.value, notifyTelegram: autoNotifyTelegram })"
                >
                  <option
                    v-for="st in ALL_QUOTATION_STATUSES"
                    :key="st"
                    :value="st"
                    :class="ui.darkMode ? 'bg-[#0D1B2E] text-white' : 'bg-white text-slate-900'"
                  >
                    {{ translateQuotationStatus(st, ui.language) }}
                  </option>
                </select>
              </td>

              <!-- Actions: Edit | Print PDF | Resend to Telegram | Delete -->
              <td class="px-4 py-3.5 whitespace-nowrap">
                <div class="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    :aria-label="`Edit quotation ${q.id}`"
                    class="px-2.5 py-1.5 rounded-lg border text-xs font-extrabold inline-flex items-center gap-1 transition cursor-pointer"
                    :class="
                      ui.darkMode
                        ? 'bg-[#1B3354] border-sky-400/40 text-white hover:bg-[#244470] hover:border-sky-300/70'
                        : 'bg-[#EEF4FA] border-slate-300 text-[#0B2A4A] hover:bg-[#DCE8F5] hover:border-[#0B2A4A]/40'
                    "
                    @click="$emit('edit', q)"
                  >
                    <Pencil class="w-3.5 h-3.5" :class="ui.darkMode ? 'text-cyan-300' : 'text-sky-600'" />
                    <span>{{ ui.tx('Edit', 'កែសម្រួល') }}</span>
                  </button>

                  <button
                    type="button"
                    :aria-label="`Print PDF for ${q.id}`"
                    title="Reprint Official PLANEC PDF Quotation"
                    class="w-8 h-8 rounded-lg border inline-flex items-center justify-center transition cursor-pointer"
                    :class="
                      ui.darkMode
                        ? 'bg-[#0E2744] border-cyan-400/60 text-cyan-300 hover:bg-[#14375E] hover:text-cyan-200'
                        : 'bg-sky-50 border-sky-400 text-sky-800 hover:bg-sky-100'
                    "
                    @click="ui.openPdfQuotation(q)"
                  >
                    <Printer class="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    :disabled="sendingTelegramId === q.id"
                    :aria-label="`Send Telegram notification for ${q.id}`"
                    title="Send / Resend Quotation Notification to Telegram"
                    class="w-8 h-8 rounded-lg border inline-flex items-center justify-center transition cursor-pointer disabled:opacity-50"
                    :class="
                      ui.darkMode
                        ? 'bg-[#102B46] border-sky-400/60 text-sky-300 hover:bg-[#173E66] hover:text-sky-200'
                        : 'bg-sky-50 border-sky-400 text-sky-700 hover:bg-sky-100'
                    "
                    @click="$emit('resend-telegram', q)"
                  >
                    <Send class="w-3.5 h-3.5" :class="sendingTelegramId === q.id ? 'animate-pulse' : ''" />
                  </button>

                  <button
                    type="button"
                    :aria-label="`Delete quotation ${q.id}`"
                    :data-testid="`delete-quote-${q.id}`"
                    :title="ui.tx('Delete this quotation', 'លុបសម្រង់តម្លៃនេះ')"
                    class="w-8 h-8 rounded-lg border inline-flex items-center justify-center transition cursor-pointer"
                    :class="
                      ui.darkMode
                        ? 'bg-rose-950/50 border-rose-500/50 text-rose-300 hover:bg-rose-900/70 hover:text-rose-100'
                        : 'bg-rose-50 border-rose-300 text-rose-600 hover:bg-rose-100 hover:text-rose-700'
                    "
                    @click="deleteTargetQuotation = q"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="filteredOrders.length === 0">
              <td colspan="8" class="px-5 py-10 text-center text-xs" :class="ui.darkMode ? 'text-slate-400' : 'text-slate-500'">
                {{
                  quotations.length === 0
                    ? ui.tx('All quotation orders are currently at 0.', 'មិនមានសម្រង់តម្លៃបច្ចុប្បន្នទេ (0)។')
                    : ui.tx('No quotation orders match your search, date, or status filter.', 'រកមិនឃើញសម្រង់តម្លៃត្រូវនឹងការស្វែងរក កាលបរិច្ឆេទ ឬស្ថានភាពទេ។')
                }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Live Telegram Notification Activity Log (Admin & Staff Audit Trail) -->
    <div
      class="rounded-2xl border p-4 space-y-3"
      :class="ui.darkMode ? 'bg-[#0D1B2E] border-slate-700/70 text-slate-100' : 'bg-white border-slate-200 text-slate-900'"
    >
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="w-7 h-7 rounded-lg bg-sky-500/15 text-sky-500 inline-flex items-center justify-center">
            <Send class="w-3.5 h-3.5" />
          </span>
          <div>
            <h3 class="text-xs font-extrabold">
              {{ ui.tx('Telegram Notification Activity', 'សកម្មភាពជូនដំណឹងតាម Telegram') }} ({{ telegramLogs.length }})
            </h3>
            <p class="text-[11px]" :class="ui.darkMode ? 'text-slate-400' : 'text-slate-500'">
              {{
                ui.tx(
                  'Every status change, price/discount edit, and manual resend notifies PLANEC Telegram automatically.',
                  'រាល់ការប្តូរស្ថានភាព ការកែតម្លៃ/បញ្ចុះតម្លៃ និងការផ្ញើឡើងវិញនឹងជូនដំណឹងទៅ Telegram PLANEC ដោយស្វ័យប្រវត្តិ។'
                )
              }}
            </p>
          </div>
        </div>
        <button
          v-if="telegramLogs.length > 0"
          type="button"
          class="text-[11px] font-bold hover:underline cursor-pointer"
          :class="ui.darkMode ? 'text-slate-400' : 'text-slate-500'"
          @click="$emit('clear-telegram-logs')"
        >
          {{ ui.tx('Clear Log', 'សម្អាតកំណត់ត្រា') }}
        </button>
      </div>

      <div v-if="telegramLogs.length === 0" class="text-[11px] py-2" :class="ui.darkMode ? 'text-slate-400' : 'text-slate-500'">
        {{
          ui.tx(
            'Change a quotation status or click the blue Telegram icon on any row to dispatch a live Telegram notification.',
            'ប្តូរស្ថានភាពសម្រង់តម្លៃ ឬចុចរូបតំណាង Telegram ពណ៌ខៀវលើជួរណាមួយ ដើម្បីផ្ញើការជូនដំណឹង Telegram ផ្ទាល់។'
          )
        }}
      </div>

      <div v-else class="space-y-2 max-h-48 overflow-y-auto">
        <div
          v-for="log in telegramLogs"
          :key="log.id"
          class="p-3 rounded-xl border text-xs flex flex-wrap items-start justify-between gap-2"
          :class="ui.darkMode ? 'bg-[#091426] border-slate-700/70' : 'bg-slate-50 border-slate-200'"
        >
          <div class="space-y-1 min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-mono font-extrabold text-sky-500">{{ log.quotationId }}</span>
              <span
                class="px-2 py-0.5 rounded-full text-[10px] font-extrabold border"
                :class="
                  log.delivered
                    ? ui.darkMode
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : ui.darkMode
                      ? 'bg-sky-500/15 text-sky-300 border-sky-500/40'
                      : 'bg-sky-50 text-sky-700 border-sky-200'
                "
              >
                {{ log.delivered ? ui.tx('Telegram Delivered', 'បានផ្ញើទៅ Telegram') : ui.tx('Telegram Queued (Preview)', 'ក្នុងជួររង់ចាំ Telegram') }}
              </span>
              <span class="font-bold">{{ log.summary }}</span>
            </div>
            <pre
              v-if="expandedLogId === log.id"
              class="mt-2 p-2.5 rounded-lg text-[11px] font-mono whitespace-pre-wrap overflow-x-auto"
              :class="ui.darkMode ? 'bg-[#0D1B2E] text-slate-300 border border-slate-700' : 'bg-white text-slate-700 border border-slate-200'"
            >{{ log.message }}</pre>
          </div>
          <div class="flex items-center gap-2 shrink-0 text-[11px]">
            <span :class="ui.darkMode ? 'text-slate-400' : 'text-slate-500'">{{ log.timestamp }}</span>
            <button
              type="button"
              class="font-bold text-sky-500 hover:underline cursor-pointer"
              @click="expandedLogId = expandedLogId === log.id ? null : log.id"
            >
              {{ expandedLogId === log.id ? ui.tx('Hide', 'លាក់') : ui.tx('View Payload', 'មើលទិន្នន័យ') }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- In-App Confirmation Modal for "Reset All" -->
    <div
      v-if="resetModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-quotes-title"
      @click.self="resetModalOpen = false"
    >
      <div
        class="w-full max-w-md rounded-2xl border p-6 shadow-2xl space-y-4"
        :class="ui.darkMode ? 'bg-[#0F1E34] border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900'"
      >
        <div class="flex items-start gap-3">
          <div class="w-10 h-10 rounded-xl bg-rose-500/15 text-rose-500 flex items-center justify-center shrink-0">
            <Trash2 class="w-5 h-5" />
          </div>
          <div>
            <h3 id="reset-quotes-title" class="text-base font-extrabold">
              {{ ui.tx('Reset All Quotations?', 'សម្អាតសម្រង់តម្លៃទាំងអស់?') }}
            </h3>
            <p class="text-xs mt-1" :class="ui.darkMode ? 'text-slate-300' : 'text-slate-600'">
              {{
                ui.tx(
                  `This will clear all ${quotations.length} quotation order record(s) from the management pipeline. Export your styled Excel report first if you need a backup.`,
                  `សកម្មភាពនេះនឹងសម្អាតសម្រង់តម្លៃទាំង ${quotations.length} ចេញពីបញ្ជីគ្រប់គ្រង។ សូមនាំចេញរបាយការណ៍ Excel ជាមុនប្រសិនបើត្រូវការរក្សាទុក។`
                )
              }}
            </p>
          </div>
        </div>
        <div class="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            class="px-4 py-2 rounded-xl border text-xs font-bold cursor-pointer"
            :class="ui.darkMode ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-300 text-slate-700 hover:bg-slate-50'"
            @click="resetModalOpen = false"
          >
            {{ ui.tx('Cancel', 'បោះបង់') }}
          </button>
          <button
            type="button"
            class="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold cursor-pointer"
            @click="confirmResetAll"
          >
            {{ ui.tx('Yes, Reset All', 'បាទ/ចាស សម្អាតទាំងអស់') }}
          </button>
        </div>
      </div>
    </div>

    <!-- In-App Confirmation Modal for Single Quotation Deletion -->
    <div
      v-if="deleteTargetQuotation"
      class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-single-quote-title"
      @click.self="deleteTargetQuotation = null"
    >
      <div
        class="w-full max-w-md rounded-2xl border p-6 shadow-2xl space-y-4"
        :class="ui.darkMode ? 'bg-[#0F1E34] border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900'"
      >
        <div class="flex items-start gap-3">
          <div class="w-10 h-10 rounded-xl bg-rose-500/15 text-rose-500 flex items-center justify-center shrink-0">
            <Trash2 class="w-5 h-5" />
          </div>
          <div>
            <h3 id="delete-single-quote-title" class="text-base font-extrabold">
              {{ ui.tx('Delete Quotation?', 'លុបសម្រង់តម្លៃនេះ?') }}
            </h3>
            <p class="text-xs mt-1" :class="ui.darkMode ? 'text-slate-300' : 'text-slate-600'">
              {{
                ui.tx(
                  `Remove quotation ${deleteTargetQuotation.id} (${deleteTargetQuotation.customerName} · ${formatUSD(deleteTargetQuotation.total)})? Other quotations will remain unchanged.`,
                  `លុបសម្រង់តម្លៃ ${deleteTargetQuotation.id} (${deleteTargetQuotation.customerName} · ${formatUSD(deleteTargetQuotation.total)})? សម្រង់តម្លៃផ្សេងទៀតនឹងនៅរក្សាទុកដដែល។`
                )
              }}
            </p>
          </div>
        </div>
        <div class="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            class="px-4 py-2 rounded-xl border text-xs font-bold cursor-pointer"
            :class="ui.darkMode ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-300 text-slate-700 hover:bg-slate-50'"
            @click="deleteTargetQuotation = null"
          >
            {{ ui.tx('Cancel', 'បោះបង់') }}
          </button>
          <button
            type="button"
            data-testid="confirm-delete-single-quote-btn"
            class="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold cursor-pointer"
            @click="confirmDeleteSingle"
          >
            {{ ui.tx('Delete Quotation', 'លុបសម្រង់តម្លៃ') }}
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue';
import { Download, Pencil, Printer, Receipt, Search, Send, Trash2 } from 'lucide-vue-next';
import { useAuthStore } from '../stores/auth.js';
import { useUiStore } from '../stores/ui.js';
import { ALL_QUOTATION_STATUSES, formatUSD } from '../utils/quotation.js';
import { translateQuotationStatus } from '../utils/i18n.js';
import {
  computeQuotationStageCounts,
  filterQuotationOrders,
  formatOrderDateCell,
  getStatusPillClasses,
} from '../utils/quotationOrders.js';

const props = defineProps({
  quotations: { type: Array, default: () => [] },
  exporting: { type: Boolean, default: false },
  sendingTelegramId: { type: String, default: '' },
  telegramLogs: { type: Array, default: () => [] },
});

const emit = defineEmits([
  'status-change',
  'edit',
  'resend-telegram',
  'delete-order',
  'toggle-vat',
  'reset-all',
  'export-excel',
  'clear-telegram-logs',
]);

const auth = useAuthStore();
const ui = useUiStore();

const searchQuery = ref('');
const statusFilter = ref('All');
const vatFilter = ref('all');
const dateFrom = ref('');
const dateTo = ref('');
const autoNotifyTelegram = ref(true);
const resetModalOpen = ref(false);
const deleteTargetQuotation = ref(null);
const expandedLogId = ref(null);

const statusPills = ['All', ...ALL_QUOTATION_STATUSES];

const vatRequestedCount = computed(
  () => props.quotations.filter((q) => q?.vatRequestStatus === 'requested').length
);

const hasActiveFilters = computed(
  () =>
    Boolean(
      searchQuery.value.trim() ||
        statusFilter.value !== 'All' ||
        vatFilter.value !== 'all' ||
        dateFrom.value ||
        dateTo.value
    )
);

const stageCounts = computed(() => computeQuotationStageCounts(props.quotations));

const filteredOrders = computed(() =>
  filterQuotationOrders(props.quotations, {
    search: searchQuery.value,
    status: statusFilter.value,
    dateFrom: dateFrom.value,
    dateTo: dateTo.value,
    vatFilter: vatFilter.value,
  })
);

function hasOrderVat(q) {
  return Boolean(q?.includeVat ?? Number(q?.vatAmount || 0) > 0);
}

function emitVatToggle(q, includeVat, decision) {
  emit('toggle-vat', {
    quotation: q,
    includeVat,
    decision,
    notifyTelegram: autoNotifyTelegram.value,
  });
}

function clearFilters() {
  searchQuery.value = '';
  statusFilter.value = 'All';
  vatFilter.value = 'all';
  dateFrom.value = '';
  dateTo.value = '';
}

function confirmResetAll() {
  resetModalOpen.value = false;
  emit('reset-all');
}

function confirmDeleteSingle() {
  if (!deleteTargetQuotation.value) return;
  const target = deleteTargetQuotation.value;
  deleteTargetQuotation.value = null;
  emit('delete-order', target);
}
</script>
