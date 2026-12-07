import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CONFIG, generateTimeSlots, getDailyCapacity, getGlobalAvailability } from '@/src/data/mockDatabase.ts';

function cfg(overrides: Record<string, unknown> = {}) {
  return {
    ...DEFAULT_CONFIG,
    operatingDays: [1,2,3,4,5,6,0],
    operatingHoursStart: '09:00',
    operatingHoursEnd: '12:00',
    slotIntervalMinutes: 60,
    maxVisitorsPerSlot: 10,
    maxVisitorsPerDay: 20,
    leadTimeHours: 0,
    breakStartTime: '',
    breakEndTime: '',
    blockedDates: [],
    timeSlotBlockers: [],
    dateSpecificTimeSlotBlockers: [],
    recurringBlockedDates: [],
    specialEventDays: [],
    ...overrides
  } as any;
}

const NOW = new Date(2099, 0, 1, 7, 0, 0);

test('generateTimeSlots creates interval slots within operating hours', () => {
  const slots = generateTimeSlots('2099-01-05', cfg(), [], NOW);
  assert.deepEqual(slots.map(s => `${s.start}-${s.end}`), ['09:00-10:00', '10:00-11:00', '11:00-12:00']);
});

test('generateTimeSlots returns empty for invalid config window', () => {
  assert.deepEqual(generateTimeSlots('2099-01-05', cfg({ operatingHoursStart: '12:00', operatingHoursEnd: '09:00' }), [], NOW), []);
});

test('slot boundary: exact end time is not overbooked by previous slot', () => {
  const slots = generateTimeSlots('2099-01-05', cfg(), [], NOW);
  assert.equal(slots[0].end, '10:00');
  assert.equal(slots[1].start, '10:00');
});

test('blocked date makes all slots unavailable', () => {
  const slots = generateTimeSlots('2099-01-05', cfg({ blockedDates: [{ id: 'b1', date: '2099-01-05', reason: 'Libur' }] }), [], NOW);
  assert.ok(slots.length > 0);
  assert.ok(slots.every(s => !s.isAvailable));
  assert.match(slots[0].reason || '', /Libur/);
});

test('date-specific blocker blocks only overlapping slot', () => {
  const slots = generateTimeSlots('2099-01-05', cfg({ dateSpecificTimeSlotBlockers: [{ id: 'x', date: '2099-01-05', startTime: '10:00', endTime: '11:00', reason: 'Acara' }] }), [], NOW);
  assert.equal(slots.find(s=>s.start==='09:00')?.isAvailable, true);
  assert.equal(slots.find(s=>s.start==='10:00')?.isAvailable, false);
  assert.equal(slots.find(s=>s.start==='11:00')?.isAvailable, true);
});

test('lead time blocks too-soon slot but not later slot', () => {
  const now = new Date(2099, 0, 5, 8, 30, 0); // 30 min before 09:00
  const slots = generateTimeSlots('2099-01-05', cfg({ leadTimeHours: 1 }), [], now);
  assert.equal(slots.find(s=>s.start==='09:00')?.isAvailable, false);
  assert.equal(slots.find(s=>s.start==='10:00')?.isAvailable, true);
});

test('capacity counts approved/pending for future, ignores cancelled/declined', () => {
  const bookings = [
    { visitDate: '2099-01-05', timeSlotStart: '09:00', timeSlotEnd: '10:00', visitorCount: 4, status: 'approved' },
    { visitDate: '2099-01-05', timeSlotStart: '09:00', timeSlotEnd: '10:00', visitorCount: 3, status: 'pending' },
    { visitDate: '2099-01-05', timeSlotStart: '09:00', timeSlotEnd: '10:00', visitorCount: 10, status: 'cancelled' },
    { visitDate: '2099-01-05', timeSlotStart: '09:00', timeSlotEnd: '10:00', visitorCount: 10, status: 'declined' },
  ] as any;
  const slot = generateTimeSlots('2099-01-05', cfg(), bookings, NOW).find(s=>s.start==='09:00')!;
  assert.equal(slot.currentBookedVisitors, 7);
  assert.equal(slot.remainingCapacity, 3);
});

test('daily full blocks remaining slots', () => {
  const bookings = [
    { visitDate: '2099-01-05', timeSlotStart: '09:00', timeSlotEnd: '10:00', visitorCount: 10, status: 'approved' },
    { visitDate: '2099-01-05', timeSlotStart: '10:00', timeSlotEnd: '11:00', visitorCount: 10, status: 'approved' },
  ] as any;
  const slots = generateTimeSlots('2099-01-05', cfg({ maxVisitorsPerDay: 20 }), bookings, NOW);
  assert.equal(slots.find(s=>s.start==='11:00')?.isAvailable, false);
  assert.match(slots.find(s=>s.start==='11:00')?.reason || '', /Kapasitas harian/i);
});

test('global availability rejects closed day and past date', () => {
  const closed = getGlobalAvailability('2099-01-04', cfg({ operatingDays: [1,2,3,4,5,6] }), 'family_visit'); // Sunday closed
  assert.equal(closed.available, false);
  assert.equal(closed.isClosedDay, true);
  const past = getGlobalAvailability('2000-01-01', cfg(), 'family_visit');
  assert.equal(past.available, false);
  assert.equal(past.isPast, true);
});

test('special event full_day reserves date for event purpose', () => {
  const c = cfg({ specialEventDays: [{ id: 'e1', date: '2099-01-05', title: 'Open House', purposeId: 'special_event', coverage: 'full_day', isPublished: true, startTime: '09:00', endTime: '12:00' }] });
  const normal = getGlobalAvailability('2099-01-05', c, 'family_visit');
  const event = getGlobalAvailability('2099-01-05', c, 'special_event');
  assert.equal(normal.available, false);
  assert.equal(event.available, true);
});

test('getDailyCapacity counts active visitors for future date', () => {
  const cap = getDailyCapacity('2099-01-05', cfg(), [
    { visitDate: '2099-01-05', visitorCount: 5, status: 'approved' },
    { visitDate: '2099-01-05', visitorCount: 2, status: 'pending' },
    { visitDate: '2099-01-05', visitorCount: 9, status: 'cancelled' },
  ] as any);
  assert.equal(cap.totalVisitors, 7);
  assert.equal(cap.totalBookings, 2);
});
