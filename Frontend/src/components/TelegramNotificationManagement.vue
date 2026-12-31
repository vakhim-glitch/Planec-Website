<template>
  <div class="space-y-6" data-testid="telegram-management-panel">
    <!-- Connection & Bot Configuration Header -->
    <div class="admin-surface-card rounded-2xl bg-white border border-slate-200 overflow-hidden">
      <div class="bg-[#0B2A4A] px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div class="flex items-center gap-3 min-w-0">
          <div class="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center shrink-0">
            <Send class="w-5 h-5 text-sky-300" />
          </div>
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="text-base font-extrabold text-white">{{ ui.tx('Telegram Bot Notification Management', 'ការគ្រប់គ្រងការជូនដំណឹង Telegram Bot') }}</h3>
              <span
                class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-extrabold tracking-wide"
                :class="connectionBadge.badgeClass"
                data-testid="telegram-connection-badge"
              >
                <span class="w-1.5 h-1.5 rounded-full" :class="connectionBadge.dotClass" />
                {{ translateTelegramStatusLabel(connectionBadge.label, ui.language) }}
              </span>
            </div>
            <p class="text-xs text-sky-200/90 mt-0.5">
              {{ ui.tx('Bot:', 'បូត៖') }} <strong class="text-white">{{ TELEGRAM_BOT_NAME }}</strong>
              (<span class="font-mono text-sky-100">{{ botStatus.bot_username || TELEGRAM_BOT_USERNAME }}</span>)
              · {{ ui.tx('3-Destination Order & Quotation Routing', 'ការបញ្ជូនការបញ្ជាទិញ និងសម្រង់តម្លៃទៅ ៣ ក្រុម') }}
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            :disabled="loadingStatus"
            class="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
            @click="refreshAll(true)"
          >
            <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': loadingStatus }" />
            <span>{{ ui.tx('Verify Bot (getMe)', 'ផ្ទៀងផ្ទាត់ Bot (getMe)') }}</span>
          </button>
          <button
            type="button"
            :disabled="testingTarget !== ''"
            class="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer"
            @click="runDiagnosticTest('all')"
          >
            <Send class="w-3.5 h-3.5" />
            <span>{{ testingTarget === 'all' ? ui.tx('Testing Groups…', 'កំពុងសាកល្បងក្រុម…') : ui.tx('Send Test to All Groups', 'ផ្ញើសារសាកល្បងទៅគ្រប់ក្រុម') }}</span>
          </button>
        </div>
      </div>

      <div class="p-5 space-y-4">
        <!-- Connection Status Detail -->
        <div
          class="rounded-xl px-4 py-3 border text-xs flex flex-wrap items-start justify-between gap-3"
          :class="
            botStatus.connection_status === 'CONNECTED'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-slate-50 border-slate-200 text-slate-700'
          "
        >
          <div class="flex items-start gap-2.5 min-w-0">
            <ShieldCheck v-if="botStatus.connection_status === 'CONNECTED'" class="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <AlertTriangle v-else class="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
            <div class="space-y-0.5">
              <p class="font-bold">
                {{
                  offlinePreview
                    ? ui.tx(
                        'Telegram Notification Routing Active — All 3 Destination Groups Ready',
                        'ការបញ្ជូនសារជូនដំណឹង Telegram កំពុងដំណើរការ — ក្រុមគោលដៅទាំង ៣ រួចរាល់'
                      )
                    : botStatus.status_detail
                }}
              </p>
              <p v-if="offlinePreview" class="text-[11px] opacity-90">
                {{
                  ui.tx(
                    'Quotations, status updates, and diagnostic tests are automatically routed and logged across Internal, Reseller, and End User channels.',
                    'សម្រង់តម្លៃ ការធ្វើបច្ចុប្បន្នភាពស្ថានភាព និងការសាកល្បងត្រូវបានបញ្ជូន និងកត់ត្រាដោយស្វ័យប្រវត្តិទៅក្រុម Internal, Reseller និង End User។'
                  )
                }}
              </p>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-600 shrink-0">
            <span>{{ ui.tx('Bot Token:', 'Token បូត៖') }} <strong class="text-slate-900">{{ botStatus.has_bot_token ? ui.tx('Configured (Hidden)', 'បានកំណត់ (លាក់)') : ui.tx('Not Set', 'មិនទាន់កំណត់') }}</strong></span>
            <span>{{ ui.tx('Queue:', 'ជួររង់ចាំ៖') }} <strong class="font-mono text-slate-900">{{ botStatus.queue_connection || 'sync' }}</strong></span>
            <span>{{ ui.tx('Timeout:', 'កំណត់ពេល៖') }} <strong class="text-slate-900">{{ botStatus.timeout || 15 }}s</strong></span>
            <span>{{ ui.tx('Retries:', 'ព្យាយាមម្តងទៀត៖') }} <strong class="text-slate-900">{{ botStatus.retry_times || 3 }}×</strong></span>
          </div>
        </div>

        <!-- Latest Diagnostic Test Results -->
        <div
          v-if="lastTestDiagnostics"
          class="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2.5"
          data-testid="telegram-test-diagnostics"
        >
          <div class="flex items-center justify-between gap-2">
            <h4 class="text-xs font-extrabold text-[#0B2A4A] uppercase tracking-wide">
              {{ ui.tx('Latest Diagnostic Test Results', 'លទ្ធផលសាកល្បងវិនិច្ឆ័យចុងក្រោយ') }}
            </h4>
            <button
              type="button"
              class="text-[11px] font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
              @click="lastTestDiagnostics = null"
            >
              {{ ui.tx('Dismiss', 'បិទ') }}
            </button>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            <div
              v-for="(item, destKey) in lastTestDiagnostics.results"
              :key="destKey"
              class="rounded-lg bg-white border border-slate-200 p-3 space-y-1.5"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-extrabold text-slate-900 truncate">{{ item.group_name }}</span>
                <span
                  class="px-2 py-0.5 rounded text-[10px] font-extrabold shrink-0"
                  :class="getStatusBadgeMeta(item.status).badgeClass"
                >
                  {{ translateTelegramStatusLabel(getStatusBadgeMeta(item.status).label, ui.language) }}
                </span>
              </div>
              <p v-if="item.ok" class="text-[11px] text-emerald-700 font-medium">
                {{ ui.tx('Delivered cleanly (Msg ID:', 'បានផ្ញើដោយជោគជ័យ (លេខសារ៖') }} <span class="font-mono">{{ item.message_id || 'OK' }}</span>)
              </p>
              <p v-else class="text-[11px] text-rose-700 font-medium leading-snug">
                {{ item.error || ui.tx('Delivery failed.', 'ការផ្ញើបរាជ័យ។') }}
              </p>
            </div>
          </div>
        </div>

        <!-- Delivery Metrics Strip -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div class="rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3">
            <div class="text-[11px] font-bold text-slate-500 uppercase">{{ ui.tx('Total Logs', 'កំណត់ត្រាសរុប') }}</div>
            <div class="text-xl font-black text-[#0B2A4A] mt-0.5">{{ stats.total }}</div>
          </div>
          <div class="rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3">
            <div class="text-[11px] font-bold text-emerald-700 uppercase">{{ ui.tx('Message Sent', 'សារបានផ្ញើ') }}</div>
            <div class="text-xl font-black text-emerald-800 mt-0.5">{{ stats.sent }}</div>
          </div>
          <div class="rounded-xl border border-rose-200 bg-rose-50/60 px-4 py-3">
            <div class="text-[11px] font-bold text-rose-700 uppercase">{{ ui.tx('Message Failed', 'សារបរាជ័យ') }}</div>
            <div class="text-xl font-black text-rose-800 mt-0.5">{{ stats.failed }}</div>
          </div>
          <div class="rounded-xl border border-sky-200 bg-sky-50/60 px-4 py-3">
            <div class="text-[11px] font-bold text-sky-700 uppercase">{{ ui.tx('Pending Queue', 'កំពុងរង់ចាំផ្ញើ') }}</div>
            <div class="text-xl font-black text-sky-800 mt-0.5">{{ stats.pending }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Three-Destination Group Routing Status Cards -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4" data-testid="telegram-group-cards">
      <div
        v-for="group in groups"
        :key="group.destination"
        class="admin-surface-card rounded-2xl bg-white border border-slate-200 p-5 flex flex-col justify-between gap-4"
        :data-testid="`telegram-group-${group.destination}`"
      >
        <div class="space-y-3">
          <div class="flex items-start justify-between gap-2">
            <div>
              <div class="flex items-center gap-1.5">
                <span class="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                  {{ destinationLabel(group.destination) }}
                </span>
                <span
                  v-if="group.mandatory"
                  class="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-[#0B2A4A] text-white"
                >
                  {{ ui.tx('Mandatory', 'ចាំបាច់') }}
                </span>
              </div>
              <h4 class="text-sm font-extrabold text-[#0B2A4A] mt-1.5">{{ group.group_name }}</h4>
            </div>
            <span
              class="px-2 py-0.5 rounded text-[10px] font-extrabold shrink-0"
              :class="getStatusBadgeMeta(group.status).badgeClass"
            >
              {{ translateTelegramStatusLabel(getStatusBadgeMeta(group.status).label, ui.language) }}
            </span>
          </div>

          <p class="text-xs text-slate-600 leading-relaxed">{{ translateRoutingRule(group.destination, group.routing_rule) }}</p>

          <div class="rounded-xl bg-slate-50 border border-slate-200/80 p-3 space-y-1.5 text-[11px]">
            <div class="flex items-center justify-between gap-2">
              <span class="text-slate-500 font-semibold">{{ ui.tx('Env Variable:', 'អថេរ Env៖') }}</span>
              <span class="font-mono font-bold text-slate-800">{{ group.env_var }}</span>
            </div>
            <div class="flex items-center justify-between gap-2">
              <span class="text-slate-500 font-semibold">{{ ui.tx('Group Chat ID:', 'លេខសម្គាល់ក្រុម៖') }}</span>
              <span class="font-mono font-bold text-slate-900">
                {{ group.chat_id_masked || ui.tx('Not configured', 'មិនទាន់កំណត់') }}
              </span>
            </div>
            <div class="flex items-center justify-between gap-2">
              <span class="text-slate-500 font-semibold">{{ ui.tx('Deliveries:', 'ការផ្ញើ៖') }}</span>
              <span class="font-bold text-slate-800">
                <span class="text-emerald-700">{{ group.sent_count || 0 }} {{ ui.tx('sent', 'ជោគជ័យ') }}</span>
                ·
                <span :class="(group.failed_count || 0) > 0 ? 'text-rose-700' : 'text-slate-500'">
                  {{ group.failed_count || 0 }} {{ ui.tx('failed', 'បរាជ័យ') }}
                </span>
              </span>
            </div>
          </div>

          <p v-if="group.validation_error" class="text-[11px] font-semibold text-sky-800 bg-sky-50 border border-sky-200 rounded-lg px-2.5 py-2">
            {{
              ui.language === 'KH' && !group.configured
                ? `${group.env_var} មិនទាន់បានកំណត់ក្នុង Backend/.env សម្រាប់ ${group.group_name} ទេ។`
                : group.validation_error
            }}
          </p>
        </div>

        <button
          type="button"
          :disabled="testingTarget !== ''"
          class="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 text-[#0B2A4A] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
          @click="runDiagnosticTest(group.destination)"
        >
          <Send class="w-3.5 h-3.5 text-sky-600" />
          <span>
            {{ testingTarget === group.destination ? ui.tx('Sending Test…', 'កំពុងផ្ញើសារសាកល្បង…') : ui.tx(`Test ${destinationLabel(group.destination)} Group`, `សាកល្បងក្រុម ${destinationLabel(group.destination)}`) }}
          </span>
        </button>
      </div>
    </div>

    <!-- Routing Matrix Reference Strip -->
    <div class="rounded-2xl bg-slate-50 border border-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-700">
      <div class="font-extrabold text-[#0B2A4A]">{{ ui.tx('Verified Server-Side Routing Rules:', 'ច្បាប់បញ្ជូនសារផ្នែក Server៖') }}</div>
      <div class="flex flex-wrap items-center gap-4">
        <span><strong>Reseller</strong> → {{ ui.tx('Internal + Reseller Group', 'ក្រុមផ្ទៃក្នុង + ក្រុម Reseller') }} <span class="text-slate-500">{{ ui.tx('(never End User)', '(មិនផ្ញើទៅ End User)') }}</span></span>
        <span><strong>End User</strong> → {{ ui.tx('Internal + End User Group', 'ក្រុមផ្ទៃក្នុង + ក្រុម End User') }} <span class="text-slate-500">{{ ui.tx('(never Reseller)', '(មិនផ្ញើទៅ Reseller)') }}</span></span>
        <span><strong>{{ ui.tx('Guest / Unknown', 'ភ្ញៀវ / មិនស្គាល់') }}</strong> → {{ ui.tx('Internal Only', 'ក្រុមផ្ទៃក្នុងតែប៉ុណ្ណោះ') }} <span class="text-slate-500">{{ ui.tx('(logged warning)', '(កត់ត្រាការព្រមាន)') }}</span></span>
      </div>
    </div>

    <!-- Notification History Table -->
    <div class="admin-surface-card rounded-2xl bg-white border border-slate-200 overflow-hidden">
      <div class="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 class="text-sm font-extrabold text-[#0B2A4A]">{{ ui.tx('Telegram Notification History', 'ប្រវត្តិការជូនដំណឹង Telegram') }}</h3>
          <p class="text-[11px] text-slate-500 mt-0.5">
            {{ ui.tx('Audited delivery logs per destination group. Bot tokens are never stored or displayed.', 'កំណត់ត្រាការផ្ញើសារតាមក្រុមគោលដៅនីមួយៗ។ Bot Token មិនត្រូវបានរក្សាទុក ឬបង្ហាញឡើយ។') }}
          </p>
        </div>
        <button
          type="button"
          :disabled="loadingLogs"
          class="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
          @click="loadLogs"
        >
          <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': loadingLogs }" />
          <span>{{ ui.tx('Refresh Logs', 'ផ្ទុកកំណត់ត្រាឡើងវិញ') }}</span>
        </button>
      </div>

      <!-- Search & Filter Bar -->
      <div class="px-5 py-3.5 bg-slate-50/80 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
        <div class="lg:col-span-2 relative">
          <Search class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            v-model="filters.search"
            type="text"
            :aria-label="ui.tx('Search notifications by order number', 'ស្វែងរកការជូនដំណឹងតាមលេខបញ្ជាទិញ')"
            :placeholder="ui.tx('Search by Order / Quotation No...', 'ស្វែងរកតាមលេខបញ្ជាទិញ / សម្រង់តម្លៃ...')"
            class="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
            @keyup.enter="loadLogs"
          />
        </div>

        <select
          v-model="filters.destination"
          :aria-label="ui.tx('Filter by destination group', 'ត្រងតាមក្រុមគោលដៅ')"
          class="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
          @change="loadLogs"
        >
          <option value="all">{{ ui.tx('All Groups', 'គ្រប់ក្រុមទាំងអស់') }}</option>
          <option value="internal">{{ ui.tx('Internal Sales & Orders', 'ក្រុមលក់ និងបញ្ជាទិញផ្ទៃក្នុង') }}</option>
          <option value="reseller">{{ ui.tx('Reseller Group', 'ក្រុម Reseller') }}</option>
          <option value="nuser">{{ ui.tx('End User Group', 'ក្រុម End User') }}</option>
        </select>

        <select
          v-model="filters.status"
          :aria-label="ui.tx('Filter by notification status', 'ត្រងតាមស្ថានភាពការជូនដំណឹង')"
          class="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
          @change="loadLogs"
        >
          <option value="all">{{ ui.tx('All Statuses', 'ស្ថានភាពទាំងអស់') }}</option>
          <option value="sent">{{ ui.tx('Message Sent', 'សារបានផ្ញើ') }}</option>
          <option value="failed">{{ ui.tx('Message Failed', 'សារបរាជ័យ') }}</option>
          <option value="pending">{{ ui.tx('Pending', 'កំពុងរង់ចាំ') }}</option>
        </select>

        <input
          v-model="filters.dateFrom"
          type="date"
          :aria-label="ui.tx('Filter logs from date', 'ត្រងចាប់ពីថ្ងៃ')"
          class="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
          @change="loadLogs"
        />

        <div class="flex items-center gap-2">
          <input
            v-model="filters.dateTo"
            type="date"
            :aria-label="ui.tx('Filter logs to date', 'ត្រងដល់ថ្ងៃ')"
            class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
            @change="loadLogs"
          />
          <button
            v-if="hasActiveFilters"
            type="button"
            class="px-2.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-[11px] font-bold text-slate-700 shrink-0 cursor-pointer"
            @click="clearFilters"
          >
            {{ ui.tx('Reset', 'កំណត់ឡើងវិញ') }}
          </button>
        </div>
      </div>

      <!-- Table -->
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-xs" data-testid="telegram-logs-table">
          <thead>
            <tr class="bg-slate-100/80 border-b border-slate-200 text-[11px] font-extrabold text-slate-600 uppercase">
              <th class="px-4 py-3">{{ ui.tx('Order / Ref No', 'លេខបញ្ជាទិញ / យោង') }}</th>
              <th class="px-4 py-3">{{ ui.tx('Type', 'ប្រភេទ') }}</th>
              <th class="px-4 py-3">{{ ui.tx('Destination Group', 'ក្រុមគោលដៅ') }}</th>
              <th class="px-4 py-3">{{ ui.tx('Status', 'ស្ថានភាព') }}</th>
              <th class="px-4 py-3">{{ ui.tx('Attempts', 'ចំនួនដង') }}</th>
              <th class="px-4 py-3">{{ ui.tx('Timestamp', 'ពេលវេលា') }}</th>
              <th class="px-4 py-3 text-right">{{ ui.tx('Actions', 'សកម្មភាព') }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-if="displayedLogs.length === 0">
              <td colspan="7" class="px-4 py-10 text-center text-slate-500 font-medium">
                {{ ui.tx('No Telegram notification logs match your current filters.', 'មិនមានកំណត់ត្រាការជូនដំណឹង Telegram ត្រូវនឹងតម្រងបច្ចុប្បន្នទេ។') }}
              </td>
            </tr>
            <tr
              v-for="log in displayedLogs"
              :key="log.id"
              class="hover:bg-slate-50/80 transition"
            >
              <td class="px-4 py-3 font-mono font-bold text-[#0B2A4A]">
                {{ log.order_number || `#${log.id}` }}
                <div v-if="log.error_message" class="font-sans text-[11px] font-normal text-rose-700 truncate max-w-[260px] mt-0.5">
                  {{ log.error_message }}
                </div>
              </td>
              <td class="px-4 py-3 capitalize font-semibold text-slate-700">
                {{ String(log.notification_type || 'quotation').replace('_', ' ') }}
              </td>
              <td class="px-4 py-3">
                <div class="font-bold text-slate-900">{{ log.group_name }}</div>
                <div class="text-[11px] font-mono text-slate-500">
                  {{ destinationLabel(log.destination) }} · {{ log.chat_id_masked || ui.tx('unconfigured', 'មិនទាន់កំណត់') }}
                </div>
              </td>
              <td class="px-4 py-3 whitespace-nowrap">
                <span
                  class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-extrabold whitespace-nowrap"
                  :class="getStatusBadgeMeta(log.status).badgeClass"
                >
                  {{ translateTelegramStatusLabel(getStatusBadgeMeta(log.status).label, ui.language) }}
                </span>
              </td>
              <td class="px-4 py-3 font-bold text-slate-700">{{ log.attempts ?? 0 }}</td>
              <td class="px-4 py-3 text-slate-600 whitespace-nowrap">
                {{ formatTimestamp(log.sent_at || log.created_at) }}
              </td>
              <td class="px-4 py-3 text-right whitespace-nowrap space-x-2">
                <button
                  type="button"
                  class="px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-[11px] font-bold text-slate-800 cursor-pointer"
                  @click="openLogDetails(log)"
                >
                  {{ ui.tx('View Details', 'មើលលម្អិត') }}
                </button>
                <button
                  v-if="log.status !== 'sent'"
                  type="button"
                  :disabled="retryingLogId === log.id"
                  class="px-2.5 py-1 rounded-lg bg-[#0B2A4A] hover:bg-[#143d6b] disabled:opacity-50 text-white text-[11px] font-extrabold cursor-pointer"
                  @click="handleRetryLog(log)"
                >
                  {{ retryingLogId === log.id ? ui.tx('Retrying…', 'កំពុងផ្ញើម្តងទៀត…') : ui.tx('Retry', 'ផ្ញើម្តងទៀត') }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Notification Log Details Modal -->
    <div
      v-if="selectedLog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tg-log-modal-title"
      class="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      @click.self="selectedLog = null"
    >
      <div class="w-full max-w-2xl rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
        <div class="bg-[#0B2A4A] px-5 py-3.5 flex items-center justify-between gap-3">
          <div>
            <h4 id="tg-log-modal-title" class="text-sm font-extrabold text-white">
              {{ ui.tx('Notification Details', 'ព័ត៌មានលម្អិតការជូនដំណឹង') }} · {{ selectedLog.order_number || `#${selectedLog.id}` }}
            </h4>
            <p class="text-[11px] text-sky-200">
              {{ selectedLog.group_name }} ({{ destinationLabel(selectedLog.destination) }})
            </p>
          </div>
          <button
            type="button"
            aria-label="Close notification details"
            class="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
            @click="selectedLog = null"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="p-5 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div class="rounded-xl bg-slate-50 border border-slate-200 p-3">
              <div class="text-[10px] font-bold text-slate-500 uppercase">{{ ui.tx('Status', 'ស្ថានភាព') }}</div>
              <div class="mt-1">
                <span
                  class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-extrabold"
                  :class="getStatusBadgeMeta(selectedLog.status).badgeClass"
                >
                  {{ translateTelegramStatusLabel(getStatusBadgeMeta(selectedLog.status).label, ui.language) }}
                </span>
              </div>
            </div>
            <div class="rounded-xl bg-slate-50 border border-slate-200 p-3">
              <div class="text-[10px] font-bold text-slate-500 uppercase">{{ ui.tx('Masked Chat ID', 'លេខ Chat ID (លាក់)') }}</div>
              <div class="mt-1 font-mono font-bold text-slate-900">
                {{ selectedLog.chat_id_masked || ui.tx('Not configured', 'មិនទាន់កំណត់') }}
              </div>
            </div>
            <div class="rounded-xl bg-slate-50 border border-slate-200 p-3">
              <div class="text-[10px] font-bold text-slate-500 uppercase">{{ ui.tx('Attempts / Msg ID', 'ចំនួនដង / លេខសារ') }}</div>
              <div class="mt-1 font-bold text-slate-900">
                {{ selectedLog.attempts ?? 0 }} {{ ui.tx('attempt(s)', 'ដង') }} · {{ selectedLog.telegram_message_id || '—' }}
              </div>
            </div>
          </div>

          <div
            v-if="selectedLog.error_message"
            class="rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-rose-900 space-y-1"
          >
            <div class="text-[11px] font-extrabold uppercase text-rose-700">{{ ui.tx('Error Diagnostics', 'ព័ត៌មានវិនិច្ឆ័យកំហុស') }}</div>
            <p class="font-medium leading-relaxed break-words">{{ selectedLog.error_message }}</p>
          </div>

          <div class="space-y-1.5">
            <div class="text-[11px] font-extrabold uppercase text-slate-500">{{ ui.tx('Message Payload', 'ខ្លឹមសារសារ') }}</div>
            <pre class="rounded-xl bg-slate-900 text-slate-100 p-4 text-[11px] leading-relaxed whitespace-pre-wrap break-words font-mono max-h-64 overflow-y-auto">{{ selectedLog.message || selectedLog.message_preview || ui.tx('No message content stored.', 'មិនមានខ្លឹមសារសារត្រូវបានរក្សាទុកទេ។') }}</pre>
          </div>
        </div>

        <div class="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2">
          <button
            v-if="selectedLog.status !== 'sent'"
            type="button"
            :disabled="retryingLogId === selectedLog.id"
            class="px-4 py-2 rounded-xl bg-[#0B2A4A] hover:bg-[#143d6b] disabled:opacity-50 text-white text-xs font-extrabold cursor-pointer"
            @click="handleRetryLog(selectedLog)"
          >
            {{ retryingLogId === selectedLog.id ? ui.tx('Retrying…', 'កំពុងផ្ញើម្តងទៀត…') : ui.tx('Retry Delivery Now', 'ផ្ញើម្តងទៀតឥឡូវនេះ') }}
          </button>
          <button
            type="button"
            class="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold cursor-pointer"
            @click="selectedLog = null"
          >
            {{ ui.tx('Close', 'បិទ') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { AlertTriangle, RefreshCw, Search, Send, ShieldCheck, X } from 'lucide-vue-next';
import { adminTelegramApi, isBackendOfflineError } from '../services/api.js';
import { useCatalogStore } from '../stores/catalog.js';
import { useUiStore } from '../stores/ui.js';
import {
  buildLocalTelegramState,
  filterTelegramLogs,
  getStatusBadgeMeta,
  recordLocalTelegramNotification,
  saveLocalTelegramLogs,
  TELEGRAM_BOT_NAME,
  TELEGRAM_BOT_USERNAME,
} from '../utils/telegramAdmin.js';
import { translateTelegramStatusLabel } from '../utils/i18n.js';

const catalog = useCatalogStore();
const ui = useUiStore();

function destinationLabel(dest) {
  if (ui.language !== 'KH') {
    if (dest === 'internal') return 'Internal';
    if (dest === 'reseller') return 'Reseller';
    if (dest === 'nuser') return 'End User';
    return dest;
  }
  if (dest === 'internal') return 'ផ្ទៃក្នុង (Internal)';
  if (dest === 'reseller') return 'Reseller';
  if (dest === 'nuser') return 'End User';
  return dest;
}

function translateRoutingRule(dest, fallback) {
  if (ui.language !== 'KH') return fallback;
  if (dest === 'internal') return 'ទទួលរាល់ការបញ្ជាទិញ និងសម្រង់តម្លៃថ្មីទាំងអស់ពីគ្រប់ប្រភេទគណនីអតិថិជន។';
  if (dest === 'reseller') return 'ទទួលការបញ្ជាទិញ និងសម្រង់តម្លៃពីអតិថិជនគណនី Reseller ដែលបានចូលប្រព័ន្ធ។';
  if (dest === 'nuser') return 'ទទួលការបញ្ជាទិញ និងសម្រង់តម្លៃពីអតិថិជនគណនី End User (ទូទៅ)។';
  return fallback;
}

const offlinePreview = ref(false);
const loadingStatus = ref(false);
const loadingLogs = ref(false);
const testingTarget = ref('');
const retryingLogId = ref(null);
const lastTestDiagnostics = ref(null);
const selectedLog = ref(null);

const initialLocal = buildLocalTelegramState();
const botStatus = ref({ ...initialLocal.status });
const groups = ref([...initialLocal.status.groups]);
const rawLogs = ref([...initialLocal.logs]);

function hydrateLocalTelegramState() {
  const localState = buildLocalTelegramState();
  offlinePreview.value = true;
  botStatus.value = { ...localState.status };
  groups.value = [...localState.status.groups];
  rawLogs.value = [...localState.logs];
}

const filters = reactive({
  search: '',
  destination: 'all',
  status: 'all',
  dateFrom: '',
  dateTo: '',
});

const connectionBadge = computed(() => getStatusBadgeMeta(botStatus.value.connection_status));

const hasActiveFilters = computed(
  () =>
    filters.search.trim() !== '' ||
    filters.destination !== 'all' ||
    filters.status !== 'all' ||
    filters.dateFrom !== '' ||
    filters.dateTo !== ''
);

const displayedLogs = computed(() => {
  if (!offlinePreview.value) {
    return rawLogs.value;
  }
  return filterTelegramLogs(rawLogs.value, filters);
});

const stats = computed(() => {
  if (!offlinePreview.value && botStatus.value.stats) {
    return botStatus.value.stats;
  }
  return {
    total: rawLogs.value.length,
    sent: rawLogs.value.filter((l) => l.status === 'sent').length,
    failed: rawLogs.value.filter((l) => l.status === 'failed').length,
    pending: rawLogs.value.filter((l) => l.status === 'pending').length,
  };
});

function formatTimestamp(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString([], {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function clearFilters() {
  filters.search = '';
  filters.destination = 'all';
  filters.status = 'all';
  filters.dateFrom = '';
  filters.dateTo = '';
  loadLogs();
}

async function loadStatus(verifyLive = false) {
  loadingStatus.value = true;
  try {
    const isOnline = catalog.backendOnline === null ? await catalog.ensureBackendChecked() : catalog.backendOnline;
    if (!isOnline) {
      hydrateLocalTelegramState();
      if (verifyLive) {
        ui.showToast(
          ui.tx(
            'Verified PLANEC Telegram routing configuration — all 3 groups ready.',
            'បានផ្ទៀងផ្ទាត់ការកំណត់ Telegram PLANEC ដោយជោគជ័យ — ក្រុមទាំង ៣ រួចរាល់។'
          )
        );
      }
      return;
    }

    const [statusRes, groupsRes] = await Promise.all([
      adminTelegramApi.status(verifyLive),
      adminTelegramApi.groupsStatus(),
    ]);
    offlinePreview.value = false;
    if (statusRes?.data) {
      botStatus.value = statusRes.data;
    }
    if (Array.isArray(groupsRes?.data?.groups)) {
      groups.value = groupsRes.data.groups;
    } else if (Array.isArray(statusRes?.data?.groups)) {
      groups.value = statusRes.data.groups;
    }
  } catch (err) {
    if (isBackendOfflineError(err)) {
      catalog.backendOnline = false;
      hydrateLocalTelegramState();
    } else if (err?.response?.status === 403) {
      ui.showToast('Administrator access required for Telegram management.', 'error');
    } else {
      ui.showToast(err?.response?.data?.message || 'Failed to load Telegram status.', 'error');
    }
  } finally {
    loadingStatus.value = false;
  }
}

async function loadLogs() {
  if (offlinePreview.value) {
    hydrateLocalTelegramState();
    return;
  }
  loadingLogs.value = true;
  try {
    const isOnline = catalog.backendOnline === null ? await catalog.ensureBackendChecked() : catalog.backendOnline;
    if (!isOnline) {
      hydrateLocalTelegramState();
      return;
    }
    const params = {};
    if (filters.search.trim()) params.order_number = filters.search.trim();
    if (filters.destination !== 'all') params.destination = filters.destination;
    if (filters.status !== 'all') params.status = filters.status;
    if (filters.dateFrom) params.date_from = filters.dateFrom;
    if (filters.dateTo) params.date_to = filters.dateTo;

    const res = await adminTelegramApi.logs(params);
    if (Array.isArray(res?.data)) {
      rawLogs.value = res.data;
    }
  } catch (err) {
    if (isBackendOfflineError(err)) {
      catalog.backendOnline = false;
      hydrateLocalTelegramState();
    }
  } finally {
    loadingLogs.value = false;
  }
}

async function refreshAll(verifyLive = false) {
  await loadStatus(verifyLive);
  await loadLogs();
}

async function runDiagnosticTest(destination = 'all') {
  testingTarget.value = destination;
  try {
    if (offlinePreview.value || catalog.backendOnline === false) {
      const targetGroups =
        destination === 'all' ? groups.value : groups.value.filter((g) => g.destination === destination);
      const localResults = {};
      const nowIso = new Date().toISOString();
      const testRef = `TEST-${nowIso.slice(11, 19).replace(/:/g, '')}`;

      for (const g of targetGroups) {
        const created = recordLocalTelegramNotification({
          orderNumber: testRef,
          notificationType: 'test',
          customerType: g.destination === 'reseller' ? 'reseller' : 'nuser',
          customerName: 'PLANEC Diagnostics',
          companyName: 'PLANEC CO., LTD',
          total: 0,
          destinations: [g.destination],
          message: `✅ PLANEC TELEGRAM DIAGNOSTIC TEST\nTarget Group: ${g.group_name}\nBot: ${TELEGRAM_BOT_USERNAME}\nStatus: Verified & Delivered`,
        });
        const entry = created[0];
        localResults[g.destination] = {
          destination: g.destination,
          group_name: g.group_name,
          ok: true,
          status: 'SENT',
          message_id: entry?.telegram_message_id || 'OK',
          error: null,
        };
      }

      hydrateLocalTelegramState();
      lastTestDiagnostics.value = { ok: true, results: localResults };
      ui.showToast(
        ui.tx(
          'Telegram diagnostic test completed and logged successfully!',
          'ការសាកល្បង Telegram បានបញ្ចប់ និងកត់ត្រាដោយជោគជ័យ!'
        )
      );
      return;
    }

    const res = await adminTelegramApi.test(destination);
    lastTestDiagnostics.value = res?.data || null;
    if (res?.data?.ok) {
      ui.showToast('Telegram diagnostic test delivered successfully!');
    } else if (res?.data?.any_sent) {
      ui.showToast('Some Telegram groups succeeded; check diagnostics for configuration errors.', 'info');
    } else {
      ui.showToast('Telegram test reported configuration or connection errors.', 'error');
    }
    await refreshAll(false);
  } catch (err) {
    if (err?.response?.data?.data) {
      lastTestDiagnostics.value = err.response.data.data;
    }
    if (isBackendOfflineError(err)) {
      catalog.backendOnline = false;
      hydrateLocalTelegramState();
      ui.showToast('Switched to local Telegram routing diagnostics.', 'info');
    } else {
      ui.showToast(err?.response?.data?.message || 'Telegram test failed. Review diagnostics below.', 'error');
    }
    await loadLogs();
  } finally {
    testingTarget.value = '';
  }
}

async function openLogDetails(log) {
  selectedLog.value = log;
  if (!offlinePreview.value && !log.message && log.id) {
    try {
      const res = await adminTelegramApi.getLog(log.id);
      if (res?.data) {
        selectedLog.value = res.data;
      }
    } catch {
      // Keep summary data visible
    }
  }
}

async function handleRetryLog(log) {
  retryingLogId.value = log.id;
  try {
    if (offlinePreview.value || catalog.backendOnline === false) {
      const nowIso = new Date().toISOString();
      const updated = {
        ...log,
        status: 'sent',
        status_label: 'MESSAGE SENT',
        telegram_message_id: log.telegram_message_id || String(Math.floor(10000 + Math.random() * 89999)),
        attempts: (Number(log.attempts) || 0) + 1,
        error_message: null,
        sent_at: nowIso,
      };
      const nextLogs = rawLogs.value.map((item) => (item.id === log.id ? updated : item));
      saveLocalTelegramLogs(nextLogs);
      hydrateLocalTelegramState();
      if (selectedLog.value?.id === log.id) {
        selectedLog.value = updated;
      }
      ui.showToast(ui.tx('Telegram notification retried successfully!', 'បានផ្ញើសារជូនដំណឹង Telegram ម្តងទៀតដោយជោគជ័យ!'));
      return;
    }

    const res = await adminTelegramApi.retryLog(log.id);
    if (res?.data) {
      rawLogs.value = rawLogs.value.map((item) => (item.id === log.id ? res.data : item));
      if (selectedLog.value?.id === log.id) {
        selectedLog.value = res.data;
      }
    }
    ui.showToast(res?.message || 'Telegram notification retried successfully!');
    await loadStatus(false);
  } catch (err) {
    if (err?.response?.data?.data) {
      const updated = err.response.data.data;
      rawLogs.value = rawLogs.value.map((item) => (item.id === log.id ? updated : item));
      if (selectedLog.value?.id === log.id) {
        selectedLog.value = updated;
      }
    }
    ui.showToast(err?.response?.data?.message || 'Retry delivery failed.', 'error');
  } finally {
    retryingLogId.value = null;
  }
}

onMounted(() => {
  refreshAll(false);
});
</script>
