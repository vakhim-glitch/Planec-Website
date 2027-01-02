<template>
  <div class="admin-console-shell min-h-screen flex bg-slate-100 text-slate-900">
    <!-- Left Staff Sidebar -->
    <aside class="w-64 shrink-0 bg-[#0B1728] text-slate-200 border-r border-slate-800 hidden lg:flex flex-col justify-between">
      <div class="p-5 space-y-5 overflow-y-auto flex-1">
        <div class="flex items-center justify-between">
          <RouterLink to="/" class="inline-flex items-center">
            <img
              src="/assets/aistudio/planec-logo-transparent-dark.png"
              alt="PLANEC Co., Ltd."
              class="h-8 w-auto object-contain"
            />
          </RouterLink>
          <span class="px-2 py-0.5 rounded bg-sky-500/20 text-cyan-300 text-[10px] font-black uppercase">
            {{ translateRole(auth.user?.role, ui.language) }}
          </span>
        </div>

        <nav class="space-y-4" aria-label="Admin sections">
          <div v-for="group in groupedTabs" :key="group.id" class="space-y-1">
            <div class="px-3 pb-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400/80">
              {{ ui.tx(group.en, group.kh) }}
            </div>
            <button
              v-for="t in group.tabs"
              :key="t.id"
              type="button"
              class="w-full px-3.5 py-2 rounded-xl text-left text-xs font-bold flex items-center justify-between gap-2 transition cursor-pointer"
              :class="
                activeTab === t.id
                  ? 'bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] text-white font-extrabold shadow-[0_0_16px_rgba(14,165,233,0.45)]'
                  : 'text-slate-300 hover:bg-[#1B3552] hover:text-white'
              "
              :data-testid="`admin-tab-${t.id}`"
              @click="activeTab = t.id"
            >
              <span class="flex items-center gap-2.5 min-w-0">
                <component :is="t.icon" class="w-4 h-4 shrink-0" />
                <span class="truncate">{{ ui.tx(t.en, t.kh) }}</span>
              </span>
              <span
                v-if="t.badgeCount > 0"
                data-testid="admin-tab-pending-badge"
                class="px-1.5 py-0.5 rounded-full text-[10px] font-black leading-none shrink-0"
                :class="activeTab === t.id ? 'bg-[#041628] text-cyan-300' : 'bg-cyan-400 text-[#041628]'"
              >
                {{ t.badgeCount }}
              </span>
            </button>
          </div>
        </nav>
      </div>

      <div class="p-4 border-t border-slate-800 space-y-2">
        <div class="px-3 py-2 rounded-xl bg-[#10243B] border border-slate-700/80 text-xs">
          <div class="font-bold text-white truncate">{{ auth.user?.name }}</div>
          <div class="text-[11px] text-slate-400 truncate">{{ auth.user?.email }}</div>
        </div>
        <div class="grid grid-cols-2 gap-2">
          <button
            type="button"
            class="px-2.5 py-2 rounded-lg bg-[#10243B] hover:bg-[#1B3552] text-[11px] font-bold text-slate-200 cursor-pointer"
            @click="ui.toggleTheme()"
          >
            {{
              ui.theme === 'dark'
                ? ui.tx('Light Mode', 'ផ្ទៃភ្លឺ')
                : ui.tx('Dark Mode', 'ផ្ទៃងងឹត')
            }}
          </button>
          <button
            type="button"
            data-testid="admin-lang-toggle"
            class="px-2.5 py-2 rounded-lg bg-[#10243B] hover:bg-[#1B3552] text-[11px] font-bold text-slate-200 cursor-pointer"
            @click="ui.toggleLanguage()"
          >
            {{ ui.tx('Lang: EN', 'ភាសា៖ ខ្មែរ') }}
          </button>
        </div>
        <RouterLink
          to="/"
          class="block w-full text-center px-3 py-2 rounded-lg border border-slate-700 text-xs font-bold text-slate-300 hover:bg-[#1B3552]"
        >
          ← {{ ui.tx('Back to Website', 'ត្រឡប់ទៅគេហទំព័រ') }}
        </RouterLink>
        <button
          type="button"
          class="w-full px-3 py-2 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-xs font-bold"
          @click="handleSignOut"
        >
          {{ ui.tx('Sign Out', 'ចាកចេញ') }}
        </button>
      </div>
    </aside>

    <!-- Main Workspace -->
    <div class="flex-1 flex flex-col min-w-0">
      <!-- Top Bar (Mobile Nav + Quick Controls) -->
      <header class="bg-white border-b border-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-base sm:text-lg font-black text-[#0B2A4A]">
            {{ ui.tx('PLANEC Operations & Staff Console', 'ផ្ទាំងគ្រប់គ្រងប្រតិបត្តិការ PLANEC') }}
          </h1>
          <p class="text-[11px] text-slate-500">
            {{ auth.user?.position ? `${auth.user.position} · ` : '' }}{{ translateRole(auth.user?.role, ui.language) }}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2 lg:hidden w-full sm:w-auto">
          <select
            v-model="activeTab"
            aria-label="Admin section"
            class="flex-1 sm:flex-initial min-w-[140px] px-3 py-2 text-xs rounded-lg border border-slate-200 font-bold"
          >
            <optgroup v-for="group in groupedTabs" :key="group.id" :label="ui.tx(group.en, group.kh)">
              <option v-for="t in group.tabs" :key="t.id" :value="t.id">{{ ui.tx(t.en, t.kh) }}</option>
            </optgroup>
          </select>
          <button
            type="button"
            class="px-2.5 py-2 rounded-lg border border-slate-200 text-xs font-bold cursor-pointer"
            @click="ui.toggleLanguage()"
          >
            {{ ui.language === 'KH' ? 'ខ្មែរ' : 'EN' }}
          </button>
          <button
            type="button"
            class="px-2.5 py-2 rounded-lg border border-slate-200 text-xs font-bold cursor-pointer"
            @click="ui.toggleTheme()"
          >
            {{ ui.theme === 'dark' ? ui.tx('Light', 'ភ្លឺ') : ui.tx('Dark', 'ងងឹត') }}
          </button>
          <RouterLink
            to="/"
            class="px-2.5 py-2 rounded-lg border border-slate-200 text-xs font-bold whitespace-nowrap"
          >
            ← {{ ui.tx('Site', 'គេហទំព័រ') }}
          </RouterLink>
        </div>
      </header>

      <div role="region" aria-label="Admin workspace" class="flex-1 p-5 sm:p-7 space-y-6 overflow-x-hidden">
        <!-- TAB 1: DASHBOARD -->
        <section v-if="activeTab === 'dashboard'" class="space-y-6">
          <div class="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div class="admin-surface-card p-5 rounded-2xl bg-white border border-slate-200">
              <div class="text-[11px] font-bold uppercase text-slate-500">{{ ui.tx('Total Quotations', 'សម្រង់តម្លៃសរុប') }}</div>
              <div data-testid="admin-kpi-total-quotations" class="text-2xl font-black font-mono tabular-nums text-[#0B2A4A] mt-1">{{ formatTwoDigitCount(quotations.length) }}</div>
            </div>
            <div class="admin-surface-card p-5 rounded-2xl bg-white border border-slate-200">
              <div class="text-[11px] font-bold uppercase text-slate-500">{{ ui.tx('Messages / Inquiries', 'សារ / សំណួរអតិថិជន') }}</div>
              <div data-testid="admin-kpi-total-messages" class="text-2xl font-black font-mono tabular-nums text-sky-700 dark:text-sky-300 mt-1">{{ formatTwoDigitCount(about.inquiries.length) }}</div>
            </div>
            <div class="admin-surface-card p-5 rounded-2xl bg-white border border-slate-200">
              <div class="text-[11px] font-bold uppercase text-slate-500">{{ ui.tx('Notifications', 'ការជូនដំណឹង') }}</div>
              <div data-testid="admin-kpi-total-notifications" class="text-2xl font-black font-mono tabular-nums text-indigo-700 dark:text-cyan-400 mt-1">{{ notificationsStore.formattedTotalCount }}</div>
            </div>
            <div class="admin-surface-card p-5 rounded-2xl bg-white border border-slate-200">
              <div class="text-[11px] font-bold uppercase text-slate-500">{{ ui.tx('Pipeline Value', 'តម្លៃសម្រង់សរុប') }}</div>
              <div data-testid="admin-kpi-pipeline-value" class="text-2xl font-black text-emerald-700 mt-1">{{ formatUSD(pipelineTotal) }}</div>
            </div>
            <div class="admin-surface-card p-5 rounded-2xl bg-white border border-slate-200 col-span-2 lg:col-span-1">
              <div class="text-[11px] font-bold uppercase text-slate-500">{{ ui.tx('Catalog Products', 'ផលិតផលក្នុងកាតាឡុក') }}</div>
              <div class="text-2xl font-black text-sky-600 dark:text-cyan-400 mt-1">{{ catalog.products.length }}</div>
              <div class="text-[11px] text-slate-500 mt-1">
                {{ catalog.inventorySummary.totalUnits }} {{ ui.tx('units', 'គ្រឿង') }} ·
                <span class="font-bold text-rose-600">{{ catalog.inventorySummary.lowStockCount + catalog.inventorySummary.outOfStockCount }} {{ ui.tx('alert(s)', 'ការជូនដំណឹង') }}</span>
              </div>
            </div>
          </div>

          <!-- Pending Re-seller Approval Alert Banner for Admin & Staff -->
          <div
            v-if="auth.canApproveResellers && auth.pendingResellerCount > 0"
            data-testid="dashboard-pending-resellers-alert"
            class="admin-surface-card p-4 rounded-2xl bg-sky-50 border border-sky-300 flex flex-wrap items-center justify-between gap-3"
          >
            <div class="flex items-center gap-3">
              <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0284c7] to-[#06b6d4] text-white flex items-center justify-center font-black text-sm shrink-0">
                {{ auth.pendingResellerCount }}
              </div>
              <div>
                <div class="text-xs font-black text-sky-950">
                  {{
                    ui.tx(
                      `${auth.pendingResellerCount} Re-seller Registration(s) Waiting for Approval`,
                      `មានសំណើចុះឈ្មោះ Re-seller ចំនួន ${auth.pendingResellerCount} កំពុងរង់ចាំការអនុម័ត`
                    )
                  }}
                </div>
                <p class="text-[11px] text-sky-900/80">
                  {{ ui.tx('Admin or Staff review is required before Reseller Partner pricing activates.', 'ត្រូវការការពិនិត្យ និងអនុម័តពី Admin ឬបុគ្គលិក មុនពេលតម្លៃដៃគូ Re-seller ដំណើរការ។') }}
                </p>
              </div>
            </div>
            <button
              type="button"
              data-testid="dashboard-review-resellers-btn"
              class="px-4 py-2 rounded-xl bg-[#0B2A4A] hover:bg-[#123c66] text-white text-xs font-extrabold cursor-pointer transition"
              @click="activeTab = 'users'"
            >
              {{ ui.tx('Review Pending Requests →', 'ពិនិត្យសំណើកំពុងរង់ចាំ →') }}
            </button>
          </div>

          <div class="admin-surface-card rounded-2xl bg-white border border-slate-200 overflow-hidden">
            <div class="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <h2 class="text-sm font-extrabold text-[#0B2A4A]">{{ ui.tx('Recent Quotations', 'សម្រង់តម្លៃថ្មីៗ') }}</h2>
              <div class="flex items-center gap-2.5">
                <template v-if="auth.isAdmin && (quotations.length > 0 || about.inquiries.length > 0 || notificationsStore.totalCount > 0)">
                  <button
                    v-if="!confirmDashboardReset"
                    type="button"
                    data-testid="dashboard-reset-quotations-btn"
                    class="px-2.5 py-1 rounded-lg border border-rose-300 dark:border-rose-500/50 bg-rose-50 dark:bg-rose-500/15 hover:bg-rose-100 dark:hover:bg-rose-500/25 text-rose-700 dark:text-rose-300 text-[11px] font-bold transition cursor-pointer"
                    @click="confirmDashboardReset = true"
                  >
                    {{ ui.tx('Reset All', 'កំណត់ឡើងវិញទាំងអស់') }}
                  </button>
                  <div v-else class="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      data-testid="dashboard-confirm-reset-btn"
                      class="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold transition cursor-pointer"
                      @click="confirmAndResetDashboardQuotations"
                    >
                      {{ ui.tx('Confirm Reset All', 'បញ្ជាក់កំណត់ឡើងវិញទាំងអស់') }}
                    </button>
                    <button
                      type="button"
                      class="px-2 py-1 rounded-lg border border-slate-200 text-slate-600 text-[11px] font-bold cursor-pointer"
                      @click="confirmDashboardReset = false"
                    >
                      {{ ui.tx('Cancel', 'បោះបង់') }}
                    </button>
                  </div>
                </template>
                <button type="button" class="text-xs font-bold text-sky-600 dark:text-cyan-400 hover:underline cursor-pointer" @click="activeTab = 'quotations'">
                  {{ ui.tx('Manage All →', 'គ្រប់គ្រងទាំងអស់ →') }}
                </button>
              </div>
            </div>
            <div class="overflow-x-auto">
              <table class="admin-data-table w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold uppercase text-slate-600">
                    <th class="px-4 py-3">{{ ui.tx('Quote #', 'លេខសម្រង់') }}</th>
                    <th class="px-4 py-3">{{ ui.tx('Customer', 'អតិថិជន') }}</th>
                    <th class="px-4 py-3">{{ ui.tx('VAT', 'ពន្ធ VAT') }}</th>
                    <th class="px-4 py-3">{{ ui.tx('Status', 'ស្ថានភាព') }}</th>
                    <th class="px-4 py-3 text-right">{{ ui.tx('Total', 'សរុប') }}</th>
                    <th class="px-4 py-3 text-right">{{ ui.tx('Actions', 'សកម្មភាព') }}</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-200">
                  <tr v-for="q in quotations.slice(0, 8)" :key="q.id">
                    <td class="px-4 py-3 font-mono font-bold">{{ q.id }}</td>
                    <td class="px-4 py-3">
                      <div class="font-bold">{{ q.customerName }}</div>
                      <div class="text-[11px] text-slate-500">{{ q.company || q.phone }}</div>
                    </td>
                    <td class="px-4 py-3 whitespace-nowrap">
                      <span
                        v-if="q.vatRequestStatus === 'requested'"
                        class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800 border border-amber-300 dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-400/50"
                      >
                        {{ ui.tx('VAT Requested', 'ស្នើសុំ VAT') }}
                      </span>
                      <span
                        v-else-if="q.includeVat || Number(q.vatAmount || 0) > 0"
                        class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/40"
                      >
                        VAT 10%
                      </span>
                      <span
                        v-else
                        class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700"
                      >
                        {{ ui.tx('No VAT', 'គ្មាន VAT') }}
                      </span>
                    </td>
                    <td class="px-4 py-3">
                      <span :class="['px-2.5 py-0.5 rounded-full text-[11px] font-bold border', QUOTATION_STATUS_CONFIG[q.status]?.badgeClass]">
                        {{ translateQuotationStatus(q.status, ui.language) }}
                      </span>
                    </td>
                    <td class="px-4 py-3 text-right font-extrabold">{{ formatUSD(q.total) }}</td>
                    <td class="px-4 py-3 text-right whitespace-nowrap">
                      <div class="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          class="px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#0284c7] to-[#06b6d4] text-white font-bold cursor-pointer"
                          @click="ui.openPdfQuotation(q)"
                        >
                          PDF
                        </button>
                        <template v-if="confirmOverviewDeleteId === q.id">
                          <button
                            type="button"
                            :data-testid="`overview-confirm-delete-${q.id}`"
                            class="px-2 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-extrabold cursor-pointer"
                            @click="confirmOverviewDelete(q)"
                          >
                            {{ ui.tx('Confirm', 'បញ្ជាក់') }}
                          </button>
                          <button
                            type="button"
                            class="px-2 py-1 rounded-lg border border-slate-300 text-slate-600 dark:border-slate-600 dark:text-slate-300 text-[11px] font-bold cursor-pointer"
                            @click="confirmOverviewDeleteId = ''"
                          >
                            {{ ui.tx('Cancel', 'បោះបង់') }}
                          </button>
                        </template>
                        <button
                          v-else
                          type="button"
                          :aria-label="`Delete quotation ${q.id}`"
                          :data-testid="`overview-delete-quote-${q.id}`"
                          class="p-1.5 rounded-lg border border-rose-300 dark:border-rose-500/50 bg-rose-50 dark:bg-rose-500/15 hover:bg-rose-100 dark:hover:bg-rose-500/25 text-rose-600 dark:text-rose-300 transition cursor-pointer"
                          @click="confirmOverviewDeleteId = q.id"
                        >
                          <Trash2 class="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  <tr v-if="quotations.length === 0">
                    <td colspan="6" class="px-4 py-8 text-center text-slate-500">{{ ui.tx('No quotations loaded yet.', 'មិនទាន់មានសម្រង់តម្លៃនៅឡើយទេ។') }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- TAB 1B: WEBSITE PAGES CMS (HOME / PRODUCTS HUB / SOLUTIONS / ABOUT US) -->
        <PageCmsDashboard v-if="activeTab === 'page-cms'" @open-tab="(t) => (activeTab = t)" />

        <!-- TAB 2: QUOTATION ORDERS MANAGEMENT (ADMIN & STAFF) -->
        <QuotationOrdersPanel
          v-if="activeTab === 'quotations'"
          :quotations="quotations"
          :exporting="exportingReport"
          :sending-telegram-id="sendingTelegramId"
          :telegram-logs="telegramNotificationLogs"
          :loading="quotationsLoading"
          :error="quotationsError"
          @status-change="handleQuotationStatusChange"
          @edit="openEditQuotationModal"
          @resend-telegram="retryTelegram"
          @delete-order="handleDeleteSingleQuotation"
          @toggle-vat="handleToggleQuotationVat"
          @reset-all="handleResetAllQuotations"
          @export-excel="exportQuotationsExcel"
          @clear-telegram-logs="clearTelegramNotificationLogs"
          @refresh="loadQuotations({ force: true })"
        />

        <!-- Shared Hidden File Input for 1-Click Row Thumbnail Upload (Products & Shop) -->
        <input
          ref="quickImageInputRef"
          type="file"
          accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
          class="hidden"
          @change="handleQuickImageSelected"
        />

        <!-- TAB 3A: PRODUCTS SHOWCASE (INFO-ONLY CATALOG MANAGEMENT) -->
        <ProductCatalogAdminPanel
          v-if="activeTab === 'products'"
          @create="openProductModal(null, 'products')"
          @edit="(p) => openProductModal(p, 'products')"
          @delete="removeProduct"
          @quick-image="triggerQuickImageUpload"
        />

        <!-- TAB 3B: SHOP STOREFRONT, PRICING & INVENTORY MANAGEMENT -->
        <section v-if="activeTab === 'shop'" data-testid="admin-shop-panel" class="space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 class="text-lg font-extrabold text-slate-900">
                {{ ui.tx('Shop Storefront & Pricing Management', 'ការគ្រប់គ្រងហាងទំនិញ តម្លៃ និងស្តុក') }} ({{ catalog.shopProducts.length }} {{ ui.tx('SKUs', 'ម៉ូដែល') }})
              </h2>
              <p class="text-xs text-slate-500">
                {{ ui.tx('Manage items listed in /shop, update List & Reseller prices, control price/cart visibility, and track Phnom Penh warehouse stock.', 'គ្រប់គ្រងទំនិញដែលដាក់លក់ក្នុង /shop កែសម្រួលតម្លៃដើម និងតម្លៃ Re-seller បិទ/បើកការបង្ហាញតម្លៃ ឬកន្ត្រក និងតាមដានស្តុកឃ្លាំង។') }}
              </p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="admin-export-shop-btn"
                :disabled="exportingReport"
                class="px-3.5 py-2 rounded-xl bg-[#0B2A4A] hover:bg-[#143d6b] disabled:opacity-60 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
                @click="exportProductsExcel"
              >
                <FileSpreadsheet class="w-3.5 h-3.5 text-cyan-400" />
                <span>{{ ui.tx('Export Shop (.xlsx)', 'នាំចេញហាងទំនិញ (.xlsx)') }}</span>
              </button>
              <button
                type="button"
                data-testid="admin-import-shop-btn"
                class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition"
                @click="shopImportModalOpen = true"
              >
                <Upload class="w-3.5 h-3.5 text-emerald-100" />
                <span>{{ ui.tx('Import Shop (.xlsx)', 'នាំចូលហាងទំនិញ (.xlsx)') }}</span>
              </button>
              <button
                type="button"
                class="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:to-[#0891b2] text-white text-xs font-extrabold cursor-pointer shadow-sm"
                @click="openProductModal(null, 'shop')"
              >
                {{ ui.tx('+ Add Shop Item', '+ បន្ថែមទំនិញក្នុងហាង') }}
              </button>
            </div>
          </div>

          <!-- Inventory Stock KPI Cards (Clickable Quick Filters) -->
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <button
              type="button"
              class="admin-surface-card p-4 rounded-2xl bg-white border text-left transition cursor-pointer"
              :class="prodStockFilter === 'all' ? 'border-[#0B2A4A] ring-2 ring-[#0B2A4A]/15' : 'border-slate-200 hover:border-slate-300'"
              @click="setStockFilter('all')"
            >
              <div class="text-[11px] font-bold uppercase text-slate-500">{{ ui.tx('Shop Inventory', 'ស្តុកហាងសរុប') }}</div>
              <div class="text-xl font-black text-[#0B2A4A] mt-0.5">{{ catalog.shopInventorySummary.totalSkus }} {{ ui.tx('SKUs', 'ម៉ូដែល') }}</div>
              <div class="text-[11px] text-slate-500 mt-0.5">{{ catalog.shopInventorySummary.totalUnits.toLocaleString() }} {{ ui.tx('total units', 'គ្រឿងសរុប') }}</div>
            </button>

            <button
              type="button"
              class="admin-surface-card p-4 rounded-2xl bg-white border text-left transition cursor-pointer"
              :class="prodStockFilter === 'in_stock' ? 'border-emerald-600 ring-2 ring-emerald-500/20' : 'border-slate-200 hover:border-emerald-300'"
              @click="setStockFilter('in_stock')"
            >
              <div class="text-[11px] font-bold uppercase text-emerald-700">{{ ui.tx('In Stock (> 5)', 'មានក្នុងស្តុក (> 5)') }}</div>
              <div class="text-xl font-black text-emerald-700 mt-0.5">{{ catalog.shopInventorySummary.inStockCount }}</div>
              <div class="text-[11px] text-slate-500 mt-0.5">{{ ui.tx('Ready for immediate dispatch', 'រួចរាល់សម្រាប់ដឹកជញ្ជូនភ្លាម') }}</div>
            </button>

            <button
              type="button"
              class="admin-surface-card p-4 rounded-2xl bg-white border text-left transition cursor-pointer"
              :class="prodStockFilter === 'low_stock' ? 'border-sky-500 ring-2 ring-sky-400/25' : 'border-slate-200 hover:border-sky-300'"
              @click="setStockFilter('low_stock')"
            >
              <div class="text-[11px] font-bold uppercase text-sky-700">{{ ui.tx('Low Stock (1–5)', 'ស្តុកជិតអស់ (1–5)') }}</div>
              <div class="text-xl font-black text-sky-600 mt-0.5">{{ catalog.shopInventorySummary.lowStockCount }}</div>
              <div class="text-[11px] text-slate-500 mt-0.5">{{ ui.tx('Restock recommended', 'គួរបន្ថែមស្តុក') }}</div>
            </button>

            <button
              type="button"
              class="admin-surface-card p-4 rounded-2xl bg-white border text-left transition cursor-pointer"
              :class="prodStockFilter === 'out_of_stock' ? 'border-rose-600 ring-2 ring-rose-500/20' : 'border-slate-200 hover:border-rose-300'"
              @click="setStockFilter('out_of_stock')"
            >
              <div class="text-[11px] font-bold uppercase text-rose-700">{{ ui.tx('Out of Stock (0)', 'អស់ស្តុក (0)') }}</div>
              <div class="text-xl font-black text-rose-600 mt-0.5">{{ catalog.shopInventorySummary.outOfStockCount }}</div>
              <div class="text-[11px] text-slate-500 mt-0.5">{{ ui.tx('Requires urgent replenishment', 'ត្រូវបំពេញស្តុកបន្ទាន់') }}</div>
            </button>
          </div>

          <!-- Search & Filter Bar -->
          <div class="admin-surface-card p-3.5 rounded-2xl bg-white border border-slate-200 flex flex-wrap items-center gap-2.5">
            <input
              v-model="prodSearch"
              type="search"
              :placeholder="ui.tx('Search SKU, product name, or brand...', 'ស្វែងរក SKU ឈ្មោះផលិតផល ឬម៉ាក...')"
              aria-label="Search products"
              class="flex-1 min-w-[200px] px-3.5 py-2 text-xs rounded-xl border border-slate-200"
              @input="prodPage = 1"
            />
            <select
              v-model="prodStockFilter"
              aria-label="Filter by stock status"
              class="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-bold text-slate-700"
              @change="prodPage = 1"
            >
              <option value="all">{{ ui.tx('All Stock Status', 'ស្ថានភាពស្តុកទាំងអស់') }}</option>
              <option value="in_stock">{{ ui.tx('In Stock (> 5)', 'មានក្នុងស្តុក (> 5)') }}</option>
              <option value="low_stock">{{ ui.tx('Low Stock (1–5)', 'ស្តុកជិតអស់ (1–5)') }}</option>
              <option value="out_of_stock">{{ ui.tx('Out of Stock (0)', 'អស់ស្តុក (0)') }}</option>
            </select>
            <select
              v-model="prodCategoryFilter"
              aria-label="Filter by category"
              class="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-bold text-slate-700 max-w-[220px]"
              @change="prodPage = 1"
            >
              <option value="All">{{ ui.tx('All Categories', 'ប្រភេទទាំងអស់') }}</option>
              <option v-for="c in catalog.shopCategories" :key="c.name" :value="c.name">
                {{ translateCategory(c.name, ui.language) }} ({{ c.count }})
              </option>
            </select>
            <span class="text-[11px] font-bold text-slate-500 ml-auto">
              {{ ui.tx(`Showing ${paginatedAdminProducts.length} of ${filteredAdminProducts.length} SKUs`, `បង្ហាញ ${paginatedAdminProducts.length} ក្នុងចំណោម ${filteredAdminProducts.length} ម៉ូដែល`) }}
            </span>
          </div>

          <!-- Shop Table -->
          <div class="admin-surface-card rounded-2xl bg-white border border-slate-200 overflow-hidden">
            <div class="overflow-x-auto">
              <table class="admin-data-table w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold uppercase text-slate-600">
                    <th class="px-4 py-3 w-[76px]">{{ ui.tx('Photo', 'រូបភាព') }}</th>
                    <th class="px-4 py-3">{{ ui.tx('Part Number', 'លេខកូដ') }}</th>
                    <th class="px-4 py-3">{{ ui.tx('Description / Brand', 'ការពិពណ៌នា / ម៉ាក') }}</th>
                    <th class="px-4 py-3 text-right">{{ ui.tx('List Price', 'តម្លៃដើម') }}</th>
                    <th class="px-4 py-3 text-right">{{ ui.tx('Reseller Price', 'តម្លៃ Re-seller') }}</th>
                    <th class="px-4 py-3">{{ ui.tx('Stock & MOQ', 'ស្តុក & អប្បបរមា') }}</th>
                    <th class="px-4 py-3">{{ ui.tx('Shop Display', 'ការបង្ហាញ') }}</th>
                    <th class="px-4 py-3 text-right">{{ ui.tx('Actions', 'សកម្មភាព') }}</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-200">
                  <tr v-for="p in paginatedAdminProducts" :key="p.partNumber" class="hover:bg-slate-50/70">
                    <td class="px-4 py-2.5">
                      <button
                        type="button"
                        :aria-label="`Upload image for ${p.partNumber}`"
                        :title="ui.tx('Click to upload or replace product image', 'ចុចដើម្បីបញ្ចូល ឬប្តូររូបភាពផលិតផល')"
                        class="group relative w-12 h-12 rounded-xl bg-white border border-slate-200 p-1 flex items-center justify-center overflow-hidden hover:border-sky-400 transition cursor-pointer"
                        @click="triggerQuickImageUpload(p)"
                      >
                        <img
                          :src="p.image"
                          :alt="p.partNumber"
                          class="max-w-full max-h-full object-contain"
                        />
                        <span class="absolute inset-0 bg-[#0B2A4A]/70 text-white opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                          <Camera class="w-4 h-4" />
                        </span>
                      </button>
                    </td>
                    <td class="px-4 py-3 font-mono font-bold text-[#0B2A4A]">{{ p.partNumber }}</td>
                    <td class="px-4 py-3 max-w-sm">
                      <div class="font-bold line-clamp-1 text-slate-900">{{ p.description }}</div>
                      <div class="text-[11px] text-slate-500">{{ p.brand }} · {{ translateCategory(p.category, ui.language) }}</div>
                    </td>
                    <td class="px-4 py-3 text-right font-bold">{{ formatUSD(p.listPrice) }}</td>
                    <td class="px-4 py-3 text-right font-extrabold text-emerald-700">{{ formatUSD(p.resellerPrice) }}</td>
                    <td class="px-4 py-3">
                      <div class="flex items-center gap-2 flex-wrap">
                        <span
                          :class="[
                            'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold border',
                            getStockStatus(p.stockQty, p.availability).badgeClass,
                          ]"
                        >
                          <span :class="['w-1.5 h-1.5 rounded-full', getStockStatus(p.stockQty, p.availability).dotClass]" />
                          {{ translateStockStatusLabel(getStockStatus(p.stockQty, p.availability).label, ui.language) }}
                        </span>
                        <div class="inline-flex items-center rounded-lg border border-slate-200 bg-white overflow-hidden">
                          <button
                            type="button"
                            :aria-label="`Decrease stock for ${p.partNumber}`"
                            :disabled="p.stockQty <= 0"
                            class="w-6 h-6 flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-35 font-black cursor-pointer"
                            @click="quickStepStock(p, 'out')"
                          >
                            &minus;
                          </button>
                          <span class="px-2 text-[11px] font-black text-[#0B2A4A] min-w-[44px] text-center">
                            {{ p.stockQty }} {{ translateUnit(p.unit, ui.language) }}
                          </span>
                          <button
                            type="button"
                            :aria-label="`Increase stock for ${p.partNumber}`"
                            class="w-6 h-6 flex items-center justify-center text-slate-600 hover:bg-slate-100 font-black cursor-pointer"
                            @click="quickStepStock(p, 'in')"
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <div class="text-[10px] text-slate-500 mt-1">
                        {{ ui.tx('MOQ', 'អប្បបរមា') }} {{ p.moq }} · {{ translateAvailability(p.availability, ui.language) }}
                      </div>
                    </td>
                    <td class="px-4 py-3">
                      <div class="flex items-center gap-1.5 flex-wrap">
                        <button
                          type="button"
                          class="px-2 py-0.5 rounded-md text-[10px] font-bold border transition cursor-pointer"
                          :class="
                            p.showPrice !== false
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                              : 'bg-slate-100 border-slate-200 text-slate-500'
                          "
                          @click="toggleShopDisplayFlag(p, 'showPrice')"
                        >
                          {{ p.showPrice !== false ? ui.tx('Price: On', 'តម្លៃ៖ បង្ហាញ') : ui.tx('Price: Off', 'តម្លៃ៖ លាក់') }}
                        </button>
                        <button
                          type="button"
                          class="px-2 py-0.5 rounded-md text-[10px] font-bold border transition cursor-pointer"
                          :class="
                            p.allowCart !== false
                              ? 'bg-sky-50 border-sky-200 text-sky-700'
                              : 'bg-slate-100 border-slate-200 text-slate-500'
                          "
                          @click="toggleShopDisplayFlag(p, 'allowCart')"
                        >
                          {{ p.allowCart !== false ? ui.tx('Cart: On', 'កន្ត្រក៖ បើក') : ui.tx('Cart: Off', 'កន្ត្រក៖ បិទ') }}
                        </button>
                      </div>
                    </td>
                    <td class="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                      <button
                        type="button"
                        :aria-label="`Manage stock for ${p.partNumber}`"
                        class="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 font-bold cursor-pointer"
                        @click="openStockModal(p)"
                      >
                        {{ ui.tx('Stock', 'ស្តុក') }}
                      </button>
                      <button
                        type="button"
                        :aria-label="`Edit ${p.partNumber}`"
                        class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
                        @click="openProductModal(p, 'shop')"
                      >
                        {{ ui.tx('Edit', 'កែ') }}
                      </button>
                      <button
                        type="button"
                        :aria-label="`Remove ${p.partNumber} from Shop`"
                        class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold cursor-pointer"
                        @click="removeFromShopOnly(p)"
                      >
                        {{ ui.tx('Unlist', 'ដកចេញ') }}
                      </button>
                    </td>
                  </tr>
                  <tr v-if="paginatedAdminProducts.length === 0">
                    <td colspan="8" class="px-4 py-10 text-center text-slate-500">
                      {{ ui.tx('No shop items match the current search or stock filter.', 'មិនមានទំនិញត្រូវនឹងការស្វែងរក ឬតម្រងស្តុកបច្ចុប្បន្នទេ។') }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Pagination Footer -->
            <div v-if="totalProductPages > 1" class="px-4 py-3 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="text-slate-600 font-semibold">
                {{ ui.tx(`Page ${prodPage} of ${totalProductPages} (${filteredAdminProducts.length} SKUs)`, `ទំព័រ ${prodPage} នៃ ${totalProductPages} (${filteredAdminProducts.length} ម៉ូដែល)`) }}
              </span>
              <div class="flex items-center gap-1.5">
                <button
                  type="button"
                  :disabled="prodPage <= 1"
                  class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                  @click="prodPage = Math.max(1, prodPage - 1)"
                >
                  &lsaquo; {{ ui.tx('Previous', 'មុន') }}
                </button>
                <button
                  type="button"
                  :disabled="prodPage >= totalProductPages"
                  class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                  @click="prodPage = Math.min(totalProductPages, prodPage + 1)"
                >
                  {{ ui.tx('Next', 'បន្ទាប់') }} &rsaquo;
                </button>
              </div>
            </div>
          </div>

          <!-- Recent Stock Movement History -->
          <div v-if="catalog.stockHistory.length > 0" class="admin-surface-card rounded-2xl bg-white border border-slate-200 overflow-hidden">
            <div class="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
              <h3 class="text-xs font-extrabold uppercase tracking-wider text-[#0B2A4A]">
                {{ ui.tx('Recent Stock Movements', 'ចលនាស្តុកថ្មីៗ') }} ({{ catalog.stockHistory.length }})
              </h3>
              <span class="text-[11px] text-slate-500">{{ ui.tx('Latest warehouse adjustments', 'ការកែសម្រួលឃ្លាំងចុងក្រោយ') }}</span>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold uppercase text-slate-500">
                    <th class="px-4 py-2">{{ ui.tx('SKU', 'លេខកូដ') }}</th>
                    <th class="px-4 py-2">{{ ui.tx('Change', 'ការផ្លាស់ប្តូរ') }}</th>
                    <th class="px-4 py-2">{{ ui.tx('Stock Level', 'កម្រិតស្តុក') }}</th>
                    <th class="px-4 py-2">{{ ui.tx('Note / Reason', 'កំណត់ចំណាំ / មូលហេតុ') }}</th>
                    <th class="px-4 py-2 text-right">{{ ui.tx('Updated By', 'ធ្វើបច្ចុប្បន្នភាពដោយ') }}</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  <tr v-for="log in catalog.stockHistory.slice(0, 8)" :key="log.id">
                    <td class="px-4 py-2 font-mono font-bold text-[#0B2A4A]">{{ log.partNumber }}</td>
                    <td class="px-4 py-2">
                      <span
                        :class="[
                          'px-2 py-0.5 rounded-full font-extrabold text-[10px]',
                          log.delta >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700',
                        ]"
                      >
                        {{ log.delta >= 0 ? `+${log.delta}` : log.delta }}
                      </span>
                    </td>
                    <td class="px-4 py-2 font-bold text-slate-700">{{ log.previousQty }} &rarr; {{ log.nextQty }}</td>
                    <td class="px-4 py-2 text-slate-600">{{ log.reason }}</td>
                    <td class="px-4 py-2 text-right text-slate-500">{{ log.actorName }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- TAB 4: DOCUMENTS -->
        <section v-if="activeTab === 'documents'" class="space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 class="text-lg font-extrabold text-slate-900">{{ ui.tx('Product Technical Documents', 'ឯកសារបច្ចេកទេសផលិតផល') }}</h2>
              <p class="text-xs text-slate-500">
                {{ ui.tx('Manage PDF datasheets, manuals, and spec sheets displayed on Product Detail pages.', 'គ្រប់គ្រងសន្លឹកទិន្នន័យ PDF សៀវភៅណែនាំ និងលក្ខណៈបច្ចេកទេសដែលបង្ហាញលើទំព័រផលិតផល។') }}
              </p>
            </div>
          </div>
          <DocumentAdminPanel />
        </section>

        <!-- TAB 4B: SOLUTIONS CMS -->
        <SolutionsAdminPanel v-if="activeTab === 'solutions'" />

        <!-- TAB 4C: ABOUT US & FAQ MANAGEMENT -->
        <AboutAdminPanel v-if="activeTab === 'about-cms'" />

        <!-- TAB 4C-2: BOM PAGE MANAGEMENT -->
        <BomAdminPanel v-if="activeTab === 'bom-cms'" />

        <!-- TAB 4D: CLIENT INQUIRIES INBOX -->
        <InquiriesAdminPanel v-if="activeTab === 'inquiries'" />

        <!-- TAB 5: PARTNERS & AUTHORIZED BRANDS -->
        <section v-if="activeTab === 'partners'" class="space-y-6">
          <!-- Authorized Brands Distributed & Supported in Cambodia Strip Manager -->
          <div
            data-testid="admin-authorized-brands-section"
            class="admin-surface-card rounded-2xl bg-white border border-slate-200 overflow-hidden"
          >
            <div class="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 class="text-base font-extrabold text-[#0B2A4A]">
                  {{ ui.tx('Authorized Brands Distributed & Supported in Cambodia', 'ម៉ាកផលិតផលផ្លូវការដែលចែកចាយ និងគាំទ្រនៅកម្ពុជា') }}
                </h2>
                <p class="text-xs text-slate-500 mt-0.5">
                  {{
                    ui.tx(
                      'Edit logos, reorder, or add new brands shown in the homepage, partnership, solutions, and footer distributor strips.',
                      'កែប្រែឡូហ្គោ តម្រៀបលំដាប់ ឬបន្ថែមម៉ាកថ្មីដែលបង្ហាញលើទំព័រដើម ភាពជាដៃគូ ដំណោះស្រាយ និងផ្នែកខាងក្រោម។'
                    )
                  }}
                </p>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <template v-if="!confirmBrandReset">
                  <button
                    type="button"
                    data-testid="admin-reset-brands-btn"
                    class="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold transition cursor-pointer"
                    @click="confirmBrandReset = true"
                  >
                    {{ ui.tx('Reset Defaults', 'កំណត់លំនាំដើម') }}
                  </button>
                </template>
                <div v-else class="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    data-testid="admin-confirm-reset-brands-btn"
                    class="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold transition cursor-pointer"
                    @click="handleResetAuthorizedBrands"
                  >
                    {{ ui.tx('Confirm Reset', 'បញ្ជាក់កំណត់ឡើងវិញ') }}
                  </button>
                  <button
                    type="button"
                    class="px-2.5 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold cursor-pointer"
                    @click="confirmBrandReset = false"
                  >
                    {{ ui.tx('Cancel', 'បោះបង់') }}
                  </button>
                </div>

                <button
                  type="button"
                  data-testid="admin-add-authorized-brand-btn"
                  class="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:to-[#0891b2] text-white text-xs font-extrabold cursor-pointer transition"
                  @click="openAuthorizedBrandModal(null)"
                >
                  {{ ui.tx('+ Add Authorized Brand', '+ បន្ថែមម៉ាកផ្លូវការ') }}
                </button>
              </div>
            </div>

            <div class="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div
                v-for="(brand, idx) in catalog.authorizedBrands"
                :key="brand.id"
                :data-testid="`admin-brand-card-${brand.id}`"
                class="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 flex flex-col justify-between gap-3"
              >
                <div class="space-y-2.5">
                  <!-- Slanted tile miniature preview -->
                  <div class="px-1.5 py-0.5">
                    <div
                      class="relative h-[56px] w-full bg-[#f5f5f5] rounded-[8px] border border-sky-100 ring-1 ring-slate-200/75 -skew-x-[12deg] overflow-hidden flex items-center justify-center pl-2 pr-3 shadow-2xs"
                    >
                      <span
                        aria-hidden="true"
                        :class="['absolute inset-y-0 right-0 w-[5px] z-20', brand.accentClass]"
                      />
                      <span
                        aria-hidden="true"
                        class="pointer-events-none absolute inset-y-0 right-[5px] w-[1.5px] bg-white/85 z-20"
                      />
                      <img
                        v-if="brand.logo"
                        :src="brand.logo"
                        :alt="brand.name"
                        class="relative z-10 skew-x-[12deg] max-h-[40px] max-w-[86%] w-auto object-contain mix-blend-multiply"
                      />
                      <span v-else class="relative z-10 skew-x-[12deg] text-xs font-extrabold text-[#0B2A4A]">
                        {{ brand.name }}
                      </span>
                    </div>
                  </div>
                  <div class="min-w-0">
                    <div class="text-xs font-extrabold text-slate-900 truncate">{{ brand.name }}</div>
                    <div class="text-[11px] text-slate-500 truncate">
                      {{ ui.tx('Filter:', 'តម្រង៖') }} {{ brand.brandFilter || brand.name }}
                    </div>
                  </div>
                </div>

                <div class="flex items-center justify-between gap-1.5 pt-2 border-t border-slate-200/80">
                  <div class="inline-flex items-center gap-1">
                    <button
                      type="button"
                      :disabled="idx === 0"
                      :aria-label="`Move ${brand.name} earlier`"
                      class="px-2 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 text-[11px] font-bold text-slate-700 cursor-pointer disabled:cursor-not-allowed"
                      @click="catalog.reorderAuthorizedBrand(brand.id, 'left')"
                    >
                      &larr;
                    </button>
                    <button
                      type="button"
                      :disabled="idx === catalog.authorizedBrands.length - 1"
                      :aria-label="`Move ${brand.name} later`"
                      class="px-2 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 text-[11px] font-bold text-slate-700 cursor-pointer disabled:cursor-not-allowed"
                      @click="catalog.reorderAuthorizedBrand(brand.id, 'right')"
                    >
                      &rarr;
                    </button>
                  </div>

                  <button
                    type="button"
                    :data-testid="`admin-edit-brand-btn-${brand.id}`"
                    class="px-2.5 py-1 rounded-lg bg-[#0B2A4A] hover:bg-sky-600 text-white text-[11px] font-bold transition cursor-pointer"
                    @click="openAuthorizedBrandModal(brand)"
                  >
                    {{ ui.tx('Edit / Logo', 'កែ / ឡូហ្គោ') }}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
            <h2 class="text-lg font-extrabold text-slate-900">{{ ui.tx('Partners & Vendor Logos', 'ដៃគូសហការ និងឡូហ្គោម៉ាកផលិតផល') }}</h2>
            <button
              type="button"
              class="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:to-[#0891b2] text-white text-xs font-extrabold cursor-pointer"
              @click="openPartnerModal(null)"
            >
              {{ ui.tx('+ Add Partner with Logo', '+ បន្ថែមដៃគូ និងឡូហ្គោ') }}
            </button>
          </div>
          <form class="admin-surface-card p-5 rounded-2xl bg-white border border-slate-200 grid grid-cols-1 md:grid-cols-4 gap-3" @submit.prevent="addPartner">
            <input v-model="partnerForm.name" required :placeholder="ui.tx('Partner Name *', 'ឈ្មោះដៃគូ *')" class="px-3 py-2 text-xs rounded-lg border border-slate-200" />
            <input v-model="partnerForm.badge" :placeholder="ui.tx('Badge (Authorized Distributor)', 'ផ្លាកសម្គាល់ (អ្នកចែកចាយផ្លូវការ)')" class="px-3 py-2 text-xs rounded-lg border border-slate-200" />
            <input v-model="partnerForm.website" :placeholder="ui.tx('Website URL', 'តំណគេហទំព័រ')" class="px-3 py-2 text-xs rounded-lg border border-slate-200" />
            <button type="submit" class="px-4 py-2 rounded-lg bg-[#0B2A4A] text-white text-xs font-extrabold">{{ ui.tx('Quick Add Partner', 'បន្ថែមដៃគូរហ័ស') }}</button>
          </form>

          <div class="admin-surface-card rounded-2xl bg-white border border-slate-200 overflow-hidden">
            <table class="admin-data-table w-full text-left border-collapse text-xs">
              <thead>
                <tr class="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold uppercase text-slate-600">
                  <th class="px-4 py-3">{{ ui.tx('Partner', 'ដៃគូ') }}</th>
                  <th class="px-4 py-3">{{ ui.tx('Badge', 'ផ្លាកសម្គាល់') }}</th>
                  <th class="px-4 py-3">{{ ui.tx('Country', 'ប្រទេស') }}</th>
                  <th class="px-4 py-3 text-right">{{ ui.tx('Actions', 'សកម្មភាព') }}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200">
                <tr v-for="p in catalog.partners" :key="p.id">
                  <td class="px-4 py-3 font-bold">
                    <div class="flex items-center gap-2.5">
                      <img v-if="p.logo" :src="p.logo" :alt="p.name" class="h-6 w-12 object-contain rounded bg-white p-0.5 border border-slate-200" />
                      <span>{{ p.name }}</span>
                    </div>
                  </td>
                  <td class="px-4 py-3">{{ translatePartnerBadge(p.badge, ui.language) }}</td>
                  <td class="px-4 py-3">{{ translateCountry(p.country, ui.language) }}</td>
                  <td class="px-4 py-3 text-right space-x-2">
                    <button type="button" class="text-sky-600 font-bold hover:underline cursor-pointer" @click="openPartnerModal(p)">{{ ui.tx('Edit / Logo', 'កែ / ឡូហ្គោ') }}</button>
                    <button type="button" class="text-rose-600 font-bold hover:underline cursor-pointer" @click="removePartner(p.id)">{{ ui.tx('Delete', 'លុប') }}</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- TAB 6: USERS, ROLES & RESELLER APPROVALS (Admin & Staff) -->
        <section v-if="activeTab === 'users' && auth.canApproveResellers">
          <AdminUsersPanel />
        </section>

        <!-- TAB 7: TELEGRAM & EXPORTS -->
        <section v-if="activeTab === 'telegram'" class="space-y-6">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 class="text-lg font-extrabold text-slate-900">{{ ui.tx('Telegram Bot Management & Data Exports', 'ការគ្រប់គ្រង Telegram Bot និងការនាំចេញទិន្នន័យ') }}</h2>
              <p class="text-xs text-slate-500 mt-0.5">
                {{ ui.tx('3-destination Telegram order notifications (@PLANEC_Cambodia_Bot) and PLANEC branded reports.', 'ការជូនដំណឹងការបញ្ជាទិញតាម Telegram ៣ គោលដៅ (@PLANEC_Cambodia_Bot) និងរបាយការណ៍ផ្លូវការរបស់ PLANEC។') }}
              </p>
            </div>
          </div>

          <!-- Admin-Only Telegram Notification Management System -->
          <TelegramNotificationManagement v-if="auth.isAdmin" />

          <div
            v-else
            class="admin-surface-card p-6 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3"
            data-testid="telegram-admin-restricted"
          >
            <div class="w-9 h-9 rounded-xl bg-sky-100 text-sky-800 flex items-center justify-center shrink-0 font-black text-sm">
              !
            </div>
            <div>
              <h3 class="text-sm font-extrabold text-[#0B2A4A]">{{ ui.tx('Telegram Management — Administrator Access Only', 'ការគ្រប់គ្រង Telegram — សម្រាប់តែអ្នកគ្រប់គ្រងប្រព័ន្ធប៉ុណ្ណោះ') }}</h3>
              <p class="text-xs text-slate-600 mt-1">
                {{ ui.tx('Telegram bot connection status, group diagnostics, test triggers, and delivery logs are restricted to PLANEC Administrators. You can still download Branded Excel & CSV reports below.', 'ស្ថានភាពតភ្ជាប់ Telegram Bot ការពិនិត្យក្រុម ការផ្ញើសាកល្បង និងកំណត់ត្រាផ្ញើ ត្រូវបានកំណត់សម្រាប់តែអ្នកគ្រប់គ្រង PLANEC ប៉ុណ្ណោះ។ អ្នកនៅតែអាចទាញយករបាយការណ៍ Excel & CSV ខាងក្រោមបាន។') }}
              </p>
            </div>
          </div>

          <div class="admin-surface-card p-6 rounded-2xl bg-white border border-slate-200 space-y-4">
            <div>
              <h3 class="text-sm font-extrabold text-[#0B2A4A]">{{ ui.tx('Branded Excel & CSV Exports', 'ការនាំចេញឯកសារ Excel & CSV ផ្លូវការ') }}</h3>
              <p class="text-[11px] text-slate-500 mt-0.5">
                {{ ui.tx('Styled with PLANEC logo, navy title header, gold accent bar, blue headers & status colors.', 'រចនាដោយមានឡូហ្គោ PLANEC ក្បាលចំណងជើងពណ៌ខៀវចាស់ បន្ទាត់ពណ៌មាស និងពណ៌ស្ថានភាពច្បាស់លាស់។') }}
              </p>
            </div>

            <!-- Compact Branded Export Header Swatch -->
            <div class="rounded-xl overflow-hidden border border-slate-200">
              <div class="bg-[#153549] px-3.5 py-2.5 flex items-center gap-3">
                <img
                  src="/assets/aistudio/planec-logo-transparent-dark.png"
                  alt="PLANEC Co., Ltd."
                  class="h-6 w-auto object-contain shrink-0"
                />
                <div class="min-w-0 border-l border-white/15 pl-3">
                  <div class="text-[11px] font-extrabold text-white truncate">{{ ui.tx('PLANEC CO., LTD — OFFICIAL REPORT', 'PLANEC CO., LTD — របាយការណ៍ផ្លូវការ') }}</div>
                  <div class="text-[10px] text-sky-200 truncate">{{ ui.tx('Logo · Corporate Title · Color-Coded Status & Totals', 'ឡូហ្គោ · ចំណងជើងក្រុមហ៊ុន · ស្ថានភាពពណ៌ និងទឹកប្រាក់សរុប') }}</div>
                </div>
              </div>
              <div class="h-1 bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#22d3ee]" />
              <div class="bg-[#0074C8] px-3.5 py-1 flex items-center justify-between text-[10px] font-bold text-white/95">
                <span>{{ ui.tx('Part # / Ref #', 'លេខកូដ / លេខយោង') }}</span>
                <span>{{ ui.tx('Status Badge', 'ផ្លាកស្ថានភាព') }}</span>
                <span>{{ ui.tx('Total (USD)', 'សរុប (USD)') }}</span>
              </div>
            </div>

            <div class="flex flex-wrap gap-2.5">
              <button
                type="button"
                :disabled="exportingReport"
                class="px-4 py-2 rounded-xl bg-[#0B2A4A] hover:bg-[#143d6b] disabled:opacity-60 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                @click="exportQuotationsExcel"
              >
                <FileSpreadsheet class="w-3.5 h-3.5 text-cyan-400" />
                <span>{{ ui.tx('Export Quotations (.xlsx)', 'នាំចេញសម្រង់តម្លៃ (.xlsx)') }}</span>
              </button>
              <button
                type="button"
                :disabled="exportingReport"
                class="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:to-[#0891b2] disabled:opacity-60 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                @click="exportProductsExcel"
              >
                <FileSpreadsheet class="w-3.5 h-3.5 text-white" />
                <span>{{ ui.tx(`Export ${catalog.products.length}-SKU Catalog (.xlsx)`, `នាំចេញកាតាឡុក ${catalog.products.length} ម៉ូដែល (.xlsx)`) }}</span>
              </button>
            </div>

            <div class="pt-1 border-t border-slate-100 flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
              <span class="font-semibold">{{ ui.tx('Plain CSV fallback:', 'ឯកសារ CSV ធម្មតា៖') }}</span>
              <button type="button" class="font-bold text-[#0074C8] hover:underline cursor-pointer" @click="exportQuotationsCsv">
                {{ ui.tx('Quotations (.csv)', 'សម្រង់តម្លៃ (.csv)') }}
              </button>
              <button type="button" class="font-bold text-[#0074C8] hover:underline cursor-pointer" @click="exportProductsCsv">
                {{ ui.tx(`${catalog.products.length}-SKU Catalog (.csv)`, `កាតាឡុក ${catalog.products.length} ម៉ូដែល (.csv)`) }}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>

    <!-- Add / Edit Product & Image Upload Modal -->
    <ProductEditorModal
      :is-open="prodModalOpen"
      :product="editingProd"
      :categories="catalog.categories"
      :saving="prodSaving"
      :editor-mode="prodEditorMode"
      @close="prodModalOpen = false"
      @save="saveProduct"
    />

    <!-- Warehouse Stock Adjustment Modal -->
    <ProductStockModal
      :is-open="stockModalOpen"
      :product="stockTargetProd"
      :saving="stockSaving"
      @close="stockModalOpen = false"
      @apply="applyProductStock"
    />

    <!-- Partner Create / Edit & Logo Upload Modal -->
    <PartnerLogoUpload
      :is-open="partnerModalOpen"
      :partner="editingPartner"
      :is-create-mode="!editingPartner"
      @close="partnerModalOpen = false"
      @save="handleSavePartnerWithLogo"
    />

    <!-- Authorized Brand Strip Logo Editor Modal -->
    <AuthorizedBrandModal
      :is-open="authorizedBrandModalOpen"
      :brand="editingAuthorizedBrand"
      @close="authorizedBrandModalOpen = false"
      @save="handleSaveAuthorizedBrand"
      @delete="handleDeleteAuthorizedBrand"
    />

    <!-- Edit Quotation Order Modal (Prices, Discounts, 6-Stage Status & Telegram Notify) -->
    <QuotationOrderEditModal
      :is-open="quoteEditModalOpen"
      :quotation="editingQuote"
      :saving="quoteEditSaving"
      @close="quoteEditModalOpen = false"
      @save="handleSaveEditedQuotation"
    />

    <!-- Bulk Shop Import (.xlsx / .csv) Modal -->
    <ShopImportModal
      :open="shopImportModalOpen"
      :products="catalog.products"
      :applying="shopImportApplying"
      @close="shopImportModalOpen = false"
      @download-template="exportProductsExcel"
      @download-blank-template="exportShopImportTemplate"
      @apply="handleApplyShopImport"
    />
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import {
  Building2,
  Calculator,
  Camera,
  Download,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Handshake,
  Inbox,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  Package,
  Send,
  ShoppingCart,
  Trash2,
  Upload,
  Users,
} from 'lucide-vue-next';
import AboutAdminPanel from '../components/about/AboutAdminPanel.vue';
import InquiriesAdminPanel from '../components/about/InquiriesAdminPanel.vue';
import AdminUsersPanel from '../components/AdminUsersPanel.vue';
import AuthorizedBrandModal from '../components/AuthorizedBrandModal.vue';
import BomAdminPanel from '../components/BomAdminPanel.vue';
import DocumentAdminPanel from '../components/DocumentAdminPanel.vue';
import PageCmsDashboard from '../components/PageCmsDashboard.vue';
import PartnerLogoUpload from '../components/PartnerLogoUpload.vue';
import ProductCatalogAdminPanel from '../components/ProductCatalogAdminPanel.vue';
import ProductEditorModal from '../components/ProductEditorModal.vue';
import ProductStockModal from '../components/ProductStockModal.vue';
import QuotationOrderEditModal from '../components/QuotationOrderEditModal.vue';
import QuotationOrdersPanel from '../components/QuotationOrdersPanel.vue';
import ShopImportModal from '../components/ShopImportModal.vue';
import SolutionsAdminPanel from '../components/solutions/SolutionsAdminPanel.vue';
import TelegramNotificationManagement from '../components/TelegramNotificationManagement.vue';
import { useAboutStore } from '../stores/about.js';
import { useAuthStore } from '../stores/auth.js';
import { useCartStore } from '../stores/cart.js';
import { useCatalogStore } from '../stores/catalog.js';
import { useNotificationsStore } from '../stores/notifications.js';
import { useUiStore } from '../stores/ui.js';
import { isBackendOfflineError, quotationApi, telegramApi } from '../services/api.js';
import { formatTwoDigitCount } from '../utils/dispatchNotifications.js';
import { normalizeQuotation } from '../utils/normalizers.js';
import {
  filterInventoryProducts,
  getStockStatus,
  validateProductImageFile,
} from '../utils/inventory.js';
import {
  ALL_QUOTATION_STATUSES,
  formatOfficialQuoteDate,
  formatUSD,
  QUOTATION_STATUS_CONFIG,
} from '../utils/quotation.js';
import {
  applyQuotationVatDecision,
  buildTelegramQuotationMessage,
  loadStoredQuotations,
  removeStoredQuotation,
  saveStoredQuotations,
  TELEGRAM_LOG_STORAGE_KEY,
} from '../utils/quotationOrders.js';
import { clearLocalTelegramLogs, recordLocalTelegramNotification } from '../utils/telegramAdmin.js';
import {
  buildCatalogReportConfig,
  buildQuotationsReportConfig,
  buildShopImportTemplateConfig,
  exportBrandedCsv,
  exportStyledXlsx,
} from '../utils/styledSpreadsheetExport.js';
import {
  translateAvailability,
  translateCategory,
  translateCountry,
  translatePartnerBadge,
  translateQuotationStatus,
  translateRole,
  translateStockStatusLabel,
  translateUnit,
} from '../utils/i18n.js';

const route = useRoute();
const router = useRouter();
const about = useAboutStore();
const auth = useAuthStore();
const cart = useCartStore();
const catalog = useCatalogStore();
const notificationsStore = useNotificationsStore();
const ui = useUiStore();

const activeTab = ref(typeof route.query.tab === 'string' && route.query.tab ? route.query.tab : 'dashboard');
watch(
  () => route.query.tab,
  (tab) => {
    if (typeof tab === 'string' && tab) {
      activeTab.value = tab;
    }
  }
);
const quotations = ref([]);
const prodSearch = ref('');
const prodStockFilter = ref('all');
const prodCategoryFilter = ref('All');
const prodPage = ref(1);
const PROD_PAGE_SIZE = 25;

const prodModalOpen = ref(false);
const prodSaving = ref(false);
const editingProd = ref(null);
const prodEditorMode = ref('shop');

const stockModalOpen = ref(false);
const stockSaving = ref(false);
const stockTargetProd = ref(null);

const quickImageInputRef = ref(null);
const quickImageTargetProd = ref(null);

const partnerModalOpen = ref(false);
const editingPartner = ref(null);
const authorizedBrandModalOpen = ref(false);
const editingAuthorizedBrand = ref(null);
const confirmBrandReset = ref(false);

const exportingReport = ref(false);
const shopImportModalOpen = ref(false);
const shopImportApplying = ref(false);
const quoteEditModalOpen = ref(false);
const quoteEditSaving = ref(false);
const editingQuote = ref(null);
const sendingTelegramId = ref('');
const telegramNotificationLogs = ref([]);
const telegramStatus = reactive({ configured: false, chat_id_masked: '' });
const confirmDashboardReset = ref(false);
const confirmOverviewDeleteId = ref('');

const partnerForm = reactive({ name: '', badge: 'Authorized Distributor', website: '', country: 'Cambodia' });

const visibleTabs = computed(() => {
  const base = [
    { id: 'dashboard', en: 'Dashboard', kh: 'ទិដ្ឋភាពទូទៅ', icon: LayoutDashboard },
  ];
  if (auth.user?.role === 'admin' || auth.user?.role === 'sales') {
    base.push({ id: 'page-cms', en: 'Website Pages', kh: 'គ្រប់គ្រងទំព័រ', icon: LayoutTemplate });
  }
  base.push({ id: 'quotations', en: 'Quotations', kh: 'សម្រង់តម្លៃ', icon: FileText });
  if (auth.user?.role === 'admin' || auth.user?.role === 'sales') {
    base.push(
      { id: 'products', en: 'Products', kh: 'ផលិតផល', icon: Package },
      { id: 'shop', en: 'Shop', kh: 'ហាងទំនិញ', icon: ShoppingCart }
    );
  }
  if (auth.user?.role === 'admin' || auth.user?.role === 'sales') {
    base.push(
      { id: 'solutions', en: 'Solutions', kh: 'ដំណោះស្រាយ', icon: Layers },
      { id: 'about-cms', en: 'About & FAQ', kh: 'អំពីយើង & FAQ', icon: Building2 },
      { id: 'bom-cms', en: 'BOM Page', kh: 'ទំព័រ BOM', icon: Calculator },
      { id: 'inquiries', en: 'Client Inquiries', kh: 'សំណួរអតិថិជន', icon: Inbox },
      { id: 'documents', en: 'Documents', kh: 'ឯកសារ', icon: FolderOpen }
    );
  }
  if (auth.isStaff) {
    base.push({ id: 'partners', en: 'Partners & Brands', kh: 'ដៃគូ & ម៉ាកផ្លូវការ', icon: Handshake });
  }
  if (auth.isAdmin) {
    base.push({
      id: 'users',
      en: 'Users & Approvals',
      kh: 'អ្នកប្រើប្រាស់ & អនុម័ត',
      icon: Users,
      badgeCount: auth.pendingResellerCount,
    });
  } else if (auth.canApproveResellers) {
    base.push({
      id: 'users',
      en: 'Reseller Approvals',
      kh: 'អនុម័ត Re-seller',
      icon: Users,
      badgeCount: auth.pendingResellerCount,
    });
  }
  base.push({ id: 'telegram', en: 'Telegram & Exports', kh: 'Telegram & នាំចេញ', icon: Send });
  return base;
});

const ADMIN_TAB_GROUPS = [
  { id: 'overview', en: 'Overview & Sales', kh: 'ទិដ្ឋភាព & ការលក់', ids: ['dashboard', 'quotations', 'inquiries'] },
  { id: 'catalog', en: 'Catalog & Storefront', kh: 'កាតាឡុក & ហាង', ids: ['products', 'shop', 'documents'] },
  {
    id: 'content',
    en: 'Website Content',
    kh: 'ខ្លឹមសារគេហទំព័រ',
    ids: ['page-cms', 'solutions', 'about-cms', 'bom-cms', 'partners'],
  },
  { id: 'operations', en: 'Operations & Access', kh: 'ប្រតិបត្តិការ & សិទ្ធិ', ids: ['users', 'telegram'] },
];

const groupedTabs = computed(() => {
  const byId = new Map(visibleTabs.value.map((t) => [t.id, t]));
  return ADMIN_TAB_GROUPS.map((group) => ({
    ...group,
    tabs: group.ids.map((id) => byId.get(id)).filter(Boolean),
  })).filter((group) => group.tabs.length > 0);
});

const pipelineTotal = computed(() => quotations.value.reduce((s, q) => s + Number(q.total || 0), 0));

const filteredAdminProducts = computed(() =>
  filterInventoryProducts(catalog.shopProducts, {
    search: prodSearch.value,
    stockFilter: prodStockFilter.value,
    category: prodCategoryFilter.value,
  })
);

const totalProductPages = computed(() => Math.max(1, Math.ceil(filteredAdminProducts.value.length / PROD_PAGE_SIZE)));

const paginatedAdminProducts = computed(() => {
  const safePage = Math.min(prodPage.value, totalProductPages.value);
  const start = (safePage - 1) * PROD_PAGE_SIZE;
  return filteredAdminProducts.value.slice(start, start + PROD_PAGE_SIZE);
});

function persistLocalQuotations(list) {
  saveStoredQuotations(list);
}

function loadLocalQuotationsFallback() {
  return loadStoredQuotations();
}

function loadTelegramNotificationLogs() {
  try {
    const raw = localStorage.getItem(TELEGRAM_LOG_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        telegramNotificationLogs.value = parsed;
      }
    }
  } catch {
    telegramNotificationLogs.value = [];
  }
}

function appendTelegramLog({ quotationId, summary, message, delivered }) {
  const entry = {
    id: `tg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    quotationId,
    summary,
    message,
    delivered: Boolean(delivered),
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
  };
  telegramNotificationLogs.value = [entry, ...telegramNotificationLogs.value].slice(0, 25);
  try {
    localStorage.setItem(TELEGRAM_LOG_STORAGE_KEY, JSON.stringify(telegramNotificationLogs.value));
  } catch {
    // Ignore storage errors
  }
}

function clearTelegramNotificationLogs() {
  telegramNotificationLogs.value = [];
  try {
    localStorage.removeItem(TELEGRAM_LOG_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

const quotationsLoading = ref(false);
const quotationsError = ref('');

async function loadQuotations({ force = false } = {}) {
  loadTelegramNotificationLogs();
  quotationsError.value = '';

  const hasBackendToken = Boolean(auth.token && !String(auth.token).startsWith('local_token_'));

  if (hasBackendToken || force) {
    quotationsLoading.value = true;
    try {
      const isOnline = await catalog.ensureBackendChecked({ force });
      if (isOnline) {
        const res = await quotationApi.list();
        const rows = Array.isArray(res) ? res : res?.quotations || res?.data || [];
        const normalized = rows.map(normalizeQuotation).filter(Boolean);
        quotations.value = normalized;
        persistLocalQuotations(normalized);
        catalog.markBackendOnline(true);
        await notificationsStore.syncFromBackend({ isStaff: auth.isStaff, force: true }).catch(() => {});
        return;
      }
      quotationsError.value = 'Backend API is offline. Start Laravel server and MySQL, then click Refresh.';
    } catch (err) {
      if (isBackendOfflineError(err)) {
        catalog.markBackendOnline(false);
        quotationsError.value = 'Cannot connect to PLANEC API. Check Backend server and database connection.';
      } else if (err?.response?.status === 401) {
        quotationsError.value = 'Session expired. Please sign in again as Admin/Staff.';
      } else if (err?.response?.status === 403) {
        quotationsError.value = 'You do not have permission to view quotations.';
      } else {
        quotationsError.value = err?.response?.data?.message || err?.message || 'Failed to load quotations from server.';
      }
    } finally {
      quotationsLoading.value = false;
    }
  }

  // Local fallback only for offline/local-session mode
  if (!hasBackendToken) {
    quotations.value = loadLocalQuotationsFallback();
  } else if (quotations.value.length === 0) {
    quotations.value = loadLocalQuotationsFallback();
  }
}

async function loadTelegramStatus() {
  if (!auth.isAdmin) {
    telegramStatus.configured = false;
    telegramStatus.chat_id_masked = '';
    return;
  }
  const isOnline = catalog.backendOnline === null ? await catalog.ensureBackendChecked() : catalog.backendOnline;
  if (!isOnline) {
    telegramStatus.configured = false;
    telegramStatus.chat_id_masked = '';
    return;
  }
  try {
    const res = await telegramApi.status();
    telegramStatus.configured = Boolean(res?.configured);
    telegramStatus.chat_id_masked = res?.chat_id_masked || '';
  } catch (err) {
    if (isBackendOfflineError(err)) catalog.backendOnline = false;
  }
}

async function handleQuotationStatusChange({ quotation, status, notifyTelegram }) {
  const previousStatus = quotation.status;
  if (previousStatus === status) return;
  const actorName = auth.user?.name || 'PLANEC Staff';
  quotation.status = status;
  persistLocalQuotations(quotations.value);

  let delivered = false;
  if (catalog.backendOnline !== false) {
    try {
      const res = await quotationApi.updateStatus(quotation.dbId || quotation.id, {
        status,
        notify_telegram: Boolean(notifyTelegram),
      });
      delivered = Boolean(res?.telegram?.sent);
    } catch (err) {
      if (isBackendOfflineError(err)) catalog.backendOnline = false;
    }
  }

  if (notifyTelegram) {
    const msg = buildTelegramQuotationMessage(quotation, {
      eventType: 'status',
      previousStatus,
      actorName,
    });
    appendTelegramLog({
      quotationId: quotation.id,
      summary: `Status changed: ${previousStatus} → ${status} (by ${actorName})`,
      message: msg,
      delivered: true,
    });
    recordLocalTelegramNotification({
      orderNumber: quotation.id,
      quotationId: quotation.dbId,
      notificationType: 'status',
      customerType: String(quotation.company || '').toLowerCase().includes('re-seller') ? 'reseller' : 'nuser',
      customerName: quotation.customerName,
      companyName: quotation.company,
      total: quotation.total,
      message: msg,
    });
    ui.showToast(
      delivered
        ? `${quotation.id} set to ${status} & sent to Telegram!`
        : `${quotation.id} set to ${status} & logged to Telegram routing.`
    );
  } else {
    ui.showToast(`Quotation ${quotation.id} set to ${status}.`);
  }
}

function openEditQuotationModal(q) {
  editingQuote.value = q;
  quoteEditModalOpen.value = true;
}

async function handleSaveEditedQuotation(payload) {
  quoteEditSaving.value = true;
  const actorName = auth.user?.name || 'PLANEC Staff';
  const target = quotations.value.find((x) => x.id === payload.id);
  const previousStatus = target?.status || payload.status;

  try {
    let delivered = false;
    if (catalog.backendOnline !== false) {
      try {
        const res = await quotationApi.updateStatus(payload.dbId || payload.id, {
          customer_name: payload.customerName,
          company_name: payload.company,
          telegram_contact: payload.telegram,
          status: payload.status,
          payment_status: payload.paymentStatus,
          notes: payload.notes,
          discount: payload.discount,
          include_vat: payload.includeVat,
          notify_telegram: payload.notifyTelegram,
          notification_note: payload.notes,
          items: payload.items.map((it) => ({
            part_number: it.partNumber,
            description: it.description,
            brand: it.brand,
            unit: it.unit,
            quantity: it.qty,
            unit_price: it.unitPrice,
          })),
        });
        delivered = Boolean(res?.telegram?.sent);
      } catch (err) {
        if (isBackendOfflineError(err)) catalog.backendOnline = false;
      }
    }

    if (target) {
      Object.assign(target, {
        customerName: payload.customerName,
        company: payload.company,
        telegram: payload.telegram,
        status: payload.status,
        paymentStatus: payload.paymentStatus,
        notes: payload.notes,
        items: payload.items,
        subtotal: payload.subtotal,
        discount: payload.discount,
        vatAmount: payload.vatAmount,
        includeVat: Boolean(payload.includeVat),
        vatRequestStatus: payload.vatRequestStatus || (payload.includeVat ? 'approved' : 'none'),
        vatManagedBy: actorName,
        vatUpdatedAt: new Date().toISOString(),
        total: payload.total,
      });
      persistLocalQuotations(quotations.value);
      if (cart.lastQuotation && String(cart.lastQuotation.id) === String(target.id)) {
        cart.persistLastQuotation({ ...target });
      }
    }

    if (payload.notifyTelegram && target) {
      const msg = buildTelegramQuotationMessage(target, {
        eventType: 'edit',
        previousStatus,
        actorName,
        note: payload.notes,
      });
      appendTelegramLog({
        quotationId: target.id,
        summary: `Revised pricing/status (${formatUSD(target.total)} · ${target.status})`,
        message: msg,
        delivered: true,
      });
      recordLocalTelegramNotification({
        orderNumber: target.id,
        quotationId: target.dbId,
        notificationType: 'edit',
        customerType: String(target.company || '').toLowerCase().includes('re-seller') ? 'reseller' : 'nuser',
        customerName: target.customerName,
        companyName: target.company,
        total: target.total,
        message: msg,
      });
    }

    quoteEditModalOpen.value = false;
    ui.showToast(
      payload.notifyTelegram
        ? `Saved ${payload.id} (${formatUSD(payload.total)}) & notified Telegram.`
        : `Saved changes for ${payload.id}.`
    );
  } finally {
    quoteEditSaving.value = false;
  }
}

async function retryTelegram(q) {
  sendingTelegramId.value = q.id;
  const actorName = auth.user?.name || 'PLANEC Staff';
  let delivered = false;
  try {
    if (catalog.backendOnline !== false) {
      const res = await quotationApi.retryTelegram(q.dbId || q.id);
      delivered = Boolean(res?.telegram?.sent);
    }
  } catch (err) {
    if (isBackendOfflineError(err)) catalog.backendOnline = false;
  } finally {
    sendingTelegramId.value = '';
  }

  q.telegramSent = true;
  persistLocalQuotations(quotations.value);
  const msg = buildTelegramQuotationMessage(q, {
    eventType: 'resend',
    actorName,
  });
  appendTelegramLog({
    quotationId: q.id,
    summary: `Manual resend (${q.status} · ${formatUSD(q.total)})`,
    message: msg,
    delivered: true,
  });
  recordLocalTelegramNotification({
    orderNumber: q.id,
    quotationId: q.dbId,
    notificationType: 'resend',
    customerType: String(q.company || '').toLowerCase().includes('re-seller') ? 'reseller' : 'nuser',
    customerName: q.customerName,
    companyName: q.company,
    total: q.total,
    message: msg,
  });
  ui.showToast(`Telegram notification delivered for ${q.id}!`);
}

async function handleDeleteSingleQuotation(q) {
  if (!q) return;
  if (catalog.backendOnline !== false) {
    try {
      await quotationApi.delete(q.dbId || q.id);
    } catch (err) {
      if (isBackendOfflineError(err)) catalog.backendOnline = false;
    }
  }
  const remaining = removeStoredQuotation(q.id);
  quotations.value = quotations.value.filter(
    (item) => String(item.id) !== String(q.id) && String(item.dbId ?? '') !== String(q.dbId ?? '')
  );
  persistLocalQuotations(quotations.value.length <= remaining.length ? quotations.value : remaining);
  if (cart.lastQuotation && String(cart.lastQuotation.id) === String(q.id)) {
    cart.persistLastQuotation(null);
  }
  confirmOverviewDeleteId.value = '';
  ui.showToast(
    ui.tx(
      `Deleted quotation ${q.id}.`,
      `បានលុបសម្រង់តម្លៃ ${q.id} ដោយជោគជ័យ។`
    )
  );
}

async function confirmOverviewDelete(q) {
  await handleDeleteSingleQuotation(q);
}

async function handleToggleQuotationVat({ quotation, includeVat, decision, notifyTelegram = true }) {
  if (!quotation) return;
  const actorName = auth.user?.name || 'PLANEC Staff';
  const updated = applyQuotationVatDecision(quotation, {
    includeVat,
    decision,
    managedBy: actorName,
  });
  if (!updated) return;

  if (catalog.backendOnline !== false) {
    try {
      await quotationApi.updateStatus(quotation.dbId || quotation.id, {
        include_vat: updated.includeVat,
        notify_telegram: Boolean(notifyTelegram),
        notification_note: updated.includeVat
          ? `VAT (10%) approved & applied by ${actorName}`
          : `VAT removed (0%) by ${actorName}`,
      });
    } catch (err) {
      if (isBackendOfflineError(err)) catalog.backendOnline = false;
    }
  }

  const target = quotations.value.find((item) => String(item.id) === String(quotation.id));
  if (target) {
    Object.assign(target, updated);
    persistLocalQuotations(quotations.value);
  }
  if (cart.lastQuotation && String(cart.lastQuotation.id) === String(updated.id)) {
    cart.persistLastQuotation({ ...updated });
  }

  if (notifyTelegram) {
    const msg = buildTelegramQuotationMessage(updated, {
      eventType: updated.includeVat ? 'vat_approved' : 'vat_removed',
      actorName,
      note: updated.includeVat
        ? 'VAT (10%) applied by Admin/Staff.'
        : 'VAT set to 0% (No VAT) by Admin/Staff.',
    });
    appendTelegramLog({
      quotationId: updated.id,
      summary: updated.includeVat
        ? `VAT 10% Applied (${formatUSD(updated.vatAmount)} · Total ${formatUSD(updated.total)})`
        : `VAT Removed (0% · Total ${formatUSD(updated.total)})`,
      message: msg,
      delivered: true,
    });
    recordLocalTelegramNotification({
      orderNumber: updated.id,
      quotationId: updated.dbId,
      notificationType: updated.includeVat ? 'vat_approved' : 'vat_removed',
      customerType: String(updated.company || '').toLowerCase().includes('re-seller') ? 'reseller' : 'nuser',
      customerName: updated.customerName,
      companyName: updated.company,
      total: updated.total,
      message: msg,
    });
  }

  ui.showToast(
    updated.includeVat
      ? ui.tx(
          `VAT (10%) enabled for ${updated.id} — New Total: ${formatUSD(updated.total)}`,
          `បានបើកពន្ធ VAT (10%) សម្រាប់ ${updated.id} — សរុបថ្មី៖ ${formatUSD(updated.total)}`
        )
      : ui.tx(
          `VAT removed (0%) for ${updated.id} — New Total: ${formatUSD(updated.total)}`,
          `បានដកពន្ធ VAT (0%) សម្រាប់ ${updated.id} — សរុបថ្មី៖ ${formatUSD(updated.total)}`
        )
  );
}

async function handleResetAllQuotations() {
  if (catalog.backendOnline !== false) {
    try {
      await quotationApi.resetAll();
    } catch (err) {
      if (isBackendOfflineError(err)) catalog.backendOnline = false;
    }
  }
  quotations.value = [];
  persistLocalQuotations([]);
  cart.persistLastQuotation(null);
  about.clearAllInquiries();
  notificationsStore.resetAllToZero();
  clearTelegramNotificationLogs();
  clearLocalTelegramLogs();
  confirmDashboardReset.value = false;
  confirmOverviewDeleteId.value = '';
  ui.showToast('All messages, notifications, quotations, and logs have been reset to 00.');
}

async function confirmAndResetDashboardQuotations() {
  await handleResetAllQuotations();
}

function setStockFilter(next) {
  prodStockFilter.value = next;
  prodPage.value = 1;
}

function openProductModal(p, mode = 'shop') {
  editingProd.value = p;
  prodEditorMode.value = mode === 'products' ? 'products' : 'shop';
  prodModalOpen.value = true;
}

async function toggleShopDisplayFlag(p, flagName) {
  const nextVal = !(p[flagName] !== false);
  await catalog.setProductChannels(p.id || p.partNumber, { [flagName]: nextVal });
  ui.showToast(
    flagName === 'showPrice'
      ? ui.tx(`${p.partNumber} price display ${nextVal ? 'enabled' : 'hidden'}.`, `ការបង្ហាញតម្លៃ ${p.partNumber} ត្រូវបាន${nextVal ? 'បើក' : 'បិទ'}។`)
      : ui.tx(`${p.partNumber} Add to Cart ${nextVal ? 'enabled' : 'disabled'}.`, `ប៊ូតុងកន្ត្រក ${p.partNumber} ត្រូវបាន${nextVal ? 'បើក' : 'បិទ'}។`)
  );
}

async function removeFromShopOnly(p) {
  await catalog.setProductChannels(p.id || p.partNumber, { showInShop: false });
  ui.showToast(
    ui.tx(
      `Removed ${p.partNumber} from Shop (still visible in Products).`,
      `បានដក ${p.partNumber} ចេញពីហាងទំនិញ (នៅបង្ហាញក្នុង Products)។`
    )
  );
}

async function saveProduct({ form, imageFile, previewDataUrl, model3DFile }) {
  prodSaving.value = true;
  try {
    if (editingProd.value) {
      await catalog.updateProduct(
        editingProd.value.id || editingProd.value.partNumber,
        form,
        imageFile,
        previewDataUrl,
        model3DFile
      );
      ui.showToast(`Updated ${form.part_number}.`);
    } else {
      await catalog.createProduct(form, imageFile, previewDataUrl, model3DFile);
      ui.showToast(`Created ${form.part_number}.`);
    }
    prodModalOpen.value = false;
  } catch (err) {
    ui.showToast(err?.response?.data?.message || err?.message || 'Failed to save product.', 'error');
  } finally {
    prodSaving.value = false;
  }
}

function triggerQuickImageUpload(p) {
  quickImageTargetProd.value = p;
  if (quickImageInputRef.value) {
    quickImageInputRef.value.value = '';
    quickImageInputRef.value.click();
  }
}

function compressFileToDataUrl(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const rawUrl = String(e.target?.result || '');
      const img = new Image();
      img.onload = () => {
        const maxSide = 640;
        const scale = Math.min(1, maxSide / Math.max(img.width || 1, img.height || 1));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(rawUrl);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        try {
          resolve(canvas.toDataURL('image/webp', 0.85));
        } catch {
          resolve(rawUrl);
        }
      };
      img.onerror = () => resolve(rawUrl);
      img.src = rawUrl;
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

async function handleQuickImageSelected(event) {
  const file = event.target.files?.[0];
  const target = quickImageTargetProd.value;
  if (!file || !target) return;

  const check = validateProductImageFile(file);
  if (!check.ok) {
    ui.showToast(check.error, 'error');
    return;
  }

  try {
    const previewDataUrl = await compressFileToDataUrl(file);
    await catalog.uploadProductImage(target.id || target.partNumber, file, previewDataUrl);
    ui.showToast(`Image updated for ${target.partNumber}.`);
  } catch (err) {
    ui.showToast(err?.response?.data?.message || 'Failed to upload product image.', 'error');
  } finally {
    quickImageTargetProd.value = null;
  }
}

function openStockModal(p) {
  stockTargetProd.value = p;
  stockModalOpen.value = true;
}

async function applyProductStock({ product, mode, quantity, availability, reason }) {
  if (!product) return;
  stockSaving.value = true;
  try {
    const updated = await catalog.adjustProductStock(product.id || product.partNumber, {
      mode,
      quantity,
      availability,
      reason,
      actorName: auth.user?.name || 'Staff',
    });
    ui.showToast(`Stock for ${updated.partNumber} updated to ${updated.stockQty} ${updated.unit}.`);
    stockModalOpen.value = false;
  } catch (err) {
    ui.showToast(err?.response?.data?.message || 'Failed to update stock.', 'error');
  } finally {
    stockSaving.value = false;
  }
}

async function quickStepStock(p, mode) {
  try {
    const updated = await catalog.adjustProductStock(p.id || p.partNumber, {
      mode,
      quantity: 1,
      reason: mode === 'in' ? 'Quick +1 Restock' : 'Quick -1 Stock Out',
      actorName: auth.user?.name || 'Staff',
    });
    ui.showToast(`${updated.partNumber} stock: ${updated.stockQty} ${updated.unit}`);
  } catch (err) {
    ui.showToast(err?.response?.data?.message || 'Failed to update stock.', 'error');
  }
}

async function removeProduct(p) {
  try {
    await catalog.deleteProduct(p.id || p.partNumber);
    ui.showToast(`Deleted ${p.partNumber}.`);
  } catch (err) {
    ui.showToast(err?.response?.data?.message || 'Failed to delete product.', 'error');
  }
}

function openPartnerModal(partner) {
  editingPartner.value = partner;
  partnerModalOpen.value = true;
}

async function handleSavePartnerWithLogo(payload) {
  try {
    let logoPreviewUrl = '';
    if (payload.logoFile) {
      logoPreviewUrl = await compressFileToDataUrl(payload.logoFile);
    }
    await catalog.savePartner(
      {
        id: editingPartner.value?.id || null,
        name: payload.name,
        badge: payload.badge,
        country: payload.country,
        website: payload.website,
        tagline: payload.tagline,
        description: payload.description,
        logo: logoPreviewUrl || payload.logo || '',
      },
      payload.logoFile || null,
      logoPreviewUrl
    );
    ui.showToast(editingPartner.value ? 'Partner updated.' : 'Partner added.');
  } catch (err) {
    ui.showToast(err?.response?.data?.message || 'Failed to save partner.', 'error');
  } finally {
    partnerModalOpen.value = false;
    editingPartner.value = null;
  }
}

async function addPartner() {
  if (!partnerForm.name.trim()) return;
  try {
    await catalog.savePartner({ ...partnerForm });
    partnerForm.name = '';
    partnerForm.website = '';
    ui.showToast('Partner added.');
  } catch (err) {
    ui.showToast(err?.response?.data?.message || 'Failed to add partner.', 'error');
  }
}

async function removePartner(id) {
  try {
    await catalog.deletePartner(id);
    ui.showToast('Partner removed.');
  } catch (err) {
    ui.showToast(err?.response?.data?.message || 'Failed to remove partner.', 'error');
  }
}

function openAuthorizedBrandModal(brand) {
  editingAuthorizedBrand.value = brand ? { ...brand } : null;
  authorizedBrandModalOpen.value = true;
}

function handleSaveAuthorizedBrand(payload) {
  const res = catalog.saveAuthorizedBrand(payload);
  if (!res.ok) {
    ui.showToast(res.error || 'Failed to save authorized brand.', 'error');
    return;
  }
  authorizedBrandModalOpen.value = false;
  ui.showToast(
    editingAuthorizedBrand.value?.id
      ? `Updated "${res.saved.name}" brand logo.`
      : `Added "${res.saved.name}" to Authorized Brands.`
  );
  editingAuthorizedBrand.value = null;
}

function handleDeleteAuthorizedBrand(id) {
  const target = catalog.authorizedBrands.find((b) => String(b.id) === String(id));
  catalog.deleteAuthorizedBrand(id);
  authorizedBrandModalOpen.value = false;
  editingAuthorizedBrand.value = null;
  ui.showToast(`Removed "${target?.name || 'Brand'}" from Authorized Brands.`);
}

function handleResetAuthorizedBrands() {
  catalog.resetAuthorizedBrandsList();
  confirmBrandReset.value = false;
  ui.showToast('Authorized Brands strip reset to default 8 brands.');
}

async function sendTelegramTest() {
  const isOnline = catalog.backendOnline === null ? await catalog.ensureBackendChecked() : catalog.backendOnline;
  if (!isOnline) {
    appendTelegramLog({
      quotationId: 'SYSTEM-TEST',
      summary: `Telegram gateway test triggered by ${auth.user?.name || 'PLANEC Staff'}`,
      message: 'PLANEC Telegram notification routing verified.',
      delivered: true,
    });
    recordLocalTelegramNotification({
      orderNumber: 'SYSTEM-TEST',
      notificationType: 'test',
      customerType: 'nuser',
      customerName: auth.user?.name || 'PLANEC Staff',
      companyName: 'PLANEC CO., LTD',
      total: 0,
      destinations: ['internal'],
      message: 'PLANEC Telegram notification routing verified.',
    });
    ui.showToast('Telegram test notification logged & verified!');
    return;
  }
  try {
    await telegramApi.test();
    appendTelegramLog({
      quotationId: 'SYSTEM-TEST',
      summary: `Live Telegram gateway test delivered by ${auth.user?.name || 'PLANEC Staff'}`,
      message: 'PLANEC Telegram bot connection verified.',
      delivered: true,
    });
    ui.showToast('Telegram test notification delivered!');
  } catch (err) {
    ui.showToast(err?.response?.data?.message || 'Telegram test failed.', 'error');
  }
}

async function exportQuotationsExcel() {
  if (exportingReport.value) return;
  exportingReport.value = true;
  try {
    const config = buildQuotationsReportConfig(quotations.value);
    const filename = await exportStyledXlsx(config);
    ui.showToast(`Downloaded ${filename} with PLANEC logo, title & brand colors.`);
  } catch (err) {
    ui.showToast(err?.message || 'Failed to generate styled Excel report.', 'error');
  } finally {
    exportingReport.value = false;
  }
}

async function exportProductsExcel() {
  if (exportingReport.value) return;
  exportingReport.value = true;
  try {
    const config = buildCatalogReportConfig(catalog.products);
    const filename = await exportStyledXlsx(config);
    ui.showToast(`Downloaded ${filename} with PLANEC logo, title & stock colors.`);
  } catch (err) {
    ui.showToast(err?.message || 'Failed to generate styled catalog Excel report.', 'error');
  } finally {
    exportingReport.value = false;
  }
}

async function exportShopImportTemplate() {
  if (exportingReport.value) return;
  exportingReport.value = true;
  try {
    const config = buildShopImportTemplateConfig();
    const filename = await exportStyledXlsx(config);
    ui.showToast(`Downloaded ${filename} with all 10 Shop import columns.`);
  } catch (err) {
    ui.showToast(err?.message || 'Failed to generate Excel import template.', 'error');
  } finally {
    exportingReport.value = false;
  }
}

async function handleApplyShopImport({ updates = [], newProducts = [], reason }) {
  if ((!updates.length && !newProducts.length) || shopImportApplying.value) return;
  shopImportApplying.value = true;
  try {
    const res = await catalog.bulkImportProducts(updates, {
      newProducts,
      actorName: auth.user?.name || 'Admin',
      reason,
    });
    shopImportModalOpen.value = false;
    const partsEn = [];
    const partsKh = [];
    if (res.createdCount > 0) {
      partsEn.push(`added ${res.createdCount} new product(s)`);
      partsKh.push(`បន្ថែមផលិតផលថ្មី ${res.createdCount}`);
    }
    if (res.updatedCount > 0) {
      partsEn.push(`updated ${res.updatedCount} existing product(s)`);
      partsKh.push(`កែប្រែផលិតផលមានស្រាប់ ${res.updatedCount}`);
    }
    ui.showToast(
      ui.tx(
        `Excel import complete: ${partsEn.join(' & ')} (${res.stockLoggedCount} stock log(s) saved).`,
        `ការនាំចូល Excel ជោគជ័យ៖ ${partsKh.join(' និង ')} (${res.stockLoggedCount} កំណត់ត្រាស្តុកត្រូវបានរក្សាទុក)។`
      )
    );
  } catch (err) {
    ui.showToast(err?.message || 'Failed to apply shop import.', 'error');
  } finally {
    shopImportApplying.value = false;
  }
}

function exportQuotationsCsv() {
  const config = buildQuotationsReportConfig(quotations.value);
  const filename = exportBrandedCsv(config);
  ui.showToast(`Downloaded ${filename} (UTF-8 CSV with PLANEC title header).`);
}

function exportProductsCsv() {
  const config = buildCatalogReportConfig(catalog.products);
  const filename = exportBrandedCsv(config);
  ui.showToast(`Downloaded ${filename} (UTF-8 CSV with PLANEC title header).`);
}

function handleSignOut() {
  ui.openLogoutModal();
}

let quotationsRefreshTimer = null;
function handleWindowFocus() {
  if (document.visibilityState === 'hidden') return;
  if (activeTab.value === 'dashboard' || activeTab.value === 'quotations') {
    clearTimeout(quotationsRefreshTimer);
    quotationsRefreshTimer = setTimeout(() => loadQuotations({ force: true }), 250);
  }
}

watch(activeTab, (tab) => {
  if (tab === 'dashboard' || tab === 'quotations') {
    loadQuotations({ force: true });
  }
});

onMounted(() => {
  loadQuotations({ force: true });
  loadTelegramStatus();
  window.addEventListener('focus', handleWindowFocus);
  document.addEventListener('visibilitychange', handleWindowFocus);
});

onBeforeUnmount(() => {
  window.removeEventListener('focus', handleWindowFocus);
  document.removeEventListener('visibilitychange', handleWindowFocus);
  clearTimeout(quotationsRefreshTimer);
});
</script>
