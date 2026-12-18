import test from 'node:test';
import assert from 'node:assert/strict';
import { validateNewBooking } from '@/server/validation.ts';
import { DEFAULT_CONFIG } from '@/src/data/mockDatabase.ts';
import type { Booking } from '@/src/types/booking.ts';

function futureVisitDate(daysAhead = 7): string {
  const todayJakarta = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const [y, m, d] = todayJakarta.split('-').map(Number);
  const dt = new Date(y, m - 1, d + daysAhead);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

const VISIT_DATE = futureVisitDate(7);
const VISIT_MONTH = VISIT_DATE.slice(0, 7).replace('-', '');

function cfg(overrides: Record<string, unknown> = {}) {
  return {
    ...DEFAULT_CONFIG,
    operatingDays: [0,1,2,3,4,5,6],
    maxVisitorsPerSlot: 10,
    maxVisitorsPerDay: 25,
    leadTimeHours: 0,
    maxBookingAdvanceDays: 365,
    ...overrides
  } as any;
}

function baseInput(overrides: Record<string, unknown> = {}) {
  return {
    visitorName: 'Budi Santoso',
    email: 'budi@example.com',
    whatsapp: '081234567890',
    visitDate: VISIT_DATE,
    timeSlotStart: '09:00',
    visitorCount: 2,
    purpose: 'family_visit',
    donationNotes: '',
    consentVersion: 'v1',
    ...overrides
  } as any;
}

function booking(overrides: Partial<Booking> = {}): Booking {
  return {
    id: `RANS-${VISIT_MONTH}-001`,
    createdAt: '2099-01-01T00:00:00.000Z',
    visitorName: 'Existing',
    email: 'old@example.com',
    whatsapp: '081200000000',
    visitDate: VISIT_DATE,
    timeSlotStart: '09:00',
    timeSlotEnd: '10:00',
    visitorCount: 5,
    purpose: 'family_visit',
    status: 'approved',
    ...overrides
  } as Booking;
}

test('accepts a valid public booking', () => {
  const res = validateNewBooking(baseInput(), { actor: 'public', config: cfg(), bookingsList: [] });
  assert.equal(res.ok, true);
  assert.equal(res.booking?.visitorName, 'Budi Santoso');
  assert.equal(res.booking?.email, 'budi@example.com');
  assert.equal(res.booking?.visitDate, VISIT_DATE);
  assert.equal(res.booking?.timeSlotStart, '09:00');
  assert.match(res.booking?.id || '', new RegExp(`^RANS-${VISIT_MONTH}-\\d{3}$`));
  assert.match(res.booking?.confirmationCode || '', /^KNF-[A-Z2-9]+$/);
});

test('rejects invalid required fields', () => {
  const cases = [
    [{ visitorName: 'ab' }, 'Nama lengkap'],
    [{ email: 'bad-email' }, 'email'],
    [{ whatsapp: '123' }, 'WhatsApp'],
    [{ visitDate: '2099/01/05' }, 'Tanggal'],
    [{ visitorCount: 0 }, 'minimal 1'],
  ] as const;
  for (const [patch, msgPart] of cases) {
    const res = validateNewBooking(baseInput(patch), { actor: 'public', config: cfg(), bookingsList: [] });
    assert.equal(res.ok, false, JSON.stringify(patch));
    assert.match(String(res.error), new RegExp(msgPart, 'i'));
  }
});

test('sanitizes name/notes and normalizes email', () => {
  const res = validateNewBooking(baseInput({
    visitorName: '  Budi <script>  ',
    email: '  BUDI@EXAMPLE.COM  ',
    donationNotes: 'catatan\u0000<>aman'
  }), { actor: 'public', config: cfg(), bookingsList: [] });
  assert.equal(res.ok, true);
  assert.equal(res.booking?.visitorName, 'Budi script');
  assert.equal(res.booking?.email, 'budi@example.com');
  assert.equal(res.booking?.donationNotes, 'catatan aman');
});

test('rejects bot-like fast submission for public actor', () => {
  const res = validateNewBooking(baseInput({ botCheck: { website: '', elapsedMs: 100 } }), { actor: 'public', config: cfg(), bookingsList: [] });
  assert.equal(res.ok, false);
  assert.match(String(res.error), /terlalu cepat/i);
});

test('rejects honeypot-filled submission', () => {
  const res = validateNewBooking(baseInput({ botCheck: { website: 'spam', elapsedMs: 5000 } }), { actor: 'public', config: cfg(), bookingsList: [] });
  assert.equal(res.ok, false);
  assert.match(String(res.error), /anti-bot/i);
});

test('enforces slot capacity', () => {
  const existing = [booking({ visitorCount: 9 })];
  const res = validateNewBooking(baseInput({ visitorCount: 2 }), { actor: 'public', config: cfg(), bookingsList: existing });
  assert.equal(res.ok, false);
  assert.match(String(res.error), /Sisa kapasitas slot/i);
});

test('enforces daily capacity', () => {
  const existing = [
    booking({ id: 'b1', timeSlotStart: '09:00', timeSlotEnd: '10:00', visitorCount: 10 }),
    booking({ id: 'b2', timeSlotStart: '10:00', timeSlotEnd: '11:00', visitorCount: 10 }),
    booking({ id: 'b3', timeSlotStart: '13:00', timeSlotEnd: '14:00', visitorCount: 4 }),
  ];
  const res = validateNewBooking(baseInput({ timeSlotStart: '14:00', visitorCount: 2 }), { actor: 'public', config: cfg(), bookingsList: existing });
  assert.equal(res.ok, false);
  assert.match(String(res.error), /Kapasitas harian/i);
});

test('rejects unavailable slot / outside operating window', () => {
  const res = validateNewBooking(baseInput({ timeSlotStart: '08:00' }), { actor: 'public', config: cfg(), bookingsList: [] });
  assert.equal(res.ok, false);
});

test('rejects advance booking beyond maxBookingAdvanceDays for public', () => {
  const res = validateNewBooking(baseInput({ visitDate: '2099-12-31' }), { actor: 'public', config: cfg({ maxBookingAdvanceDays: 1 }), bookingsList: [] });
  assert.equal(res.ok, false);
  assert.match(String(res.error), /hari ke depan/i);
});

test('admin bypasses public bot/duplicate/advance restrictions as designed', () => {
  const existing = [booking({ email: 'budi@example.com' })];
  const res = validateNewBooking(baseInput({ botCheck: { website: '', elapsedMs: 1 } }), {
    actor: 'admin',
    config: cfg({ maxBookingAdvanceDays: 1 }),
    bookingsList: existing
  });
  // admin path skips bot check and duplicate public rule; may still fail advance/capacity rules depending on policy
  assert.equal(res.ok, true);
});

test('duplicate active public booking is rejected by configured scope', () => {
  const existing = [booking({ email: 'budi@example.com', status: 'pending' })];
  const res = validateNewBooking(baseInput(), { actor: 'public', config: cfg(), bookingsList: existing });
  assert.equal(res.ok, false);
  assert.match(String(res.error), /reservasi aktif/i);
});

test('cancelled booking does not block duplicate check', () => {
  const existing = [booking({ email: 'budi@example.com', status: 'cancelled' })];
  const res = validateNewBooking(baseInput(), { actor: 'public', config: cfg(), bookingsList: existing });
  assert.equal(res.ok, true);
});
