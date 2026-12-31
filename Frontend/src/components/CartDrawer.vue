<template>
  <div v-if="ui.cartDrawerOpen" class="fixed inset-0 z-50 flex justify-end">
    <div
      class="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
      @click="closeDrawer"
    />

    <aside
      role="dialog"
      aria-modal="true"
      aria-label="Quotation Cart Drawer"
      data-testid="cart-drawer-shell"
      class="planec-cart-drawer relative z-10 w-full max-w-[492px] h-full shadow-2xl flex flex-col overflow-hidden bg-white text-slate-900 border-l border-slate-200"
    >
      <!-- Top Header -->
      <div class="px-5 py-4 bg-white border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
        <div class="flex items-center gap-3 min-w-0">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0284c7] to-[#06b6d4] text-white flex items-center justify-center shrink-0 shadow-[0_4px_14px_rgba(14,165,233,0.4)]">
            <ShoppingBag class="w-5 h-5 stroke-[2.2]" />
          </div>
          <div class="min-w-0">
            <h2 class="text-[15px] sm:text-base font-extrabold text-slate-900 leading-tight truncate">
              {{ headerTitle }}
            </h2>
            <p class="text-[11px] text-slate-500 mt-0.5 truncate">
              {{ ui.tx('Auto-dispatched with product photos to Telegram', 'បញ្ជូនដោយស្វ័យប្រវត្តិជាមួយរូបភាពផលិតផលទៅ Telegram') }}
            </p>
          </div>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            data-testid="cart-header-history-btn"
            aria-label="View quotation history"
            class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-slate-900 text-[11px] font-bold transition cursor-pointer"
            @click="goToHistory"
          >
            <History class="w-3.5 h-3.5 text-sky-600 shrink-0" />
            <span>{{ ui.tx('History', 'ប្រវត្តិ') }}</span>
          </button>
          <button
            type="button"
            aria-label="Close quotation cart"
            class="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer shrink-0"
            @click="closeDrawer"
          >
            <X class="w-5 h-5" />
          </button>
        </div>
      </div>

      <!-- 3-Step Checkout Progress Bar -->
      <div
        v-if="cart.pricedItems.length > 0 || step === 3"
        class="px-5 py-3 bg-white border-b border-slate-200 flex items-center justify-between gap-2 text-[11px] shrink-0"
        aria-label="Checkout progress"
      >
        <!-- Step 1 -->
        <button
          type="button"
          class="inline-flex items-center gap-1.5 transition whitespace-nowrap"
          :class="step === 2 ? 'cursor-pointer hover:text-slate-900' : 'cursor-default'"
          :disabled="step !== 2"
          @click="step === 2 && goToStep(1)"
        >
          <span
            class="w-5 h-5 rounded-full text-[11px] font-black flex items-center justify-center shrink-0"
            :class="
              step >= 1
                ? 'bg-emerald-500 text-white'
                : 'bg-slate-200 text-slate-700'
            "
          >
            1
          </span>
          <span
            class="font-semibold"
            :class="step === 1 ? 'text-slate-900 font-bold' : 'text-slate-500'"
          >
            {{ ui.tx('Review Cart', 'ពិនិត្យកន្ត្រក') }}
          </span>
        </button>

        <span class="flex-1 h-px bg-slate-200 min-w-3" aria-hidden="true" />

        <!-- Step 2 -->
        <button
          type="button"
          class="inline-flex items-center gap-1.5 transition whitespace-nowrap"
          :class="step === 1 && cart.pricedItems.length > 0 ? 'cursor-pointer hover:text-slate-900' : 'cursor-default'"
          :disabled="step !== 1 || cart.pricedItems.length === 0"
          @click="step === 1 && goToStep(2)"
        >
          <span
            class="w-5 h-5 rounded-full text-[11px] font-black flex items-center justify-center shrink-0"
            :class="
              step > 2
                ? 'bg-emerald-500 text-white'
                : step === 2
                  ? 'bg-[#0B2A4A] dark:bg-sky-500 text-white ring-1 ring-sky-400/50'
                  : 'bg-slate-200 text-slate-700'
            "
          >
            2
          </span>
          <span
            :class="step === 2 ? 'text-slate-900 font-bold' : 'text-slate-500 font-semibold'"
          >
            {{ ui.tx('Customer Info & Submit', 'ព័ត៌មានអតិថិជន & បញ្ជូន') }}
          </span>
        </button>

        <span class="flex-1 h-px bg-slate-200 min-w-3" aria-hidden="true" />

        <!-- Step 3 -->
        <div class="inline-flex items-center gap-1.5 whitespace-nowrap">
          <span
            class="w-5 h-5 rounded-full text-[11px] font-black flex items-center justify-center shrink-0"
            :class="
              step === 3
                ? 'bg-emerald-500 text-white'
                : 'bg-slate-200 text-slate-700'
            "
          >
            <Check v-if="step === 3" class="w-3 h-3 stroke-[3]" />
            <span v-else class="sr-only">3</span>
          </span>
          <span
            :class="step === 3 ? 'text-slate-900 font-bold' : 'text-slate-500 font-semibold'"
          >
            {{ ui.tx('Confirmation', 'ការបញ្ជាក់') }}
          </span>
        </div>
      </div>

      <!-- Scrollable Body -->
      <div class="flex-1 overflow-y-auto px-5 py-4 space-y-4 bg-slate-50">
        <!-- EMPTY CART STATE -->
        <div
          v-if="cart.pricedItems.length === 0 && step !== 3"
          class="py-16 text-center space-y-3"
        >
          <div class="w-14 h-14 mx-auto rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-center">
            <ShoppingBag class="w-7 h-7 text-sky-600" />
          </div>
          <p class="text-sm font-extrabold text-slate-900">
            {{ ui.tx('Your quotation cart is empty', 'កន្ត្រកសម្រង់តម្លៃរបស់អ្នកនៅទទេ') }}
          </p>
          <p class="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
            {{
              ui.tx(
                `Browse ${catalog.shopProducts.length}+ enterprise hardware SKUs and add items to generate an official PLANEC quotation.`,
                `ស្វែងរកផលិតផលជាង ${catalog.shopProducts.length} ម៉ូដែល និងបន្ថែមចូលកន្ត្រកដើម្បីបង្កើតសម្រង់តម្លៃផ្លូវការ។`
              )
            }}
          </p>
          <div class="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <RouterLink
              to="/shop"
              class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white text-xs font-extrabold transition shadow-xs"
              @click="closeDrawer"
            >
              {{ ui.tx('Explore Hardware Shop', 'ទៅកាន់ហាងទំនិញ') }}
            </RouterLink>
            <button
              type="button"
              data-testid="cart-empty-history-btn"
              class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-800 text-xs font-extrabold transition cursor-pointer"
              @click="goToHistory"
            >
              <History class="w-4 h-4 text-sky-600 shrink-0" />
              <span>{{ ui.tx('My History', 'ប្រវត្តិរបស់ខ្ញុំ') }}</span>
            </button>
          </div>
        </div>

        <!-- ================================================================ -->
        <!-- STEP 1: REVIEW CART                                              -->
        <!-- ================================================================ -->
        <template v-else-if="step === 1">
          <!-- Pricing Tier Banner -->
          <div class="px-3.5 py-2.5 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-between gap-2 text-[11px]">
            <span class="text-sky-900 font-semibold">
              {{
                auth.isReseller
                  ? ui.tx('Pricing Tier: Authorized Re-seller Price applied', 'កម្រិតតម្លៃ៖ តម្លៃអ្នកចែកចាយ (Re-seller)')
                  : ui.tx('Pricing Tier: Standard List Price (End User)', 'កម្រិតតម្លៃ៖ តម្លៃផ្លូវការ (List Price)')
              }}
            </span>
            <span class="px-2 py-0.5 rounded-md bg-sky-100 text-sky-700 font-extrabold whitespace-nowrap">
              {{ cart.itemCount }} {{ ui.tx('pcs', 'គ្រឿង') }}
            </span>
          </div>

          <!-- Cart Items List -->
          <div class="space-y-2.5">
            <div
              v-for="item in cart.pricedItems"
              :key="item.partNumber"
              class="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs flex gap-3"
            >
              <div class="product-studio-stage w-14 h-14 rounded-lg border border-slate-200 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                <img
                  :src="item.image || '/assets/catalog/cabling.jpg'"
                  :alt="item.partNumber"
                  class="max-w-full max-h-full object-contain"
                  @error="onThumbError"
                />
              </div>

              <div class="flex-1 min-w-0">
                <div class="flex items-start justify-between gap-2">
                  <div class="min-w-0">
                    <div class="flex items-center gap-1.5 flex-wrap">
                      <span class="text-xs font-mono font-extrabold text-slate-900">{{ item.partNumber }}</span>
                      <span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-sky-700">{{ item.brand }}</span>
                    </div>
                    <p class="text-[11px] text-slate-600 line-clamp-2 mt-0.5 leading-snug">{{ item.description }}</p>
                  </div>
                  <button
                    type="button"
                    :aria-label="`Remove ${item.partNumber}`"
                    class="p-1 text-slate-400 hover:text-rose-500 transition cursor-pointer"
                    @click="cart.removeItem(item.partNumber)"
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>

                <div class="mt-2.5 flex items-center justify-between gap-2">
                  <div class="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 overflow-hidden">
                    <button
                      type="button"
                      :aria-label="`Decrease quantity for ${item.partNumber}`"
                      class="px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-200 cursor-pointer"
                      @click="cart.updateQty(item.partNumber, item.qty - (item.moq || 1))"
                    >
                      −
                    </button>
                    <span class="px-2.5 py-1 text-xs font-bold tabular-nums text-slate-900">{{ item.qty }}</span>
                    <button
                      type="button"
                      :aria-label="`Increase quantity for ${item.partNumber}`"
                      class="px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-200 cursor-pointer"
                      @click="cart.updateQty(item.partNumber, item.qty + (item.moq || 1))"
                    >
                      +
                    </button>
                  </div>
                  <div class="text-right">
                    <template v-if="item.pricePending">
                      <div class="text-[10px] font-bold text-amber-600">
                        {{ ui.tx('Price Preparing', 'កំពុងរៀបចំតម្លៃ') }}
                      </div>
                      <div class="text-xs font-extrabold text-amber-600">
                        {{ ui.tx('Wait for Update', 'រង់ចាំការធ្វើបច្ចុប្បន្នភាព') }}
                      </div>
                    </template>
                    <template v-else>
                      <div class="text-[10px] text-slate-500 tabular-nums">{{ formatUSD(item.unitPrice) }} / {{ item.unit }}</div>
                      <div class="text-xs font-extrabold text-sky-600 tabular-nums">{{ formatUSD(item.lineTotal) }}</div>
                    </template>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Order Totals Box -->
          <div class="p-4 rounded-xl bg-white border border-slate-200 space-y-2 text-xs shadow-2xs">
            <div class="flex justify-between text-slate-600">
              <span>{{ ui.tx('Subtotal (Excl. VAT)', 'សរុបរង (មិនទាន់គិត VAT)') }}</span>
              <span class="font-bold text-slate-900 tabular-nums">
                {{
                  cart.hasPendingPriceItems && cart.totals.subtotal === 0
                    ? ui.tx('To Be Quoted', 'នឹងផ្តល់តម្លៃឆាប់ៗ')
                    : cart.totals.formattedSubtotal
                }}
              </span>
            </div>
            <div class="flex justify-between text-slate-500">
              <span>{{ cart.userVatEnabled ? 'VAT (10%)' : ui.tx('VAT (10%)', 'ពន្ធ VAT (10%)') }}</span>
              <span class="font-semibold tabular-nums">
                {{
                  cart.hasPendingPriceItems && cart.totals.subtotal === 0
                    ? ui.tx('To Be Quoted', 'នឹងផ្តល់តម្លៃឆាប់ៗ')
                    : cart.userVatEnabled
                      ? formatUSD(cart.totals.subtotal * 0.1)
                      : ui.tx('Managed by Admin/Staff (0%)', 'គ្រប់គ្រងដោយ Admin/បុគ្គលិក (0%)')
                }}
              </span>
            </div>
            <div class="pt-2 border-t border-slate-200 flex justify-between text-sm font-extrabold text-slate-900">
              <span>
                {{
                  cart.userVatEnabled
                    ? ui.tx('Estimated Total (Incl. VAT)', 'សរុបប៉ាន់ស្មាន (រួម VAT)')
                    : ui.tx('Estimated Total (Excl. VAT)', 'សរុបប៉ាន់ស្មាន (មិនគិត VAT)')
                }}
              </span>
              <span
                class="font-mono tabular-nums"
                :class="cart.hasPendingPriceItems && cart.totals.subtotal === 0 ? 'text-amber-600' : 'text-sky-600'"
              >
                {{
                  cart.hasPendingPriceItems && cart.totals.subtotal === 0
                    ? ui.tx('To Be Quoted', 'នឹងផ្តល់តម្លៃឆាប់ៗ')
                    : formatUSD(estimatedGrandTotal)
                }}
              </span>
            </div>
            <p
              v-if="cart.hasPendingPriceItems"
              class="pt-1.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300 leading-snug"
            >
              {{
                ui.tx(
                  'One or more items are marked "Wait for Update". Submit your request and our sales team will confirm official pricing shortly.',
                  'ផលិតផលមួយចំនួនកំពុងរង់ចាំការធ្វើបច្ចុប្បន្នភាពតម្លៃ។ សូមបញ្ជូនសំណើ ក្រុមការងារលក់នឹងបញ្ជាក់តម្លៃផ្លូវការជូនលោកអ្នកឆាប់ៗ។'
                )
              }}
            </p>
          </div>
        </template>

        <!-- ================================================================ -->
        <!-- STEP 2: CUSTOMER & DELIVERY DETAILS                              -->
        <!-- ================================================================ -->
        <form
          v-else-if="step === 2"
          id="planec-cart-checkout-form"
          class="space-y-4"
          @submit.prevent="handleSubmit"
        >
          <!-- Automatic Internal Sales Notification Notice -->
          <div class="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-xs leading-relaxed text-sky-900">
            <strong class="text-slate-900 font-extrabold">
              {{ ui.tx('Automatic Telegram Notification:', 'ការជូនដំណឹងតាម Telegram ដោយស្វ័យប្រវត្តិ៖') }}
            </strong>
            {{
              ui.tx(
                'Submitting your request automatically sends your order details to our PLANEC sales team. Our staff will contact you directly via Telegram.',
                'ការបញ្ជូនសំណើរបស់អ្នកនឹងផ្ញើព័ត៌មានការបញ្ជាទិញដោយស្វ័យប្រវត្តិទៅក្រុមលក់ PLANEC ហើយបុគ្គលិករបស់យើងនឹងទាក់ទងទៅលោកអ្នកផ្ទាល់តាមរយៈ Telegram។'
              )
            }}
          </div>

          <div
            v-if="errorMsg"
            role="alert"
            class="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-400/50 text-xs font-semibold text-rose-700 dark:text-rose-200"
          >
            {{ errorMsg }}
          </div>

          <!-- Full Name -->
          <div>
            <label for="cart-full-name" class="block text-xs font-bold text-slate-700 mb-1.5">
              {{ ui.tx('Full Name', 'ឈ្មោះពេញ') }} <span class="text-rose-500">*</span>
            </label>
            <input
              id="cart-full-name"
              v-model="form.customerName"
              required
              type="text"
              :placeholder="ui.tx('Enter your full name', 'បញ្ចូលឈ្មោះពេញរបស់អ្នក')"
              class="cart-field w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
            />
          </div>

          <!-- Telegram Number & Email Address (2-Column Row) -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label for="cart-telegram-number" class="block text-xs font-bold text-slate-700 mb-1.5">
                {{ ui.tx('Telegram Number', 'លេខ Telegram') }} <span class="text-rose-500">*</span>
              </label>
              <input
                id="cart-telegram-number"
                v-model="form.telegram"
                required
                type="text"
                placeholder="@username or +855..."
                class="cart-field w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label for="cart-email-address" class="block text-xs font-bold text-slate-700 mb-1.5">
                {{ ui.tx('Email Address', 'អាសយដ្ឋានអ៊ីមែល') }} <span class="text-rose-500">*</span>
              </label>
              <input
                id="cart-email-address"
                v-model="form.email"
                required
                type="email"
                placeholder="name@company.com.kh"
                class="cart-field w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <!-- Company / Organization -->
          <div>
            <div class="flex items-center justify-between gap-2 mb-1.5">
              <label for="cart-company-org" class="block text-xs font-bold text-slate-700">
                {{ ui.tx('Company / Organization', 'ក្រុមហ៊ុន / អង្គភាព') }} <span class="text-rose-500">*</span>
              </label>
              <button
                type="button"
                data-testid="cart-use-nuser-btn"
                class="px-2 py-0.5 rounded-md text-[10.5px] font-bold border transition cursor-pointer"
                :class="
                  ['end user', 'n-user'].includes(form.company.trim().toLowerCase())
                    ? 'bg-sky-100 border-sky-300 text-sky-700'
                    : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                "
                @click="form.company = 'End User'"
              >
                {{ ui.tx('No company? Use End User', 'គ្មានក្រុមហ៊ុន? ប្រើ End User') }}
              </button>
            </div>
            <input
              id="cart-company-org"
              v-model="form.company"
              required
              type="text"
              :placeholder="ui.tx('Enter your company name (or End User)', 'បញ្ចូលឈ្មោះក្រុមហ៊ុនរបស់អ្នក (ឬ End User)')"
              class="cart-field w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
            />
            <p class="text-[10.5px] text-slate-500 mt-1">
              {{
                ui.tx(
                  'Enter your own company or organization name. If you do not have a company, enter "End User".',
                  'សូមបំពេញឈ្មោះក្រុមហ៊ុន ឬអង្គភាពរបស់អ្នក។ ប្រសិនបើមិនមានក្រុមហ៊ុន សូមបញ្ចូល "End User"។'
                )
              }}
            </p>
          </div>

          <!-- Delivery Address / Project Location + Hide/Show Map Toggle -->
          <div class="space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <label for="cart-delivery-address" class="text-xs font-bold text-slate-700">
                {{ ui.tx('Delivery Address / Project Location', 'អាសយដ្ឋានដឹកជញ្ជូន / ទីតាំងគម្រោង') }}
                <span class="text-rose-500">*</span>
              </label>
              <button
                type="button"
                data-testid="cart-toggle-map-btn"
                class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-sky-300 bg-sky-50 hover:bg-sky-100 text-sky-700 text-[11px] font-bold transition cursor-pointer shrink-0"
                @click="showMap = !showMap"
              >
                <MapPin class="w-3 h-3" />
                <span>{{ showMap ? ui.tx('Hide Map', 'លាក់ផែនទី') : ui.tx('Show Map', 'បង្ហាញផែនទី') }}</span>
              </button>
            </div>

            <textarea
              id="cart-delivery-address"
              v-model="form.address"
              required
              rows="2"
              :placeholder="DEFAULT_DELIVERY_ADDRESS"
              class="cart-field w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 resize-y"
            />

            <!-- Full Interactive Google Maps Delivery Picker Card -->
            <div
              v-if="showMap"
              data-testid="cart-delivery-map-card"
              class="p-3 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-2.5"
            >
              <!-- Map Search Input + Google Places Autocomplete Dropdown + Find Button -->
              <div class="relative">
                <div class="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 focus-within:border-sky-500">
                  <Search class="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <input
                    v-model="mapSearchQuery"
                    type="text"
                    autocomplete="off"
                    data-testid="cart-map-search-input"
                    aria-label="Search delivery location on Google Maps"
                    placeholder="Search place, street, or paste Google Maps link..."
                    class="cart-field-inline flex-1 min-w-0 bg-transparent border-0 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none"
                    @input="onSearchInputChanged"
                    @keydown.enter.prevent="findAddressOnMap(mapSearchQuery)"
                    @blur="closeSuggestionsDelayed"
                  />
                  <button
                    type="button"
                    data-testid="cart-map-find-btn"
                    :disabled="locating"
                    class="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-[11px] font-bold text-slate-800 transition cursor-pointer disabled:opacity-50"
                    @click="findAddressOnMap(mapSearchQuery)"
                  >
                    {{ locating ? '...' : ui.tx('Find', 'ស្វែងរក') }}
                  </button>
                </div>

                <!-- Live Google Places API (New) Autocomplete Suggestions -->
                <ul
                  v-if="placeSuggestions.length > 0"
                  role="listbox"
                  aria-label="Google Maps place suggestions"
                  data-testid="cart-place-suggestions"
                  class="absolute left-0 right-0 top-full mt-1 z-30 rounded-xl bg-white border border-slate-200 shadow-xl overflow-hidden divide-y divide-slate-100"
                >
                  <li v-for="item in placeSuggestions" :key="item.placeId || item.fullText">
                    <button
                      type="button"
                      class="w-full px-3 py-2 text-left hover:bg-slate-50 transition flex items-start gap-2 cursor-pointer"
                      @mousedown.prevent="selectPlaceSuggestion(item)"
                    >
                      <MapPin class="w-3.5 h-3.5 text-sky-600 shrink-0 mt-0.5" />
                      <span class="min-w-0">
                        <span class="block text-xs font-bold text-slate-900 truncate">{{ item.mainText }}</span>
                        <span v-if="item.secondaryText" class="block text-[10.5px] text-slate-500 truncate">{{ item.secondaryText }}</span>
                      </span>
                    </button>
                  </li>
                </ul>
              </div>

              <!-- Quick Location Buttons: Use My GPS & Locate Typed Address -->
              <div class="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="cart-map-gps-btn"
                  :disabled="locating"
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-sky-300 bg-sky-50 hover:bg-sky-100 text-sky-700 text-[11px] font-bold transition cursor-pointer disabled:opacity-50"
                  @click="useMyGpsLocation"
                >
                  <Crosshair class="w-3.5 h-3.5 text-sky-600" />
                  <span>{{ ui.tx('Use My GPS', 'ប្រើ GPS របស់ខ្ញុំ') }}</span>
                </button>
                <button
                  type="button"
                  data-testid="cart-map-locate-btn"
                  :disabled="locating"
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[11px] font-bold transition cursor-pointer disabled:opacity-50"
                  @click="locateTypedAddress"
                >
                  <MapPin class="w-3.5 h-3.5 text-sky-600" />
                  <span>{{ ui.tx('Locate Typed Address', 'កំណត់ទីតាំងតាមអាសយដ្ឋាន') }}</span>
                </button>
              </div>

              <p
                v-if="mapStatusMsg"
                data-testid="cart-map-status"
                class="text-[11px] font-semibold"
                :class="mapStatusType === 'error' ? 'text-rose-600 dark:text-rose-300' : 'text-emerald-700'"
              >
                {{ mapStatusMsg }}
              </p>

              <!-- Interactive Google Maps JavaScript API Component -->
              <GoogleDeliveryMap
                :lat="mapLat"
                :lng="mapLng"
                :zoom="mapZoom"
                @pin-change="handleMapPinChange"
              />

              <!-- Latitude / Longitude / Set Coordinates -->
              <div class="grid grid-cols-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-2 items-center">
                <input
                  v-model="latInput"
                  type="text"
                  inputmode="decimal"
                  data-testid="cart-map-lat-input"
                  aria-label="Latitude"
                  placeholder="Latitude"
                  class="cart-field w-full min-w-0 px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
                />
                <input
                  v-model="lngInput"
                  type="text"
                  inputmode="decimal"
                  data-testid="cart-map-lng-input"
                  aria-label="Longitude"
                  placeholder="Longitude"
                  class="cart-field w-full min-w-0 px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
                />
                <button
                  type="button"
                  data-testid="cart-map-set-coords-btn"
                  :disabled="locating"
                  class="col-span-2 sm:col-span-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-bold text-slate-800 transition cursor-pointer whitespace-nowrap disabled:opacity-50"
                  @click="applyManualCoordinates"
                >
                  {{ ui.tx('Set coordinates', 'កំណត់កូអរដោនេ') }}
                </button>
              </div>

              <div class="space-y-1 pt-0.5">
                <p class="text-[10.5px] text-slate-500">
                  {{
                    ui.tx(
                      'Click map, drag the pin, search, use GPS, or enter coordinates — your delivery address updates automatically.',
                      'ចុចលើផែនទី អូសសញ្ញាទីតាំង ស្វែងរក ប្រើ GPS ឬបញ្ចូលកូអរដោនេ — អាសយដ្ឋានដឹកជញ្ជូននឹងបំពេញដោយស្វ័យប្រវត្តិ។'
                    )
                  }}
                </p>
                <a
                  :href="googleMapsHref"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="cart-open-gmaps-link"
                  class="inline-flex items-center gap-1.5 text-[11px] font-bold text-sky-700 underline underline-offset-2 hover:text-sky-600 transition"
                >
                  <ExternalLink class="w-3.5 h-3.5" />
                  <span>{{ ui.tx('Open in Google Maps', 'បើកក្នុង Google Maps') }}</span>
                </a>
              </div>
            </div>
          </div>

          <!-- Additional Notes (Optional) -->
          <div>
            <label for="cart-additional-notes" class="block text-xs font-bold text-slate-700 mb-1.5">
              {{ ui.tx('Additional Notes (Optional)', 'កំណត់ចំណាំបន្ថែម (ជាជម្រើស)') }}
            </label>
            <textarea
              id="cart-additional-notes"
              v-model="form.notes"
              rows="2"
              :placeholder="ui.tx('e.g. Needed on site Friday, please include VAT tax invoice', 'ឧ. ត្រូវការដល់ទីតាំងថ្ងៃសុក្រ សូមភ្ជាប់វិក្កយបត្រ VAT')"
              class="cart-field w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 resize-y"
            />
          </div>

          <!-- Compact Order Items Summary -->
          <div class="pt-1 space-y-2">
            <div class="flex items-center justify-between gap-2 text-xs">
              <span class="font-bold uppercase tracking-wider text-slate-500 text-[11px]">
                {{ ui.tx('Order Items', 'បញ្ជីទំនិញ') }} ({{ cart.pricedItems.length }})
              </span>
              <span
                class="font-mono font-extrabold tabular-nums"
                :class="cart.hasPendingPriceItems && estimatedGrandTotal === 0 ? 'text-amber-600' : 'text-slate-900'"
              >
                {{ ui.tx('Total:', 'សរុប៖') }}
                {{
                  cart.hasPendingPriceItems && estimatedGrandTotal === 0
                    ? ui.tx('To Be Quoted', 'នឹងផ្តល់តម្លៃឆាប់ៗ')
                    : formatUSD(estimatedGrandTotal)
                }}
              </span>
            </div>

            <div class="space-y-2">
              <div
                v-for="item in cart.pricedItems"
                :key="item.partNumber"
                class="px-3 py-2.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-3"
              >
                <div class="flex items-center gap-2.5 min-w-0">
                  <div class="product-studio-stage w-9 h-9 rounded-lg border border-slate-200 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                    <img
                      :src="item.image || '/assets/catalog/cabling.jpg'"
                      :alt="item.partNumber"
                      class="max-w-full max-h-full object-contain"
                      @error="onThumbError"
                    />
                  </div>
                  <div class="min-w-0">
                    <div class="font-mono text-xs font-extrabold text-slate-900 truncate">{{ item.partNumber }}</div>
                    <div class="text-[10.5px] text-slate-500 truncate">{{ item.brand }} · {{ item.description }}</div>
                  </div>
                </div>
                <div
                  class="font-mono text-xs font-extrabold whitespace-nowrap tabular-nums"
                  :class="item.pricePending ? 'text-amber-600' : 'text-slate-900'"
                >
                  x{{ item.qty }} • {{ item.pricePending ? ui.tx('Wait for Update', 'រង់ចាំតម្លៃ') : formatUSD(item.lineTotal) }}
                </div>
              </div>
            </div>
          </div>
        </form>

        <!-- ================================================================ -->
        <!-- STEP 3: ORDER CONFIRMATION                                       -->
        <!-- ================================================================ -->
        <div
          v-else-if="step === 3 && submittedQuotation"
          data-testid="cart-confirmation-step"
          class="space-y-4 py-2"
        >
          <div class="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2.5">
            <div class="w-12 h-12 mx-auto rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-md">
              <CheckCircle2 class="w-7 h-7" />
            </div>
            <h3 class="text-base font-black text-slate-900">
              {{ ui.tx('Thank You! Request Submitted', 'សូមអរគុណ! សំណើរបស់អ្នកត្រូវបានបញ្ជូន') }}
            </h3>
            <p class="text-xs text-emerald-900 leading-relaxed max-w-sm mx-auto">
              {{
                ui.tx(
                  'Your request has been received and automatically forwarded to our PLANEC sales team. Our staff will contact you shortly via Telegram.',
                  'សំណើរបស់អ្នកត្រូវបានទទួល និងផ្ញើដោយស្វ័យប្រវត្តិទៅកាន់ក្រុមលក់ PLANEC។ បុគ្គលិករបស់យើងនឹងទាក់ទងទៅលោកអ្នកឆាប់ៗតាមរយៈ Telegram។'
                )
              }}
            </p>
            <div class="flex flex-wrap items-center justify-center gap-2 pt-1">
              <div class="inline-flex items-center px-3 py-1.5 rounded-lg bg-white border border-emerald-300 font-mono text-xs font-extrabold text-emerald-700">
                {{ submittedQuotation.id }}
              </div>
              <a
                :href="submittedDispatch?.gmailComposeUrl || 'mailto:sales@planec.com.kh'"
                target="_blank"
                rel="noopener noreferrer"
                data-testid="cart-confirmation-gmail-link"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-rose-50 border border-rose-300 text-xs font-extrabold text-rose-700 transition"
              >
                <Mail class="w-3.5 h-3.5 text-rose-600 shrink-0" />
                <span>Gmail: sales@planec.com.kh</span>
              </a>
              <a
                :href="submittedDispatch?.telegramDispatchUrl || 'https://t.me/Vaakhimm'"
                target="_blank"
                rel="noopener noreferrer"
                data-testid="cart-confirmation-telegram-link"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-sky-50 border border-sky-300 text-xs font-extrabold text-sky-700 transition"
              >
                <Send class="w-3.5 h-3.5 text-sky-600 shrink-0" />
                <span>Telegram: @Vaakhimm</span>
              </a>
            </div>
          </div>

          <div class="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-2 text-xs">
            <div class="flex justify-between gap-3">
              <span class="text-slate-500">{{ ui.tx('Customer', 'អតិថិជន') }}</span>
              <span class="font-bold text-slate-900 text-right">{{ submittedQuotation.customerName }}</span>
            </div>
            <div class="flex justify-between gap-3">
              <span class="text-slate-500">{{ ui.tx('Organization', 'អង្គភាព') }}</span>
              <span class="font-bold text-slate-900 text-right">{{ submittedQuotation.company }}</span>
            </div>
            <div class="flex justify-between gap-3">
              <span class="text-slate-500">Telegram</span>
              <span class="font-bold text-sky-600 text-right">{{ submittedQuotation.telegram || submittedQuotation.phone }}</span>
            </div>
            <div class="flex justify-between gap-3">
              <span class="text-slate-500">{{ ui.tx('Delivery Spot', 'ទីតាំងដឹកជញ្ជូន') }}</span>
              <span class="font-semibold text-slate-700 text-right max-w-[260px]">{{ submittedQuotation.address }}</span>
            </div>
            <div class="flex justify-between gap-3">
              <span class="text-slate-500">{{ ui.tx('VAT Status', 'ស្ថានភាព VAT') }}</span>
              <span
                class="font-bold text-right"
                :class="
                  submittedHasVat
                    ? 'text-emerald-600'
                    : submittedQuotation.vatRequestStatus === 'requested'
                      ? 'text-amber-600'
                      : 'text-slate-600'
                "
              >
                {{
                  submittedHasVat
                    ? `VAT 10% (${formatUSD(submittedQuotation.vatAmount)})`
                    : submittedQuotation.vatRequestStatus === 'requested'
                      ? ui.tx('VAT Requested (Pending Admin/Staff)', 'បានស្នើសុំ VAT (រង់ចាំ Admin/បុគ្គលិក)')
                      : ui.tx('No VAT (0%)', 'មិនមាន VAT (0%)')
                }}
              </span>
            </div>
            <div class="pt-2 border-t border-slate-200 flex justify-between gap-3 text-sm font-extrabold">
              <span class="text-slate-800">
                {{
                  submittedHasVat
                    ? ui.tx('Grand Total (Incl. VAT)', 'សរុបរួម (រួម VAT)')
                    : ui.tx('Grand Total (Excl. VAT)', 'សរុបរួម (មិនគិត VAT)')
                }}
              </span>
              <span
                class="font-mono tabular-nums"
                :class="
                  Number(submittedQuotation.total) === 0 &&
                  submittedQuotation.items?.some((i) => i.pricePending || Number(i.unitPrice) <= 0)
                    ? 'text-amber-600'
                    : 'text-sky-600'
                "
              >
                {{
                  Number(submittedQuotation.total) === 0 &&
                  submittedQuotation.items?.some((i) => i.pricePending || Number(i.unitPrice) <= 0)
                    ? ui.tx('To Be Quoted', 'នឹងផ្តល់តម្លៃឆាប់ៗ')
                    : formatUSD(submittedQuotation.total)
                }}
              </span>
            </div>
          </div>

          <CustomerVatRequestCard
            :quotation="submittedQuotation"
            compact
            @updated="onSubmittedQuotationUpdated"
          />

          <div class="space-y-2">
            <div class="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-testid="cart-step3-view-pdf-btn"
                class="py-3 px-3 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white font-extrabold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                @click="openSubmittedPdf"
              >
                <FileText class="w-4 h-4" />
                <span>{{ ui.tx('View Official PDF', 'មើល PDF ផ្លូវការ') }}</span>
              </button>
              <button
                type="button"
                data-testid="cart-step3-save-pdf-btn"
                :disabled="savingStep3Pdf"
                class="py-3 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-60"
                @click="downloadSubmittedPdf"
              >
                <Download class="w-4 h-4" />
                <span>{{ savingStep3Pdf ? ui.tx('Saving...', 'កំពុងរក្សាទុក...') : ui.tx('Save PDF', 'រក្សាទុក PDF') }}</span>
              </button>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <button
                type="button"
                class="w-full py-2.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                @click="goToThankYouPage"
              >
                <ExternalLink class="w-3.5 h-3.5 text-sky-600 shrink-0" />
                <span>{{ ui.tx('Full Quotation', 'សម្រង់តម្លៃពេញលេញ') }}</span>
              </button>
              <button
                type="button"
                data-testid="cart-step3-history-btn"
                class="w-full py-2.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                @click="goToHistory"
              >
                <History class="w-3.5 h-3.5 text-sky-600 shrink-0" />
                <span>{{ ui.tx('View My History', 'មើលប្រវត្តិរបស់ខ្ញុំ') }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Sticky Footer Action Bar -->
      <div
        v-if="cart.pricedItems.length > 0 && step === 1"
        class="px-5 py-3.5 bg-white border-t border-slate-200 flex items-center gap-3 shrink-0"
      >
        <button
          type="button"
          class="px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold transition cursor-pointer whitespace-nowrap"
          @click="closeDrawer"
        >
          {{ ui.tx('Continue', 'បន្តទិញ') }}
        </button>
        <button
          type="button"
          data-testid="cart-proceed-checkout-btn"
          class="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[0_6px_18px_rgba(14,165,233,0.38)] transition cursor-pointer"
          @click="goToStep(2)"
        >
          <span>{{ ui.tx('Customer Info & Checkout', 'បន្តទៅព័ត៌មានដឹកជញ្ជូន') }}</span>
          <ArrowRight class="w-4 h-4" />
        </button>
      </div>

      <div
        v-else-if="cart.pricedItems.length > 0 && step === 2"
        class="px-5 py-3.5 bg-white border-t border-slate-200 flex items-center gap-3 shrink-0"
      >
        <button
          type="button"
          data-testid="cart-back-to-cart-btn"
          class="px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-bold transition cursor-pointer whitespace-nowrap"
          @click="goToStep(1)"
        >
          {{ ui.tx('Back to Cart', 'ត្រឡប់ទៅកន្ត្រក') }}
        </button>
        <button
          type="submit"
          form="planec-cart-checkout-form"
          data-testid="cart-submit-quotation-btn"
          :disabled="cart.submitting"
          class="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[0_6px_18px_rgba(14,165,233,0.38)] transition cursor-pointer disabled:opacity-60"
        >
          <Send class="w-4 h-4" />
          <span>
            {{
              cart.submitting
                ? ui.tx('Submitting Request...', 'កំពុងបញ្ជូនសំណើ...')
                : ui.tx('Submit Request', 'បញ្ជូនសំណើ')
            }}
          </span>
        </button>
      </div>

      <div
        v-else-if="step === 3"
        class="px-5 py-3.5 bg-white border-t border-slate-200 flex items-center justify-end gap-3 shrink-0"
      >
        <button
          type="button"
          class="w-full py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-bold transition cursor-pointer"
          @click="finishAndClose"
        >
          {{ ui.tx('Done & Continue Shopping', 'រួចរាល់ & បន្តមើលទំនិញ') }}
        </button>
      </div>
    </aside>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Crosshair,
  Download,
  ExternalLink,
  FileText,
  History,
  Mail,
  MapPin,
  Search,
  Send,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-vue-next';
import GoogleDeliveryMap from './GoogleDeliveryMap.vue';
import CustomerVatRequestCard from './CustomerVatRequestCard.vue';
import { useUiStore } from '../stores/ui.js';
import { useCartStore } from '../stores/cart.js';
import { useAuthStore } from '../stores/auth.js';
import { useCatalogStore } from '../stores/catalog.js';
import { useNotificationsStore } from '../stores/notifications.js';
import { formatUSD } from '../utils/quotation.js';
import { companyQuotationAddress } from '../utils/companySettings.js';
import { downloadQuotationPdf } from '../utils/quotationPdfExport.js';
import {
  buildGoogleMapsUrl,
  DEFAULT_DELIVERY_ADDRESS,
  DEFAULT_DELIVERY_COORDS,
  detectDeviceLocationFallback,
  geocodeDeliveryAddress,
  isCambodiaCoordinates,
  isStructuredCambodiaAddress,
  parseCoordinates,
  parseGoogleMapsUrlOrCoords,
  resolveDefaultCompanyValue,
  reverseGeocodeCoordinates,
  stripPlusCodeFromAddress,
} from '../utils/deliveryMap.js';
import {
  fetchGooglePlaceSuggestions,
  loadGoogleMapsLibraries,
  resolveGooglePlacePrediction,
  searchGooglePlaceByText,
} from '../utils/googleMapsLoader.js';

const ui = useUiStore();
const cart = useCartStore();
const auth = useAuthStore();
const catalog = useCatalogStore();
const notificationsStore = useNotificationsStore();
const router = useRouter();

const step = ref(1); // 1 = Review Cart, 2 = Customer Info & Submit, 3 = Confirmation
const errorMsg = ref('');
const submittedQuotation = ref(null);
const submittedDispatch = ref(null);
const savingStep3Pdf = ref(false);

// Delivery Map state
const showMap = ref(true);
const mapLat = ref(DEFAULT_DELIVERY_COORDS.lat);
const mapLng = ref(DEFAULT_DELIVERY_COORDS.lng);
const mapZoom = ref(DEFAULT_DELIVERY_COORDS.zoom);
const mapSearchQuery = ref(DEFAULT_DELIVERY_ADDRESS);
const latInput = ref(DEFAULT_DELIVERY_COORDS.lat.toFixed(6));
const lngInput = ref(DEFAULT_DELIVERY_COORDS.lng.toFixed(6));
const locating = ref(false);
const mapStatusMsg = ref('');
const mapStatusType = ref('success');
const hasCustomPinnedLocation = ref(false);
const placeSuggestions = ref([]);

let suggestDebounceTimer = null;
let placesSessionToken = null;

const form = reactive({
  customerName: '',
  company: '',
  phone: '',
  telegram: '',
  email: '',
  address: DEFAULT_DELIVERY_ADDRESS,
  notes: '',
});

const headerTitle = computed(() => {
  if (step.value === 1) return ui.tx('Review Cart', 'ពិនិត្យកន្ត្រកទំនិញ');
  if (step.value === 3) return ui.tx('Quotation Confirmed', 'បានបញ្ជាក់សម្រង់តម្លៃ');
  return ui.tx('Customer & Delivery Details', 'ព័ត៌មានអតិថិជន និងការដឹកជញ្ជូន');
});

const estimatedGrandTotal = computed(() =>
  cart.userVatEnabled
    ? Math.round(cart.totals.subtotal * 1.1 * 100) / 100
    : Math.round(cart.totals.subtotal * 100) / 100
);

const submittedHasVat = computed(() =>
  Boolean(
    submittedQuotation.value?.includeVat ?? Number(submittedQuotation.value?.vatAmount || 0) > 0
  )
);

function onSubmittedQuotationUpdated(updated) {
  if (updated) {
    submittedQuotation.value = updated;
  }
}

const googleMapsHref = computed(() =>
  buildGoogleMapsUrl(mapLat.value, mapLng.value, form.address)
);

function resolveInitialDeliveryAddress(userAddress) {
  const clean = String(userAddress || '').trim();
  if (
    !clean ||
    clean === 'Phnom Penh, Cambodia' ||
    clean === '#B28, Chamkadong, Dangkao, Phnom Penh'
  ) {
    return DEFAULT_DELIVERY_ADDRESS;
  }
  return clean;
}

function syncFormFromUser() {
  if (auth.user) {
    form.customerName = auth.user.name || '';
    form.company = resolveDefaultCompanyValue(auth.user);
    form.phone = auth.user.phone || auth.user.telegramPhone || '';
    form.telegram =
      auth.user.telegramUsername ||
      auth.user.telegramPhone ||
      auth.user.telegram ||
      auth.user.phone ||
      '';
    form.email = auth.user.email || '';
    form.address = resolveInitialDeliveryAddress(auth.user.address);
  } else {
    if (!form.customerName) form.customerName = '';
    if (!form.company) form.company = '';
    if (!form.phone) form.phone = '';
    if (!form.telegram) form.telegram = '';
    if (!form.email) form.email = '';
    if (!form.address) form.address = DEFAULT_DELIVERY_ADDRESS;
  }
  mapSearchQuery.value = form.address;
}

watch(() => auth.user?.id, syncFormFromUser, { immediate: true });

watch(
  () => ui.cartDrawerOpen,
  (open) => {
    if (open) {
      errorMsg.value = '';
      mapStatusMsg.value = '';
      placeSuggestions.value = [];
      if (step.value === 3 && cart.pricedItems.length > 0) {
        step.value = 1;
        submittedQuotation.value = null;
      } else if (cart.pricedItems.length === 0) {
        step.value = 1;
      }
      if (auth.user) {
        if (!form.customerName) form.customerName = auth.user.name || '';
        if (!form.company) form.company = resolveDefaultCompanyValue(auth.user);
        if (!form.telegram) {
          form.telegram =
            auth.user.telegramUsername ||
            auth.user.telegramPhone ||
            auth.user.telegram ||
            auth.user.phone ||
            '';
        }
        if (!form.email) form.email = auth.user.email || '';
        if (!form.address) form.address = resolveInitialDeliveryAddress(auth.user.address);
      }
      mapSearchQuery.value = form.address;
    }
  }
);

onBeforeUnmount(() => {
  if (suggestDebounceTimer) clearTimeout(suggestDebounceTimer);
});

function goToStep(next) {
  errorMsg.value = '';
  step.value = next;
  if (next === 2 && !mapSearchQuery.value.trim()) {
    mapSearchQuery.value = form.address || DEFAULT_DELIVERY_ADDRESS;
  }
}

function closeDrawer() {
  ui.closeCartDrawer();
}

function finishAndClose() {
  step.value = 1;
  submittedQuotation.value = null;
  ui.closeCartDrawer();
}

function onThumbError(e) {
  if (e?.target && !e.target.dataset.fallbackApplied) {
    e.target.dataset.fallbackApplied = '1';
    e.target.src = '/assets/catalog/cabling.jpg';
  }
}

async function ensurePlacesSessionToken() {
  if (placesSessionToken) return placesSessionToken;
  const libs = await loadGoogleMapsLibraries();
  if (libs.ok && libs.placesLib?.AutocompleteSessionToken) {
    placesSessionToken = new libs.placesLib.AutocompleteSessionToken();
  }
  return placesSessionToken;
}

function onSearchInputChanged() {
  if (suggestDebounceTimer) clearTimeout(suggestDebounceTimer);
  const q = mapSearchQuery.value.trim();
  if (q.length < 2) {
    placeSuggestions.value = [];
    return;
  }
  suggestDebounceTimer = setTimeout(async () => {
    const token = await ensurePlacesSessionToken();
    const list = await fetchGooglePlaceSuggestions(q, token, {
      lat: mapLat.value,
      lng: mapLng.value,
    });
    if (mapSearchQuery.value.trim() === q) {
      placeSuggestions.value = list;
    }
  }, 240);
}

function closeSuggestionsDelayed() {
  setTimeout(() => {
    placeSuggestions.value = [];
  }, 180);
}

async function selectPlaceSuggestion(item) {
  placeSuggestions.value = [];
  locating.value = true;
  mapStatusMsg.value = '';
  try {
    const res = await resolveGooglePlacePrediction(item.prediction);
    placesSessionToken = null;
    if (!res.ok) {
      await findAddressOnMap(item.fullText || item.mainText);
      return;
    }
    await applyFormattedResolvedLocation(res.lat, res.lng, res.address, 16, 'Google Maps');
  } finally {
    locating.value = false;
  }
}

function applyResolvedLocation(lat, lng, resolvedAddress, zoom = 16, sourceLabel = 'Location') {
  const safeLat = Math.round(Number(lat) * 1000000) / 1000000;
  const safeLng = Math.round(Number(lng) * 1000000) / 1000000;
  mapLat.value = safeLat;
  mapLng.value = safeLng;
  mapZoom.value = zoom;
  latInput.value = safeLat.toFixed(6);
  lngInput.value = safeLng.toFixed(6);
  hasCustomPinnedLocation.value = true;

  const cleaned = stripPlusCodeFromAddress(resolvedAddress);
  if (cleaned) {
    form.address = cleaned;
    mapSearchQuery.value = form.address;
  }

  mapStatusType.value = 'success';
  mapStatusMsg.value = cleaned
    ? `${sourceLabel}: ${cleaned}`
    : `${sourceLabel} pinned (${safeLat.toFixed(6)}, ${safeLng.toFixed(6)})`;
}

async function applyFormattedResolvedLocation(lat, lng, candidateAddress, zoom = 16, sourceLabel = 'Location') {
  const cleaned = stripPlusCodeFromAddress(candidateAddress);
  if (isCambodiaCoordinates(lat, lng) && !isStructuredCambodiaAddress(cleaned)) {
    await resolveAndSyncAddressFromCoords(lat, lng, zoom, sourceLabel);
    return;
  }
  applyResolvedLocation(lat, lng, cleaned, zoom, sourceLabel);
}

async function resolveAndSyncAddressFromCoords(lat, lng, zoom = 16, sourceLabel = 'Location') {
  const safeLat = Math.round(Number(lat) * 1000000) / 1000000;
  const safeLng = Math.round(Number(lng) * 1000000) / 1000000;
  mapLat.value = safeLat;
  mapLng.value = safeLng;
  mapZoom.value = zoom;
  latInput.value = safeLat.toFixed(6);
  lngInput.value = safeLng.toFixed(6);
  hasCustomPinnedLocation.value = true;
  locating.value = true;
  mapStatusType.value = 'success';
  mapStatusMsg.value = `Resolving address for ${safeLat.toFixed(6)}, ${safeLng.toFixed(6)}...`;

  try {
    const rev = await reverseGeocodeCoordinates(safeLat, safeLng);
    if (rev.ok && rev.address) {
      form.address = rev.address;
      mapSearchQuery.value = rev.address;
      mapStatusType.value = 'success';
      mapStatusMsg.value = `${sourceLabel}: ${rev.address}`;
    } else {
      mapStatusType.value = 'success';
      mapStatusMsg.value = `${sourceLabel} pinned (${safeLat.toFixed(6)}, ${safeLng.toFixed(6)})`;
    }
  } finally {
    locating.value = false;
  }
}

async function handleMapPinChange({ lat, lng, zoom, source }) {
  const label = source === 'marker-drag' ? 'Pin moved' : 'Map pin set';
  await resolveAndSyncAddressFromCoords(lat, lng, zoom || mapZoom.value, label);
}

async function findAddressOnMap(queryText) {
  placeSuggestions.value = [];
  const q = String(queryText || '').trim();
  if (!q) {
    mapStatusType.value = 'error';
    mapStatusMsg.value = ui.tx('Enter a delivery address or district to search.', 'សូមបញ្ចូលអាសយដ្ឋាន ឬខណ្ឌដើម្បីស្វែងរក។');
    return;
  }

  // 0. Instant match for pasted Google Maps links or "lat, lng" coordinates
  const directCoords = parseGoogleMapsUrlOrCoords(q);
  if (directCoords) {
    await resolveAndSyncAddressFromCoords(directCoords.lat, directCoords.lng, 16, 'Map link pinned');
    return;
  }

  locating.value = true;
  mapStatusMsg.value = '';
  try {
    // 1. Try Google Places API (New) Place.searchByText first for rich landmark/street matches
    const placesRes = await searchGooglePlaceByText(q, { lat: mapLat.value, lng: mapLng.value });
    if (placesRes.ok) {
      await applyFormattedResolvedLocation(placesRes.lat, placesRes.lng, placesRes.address, 16, 'Google Maps');
      return;
    }

    // 2. Fallback to server-proxied Google Geocoding API -> Nominatim -> Cambodia lookup
    const res = await geocodeDeliveryAddress(q);
    if (!res.ok) {
      mapStatusType.value = 'error';
      mapStatusMsg.value = res.error;
      return;
    }
    await applyFormattedResolvedLocation(res.lat, res.lng, res.displayName || q, 16, 'Located');
  } finally {
    locating.value = false;
  }
}

async function locateTypedAddress() {
  const typed = form.address.trim();
  mapSearchQuery.value = typed;
  await findAddressOnMap(typed);
}

function requestBrowserPosition(options) {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('unsupported'));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, options);
  });
}

async function useMyGpsLocation() {
  placeSuggestions.value = [];
  locating.value = true;
  mapStatusType.value = 'success';
  mapStatusMsg.value = ui.tx('Detecting your location...', 'កំពុងស្វែងរកទីតាំងរបស់អ្នក...');

  try {
    // Tier 1: High-accuracy browser GPS (works when permission is granted)
    let pos = null;
    try {
      pos = await requestBrowserPosition({
        enableHighAccuracy: true,
        timeout: 5500,
        maximumAge: 60000,
      });
    } catch (err) {
      // Retry quickly without high accuracy only if it wasn't explicitly denied
      if (err?.code !== 1 && err?.message !== 'unsupported') {
        try {
          pos = await requestBrowserPosition({
            enableHighAccuracy: false,
            timeout: 4500,
            maximumAge: 120000,
          });
        } catch {
          pos = null;
        }
      }
    }

    if (pos?.coords && Number.isFinite(pos.coords.latitude) && Number.isFinite(pos.coords.longitude)) {
      const lat = Math.round(pos.coords.latitude * 1000000) / 1000000;
      const lng = Math.round(pos.coords.longitude * 1000000) / 1000000;
      await resolveAndSyncAddressFromCoords(lat, lng, 16, 'GPS location');
      return;
    }

    // Tier 2: Automatic Network / Google Geolocation API fallback (no error dead-end in iframes)
    mapStatusMsg.value = ui.tx(
      'GPS restricted in browser — locating via network map...',
      'GPS ត្រូវបានរឹតបន្តឹង — កំពុងកំណត់ទីតាំងតាមបណ្តាញ...'
    );
    const fallback = await detectDeviceLocationFallback();
    if (fallback.ok) {
      await resolveAndSyncAddressFromCoords(
        fallback.lat,
        fallback.lng,
        15,
        ui.tx('Approximate location (drag pin to fine-tune)', 'ទីតាំងប្រហាក់ប្រហែល (អូសម្ជុលដើម្បីកែតម្រូវ)')
      );
      return;
    }

    // Tier 3: Last-resort guidance only if completely offline and GPS denied
    mapStatusType.value = 'error';
    mapStatusMsg.value = ui.tx(
      'Could not auto-detect location. Click directly on the map, search a place, or paste a Google Maps link.',
      'មិនអាចរកទីតាំងដោយស្វ័យប្រវត្តិទេ។ សូមចុចលើផែនទី ស្វែងរកទីតាំង ឬបិទភ្ជាប់តំណ Google Maps។'
    );
  } finally {
    locating.value = false;
  }
}

async function applyManualCoordinates() {
  placeSuggestions.value = [];
  const parsed = parseCoordinates(latInput.value, lngInput.value);
  if (!parsed.ok) {
    mapStatusType.value = 'error';
    mapStatusMsg.value = parsed.error;
    return;
  }
  await resolveAndSyncAddressFromCoords(parsed.lat, parsed.lng, 16, 'Coordinates pinned');
}

async function handleSubmit() {
  errorMsg.value = '';
  if (
    !form.customerName.trim() ||
    !form.telegram.trim() ||
    !form.email.trim() ||
    !form.company.trim() ||
    !form.address.trim()
  ) {
    errorMsg.value = ui.tx(
      'Please complete all required customer and delivery fields.',
      'សូមបំពេញព័ត៌មានអតិថិជន និងទីតាំងដឹកជញ្ជូនដែលត្រូវការទាំងអស់។'
    );
    return;
  }

  const finalAddress = form.address.trim();

  const res = await cart.submitQuotation({
    customerName: form.customerName.trim(),
    company: form.company.trim(),
    phone: form.phone.trim() || form.telegram.trim(),
    telegram: form.telegram.trim(),
    email: form.email.trim(),
    address: finalAddress,
    notes: form.notes.trim(),
    deliveryLat: mapLat.value,
    deliveryLng: mapLng.value,
    deliveryMapUrl: googleMapsHref.value,
  });

  if (!res.ok) {
    errorMsg.value = res.error;
    return;
  }

  submittedQuotation.value = res.quotation || cart.lastQuotation;
  submittedDispatch.value = notificationsStore.notifyProductOrder(submittedQuotation.value);
  step.value = 3;
  form.notes = '';
  ui.showToast(
    ui.tx(
      'Request submitted! Our PLANEC sales team has been notified and will contact you shortly.',
      'បានបញ្ជូនសំណើ! ក្រុមលក់ PLANEC បានទទួលការជូនដំណឹង ហើយនឹងទាក់ទងទៅលោកអ្នកឆាប់ៗ។'
    )
  );
}

function openSubmittedPdf() {
  if (submittedQuotation.value) {
    ui.openPdfQuotation(submittedQuotation.value);
  }
}

async function downloadSubmittedPdf() {
  if (!submittedQuotation.value || savingStep3Pdf.value) return;
  savingStep3Pdf.value = true;
  try {
    const res = await downloadQuotationPdf(submittedQuotation.value, {
      includeVat: submittedHasVat.value,
      companyAddress: companyQuotationAddress.value,
      saleRepName: auth.user && auth.isStaff ? String(auth.user.name || 'Sona').split('.')[0] : 'Sona',
    });
    if (res.ok) {
      ui.showToast(ui.tx(`Saved ${res.filename}`, `បានរក្សាទុក ${res.filename}`));
    }
  } finally {
    savingStep3Pdf.value = false;
  }
}

function goToThankYouPage() {
  ui.closeCartDrawer();
  step.value = 1;
  router.push('/thank-you');
}

function goToHistory() {
  ui.closeCartDrawer();
  step.value = 1;
  router.push('/my-quotations');
}
</script>
