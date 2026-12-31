export const INQUIRY_TYPES = [
  'General Inquiry',
  'Product Inquiry',
  'Request a Quotation',
  'Technical Information',
  'Business Partnership',
  'Project Consultation',
  'Other',
];

export const INQUIRY_STATUSES = ['New', 'In Progress', 'Replied', 'Closed'];

export const INQUIRY_STATUS_STYLE = {
  New: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800',
  'In Progress': 'bg-cyan-50 text-cyan-800 border-cyan-200 dark:bg-cyan-950/60 dark:text-cyan-300 dark:border-cyan-800',
  Replied: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  Closed: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
};

export function isSafeAboutUrl(value) {
  if (!value || typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function buildInquiryFingerprint(payload = {}) {
  const email = String(payload.email || '').trim().toLowerCase();
  const subject = String(payload.subject || '').trim().toLowerCase();
  const message = String(payload.message || '').trim().toLowerCase();
  return `${email}|${subject}|${message}`;
}

export function validateContactInquiry(payload = {}) {
  const errors = {};
  const fullName = String(payload.fullName ?? payload.full_name ?? '').trim();
  const email = String(payload.email ?? '').trim();
  const phone = String(payload.phone ?? '').trim();
  const subject = String(payload.subject ?? '').trim();
  const inquiryType = String(payload.inquiryType ?? payload.inquiry_type ?? '').trim();
  const message = String(payload.message ?? '').trim();

  if (fullName.length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!email || !emailRegex.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  const isPhoneNumber = /^[0-9+\-\s().]{6,40}$/.test(phone);
  const isTelegramHandle = /^@[a-zA-Z0-9_]{4,32}$/.test(phone);
  if (phone && !isPhoneNumber && !isTelegramHandle) {
    errors.phone = 'Please enter a valid phone number or @telegram username.';
  }

  if (subject.length < 3) {
    errors.subject = 'Please provide a brief subject (at least 3 characters).';
  }

  if (!INQUIRY_TYPES.includes(inquiryType)) {
    errors.inquiryType = 'Please select an inquiry type.';
  }

  if (message.length < 10) {
    errors.message = 'Please enter your message (at least 10 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function isDuplicateInquirySubmission(existingInquiries = [], payload = {}, windowMs = 120000, nowMs = Date.now()) {
  const fingerprint = buildInquiryFingerprint(payload);
  return existingInquiries.some((item) => {
    const itemFingerprint = buildInquiryFingerprint(item);
    if (itemFingerprint !== fingerprint) return false;
    const submittedTs = new Date(item.submittedAt || item.submitted_at || 0).getTime();
    if (!Number.isFinite(submittedTs)) return false;
    return Math.abs(nowMs - submittedTs) <= windowMs;
  });
}

export function generateInquiryReference(now = new Date()) {
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const suffix = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `INQ-${yyyy}${mm}${dd}-${suffix}`;
}

export function filterFaqs(faqs = [], { category = 'all', search = '', includeUnpublished = false } = {}) {
  const q = String(search || '').trim().toLowerCase();
  const cat = String(category || 'all').trim().toLowerCase();

  return faqs
    .filter((item) => {
      if (!includeUnpublished && item.isPublished === false) return false;
      const itemCat = String(item.categorySlug || item.category || '').toLowerCase();
      if (cat && cat !== 'all' && itemCat !== cat) return false;
      if (!q) return true;
      return (
        String(item.question || '').toLowerCase().includes(q) ||
        String(item.answer || '').toLowerCase().includes(q) ||
        String(item.categoryName || '').toLowerCase().includes(q)
      );
    })
    .sort((a, b) => Number(a.sortOrder ?? 0) - Number(b.sortOrder ?? 0));
}

export function filterInquiries(inquiries = [], { status = 'All', inquiryType = 'All', search = '' } = {}) {
  const q = String(search || '').trim().toLowerCase();
  return inquiries
    .filter((item) => {
      if (status && status !== 'All' && item.status !== status) return false;
      if (inquiryType && inquiryType !== 'All' && item.inquiryType !== inquiryType) return false;
      if (!q) return true;
      return (
        String(item.fullName || '').toLowerCase().includes(q) ||
        String(item.companyName || '').toLowerCase().includes(q) ||
        String(item.email || '').toLowerCase().includes(q) ||
        String(item.subject || '').toLowerCase().includes(q) ||
        String(item.referenceCode || '').toLowerCase().includes(q) ||
        String(item.relatedPartNumber || '').toLowerCase().includes(q)
      );
    })
    .sort((a, b) => new Date(b.submittedAt || 0).getTime() - new Date(a.submittedAt || 0).getTime());
}

export function normalizeContactInquiry(raw) {
  if (!raw || typeof raw !== 'object') return null;
  return {
    id: raw.id ?? `inq_${Date.now()}`,
    referenceCode: raw.referenceCode || raw.reference_code || generateInquiryReference(),
    fullName: String(raw.fullName || raw.full_name || '').trim(),
    companyName: String(raw.companyName || raw.company_name || '').trim(),
    email: String(raw.email || '').trim(),
    phone: String(raw.phone || '').trim(),
    subject: String(raw.subject || '').trim(),
    inquiryType: INQUIRY_TYPES.includes(raw.inquiryType || raw.inquiry_type)
      ? raw.inquiryType || raw.inquiry_type
      : 'General Inquiry',
    relatedPartNumber: String(raw.relatedPartNumber || raw.related_part_number || '').trim(),
    message: String(raw.message || '').trim(),
    status: INQUIRY_STATUSES.includes(raw.status) ? raw.status : 'New',
    internalNotes: String(raw.internalNotes ?? raw.internal_notes ?? ''),
    submittedAt: raw.submittedAt || raw.submitted_at || raw.created_at || new Date().toISOString(),
  };
}

export function splitAccentHeadline(text, accentWordCount = 2) {
  const cleaned = String(text || '').trim().replace(/\s+/g, ' ');
  if (!cleaned) {
    return { lead: '', accent: '' };
  }
  const words = cleaned.split(' ');
  const count = Math.max(1, Math.min(Number(accentWordCount) || 2, words.length));
  if (words.length <= count) {
    return { lead: '', accent: cleaned };
  }
  const splitAt = words.length - count;
  return {
    lead: words.slice(0, splitAt).join(' '),
    accent: words.slice(splitAt).join(' '),
  };
}

export function formatCardIndex(index) {
  const num = Math.max(1, Number(index) + 1 || 1);
  return String(num).padStart(2, '0');
}

