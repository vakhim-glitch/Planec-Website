<template>
  <header class="planec-header sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs transition-colors">
    <!-- Row 1: Official Responsive PLANEC Logo + Utility Controls Dock -->
    <div class="max-w-7xl mx-auto px-2.5 sm:px-4 lg:px-8 h-[52px] md:h-[64px] lg:h-[68px] flex items-center justify-between gap-1.5 sm:gap-2.5 lg:gap-4">
      <!-- Brand Logo: Same Official Circuitry + Serif PLANEC Logo Across Mobile, Tablet & Laptop/Desktop -->
      <RouterLink
        to="/"
        class="flex items-center shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-lg"
        aria-label="PLANEC Co., Ltd."
      >
        <img
          data-testid="header-brand-logo-light"
          src="/assets/aistudio/planec-logo-transparent.png"
          alt="PLANEC Co., Ltd."
          class="block dark:hidden h-[30px] sm:h-9 md:h-9 lg:h-11 w-auto object-contain transition-transform group-hover:scale-[1.02]"
        />
        <img
          data-testid="header-brand-logo-dark"
          src="/assets/aistudio/planec-logo-transparent-dark.png"
          alt="PLANEC Co., Ltd."
          class="hidden dark:block h-[30px] sm:h-9 md:h-9 lg:h-11 w-auto object-contain transition-transform group-hover:scale-[1.02]"
        />
      </RouterLink>

      <!-- Right Utility Controls Dock -->
      <div class="flex items-center gap-1 sm:gap-1.5 md:gap-2 lg:gap-2.5 shrink-0">

        <!-- 1. Language Switcher Pill: [ 🌐 EN ∨ ] -->
        <div ref="langRef" class="relative order-3 md:order-1">
          <button
            type="button"
            data-testid="language-toggle-btn"
            :aria-expanded="langDropdownOpen ? 'true' : 'false'"
            :aria-label="ui.tx('Select language', 'ជ្រើសរើសភាសា')"
            class="planec-utility-pill flex items-center gap-1 md:gap-1.5 h-8 md:h-9 lg:h-10 px-2 md:px-3 lg:px-3.5 rounded-full border border-slate-200/90 bg-white hover:bg-slate-50 text-slate-700 text-[11px] md:text-xs font-bold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            @click="toggleLangMenu"
          >
            <Globe class="w-3.5 h-3.5 md:w-4 md:h-4 text-sky-400 shrink-0" />
            <span>{{ ui.language }}</span>
            <ChevronDown class="w-3 h-3 md:w-3.5 md:h-3.5 text-slate-400 shrink-0" />
          </button>

          <div
            v-if="langDropdownOpen"
            data-testid="language-dropdown"
            class="planec-header-popover absolute right-0 mt-2 w-44 sm:w-48 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50"
          >
            <div class="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              {{ ui.tx('Select Language', 'ជ្រើសរើសភាសា') }}
            </div>
            <button
              type="button"
              data-testid="lang-option-en"
              class="w-full text-left px-3 py-2 text-xs font-semibold flex items-center justify-between hover:bg-slate-50 transition cursor-pointer"
              :class="ui.language === 'EN' ? 'text-sky-600 bg-sky-50/60' : 'text-slate-700'"
              @click="selectLanguage('EN')"
            >
              <span>English (EN)</span>
              <Check v-if="ui.language === 'EN'" class="w-3.5 h-3.5 text-sky-500" />
            </button>
            <button
              type="button"
              data-testid="lang-option-kh"
              class="w-full text-left px-3 py-2 text-xs font-semibold flex items-center justify-between hover:bg-slate-50 transition cursor-pointer"
              :class="ui.language === 'KH' ? 'text-sky-600 bg-sky-50/60' : 'text-slate-700'"
              @click="selectLanguage('KH')"
            >
              <span>ភាសាខ្មែរ (KH)</span>
              <Check v-if="ui.language === 'KH'" class="w-3.5 h-3.5 text-sky-500" />
            </button>
          </div>
        </div>

        <!-- 2. Light / Dark Mode Circle Toggle (Mobile order-2, Tablet & Computer md:order-2) -->
        <button
          type="button"
          data-testid="theme-toggle-btn"
          :aria-label="ui.theme === 'dark' ? ui.tx('Switch to light mode', 'ប្តូរទៅផ្ទៃភ្លឺ') : ui.tx('Switch to dark mode', 'ប្តូរទៅផ្ទៃងងឹត')"
          :title="ui.theme === 'dark' ? ui.tx('Switch to Light Mode', 'ប្តូរទៅផ្ទៃភ្លឺ') : ui.tx('Switch to Dark Mode', 'ប្តូរទៅផ្ទៃងងឹត')"
          class="planec-utility-circle flex order-2 md:order-2 w-8 h-8 md:w-9 md:h-9 lg:w-10 lg:h-10 rounded-full md:border md:border-slate-200/90 md:bg-white hover:bg-slate-100 md:hover:bg-slate-50 items-center justify-center transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          @click="ui.toggleTheme()"
        >
          <Moon v-if="ui.theme === 'dark'" class="w-[18px] h-[18px] md:w-4 md:h-4 text-sky-400" />
          <Sun v-else class="w-[18px] h-[18px] md:w-4 md:h-4 text-sky-600" />
        </button>

        <!-- 3. Notifications Bell & Dropdown System (Mobile, Tablet & Desktop) -->
        <NotificationDropdown
          v-model="notificationsOpen"
          @opened="handleNotificationsOpened"
        />

        <!-- 4. Quotation Cart Button (Tablet & Computer — Mobile uses bottom nav Cart tab) -->
        <button
          type="button"
          data-testid="header-cart-button"
          :aria-label="ui.tx('Open quotation cart', 'បើកកន្ត្រកសម្រង់តម្លៃ')"
          :title="ui.tx('Quotation Cart', 'កន្ត្រកសម្រង់តម្លៃ')"
          class="planec-utility-circle hidden md:flex md:order-4 relative w-9 h-9 lg:w-10 lg:h-10 rounded-full border border-slate-200/90 bg-white hover:bg-slate-50 text-slate-700 dark:text-slate-200 items-center justify-center transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          @click="ui.openCartDrawer()"
        >
          <ShoppingCart class="w-4 h-4" />
          <span
            v-if="cart.itemCount > 0"
            data-testid="header-cart-count"
            class="planec-cart-badge absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-cyan-400 text-[#041628] text-[10px] font-black tabular-nums flex items-center justify-center shadow-[0_0_10px_rgba(34,211,238,0.65)]"
          >
            {{ cart.itemCount }}
          </span>
        </button>

        <!-- 5. Staff Admin Dashboard Circle Button (strictly for authenticated staff on Tablet & Computer) -->
        <RouterLink
          v-if="auth.isStaff"
          to="/admin"
          data-testid="header-admin-dashboard-btn"
          :aria-label="ui.tx('Open Staff Admin Dashboard', 'បើកផ្ទាំងគ្រប់គ្រងបុគ្គលិក')"
          :title="ui.tx('Dashboard (Admin Control & ERP)', 'ផ្ទាំងគ្រប់គ្រង (Admin & ERP)')"
          class="hidden md:flex md:order-5 w-9 h-9 lg:w-10 lg:h-10 rounded-full border border-sky-400/80 bg-sky-50 dark:bg-sky-500/15 hover:bg-sky-100 dark:hover:bg-sky-500/25 text-sky-600 dark:text-sky-400 shadow-[0_0_14px_rgba(56,189,248,0.28)] items-center justify-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <BarChart2 class="w-4 h-4" />
        </RouterLink>

        <!-- 6. Authenticated Profile Button OR Sign In Icon/Pill -->
        <div v-if="auth.isAuthenticated" ref="accountRef" class="relative order-4 md:order-6">
          <button
            type="button"
            data-testid="header-profile-button"
            :aria-expanded="accountMenuOpen ? 'true' : 'false'"
            :aria-label="ui.tx('Account profile menu', 'ម៉ឺនុយគណនីផ្ទាល់ខ្លួន')"
            class="planec-profile-trigger flex items-center justify-center md:justify-start gap-1.5 lg:gap-2 w-8 h-8 md:w-auto md:pl-1.5 md:pr-2.5 lg:pr-3 md:h-9 lg:h-10 rounded-full md:border md:border-slate-200/90 md:bg-white hover:bg-slate-100/70 md:hover:bg-slate-50 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            @click="toggleAccountMenu"
          >
            <img
              :src="auth.user?.avatar || '/assets/avatar-default.svg'"
              :alt="auth.user?.name || 'Account avatar'"
              class="w-7 h-7 rounded-full object-cover border border-slate-300 dark:border-slate-500/70 shrink-0"
              @error="($event.target).src = '/assets/avatar-default.svg'"
            />
            <div class="hidden md:block text-left leading-tight">
              <div class="text-xs font-bold text-slate-900 dark:text-slate-100 max-w-[100px] lg:max-w-[115px] truncate">{{ auth.user?.name }}</div>
              <div
                class="block text-[10px] font-semibold"
                :class="auth.isPendingReseller ? 'text-cyan-400' : 'text-sky-600 dark:text-sky-400'"
              >
                {{
                  auth.isStaff
                    ? translateRole(auth.user?.role, ui.language)
                    : auth.isPendingReseller
                    ? ui.tx('Re-seller (Pending)', 'Re-seller (រង់ចាំ)')
                    : auth.isReseller
                    ? 'Re-seller'
                    : 'End User'
                }}
              </div>
            </div>
            <ChevronDown class="hidden md:block w-3.5 h-3.5 text-slate-400 shrink-0" />
          </button>

          <div
            v-if="accountMenuOpen"
            data-testid="header-account-dropdown"
            class="planec-header-popover fixed md:absolute left-3 right-3 md:left-auto md:right-0 top-[58px] md:top-auto md:mt-2 md:w-64 bg-white border border-slate-200 rounded-2xl shadow-xl py-1.5 z-50 overflow-hidden"
          >
            <div class="px-3.5 py-2.5 border-b border-slate-100">
              <p class="text-xs font-bold text-slate-900 truncate">{{ auth.user?.name }}</p>
              <p class="text-[11px] text-slate-500 truncate">{{ auth.user?.email }}</p>
              <p v-if="auth.user?.position" class="text-[11px] font-semibold text-sky-600 dark:text-cyan-400 mt-0.5">
                {{ auth.user.position }}
              </p>
            </div>

            <RouterLink
              v-if="auth.isStaff"
              to="/admin"
              class="flex items-center gap-2.5 px-3.5 py-2 text-xs font-bold text-sky-700 bg-sky-50/70 hover:bg-sky-100 transition"
              @click="accountMenuOpen = false"
            >
              <LayoutDashboard class="w-4 h-4 text-sky-600" />
              {{ ui.tx('Staff Admin Dashboard', 'ផ្ទាំងគ្រប់គ្រងបុគ្គលិក') }}
            </RouterLink>

            <RouterLink
              to="/account"
              class="flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
              @click="accountMenuOpen = false"
            >
              <FileText class="w-4 h-4 text-slate-400" />
              {{ ui.tx('My Account & Quotations', 'គណនី និងសម្រង់តម្លៃខ្ញុំ') }}
            </RouterLink>

            <button
              type="button"
              class="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
              @click="openProfile"
            >
              <UserCog class="w-4 h-4 text-slate-400" />
              {{ ui.tx('Edit Profile & Password', 'កែសម្រួលព័ត៌មានផ្ទាល់ខ្លួន') }}
            </button>

            <div class="my-1 border-t border-slate-100" />

            <button
              type="button"
              data-testid="header-signout-btn"
              class="planec-signout-item w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-500/25 dark:hover:text-white transition cursor-pointer"
              @click="handleLogout"
            >
              <LogOut class="w-4 h-4" />
              {{ ui.tx('Sign Out', 'ចាកចេញ') }}
            </button>
          </div>
        </div>

        <button
          v-else
          type="button"
          data-testid="header-login-btn"
          :aria-label="ui.tx('Sign In or Profile', 'ចូលគណនី ឬព័ត៌មានផ្ទាល់ខ្លួន')"
          :title="ui.tx('Sign In', 'ចូលគណនី')"
          class="planec-signin-btn order-4 md:order-6 flex items-center justify-center gap-1.5 lg:gap-2 w-8 h-8 md:w-auto md:h-9 lg:h-10 md:px-4 lg:px-5 rounded-full md:bg-[#0B2A4A] md:hover:bg-[#133b66] text-slate-700 dark:text-slate-200 md:text-white hover:bg-slate-100 dark:hover:bg-[#15314f] text-xs lg:text-[13px] font-bold transition-all md:shadow-xs cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          @click="ui.openAuthModal('login')"
        >
          <User class="w-[17px] h-[17px] md:w-4 md:h-4 md:text-cyan-400 shrink-0" />
          <span class="hidden md:inline">{{ ui.tx('Sign In', 'ចូលគណនី') }}</span>
        </button>

        <!-- Mobile-Only Hamburger Menu Button in Row 1 (Tablet displays Hamburger in Row 2 next to Social Icons) -->
        <button
          type="button"
          aria-label="Toggle navigation menu"
          data-testid="mobile-menu-toggle-btn"
          class="md:hidden order-5 w-8 h-8 rounded-full text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#15314f] flex items-center justify-center transition-colors cursor-pointer"
          @click="toggleMobileMenu"
        >
          <X v-if="mobileMenuOpen" class="w-5 h-5" />
          <Menu v-else class="w-5 h-5" />
        </button>
      </div>
    </div>

    <!-- Row 2: Clean Theme-Aware Full-Width Navigation Bar (Tablet & Computer >= 768px) -->
    <div class="planec-subnav hidden md:block border-t transition-colors">
      <div class="max-w-7xl mx-auto px-2.5 md:px-3 lg:px-6 xl:px-8">
        <div
          data-testid="planec-tech-dock"
          class="h-[48px] lg:h-[54px] xl:h-[58px] flex items-center justify-between gap-2.5 lg:gap-5 xl:gap-8"
        >
          <nav
            class="flex items-center gap-1.5 min-[840px]:gap-2.5 min-[940px]:gap-3.5 lg:gap-4 xl:gap-7 shrink-0"
            aria-label="Main navigation"
          >
            <!-- Home -->
            <RouterLink
              to="/"
              :class="navItemClass('/')"
            >
              {{ ui.tx('Home', 'ទំព័រដើម') }}
            </RouterLink>

            <!-- Products with Single-Column Categories Dropdown -->
            <div
              ref="productsRef"
              class="relative"
              @mouseenter="productsDropdownOpen = true"
              @mouseleave="productsDropdownOpen = false"
            >
              <button
                type="button"
                data-testid="header-products-btn"
                :aria-expanded="productsDropdownOpen ? 'true' : 'false'"
                :class="[navItemClass('/products', productsDropdownOpen), 'flex items-center gap-0.5 min-[840px]:gap-1 lg:gap-1.5']"
                @click="navigateOrToggle('products', '/products')"
              >
                <span>{{ ui.tx('Products', 'ផលិតផល') }}</span>
                <ChevronDown
                  class="planec-nav-chevron w-3 h-3 lg:w-3.5 lg:h-3.5 shrink-0 transition-transform"
                  :class="[
                    isActive('/products') || productsDropdownOpen ? 'is-open rotate-180' : '',
                  ]"
                  @click.stop="toggleNavDropdown('products')"
                />
              </button>

            <div
              v-if="productsDropdownOpen"
              data-testid="header-products-dropdown"
              class="planec-header-popover absolute top-full left-0 pt-1.5 min-w-[320px] w-max max-w-[calc(100vw-2rem)] z-50"
            >
              <div class="bg-white rounded-2xl shadow-xl border border-slate-200 p-2.5">
                <div class="px-2.5 pb-2 border-b border-slate-100 mb-1.5 flex items-center justify-between gap-4">
                  <span class="text-[11px] font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">
                    {{ ui.tx('Categories Hub', 'បញ្ជីប្រភេទផលិតផល') }}
                  </span>
                  <RouterLink
                    to="/products"
                    class="text-xs text-sky-600 dark:text-cyan-400 font-bold hover:underline flex items-center gap-1 whitespace-nowrap shrink-0"
                    @click="productsDropdownOpen = false"
                  >
                    {{ ui.tx('View All', 'មើលទាំងអស់') }}
                    <ArrowRight class="w-3 h-3" />
                  </RouterLink>
                </div>
                <div class="flex flex-col gap-0.5 max-h-[420px] overflow-y-auto">
                  <RouterLink
                    v-for="cat in catalog.categories"
                    :key="cat.slug"
                    :to="`/products/${cat.slug}`"
                    class="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 text-xs font-semibold text-slate-700 hover:text-[#0B2A4A] flex items-center justify-between gap-4 transition whitespace-nowrap"
                    @click="productsDropdownOpen = false"
                  >
                    <span class="whitespace-nowrap">{{ translateCategory(cat.name, ui.language) }}</span>
                    <span class="text-[11px] text-slate-400 font-mono tabular-nums shrink-0">({{ cat.count }})</span>
                  </RouterLink>
                </div>
              </div>
            </div>
          </div>

          <!-- Partnership with Quick Dropdown Shortcut to Become a Partner -->
          <div
            ref="partnershipRef"
            class="relative"
            @mouseenter="partnershipDropdownOpen = true"
            @mouseleave="partnershipDropdownOpen = false"
          >
            <button
              type="button"
              data-testid="header-partnership-btn"
              :aria-expanded="partnershipDropdownOpen ? 'true' : 'false'"
              :class="[navItemClass('/partnership', partnershipDropdownOpen), 'flex items-center gap-0.5 min-[840px]:gap-1 lg:gap-1.5']"
              @click="navigateOrToggle('partnership', '/partnership')"
            >
              <span>{{ ui.tx('Partnership', 'ដៃគូសហការ') }}</span>
              <ChevronDown
                class="planec-nav-chevron w-3 h-3 lg:w-3.5 lg:h-3.5 shrink-0 transition-transform"
                :class="[
                  isActive('/partnership') || partnershipDropdownOpen ? 'is-open rotate-180' : '',
                ]"
                @click.stop="toggleNavDropdown('partnership')"
              />
            </button>

            <div
              v-if="partnershipDropdownOpen"
              data-testid="header-partnership-dropdown"
              class="planec-header-popover absolute top-full left-0 pt-1.5 w-64 z-50"
            >
              <div class="bg-white rounded-2xl shadow-xl border border-slate-200 p-2">
                <div class="p-2 border-b border-slate-100 mb-1">
                  <span class="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    {{ ui.tx('Partnership', 'ដៃគូសហការ') }}
                  </span>
                </div>
                <div class="space-y-0.5">
                  <RouterLink
                    to="/partnership#partner-directory"
                    class="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 text-xs font-semibold text-slate-700 hover:text-[#0B2A4A] flex items-center justify-between transition"
                    @click="partnershipDropdownOpen = false"
                  >
                    <span>{{ ui.tx('Authorized Partners', 'ដៃគូផ្លូវការ') }}</span>
                    <ArrowRight class="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  </RouterLink>
                  <RouterLink
                    to="/partnership#become-a-partner"
                    data-testid="header-shortcut-become-partner"
                    class="w-full text-left px-3 py-2.5 rounded-lg bg-sky-50/90 dark:bg-sky-500/15 hover:bg-sky-100 dark:hover:bg-sky-500/25 text-xs font-extrabold text-sky-700 dark:text-sky-300 flex items-center justify-between transition"
                    @click="partnershipDropdownOpen = false"
                  >
                    <span>{{ ui.tx('Become a Partner', 'ក្លាយជាដៃគូសហការ') }}</span>
                    <ArrowRight class="w-3.5 h-3.5 shrink-0" />
                  </RouterLink>
                </div>
              </div>
            </div>
          </div>

          <!-- Solutions with Published Solutions Dropdown -->
          <div
            ref="solutionsRef"
            class="relative"
            @mouseenter="solutionsDropdownOpen = true"
            @mouseleave="solutionsDropdownOpen = false"
          >
            <button
              type="button"
              data-testid="header-solutions-btn"
              :aria-expanded="solutionsDropdownOpen ? 'true' : 'false'"
              :class="[navItemClass('/solutions', solutionsDropdownOpen), 'flex items-center gap-0.5 min-[840px]:gap-1 lg:gap-1.5']"
              @click="navigateOrToggle('solutions', '/solutions')"
            >
              <span>{{ ui.tx('Solutions', 'ដំណោះស្រាយ') }}</span>
              <ChevronDown
                class="planec-nav-chevron w-3 h-3 lg:w-3.5 lg:h-3.5 shrink-0 transition-transform"
                :class="[
                  isActive('/solutions') || solutionsDropdownOpen ? 'is-open rotate-180' : '',
                ]"
                @click.stop="toggleNavDropdown('solutions')"
              />
            </button>

            <div
              v-if="solutionsDropdownOpen"
              data-testid="header-solutions-dropdown"
              class="planec-header-popover absolute top-full left-0 pt-1.5 w-80 z-50"
            >
              <div class="bg-white rounded-2xl shadow-xl border border-slate-200 p-2">
                <div class="p-2 border-b border-slate-100 mb-1 flex items-center justify-between">
                  <span class="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    {{ ui.tx('Technology Solutions', 'ដំណោះស្រាយបច្ចេកវិទ្យា') }}
                  </span>
                  <RouterLink
                    to="/solutions"
                    class="text-xs text-sky-600 dark:text-cyan-400 font-bold hover:underline flex items-center gap-1"
                    @click="solutionsDropdownOpen = false"
                  >
                    {{ ui.tx('Overview', 'ទិដ្ឋភាពទូទៅ') }}
                    <ArrowRight class="w-3 h-3" />
                  </RouterLink>
                </div>
                <div class="space-y-0.5">
                  <RouterLink
                    v-for="sol in solutionsStore.publishedSolutions"
                    :key="sol.id"
                    :to="`/solutions/${sol.slug}`"
                    class="w-full text-left px-3 py-2.5 rounded-lg hover:bg-slate-50 flex items-center justify-between gap-2 transition"
                    @click="solutionsDropdownOpen = false"
                  >
                    <div class="min-w-0">
                      <div class="text-xs font-bold text-slate-800 hover:text-[#0B2A4A] truncate">
                        {{ ui.tx(sol.title, sol.titleKh || sol.title) }}
                      </div>
                      <div class="text-[11px] text-slate-500 truncate">
                        {{ sol.categories.length }} {{ ui.tx('subcategories', 'ប្រភេទរង') }}
                      </div>
                    </div>
                    <ArrowRight class="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  </RouterLink>
                </div>
              </div>
            </div>
          </div>

          <!-- Events -->
          <RouterLink
            to="/events"
            :class="navItemClass('/events')"
          >
            {{ ui.tx('Events', 'ព្រឹត្តិការណ៍') }}
          </RouterLink>

          <!-- About Us with Section & Support Dropdown -->
          <div
            ref="aboutRef"
            class="relative"
            @mouseenter="aboutDropdownOpen = true"
            @mouseleave="aboutDropdownOpen = false"
          >
            <button
              type="button"
              data-testid="header-about-btn"
              :aria-expanded="aboutDropdownOpen ? 'true' : 'false'"
              :class="[navItemClass('/about', aboutDropdownOpen), 'flex items-center gap-0.5 min-[840px]:gap-1 lg:gap-1.5']"
              @click="navigateOrToggle('about', '/about')"
            >
              <span>{{ ui.tx('About Us', 'អំពីយើង') }}</span>
              <ChevronDown
                class="planec-nav-chevron w-3 h-3 lg:w-3.5 lg:h-3.5 shrink-0 transition-transform"
                :class="[
                  isActive('/about') || aboutDropdownOpen ? 'is-open rotate-180' : '',
                ]"
                @click.stop="toggleNavDropdown('about')"
              />
            </button>

            <div
              v-if="aboutDropdownOpen"
              data-testid="header-about-dropdown"
              class="planec-header-popover absolute top-full left-0 pt-1.5 w-72 z-50"
            >
              <div class="bg-white rounded-2xl shadow-xl border border-slate-200 p-2">
                <div class="p-2 border-b border-slate-100 mb-1 flex items-center justify-between">
                  <span class="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    {{ ui.tx('About PLANEC', 'អំពី PLANEC') }}
                  </span>
                  <RouterLink
                    to="/about"
                    class="text-xs text-sky-600 dark:text-cyan-400 font-bold hover:underline flex items-center gap-1"
                    @click="aboutDropdownOpen = false"
                  >
                    {{ ui.tx('View All', 'មើលទាំងអស់') }}
                    <ArrowRight class="w-3 h-3" />
                  </RouterLink>
                </div>
                <div class="space-y-0.5">
                  <RouterLink
                    v-for="item in aboutDropdownItems"
                    :key="item.to"
                    :to="item.to"
                    class="w-full text-left px-3 py-1.5 rounded-lg hover:bg-slate-50 text-xs font-semibold text-slate-700 hover:text-[#0B2A4A] flex items-center justify-between transition"
                    @click="aboutDropdownOpen = false"
                  >
                    <span>{{ ui.tx(item.en, item.kh) }}</span>
                  </RouterLink>
                </div>
                <div class="mt-1.5 pt-1.5 border-t border-slate-100 space-y-0.5">
                  <RouterLink
                    to="/contact"
                    class="w-full text-left px-3 py-2 rounded-lg hover:bg-sky-50 text-xs font-bold text-[#0074C8] flex items-center justify-between transition"
                    @click="aboutDropdownOpen = false"
                  >
                    <span>{{ ui.tx('Contact Us', 'ទំនាក់ទំនង') }}</span>
                    <ArrowRight class="w-3.5 h-3.5" />
                  </RouterLink>
                  <RouterLink
                    to="/faq"
                    class="w-full text-left px-3 py-2 rounded-lg hover:bg-sky-50 text-xs font-bold text-[#0074C8] flex items-center justify-between transition"
                    @click="aboutDropdownOpen = false"
                  >
                    <span>{{ ui.tx('Knowledge Base & FAQ', 'មជ្ឈមណ្ឌលចំណេះដឹង & FAQ') }}</span>
                    <ArrowRight class="w-3.5 h-3.5" />
                  </RouterLink>
                </div>
              </div>
            </div>
          </div>

            <!-- BOM Page Link (Placed Immediately After About Us and Before Shop) -->
            <RouterLink
              to="/bom"
              data-testid="header-nav-bom"
              :class="[navItemClass('/bom'), 'inline-flex items-center gap-1 lg:gap-1.5']"
            >
              <span>{{ ui.tx('BOM', 'BOM') }}</span>
            </RouterLink>

            <!-- Shop Link (Borderless, Placed Close Together with Equal Spacing After BOM) -->
            <RouterLink
              to="/shop"
              data-testid="header-nav-shop"
              :class="[navItemClass('/shop'), 'inline-flex items-center gap-1 lg:gap-1.5']"
            >
              <ShoppingCart class="w-3 h-3 min-[840px]:w-3.5 min-[840px]:h-3.5 lg:w-4 lg:h-4 shrink-0" :stroke-width="1.9" />
              <span>{{ ui.tx('Shop', 'ហាងទំនិញ') }}</span>
            </RouterLink>
          </nav>

          <!-- Right Social Circles (+ Tablet Hamburger beside Telegram) -->
          <div class="flex items-center gap-1 min-[840px]:gap-1.5 lg:gap-2 shrink-0">
              <!-- Facebook -->
              <a
                :href="COMPANY_INFO.facebookUrl"
                target="_blank"
                rel="noopener noreferrer"
                title="PLANEC Facebook"
                aria-label="PLANEC Facebook"
                class="planec-subnav-social planec-subnav-social-fb w-[26px] h-[26px] min-[840px]:w-7 min-[840px]:h-7 lg:w-9 lg:h-9"
              >
                <svg class="w-[13px] h-[13px] min-[840px]:w-[14px] min-[840px]:h-[14px] lg:w-[18px] lg:h-[18px]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                </svg>
              </a>
              <!-- LinkedIn -->
              <a
                :href="COMPANY_INFO.linkedinUrl"
                target="_blank"
                rel="noopener noreferrer"
                title="PLANEC LinkedIn"
                aria-label="PLANEC LinkedIn"
                class="planec-subnav-social planec-subnav-social-in w-[26px] h-[26px] min-[840px]:w-7 min-[840px]:h-7 lg:w-9 lg:h-9"
              >
                <svg class="w-[13px] h-[13px] min-[840px]:w-[14px] min-[840px]:h-[14px] lg:w-[17px] lg:h-[17px]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>
              <!-- Telegram -->
              <TelegramContactLink
                data-testid="header-telegram-btn"
                class="planec-subnav-social planec-subnav-social-tg w-[26px] h-[26px] min-[840px]:w-7 min-[840px]:h-7 lg:w-9 lg:h-9 cursor-pointer"
              >
                <Send class="w-[13px] h-[13px] min-[840px]:w-[14px] min-[840px]:h-[14px] lg:w-[17px] lg:h-[17px]" :stroke-width="1.9" />
              </TelegramContactLink>
              <!-- Tablet Hamburger Button (Row 2 far right beside Social Circles; hidden on Computer lg:) -->
              <button
                type="button"
                aria-label="Toggle tablet navigation menu"
                data-testid="tablet-menu-toggle-btn"
                class="hidden md:flex lg:hidden min-[840px]:ml-0.5 w-7 h-7 min-[840px]:w-8 min-[840px]:h-8 rounded-full text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-[#15314f] items-center justify-center transition-colors cursor-pointer"
                @click="toggleMobileMenu"
              >
                <X v-if="mobileMenuOpen" class="w-[18px] h-[18px] min-[840px]:w-5 min-[840px]:h-5" />
                <Menu v-else class="w-[18px] h-[18px] min-[840px]:w-5 min-[840px]:h-5" />
              </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Mobile & Tablet Slide-Down Drawer -->
    <div v-if="mobileMenuOpen" data-testid="mobile-nav-drawer" class="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#08182b] px-4 py-4 space-y-3.5 shadow-xl max-h-[calc(100vh-120px)] overflow-y-auto">
      <div class="grid grid-cols-2 gap-2">
        <RouterLink
          v-for="link in allMobileNavLinks"
          :key="link.to"
          :to="link.to"
          :class="[
            'px-3.5 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-[0.04em] flex items-center gap-2 transition-colors',
            isActive(link.to)
              ? 'bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] text-white shadow-[0_0_16px_rgba(14,165,233,0.45)]'
              : 'bg-slate-50 dark:bg-[#0d223a] text-slate-700 dark:text-slate-200 border border-slate-200/70 dark:border-slate-700/60',
          ]"
          @click="mobileMenuOpen = false"
        >
          <ShoppingCart v-if="link.to === '/shop'" class="w-3.5 h-3.5 shrink-0" />
          <span>{{ ui.tx(link.en, link.kh) }}</span>
        </RouterLink>
      </div>

      <div class="flex flex-wrap items-center gap-1.5 pt-1">
        <RouterLink
          v-for="sol in solutionsStore.publishedSolutions"
          :key="sol.id"
          :to="`/solutions/${sol.slug}`"
          class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-[#102a48] text-slate-700 dark:text-slate-200 text-[11px] font-semibold"
          @click="mobileMenuOpen = false"
        >
          {{ ui.tx(sol.title, sol.titleKh || sol.title) }}
        </RouterLink>
        <RouterLink
          to="/partnership#become-a-partner"
          data-testid="mobile-shortcut-become-partner"
          class="px-2.5 py-1.5 rounded-lg bg-sky-500/15 border border-sky-400/40 text-sky-700 dark:text-sky-300 text-[11px] font-extrabold"
          @click="mobileMenuOpen = false"
        >
          {{ ui.tx('Become a Partner →', 'ក្លាយជាដៃគូសហការ →') }}
        </RouterLink>
        <RouterLink
          to="/contact"
          class="px-2.5 py-1.5 rounded-lg bg-sky-50 dark:bg-sky-500/20 text-[#0074C8] dark:text-sky-300 text-[11px] font-bold"
          @click="mobileMenuOpen = false"
        >
          {{ ui.tx('Contact Us', 'ទំនាក់ទំនង') }}
        </RouterLink>
        <RouterLink
          to="/faq"
          class="px-2.5 py-1.5 rounded-lg bg-sky-50 dark:bg-sky-500/20 text-[#0074C8] dark:text-sky-300 text-[11px] font-bold"
          @click="mobileMenuOpen = false"
        >
          {{ ui.tx('FAQ & Support', 'FAQ & ជំនួយ') }}
        </RouterLink>
      </div>

      <div class="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
        <button
          type="button"
          class="px-3.5 py-2 rounded-full border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer"
          @click="ui.toggleTheme()"
        >
          <Moon v-if="ui.theme === 'dark'" class="w-3.5 h-3.5 text-sky-400" />
          <Sun v-else class="w-3.5 h-3.5 text-sky-600" />
          <span>{{ ui.theme === 'dark' ? ui.tx('Dark Mode', 'ផ្ទៃងងឹត') : ui.tx('Light Mode', 'ផ្ទៃភ្លឺ') }}</span>
        </button>
        <div class="flex items-center gap-2">
          <a
            :href="COMPANY_INFO.facebookUrl"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="PLANEC Facebook"
            class="planec-social-btn planec-social-fb w-8 h-8 rounded-full flex items-center justify-center"
          >
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
            </svg>
          </a>
          <a
            :href="COMPANY_INFO.linkedinUrl"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="PLANEC LinkedIn"
            class="planec-social-btn planec-social-in w-8 h-8 rounded-full flex items-center justify-center"
          >
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
            </svg>
          </a>
          <TelegramContactLink
            class="planec-social-btn planec-social-tg w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
            @action="mobileMenuOpen = false"
          >
            <Send class="w-3.5 h-3.5" />
          </TelegramContactLink>
        </div>
      </div>
    </div>

  </header>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import {
  ArrowRight,
  BarChart2,
  Check,
  ChevronDown,
  FileText,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Send,
  ShoppingCart,
  Sun,
  User,
  UserCog,
  X,
} from 'lucide-vue-next';
import { useUiStore } from '../stores/ui.js';
import { useAuthStore } from '../stores/auth.js';
import { useCatalogStore } from '../stores/catalog.js';
import { useCartStore } from '../stores/cart.js';
import { useSolutionsStore } from '../stores/solutions.js';
import { COMPANY_INFO } from '../data/planecData.js';
import { translateCategory, translateRole } from '../utils/i18n.js';
import TelegramContactLink from './TelegramContactLink.vue';
import NotificationDropdown from './NotificationDropdown.vue';

const ui = useUiStore();
const auth = useAuthStore();
const catalog = useCatalogStore();
const cart = useCartStore();
const solutionsStore = useSolutionsStore();
const route = useRoute();
const router = useRouter();

const langDropdownOpen = ref(false);
const notificationsOpen = ref(false);
const productsDropdownOpen = ref(false);
const partnershipDropdownOpen = ref(false);
const solutionsDropdownOpen = ref(false);
const aboutDropdownOpen = ref(false);
const accountMenuOpen = ref(false);
const mobileMenuOpen = ref(false);

const langRef = ref(null);
const accountRef = ref(null);
const productsRef = ref(null);
const partnershipRef = ref(null);
const solutionsRef = ref(null);
const aboutRef = ref(null);

const aboutDropdownItems = [
  { to: '/about#overview', en: 'Overview', kh: 'ទិដ្ឋភាពទូទៅ' },
  { to: '/about#values', en: 'Our Values', kh: 'គុណតម្លៃរបស់យើង' },
  { to: '/about#strengths', en: 'Our Strengths', kh: 'ចំណុចខ្លាំងរបស់យើង' },
];

const trailingNavLinks = [
  { to: '/events', en: 'Events', kh: 'ព្រឹត្តិការណ៍' },
  { to: '/about', en: 'About Us', kh: 'អំពីយើង' },
];

const allMobileNavLinks = [
  { to: '/', en: 'Home', kh: 'ទំព័រដើម' },
  { to: '/products', en: 'Products', kh: 'ផលិតផល' },
  { to: '/partnership', en: 'Partnership', kh: 'ដៃគូសហការ' },
  { to: '/solutions', en: 'Solutions', kh: 'ដំណោះស្រាយ' },
  ...trailingNavLinks,
  { to: '/bom', en: 'BOM', kh: 'BOM' },
  { to: '/shop', en: 'Shop', kh: 'ហាងទំនិញ' },
];

function isActive(to) {
  if (to === '/') return route.path === '/';
  if (to === '/about') {
    return ['/about', '/about-us', '/contact', '/contact-us', '/faq'].some(
      (p) => route.path === p || route.path.startsWith(`${p}/`)
    );
  }
  return route.path === to || route.path.startsWith(`${to}/`);
}

function navItemClass(to, forceActive = false) {
  const active = forceActive || isActive(to);
  return [
    'planec-nav-link px-0.5 min-[900px]:px-1 lg:px-1.5 py-1.5 text-[10px] min-[840px]:text-[11px] min-[940px]:text-[11.5px] lg:text-[12.5px] xl:text-[13.5px] font-bold tracking-[0.01em] min-[840px]:tracking-[0.025em] lg:tracking-[0.04em] xl:tracking-[0.05em] uppercase whitespace-nowrap shrink-0 transition-colors cursor-pointer',
    active ? 'planec-nav-active' : '',
  ];
}

function closeNavDropdowns() {
  productsDropdownOpen.value = false;
  partnershipDropdownOpen.value = false;
  solutionsDropdownOpen.value = false;
  aboutDropdownOpen.value = false;
}

function toggleNavDropdown(menu) {
  const next = {
    products: !productsDropdownOpen.value,
    partnership: !partnershipDropdownOpen.value,
    solutions: !solutionsDropdownOpen.value,
    about: !aboutDropdownOpen.value,
  };
  closeNavDropdowns();
  if (menu === 'products') productsDropdownOpen.value = next.products;
  if (menu === 'partnership') partnershipDropdownOpen.value = next.partnership;
  if (menu === 'solutions') solutionsDropdownOpen.value = next.solutions;
  if (menu === 'about') aboutDropdownOpen.value = next.about;
}

function navigateOrToggle(menu, path) {
  const isCoarsePointer =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(hover: none)').matches;
  const openMap = {
    products: productsDropdownOpen.value,
    partnership: partnershipDropdownOpen.value,
    solutions: solutionsDropdownOpen.value,
    about: aboutDropdownOpen.value,
  };
  if (isCoarsePointer && !openMap[menu]) {
    toggleNavDropdown(menu);
    return;
  }
  closeNavDropdowns();
  router.push(path);
}

function toggleMobileMenu() {
  mobileMenuOpen.value = !mobileMenuOpen.value;
  if (mobileMenuOpen.value) {
    notificationsOpen.value = false;
    langDropdownOpen.value = false;
    accountMenuOpen.value = false;
    closeNavDropdowns();
  }
}

function toggleLangMenu() {
  langDropdownOpen.value = !langDropdownOpen.value;
  if (langDropdownOpen.value) {
    notificationsOpen.value = false;
    accountMenuOpen.value = false;
  }
}

function selectLanguage(lang) {
  ui.applyLanguage(lang);
  langDropdownOpen.value = false;
}

function handleNotificationsOpened() {
  langDropdownOpen.value = false;
  accountMenuOpen.value = false;
  mobileMenuOpen.value = false;
  closeNavDropdowns();
}

function toggleAccountMenu() {
  accountMenuOpen.value = !accountMenuOpen.value;
  if (accountMenuOpen.value) {
    langDropdownOpen.value = false;
    notificationsOpen.value = false;
    mobileMenuOpen.value = false;
  }
}

function openProfile() {
  accountMenuOpen.value = false;
  ui.openProfileModal();
}

function handleLogout() {
  accountMenuOpen.value = false;
  ui.openLogoutModal();
}

function handleOutsideClick(event) {
  const target = event.target;
  if (langRef.value && !langRef.value.contains(target)) {
    langDropdownOpen.value = false;
  }
  if (accountRef.value && !accountRef.value.contains(target)) {
    accountMenuOpen.value = false;
  }
  if (productsRef.value && !productsRef.value.contains(target)) {
    productsDropdownOpen.value = false;
  }
  if (partnershipRef.value && !partnershipRef.value.contains(target)) {
    partnershipDropdownOpen.value = false;
  }
  if (solutionsRef.value && !solutionsRef.value.contains(target)) {
    solutionsDropdownOpen.value = false;
  }
  if (aboutRef.value && !aboutRef.value.contains(target)) {
    aboutDropdownOpen.value = false;
  }
}

onMounted(() => {
  document.addEventListener('mousedown', handleOutsideClick);
});

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', handleOutsideClick);
});
</script>
