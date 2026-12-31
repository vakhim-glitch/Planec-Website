/**
 * Pure event domain logic: normalization, validation, RBAC checks, and record builders.
 * Kept framework-agnostic so it can be unit-tested directly with node:test.
 */

import { canViewAdminDashboard } from './pricing.js';
import { isSafeProductImageUrl } from './inventory.js';

export const DEFAULT_EVENT_IMAGE = '/assets/catalog/classroom.jpg';

/**
 * Only authenticated Admin and Staff (admin, sales, accountant) can add, edit, or delete events.
 * Guests, N-users, and Resellers strictly see the read-only User View.
 */
export function canManageEvents(user, isAuthenticated = false) {
  return canViewAdminDashboard(user, isAuthenticated);
}

/**
 * Convert an event title into a clean URL-safe slug.
 */
export function slugifyEventTitle(title) {
  const cleaned = String(title || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || `event-${Date.now().toString(36)}`;
}

/**
 * Build combined plain-text information string from seed fields (summary + body)
 * or return an explicit `information` field when present.
 */
export function resolveEventInformation(raw) {
  if (!raw || typeof raw !== 'object') return '';
  if (typeof raw.information === 'string' && raw.information.trim()) {
    return raw.information.trim();
  }
  const summary = String(raw.summary || '').trim();
  const body = String(raw.body || '').trim();
  if (summary && body) {
    return body.startsWith(summary) ? body : `${summary}\n\n${body}`;
  }
  return body || summary || '';
}

/**
 * Normalize an event record to the exact 5 user-facing fields plus stable identity metadata:
 * title, date (Date/Time), location, information, image.
 */
export function normalizeEventRecord(raw, index = 0) {
  const safeImage =
    raw?.image && isSafeProductImageUrl(raw.image)
      ? String(raw.image).trim()
      : DEFAULT_EVENT_IMAGE;

  const title = String(raw?.title || '').trim();
  const slug = String(raw?.slug || '').trim() || slugifyEventTitle(title || `event-${index + 1}`);

  return {
    id: String(raw?.id || `event-${index + 1}`),
    slug,
    title,
    date: String(raw?.date || raw?.dateTime || '').trim(),
    location: String(raw?.location || '').trim(),
    information: resolveEventInformation(raw),
    image: safeImage,
    isCustom: Boolean(raw?.isCustom),
    updatedAt: raw?.updatedAt || null,
  };
}

/**
 * Validate Admin/Staff event create/update payloads.
 * Requires Title, Date/Time, Location, Information, and a safe Image URL or uploaded data URL.
 */
export function validateEventPayload(payload) {
  const errors = {};
  const title = String(payload?.title || '').trim();
  const date = String(payload?.date ?? payload?.dateTime ?? '').trim();
  const location = String(payload?.location || '').trim();
  const information = String(payload?.information || '').trim();
  const image = String(payload?.image || '').trim();

  if (title.length < 3) {
    errors.title = 'Please enter an event title (at least 3 characters).';
  }
  if (date.length < 3) {
    errors.date = 'Please enter the event date and time.';
  }
  if (location.length < 2) {
    errors.location = 'Please enter the event location.';
  }
  if (information.length < 10) {
    errors.information = 'Please enter event information (at least 10 characters).';
  }
  if (!image) {
    errors.image = 'Please upload an event image or provide an image URL.';
  } else if (!isSafeProductImageUrl(image)) {
    errors.image = 'Please provide a valid image URL (https://, /assets/..., or uploaded image).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Build a brand-new normalized event record from a validated payload.
 */
export function createEventRecord(payload, nowIso = new Date().toISOString()) {
  const title = String(payload.title || '').trim();
  const uniqueSuffix = Date.now().toString(36);
  return {
    id: `event-${uniqueSuffix}`,
    slug: `${slugifyEventTitle(title)}-${uniqueSuffix.slice(-4)}`,
    title,
    date: String(payload.date ?? payload.dateTime ?? '').trim(),
    location: String(payload.location || '').trim(),
    information: String(payload.information || '').trim(),
    image: String(payload.image || DEFAULT_EVENT_IMAGE).trim(),
    isCustom: true,
    updatedAt: nowIso,
  };
}

/**
 * Return an updated event record while preserving its ID.
 */
export function updateEventRecord(existing, payload, nowIso = new Date().toISOString()) {
  return {
    ...existing,
    title: String(payload.title || '').trim(),
    date: String(payload.date ?? payload.dateTime ?? '').trim(),
    location: String(payload.location || '').trim(),
    information: String(payload.information || '').trim(),
    image: String(payload.image || existing.image || DEFAULT_EVENT_IMAGE).trim(),
    isCustom: true,
    updatedAt: nowIso,
  };
}

/**
 * Format a browser date + optional start/end time into a clean display Date/Time string.
 * Example: ("2026-12-20", "09:00", "16:30") -> "20 Dec 2026, 9:00 AM – 4:30 PM"
 */
export function formatEventDateTime(dateStr, startTime = '', endTime = '') {
  const trimmedDate = String(dateStr || '').trim();
  if (!trimmedDate) return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmedDate);
  if (!match) return trimmedDate;

  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  if (monthIdx < 0 || monthIdx > 11 || day < 1 || day > 31) return trimmedDate;

  const dayLabel = `${String(day).padStart(2, '0')} ${months[monthIdx]} ${year}`;
  const fmtTime = (t) => {
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || '').trim());
    if (!m) return '';
    let h = Number(m[1]);
    const min = m[2];
    if (h < 0 || h > 23) return '';
    const suffix = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${h}:${min} ${suffix}`;
  };

  const s = fmtTime(startTime);
  const e = fmtTime(endTime);
  if (s && e) return `${dayLabel}, ${s} – ${e}`;
  if (s) return `${dayLabel}, ${s}`;
  return dayLabel;
}
