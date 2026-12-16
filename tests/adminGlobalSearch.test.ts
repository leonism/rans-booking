import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CONFIG } from '@/src/data/mockDatabase';
import type { Booking } from '@/src/types/booking';
import { normalizeSearchText, tokenizeQuery } from '@/src/components/admin/search/searchUtils';
import { buildBookingItems, buildFeatureItems, searchAdminItems } from '@/src/components/admin/search/searchIndex';

function makeBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    id: 'RANS-202611-001',
    createdAt: '2026-11-20T08:00:00.000Z',
    visitorName: 'Budi Santoso',
    email: 'budi@example.com',
    whatsapp: '0812-3456-7890',
    organization: 'Komunitas Peduli',
    visitDate: '2026-11-26',
    timeSlotStart: '09:00',
    timeSlotEnd: '10:00',
    visitorCount: 5,
    purpose: 'donation_dropoff',
    donationNotes: '',
    status: 'pending',
    reminderSent: false,
    thankYouSent: false,
    confirmationCode: 'KNF-12345',
    ...overrides
  };
}

test('normalizeSearchText lowercases and strips accents/punctuation noise', () => {
  assert.equal(normalizeSearchText('  Kafé  Anak  '), 'kafe anak');
  assert.equal(tokenizeQuery('Budi, Email!').join('|'), 'budi|email');
});

test('search finds booking by name, email, whatsapp digits, and id in bilingual-friendly way', () => {
  const booking = makeBooking();
  const items = buildBookingItems([booking], DEFAULT_CONFIG);

  assert.equal(searchAdminItems(items, 'budi')[0]?.items[0]?.kind, 'booking');
  assert.equal(searchAdminItems(items, 'BUDI@EXAMPLE.COM')[0]?.items[0]?.kind, 'booking');
  assert.equal(searchAdminItems(items, '081234567890')[0]?.items[0]?.kind, 'booking');
  assert.equal(searchAdminItems(items, 'RANS-202611-001')[0]?.items[0]?.kind, 'booking');
});

test('feature search supports Bahasa and English keywords', () => {
  const features = buildFeatureItems({ adminRole: 'owner', canRefresh: true, canLogout: true, canExportCsv: true, tr: (text) => text });
  const byEnglish = searchAdminItems(features, 'settings');
  const byBahasa = searchAdminItems(features, 'pengaturan');
  const byCalendarEn = searchAdminItems(features, 'calendar');
  const byCalendarId = searchAdminItems(features, 'kalender');

  assert.ok(byEnglish.some((g) => g.items.some((i) => i.title.includes('Konfigurasi'))));
  assert.ok(byBahasa.some((g) => g.items.some((i) => i.title.includes('Konfigurasi'))));
  assert.ok(byCalendarEn.some((g) => g.items.some((i) => i.title.includes('Kalender'))));
  assert.ok(byCalendarId.some((g) => g.items.some((i) => i.title.includes('Kalender'))));
});

test('viewer cannot use create booking action', () => {
  const features = buildFeatureItems({ adminRole: 'viewer', canRefresh: true, canLogout: true, canExportCsv: true, tr: (text) => text });
  const results = searchAdminItems(features, 'buat reservasi');
  const action = results.flatMap((g) => g.items).find((i) => i.kind === 'action' && i.actionId === 'create-booking');
  assert.ok(action);
  assert.equal(action?.kind === 'action' ? action.disabled : undefined, true);
});

test('advanced query supports status filter like gmail-style syntax', () => {
  const bookings = [
    makeBooking({ id: 'RANS-1', visitorName: 'Leo Satu', email: 'leo1@example.com', status: 'completed' }),
    makeBooking({ id: 'RANS-2', visitorName: 'Leo Dua', email: 'leo2@example.com', status: 'pending' }),
    makeBooking({ id: 'RANS-3', visitorName: 'Budi', email: 'budi@example.com', status: 'completed' })
  ];
  const items = buildBookingItems(bookings, DEFAULT_CONFIG);
  const results = searchAdminItems(items, 'leo status:selesai');
  const hits = results.flatMap((g) => g.items).filter((i) => i.kind === 'booking');
  assert.equal(hits.length, 1);
  assert.equal(hits[0]?.kind === 'booking' ? hits[0].bookingId : '', 'RANS-1');
});
