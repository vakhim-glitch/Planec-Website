import test from 'node:test';
import assert from 'node:assert/strict';
import {
  translateAboutIndustry,
  translateAboutMilestone,
  translateAboutProfile,
  translateAboutStrength,
  translateAboutValue,
  translateAddress,
  translateAvailability,
  translateBusinessHours,
  translateCategory,
  translateCountry,
  translateEvent,
  translateEventCategory,
  translateFaqCategory,
  translateFaqCategoryName,
  translateFaqItem,
  translateInquiryStatus,
  translateInquiryType,
  translatePartner,
  translatePartnerBadge,
  translateQuotationStatus,
  translateRole,
  translateStockStatusLabel,
  translateSubcategory,
  translateTelegramStatusLabel,
  translateUnit,
} from './i18n.js';
import { CATEGORIES_LIST, EVENTS_LIST, INITIAL_PARTNERS } from '../data/planecData.js';
import {
  INITIAL_ABOUT_DATA,
  INITIAL_FAQ_CATEGORIES,
  INITIAL_FAQS,
} from '../data/aboutSeed.js';
import { INQUIRY_STATUSES, INQUIRY_TYPES } from './about.js';

const KHMER_RE = /[\u1780-\u17FF]/;

test('all product categories and subcategories translate to Khmer and pass through in EN', () => {
  for (const cat of CATEGORIES_LIST) {
    assert.equal(translateCategory(cat.name, 'EN'), cat.name);
    assert.match(translateCategory(cat.name, 'KH'), KHMER_RE, `Missing KH category: ${cat.name}`);
    for (const sub of cat.subcategories || []) {
      assert.equal(translateSubcategory(sub, 'EN'), sub);
      assert.match(translateSubcategory(sub, 'KH'), KHMER_RE, `Missing KH subcategory: ${sub}`);
    }
  }
});

test('all partners translate country, badge, tagline, and description to Khmer', () => {
  for (const partner of INITIAL_PARTNERS) {
    const en = translatePartner(partner, 'EN');
    assert.equal(en.description, partner.description);

    const kh = translatePartner(partner, 'KH');
    assert.match(kh.country, KHMER_RE, `Missing KH country for ${partner.name}: ${partner.country}`);
    assert.match(kh.tagline, KHMER_RE, `Missing KH tagline for ${partner.name}`);
    assert.match(kh.description, KHMER_RE, `Missing KH description for ${partner.name}`);
    if (partner.badge) {
      assert.match(translatePartnerBadge(partner.badge, 'KH'), KHMER_RE, `Missing KH badge: ${partner.badge}`);
    }
  }
});

test('all events translate title, date, location, summary, body, and category to Khmer', () => {
  for (const ev of EVENTS_LIST) {
    const en = translateEvent(ev, 'EN');
    assert.equal(en.title, ev.title);

    const kh = translateEvent(ev, 'KH');
    assert.match(kh.title, KHMER_RE, `Missing KH event title: ${ev.slug}`);
    assert.match(kh.date, KHMER_RE, `Missing KH event date: ${ev.slug}`);
    assert.match(kh.location, KHMER_RE, `Missing KH event location: ${ev.slug}`);
    assert.match(kh.summary, KHMER_RE, `Missing KH event summary: ${ev.slug}`);
    assert.match(kh.body, KHMER_RE, `Missing KH event body: ${ev.slug}`);
    assert.match(translateEventCategory(ev.category, 'KH'), KHMER_RE, `Missing KH event category: ${ev.category}`);
  }
});

test('About Us profile, milestones, values, strengths, and industries translate 100% to Khmer', () => {
  const khProfile = translateAboutProfile(INITIAL_ABOUT_DATA.profile, 'KH');
  assert.match(khProfile.heroTitle, KHMER_RE);
  assert.match(khProfile.overviewIntro, KHMER_RE);
  assert.match(khProfile.visionText, KHMER_RE);
  assert.match(khProfile.missionText, KHMER_RE);
  assert.match(khProfile.address, KHMER_RE);
  assert.match(khProfile.businessHours, KHMER_RE);

  for (const m of INITIAL_ABOUT_DATA.milestones) {
    const kh = translateAboutMilestone(m, 'KH');
    assert.match(kh.title, KHMER_RE, `Missing KH milestone: ${m.id}`);
    assert.match(kh.description, KHMER_RE, `Missing KH milestone desc: ${m.id}`);
  }

  for (const v of INITIAL_ABOUT_DATA.values) {
    const kh = translateAboutValue(v, 'KH');
    assert.match(kh.title, KHMER_RE, `Missing KH value: ${v.id}`);
    assert.match(kh.description, KHMER_RE, `Missing KH value desc: ${v.id}`);
  }

  for (const s of INITIAL_ABOUT_DATA.strengths) {
    const kh = translateAboutStrength(s, 'KH');
    assert.match(kh.title, KHMER_RE, `Missing KH strength: ${s.id}`);
    assert.match(kh.description, KHMER_RE, `Missing KH strength desc: ${s.id}`);
  }

  for (const ind of INITIAL_ABOUT_DATA.industries) {
    const kh = translateAboutIndustry(ind, 'KH');
    assert.match(kh.title, KHMER_RE, `Missing KH industry: ${ind.id}`);
    assert.match(kh.description, KHMER_RE, `Missing KH industry desc: ${ind.id}`);
  }
});

test('all FAQ categories and FAQ items translate to Khmer', () => {
  for (const cat of INITIAL_FAQ_CATEGORIES) {
    const kh = translateFaqCategory(cat, 'KH');
    assert.match(kh.name, KHMER_RE, `Missing KH FAQ category: ${cat.slug}`);
    assert.match(translateFaqCategoryName(cat.name, 'KH'), KHMER_RE);
  }

  for (const item of INITIAL_FAQS) {
    const en = translateFaqItem(item, 'EN');
    assert.equal(en.question, item.question);

    const kh = translateFaqItem(item, 'KH');
    assert.match(kh.question, KHMER_RE, `Missing KH FAQ question: ${item.id}`);
    assert.match(kh.answer, KHMER_RE, `Missing KH FAQ answer: ${item.id}`);
    assert.match(kh.categoryName, KHMER_RE, `Missing KH FAQ categoryName: ${item.id}`);
  }
});

test('admin inquiry, stock, role, quotation, telegram, address, and unit helpers translate cleanly', () => {
  for (const t of INQUIRY_TYPES) {
    assert.equal(translateInquiryType(t, 'EN'), t);
    assert.match(translateInquiryType(t, 'KH'), KHMER_RE, `Missing KH inquiry type: ${t}`);
  }
  for (const s of INQUIRY_STATUSES) {
    assert.equal(translateInquiryStatus(s, 'EN'), s);
    assert.match(translateInquiryStatus(s, 'KH'), KHMER_RE, `Missing KH inquiry status: ${s}`);
  }
  for (const label of ['In Stock', 'Low Stock', 'Out of Stock']) {
    assert.match(translateStockStatusLabel(label, 'KH'), KHMER_RE);
  }
  for (const status of ['CONNECTED', 'DISCONNECTED', 'MESSAGE SENT', 'MESSAGE FAILED', 'PENDING', 'CONFIGURED', 'CONFIGURATION ERROR']) {
    assert.match(translateTelegramStatusLabel(status, 'KH'), KHMER_RE, `Missing KH telegram status: ${status}`);
  }
  for (const role of ['admin', 'sales', 'accountant', 'customer']) {
    assert.match(translateRole(role, 'KH'), KHMER_RE);
  }
  for (const qs of ['Pending', 'Reviewing', 'Quoted', 'Approved', 'Rejected', 'Completed']) {
    assert.match(translateQuotationStatus(qs, 'KH'), KHMER_RE);
  }
  assert.match(translateCountry('France / Europe', 'KH'), KHMER_RE);
  assert.match(translateAddress('#B28, St. Chamkadong, Khan Dangkao, Phnom Penh, Cambodia', 'KH'), KHMER_RE);
  assert.match(translateBusinessHours('Monday – Friday: 8:00 AM – 5:30 PM | Saturday: 8:00 AM – 12:00 PM', 'KH'), KHMER_RE);
  assert.match(translateAvailability('In Stock (Phnom Penh)', 'KH'), KHMER_RE);
  assert.match(translateUnit('pcs', 'KH'), KHMER_RE);
});
