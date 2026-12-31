import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { LANGUAGE_STORAGE_KEY, tx as translatePair } from '../utils/i18n.js';

const THEME_STORAGE_KEY = 'planec_theme';

export const useUiStore = defineStore('ui', () => {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) || 'light';
  const theme = ref(savedTheme === 'dark' ? 'dark' : 'light');
  const darkMode = computed(() => theme.value === 'dark');

  const savedLang = localStorage.getItem(LANGUAGE_STORAGE_KEY) || 'EN';
  const language = ref(savedLang === 'KH' ? 'KH' : 'EN');

  const cartDrawerOpen = ref(false);
  const authModalOpen = ref(false);
  const authModalMode = ref('login'); // 'login' | 'register'
  const profileModalOpen = ref(false);
  const telegramModalOpen = ref(false);
  const logoutModalOpen = ref(false);
  const activePdfQuotation = ref(null);
  const activePdfDocument = ref(null);
  const active3DProduct = ref(null);
  const active3DMode = ref('shop');
  const toast = ref(null);
  let toastTimer = null;

  function applyTheme(next) {
    theme.value = next === 'dark' ? 'dark' : 'light';
    localStorage.setItem(THEME_STORAGE_KEY, theme.value);
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', theme.value === 'dark');
    }
  }

  function toggleTheme() {
    applyTheme(theme.value === 'dark' ? 'light' : 'dark');
  }

  function applyLanguage(next) {
    language.value = next === 'KH' ? 'KH' : 'EN';
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language.value);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language.value === 'KH' ? 'km' : 'en';
    }
  }

  function toggleLanguage() {
    applyLanguage(language.value === 'EN' ? 'KH' : 'EN');
  }

  function tx(en, kh) {
    return translatePair(language.value, en, kh);
  }

  function openCartDrawer() {
    cartDrawerOpen.value = true;
  }

  function closeCartDrawer() {
    cartDrawerOpen.value = false;
  }

  function openAuthModal(mode = 'login') {
    authModalMode.value = mode === 'register' ? 'register' : 'login';
    authModalOpen.value = true;
  }

  function closeAuthModal() {
    authModalOpen.value = false;
  }

  function openProfileModal() {
    profileModalOpen.value = true;
  }

  function closeProfileModal() {
    profileModalOpen.value = false;
  }

  function openTelegramModal() {
    telegramModalOpen.value = true;
  }

  function closeTelegramModal() {
    telegramModalOpen.value = false;
  }

  function openLogoutModal() {
    logoutModalOpen.value = true;
  }

  function closeLogoutModal() {
    logoutModalOpen.value = false;
  }

  function openPdfQuotation(quotation) {
    activePdfQuotation.value = quotation;
  }

  function closePdfQuotation() {
    activePdfQuotation.value = null;
  }

  function openPdfDocument(doc) {
    activePdfDocument.value = doc;
  }

  function closePdfDocument() {
    activePdfDocument.value = null;
  }

  function open3DViewer(product, mode = 'shop') {
    active3DMode.value = mode === 'catalog' ? 'catalog' : 'shop';
    active3DProduct.value = product;
  }

  function close3DViewer() {
    active3DProduct.value = null;
  }

  function showToast(message, type = 'success') {
    toast.value = { message, type };
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.value = null;
    }, 3600);
  }

  // Initialize DOM attributes immediately
  applyTheme(theme.value);
  applyLanguage(language.value);

  return {
    theme,
    darkMode,
    language,
    cartDrawerOpen,
    authModalOpen,
    authModalMode,
    profileModalOpen,
    telegramModalOpen,
    logoutModalOpen,
    activePdfQuotation,
    activePdfDocument,
    active3DProduct,
    active3DMode,
    toast,
    applyTheme,
    toggleTheme,
    applyLanguage,
    toggleLanguage,
    tx,
    openCartDrawer,
    closeCartDrawer,
    openAuthModal,
    closeAuthModal,
    openProfileModal,
    closeProfileModal,
    openTelegramModal,
    closeTelegramModal,
    openLogoutModal,
    closeLogoutModal,
    openPdfQuotation,
    closePdfQuotation,
    openPdfDocument,
    closePdfDocument,
    open3DViewer,
    close3DViewer,
    showToast,
  };
});
