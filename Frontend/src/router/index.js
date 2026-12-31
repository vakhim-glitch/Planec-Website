import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth.js';

import HomePage from '../pages/HomePage.vue';
import ProductsPage from '../pages/ProductsPage.vue';
import CategoryDetailPage from '../pages/CategoryDetailPage.vue';
import ShopPage from '../pages/ShopPage.vue';
import ProductDetailPage from '../pages/ProductDetailPage.vue';
import SolutionsPage from '../pages/SolutionsPage.vue';
import SolutionProjectDetailPage from '../pages/SolutionProjectDetailPage.vue';
import SolutionDetailPage from '../pages/SolutionDetailPage.vue';
import PartnershipPage from '../pages/PartnershipPage.vue';
import EventsPage from '../pages/EventsPage.vue';
import AboutUsPage from '../pages/AboutUsPage.vue';
import BomPage from '../pages/BomPage.vue';
import ContactUsPage from '../pages/ContactUsPage.vue';
import FaqPage from '../pages/FaqPage.vue';
import AuthPage from '../pages/AuthPage.vue';
import AccountPage from '../pages/AccountPage.vue';
import ThankYouPage from '../pages/ThankYouPage.vue';
import QuotationDetailPage from '../pages/QuotationDetailPage.vue';
import AdminPage from '../pages/AdminPage.vue';

const routes = [
  { path: '/', name: 'home', component: HomePage },
  { path: '/products', name: 'products', component: ProductsPage },
  { path: '/products/:slug', name: 'category-detail', component: CategoryDetailPage },
  { path: '/product/:partNumber', name: 'catalog-product-detail', component: ProductDetailPage, meta: { mode: 'catalog' } },
  { path: '/shop', name: 'shop', component: ShopPage },
  { path: '/shop/:partNumber', name: 'product-detail', component: ProductDetailPage, meta: { mode: 'shop' } },
  { path: '/solutions', name: 'solutions', component: SolutionsPage },
  { path: '/solutions/projects/:slug', name: 'solution-project-detail', component: SolutionProjectDetailPage },
  { path: '/solutions/:slug', name: 'solution-detail', component: SolutionDetailPage },
  { path: '/partnership', name: 'partnership', component: PartnershipPage },
  { path: '/partnerships', redirect: '/partnership' },
  { path: '/events', name: 'events', component: EventsPage },
  { path: '/projects', name: 'projects', component: EventsPage },
  { path: '/about', name: 'about', component: AboutUsPage },
  { path: '/about-us', name: 'about-us', component: AboutUsPage },
  { path: '/bom', name: 'bom', component: BomPage },
  { path: '/contact', name: 'contact', component: ContactUsPage },
  { path: '/contact-us', name: 'contact-us', component: ContactUsPage },
  { path: '/faq', name: 'faq', component: FaqPage },
  { path: '/login', name: 'login', component: AuthPage, meta: { authMode: 'login' } },
  { path: '/register', name: 'register', component: AuthPage, meta: { authMode: 'register' } },
  { path: '/account', name: 'account', component: AccountPage },
  { path: '/my-quotations', name: 'my-quotations', component: AccountPage },
  { path: '/thank-you', name: 'thank-you', component: ThankYouPage },
  { path: '/quotations/:id', name: 'quotation-detail', component: QuotationDetailPage },
  {
    path: '/admin',
    name: 'admin',
    component: AdminPage,
    meta: { requiresStaff: true },
  },
  { path: '/:pathMatch(.*)*', redirect: '/' },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition;
    if (to.hash) {
      return new Promise((resolve) => {
        setTimeout(() => {
          const headerEl = document.querySelector('header.planec-header');
          const stickyNavEl = document.querySelector('nav[aria-label="About Us sections"]');
          const headerHeight = headerEl ? headerEl.getBoundingClientRect().height : 116;
          const subnavHeight = stickyNavEl ? stickyNavEl.getBoundingClientRect().height : 0;
          const topOffset = Math.round(headerHeight + subnavHeight + 12);
          resolve({ el: to.hash, behavior: 'smooth', top: topOffset });
        }, 90);
      });
    }
    return { top: 0 };
  },
});

router.beforeEach(async (to) => {
  const auth = useAuthStore();
  if (auth.token && !auth.user) {
    await auth.initSession();
  }
  if (to.meta?.requiresStaff && !auth.isStaff) {
    return {
      path: auth.isAuthenticated ? '/account' : '/login',
      query: { redirect: to.fullPath },
    };
  }
  return true;
});

export default router;
