import test from 'node:test';
import assert from 'node:assert/strict';
import { EVENTS_LIST } from '../data/planecData.js';
import {
  canManageEvents,
  createEventRecord,
  DEFAULT_EVENT_IMAGE,
  formatEventDateTime,
  normalizeEventRecord,
  resolveEventInformation,
  updateEventRecord,
  validateEventPayload,
} from './events.js';

test('Event RBAC: Admin and Staff (sales, accountant) can edit; Guests, N-users, and Resellers cannot', () => {
  assert.equal(canManageEvents({ id: 1, role: 'admin' }, true), true);
  assert.equal(canManageEvents({ id: 2, role: 'sales' }, true), true);
  assert.equal(canManageEvents({ id: 3, role: 'accountant' }, true), true);

  assert.equal(canManageEvents({ id: 1, role: 'admin' }, false), false);
  assert.equal(canManageEvents({ id: 'guest', role: 'admin' }, true), false);
  assert.equal(canManageEvents({ id: 6, role: 'customer', isReseller: false }, true), false);
  assert.equal(canManageEvents({ id: 7, role: 'customer', isReseller: true }, true), false);
  assert.equal(canManageEvents(null, false), false);
});

test('Event normalization maps seed events to clean 5-field user view records (Title, Date/Time, Location, Information, Image)', () => {
  assert.ok(EVENTS_LIST.length >= 3);
  const normalized = EVENTS_LIST.map((ev, idx) => normalizeEventRecord(ev, idx));
  for (const ev of normalized) {
    assert.ok(ev.id);
    assert.ok(ev.title.length > 3);
    assert.ok(ev.date.length > 3);
    assert.ok(ev.location.length > 3);
    assert.ok(ev.information.length > 20);
    assert.ok(ev.image.startsWith('/assets/'));
    assert.equal(ev.isCustom, false);
    assert.equal('seatsTotal' in ev, false);
    assert.equal('seatsRegistered' in ev, false);
  }

  // Unsafe image URL falls back cleanly
  const withUnsafeImg = normalizeEventRecord({
    id: 'bad',
    title: 'Test Event',
    date: '10 Jan 2027',
    location: 'Phnom Penh',
    information: 'Safe test description.',
    image: 'javascript:alert(1)',
  });
  assert.equal(withUnsafeImg.image, DEFAULT_EVENT_IMAGE);
});

test('Event validation rejects missing fields and unsafe image URLs, accepts valid payloads', () => {
  const emptyCheck = validateEventPayload({
    title: '',
    date: '',
    location: '',
    information: '',
    image: '',
  });
  assert.equal(emptyCheck.valid, false);
  assert.ok(emptyCheck.errors.title);
  assert.ok(emptyCheck.errors.date);
  assert.ok(emptyCheck.errors.location);
  assert.ok(emptyCheck.errors.information);
  assert.ok(emptyCheck.errors.image);

  const unsafeImgCheck = validateEventPayload({
    title: 'Fiber Optics Summit',
    date: '20 Dec 2026, 9:00 AM – 4:00 PM',
    location: 'PLANEC Training Academy',
    information: 'Hands-on fiber splicing workshop for Cambodian enterprise engineers.',
    image: 'javascript:alert(1)',
  });
  assert.equal(unsafeImgCheck.valid, false);
  assert.ok(unsafeImgCheck.errors.image);

  const validCheck = validateEventPayload({
    title: 'Fiber Optics Summit',
    date: '20 Dec 2026, 9:00 AM – 4:00 PM',
    location: 'PLANEC Training Academy',
    information: 'Hands-on fiber splicing workshop for Cambodian enterprise engineers.',
    image: '/assets/catalog/classroom.jpg',
  });
  assert.equal(validCheck.valid, true);
  assert.deepEqual(validCheck.errors, {});
});

test('Event create, update, and date/time formatting work deterministically', () => {
  const created = createEventRecord(
    {
      title: '  PLANEC Enterprise Security Day  ',
      date: '22 Jan 2027, 9:00 AM – 12:00 PM',
      location: 'Phnom Penh HQ',
      information: 'Live demonstrations of IP surveillance and enterprise network switching.',
      image: '/assets/catalog/switch.jpg',
    },
    '2026-12-11T00:00:00.000Z'
  );
  assert.equal(created.title, 'PLANEC Enterprise Security Day');
  assert.equal(created.isCustom, true);
  assert.ok(created.id.startsWith('event-'));

  const updated = updateEventRecord(
    created,
    {
      title: 'PLANEC Security & Networking Day',
      date: '25 Jan 2027, 1:30 PM – 5:00 PM',
      location: 'Sunway Hotel Phnom Penh',
      information: 'Updated full afternoon technical showcase.',
      image: '/assets/catalog/cabling.jpg',
    },
    '2026-12-12T00:00:00.000Z'
  );
  assert.equal(updated.id, created.id);
  assert.equal(updated.title, 'PLANEC Security & Networking Day');
  assert.equal(updated.location, 'Sunway Hotel Phnom Penh');
  assert.equal(updated.image, '/assets/catalog/cabling.jpg');
  assert.equal(updated.isCustom, true);

  assert.equal(formatEventDateTime('2026-12-20', '09:00', '16:30'), '20 Dec 2026, 9:00 AM – 4:30 PM');
  assert.equal(formatEventDateTime('2026-12-20', '13:15'), '20 Dec 2026, 1:15 PM');
  assert.equal(formatEventDateTime('2026-12-20'), '20 Dec 2026');
  assert.equal(resolveEventInformation({ summary: 'Short', body: 'Detailed body' }), 'Short\n\nDetailed body');
});
