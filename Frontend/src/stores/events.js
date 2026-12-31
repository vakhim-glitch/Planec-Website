import { defineStore } from 'pinia';
import { ref } from 'vue';
import { EVENTS_LIST } from '../data/planecData.js';
import {
  createEventRecord,
  normalizeEventRecord,
  updateEventRecord,
  validateEventPayload,
} from '../utils/events.js';

export const EVENTS_STORAGE_KEY = 'planec_events_v1';

function buildSeedEvents() {
  return EVENTS_LIST.map((ev, idx) => normalizeEventRecord(ev, idx));
}

function loadStoredEvents() {
  try {
    const raw = localStorage.getItem(EVENTS_STORAGE_KEY);
    if (!raw) return buildSeedEvents();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return buildSeedEvents();
    return parsed.map((ev, idx) => normalizeEventRecord(ev, idx));
  } catch {
    return buildSeedEvents();
  }
}

export const useEventsStore = defineStore('events', () => {
  const events = ref(loadStoredEvents());

  function persist() {
    try {
      localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(events.value));
    } catch {
      // Ignore storage quota errors
    }
  }

  function getEventById(id) {
    return events.value.find((ev) => String(ev.id) === String(id)) || null;
  }

  function addEvent(payload) {
    const check = validateEventPayload(payload);
    if (!check.valid) {
      return { ok: false, errors: check.errors };
    }
    const record = createEventRecord(payload);
    events.value = [record, ...events.value];
    persist();
    return { ok: true, event: record };
  }

  function updateEvent(id, payload) {
    const existing = getEventById(id);
    if (!existing) {
      return { ok: false, errors: { form: 'Event not found.' } };
    }
    const check = validateEventPayload(payload);
    if (!check.valid) {
      return { ok: false, errors: check.errors };
    }
    const updated = updateEventRecord(existing, payload);
    events.value = events.value.map((ev) => (String(ev.id) === String(id) ? updated : ev));
    persist();
    return { ok: true, event: updated };
  }

  function deleteEvent(id) {
    const before = events.value.length;
    events.value = events.value.filter((ev) => String(ev.id) !== String(id));
    if (events.value.length !== before) {
      persist();
      return { ok: true };
    }
    return { ok: false };
  }

  function resetToDefault() {
    events.value = buildSeedEvents();
    persist();
  }

  return {
    events,
    getEventById,
    addEvent,
    updateEvent,
    deleteEvent,
    resetToDefault,
  };
});
