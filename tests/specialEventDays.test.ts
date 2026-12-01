import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_CONFIG,
  findSpecialEventDay,
  generateTimeSlots,
  getDailyCapacity,
  getGlobalAvailability,
  normalizeSpecialEventDays
} from '@/src/data/mockDatabase';
import type { Booking, SystemConfig } from '@/src/types/booking';

const FUTURE_DATE = '2099-01-06'; // Tuesday
const CONFIG: SystemConfig = {
  ...DEFAULT_CONFIG,
  operatingDays: [1, 2, 3, 4, 5],
  operatingHoursStart: '09:00',
  operatingHoursEnd: '12:00',
  slotIntervalMinutes: 60,
  maxVisitorsPerSlot: 10,
  maxVisitorsPerDay: 30,
  leadTimeHours: 0,
  timeSlotBlockers: [],
  dateSpecificTimeSlotBlockers: [],
  blockedDates: [],
  recurringBlockedDates: [],
  specialEventDays: [],
  visitPurposes: [
    { id: 'silaturahmi', label: 'Silaturahmi' },
    { id: 'acara', label: 'Acara Khusus' }
  ]
};

function makeBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    id: 'b1',
    createdAt: new Date(2099, 0, 1).toISOString(),
    visitorName: 'Tester',
    email: 'tester@example.com',
    whatsapp: '081234567890',
    visitDate: FUTURE_DATE,
    timeSlotStart: '09:00',
    timeSlotEnd: '10:00',
    visitorCount: 1,
    purpose: 'silaturahmi',
    status: 'approved',
    ...overrides
  } as Booking;
}

test('normalizeSpecialEventDays defaults coverage to full_day and requires time_window bounds', () => {
  const normalized = normalizeSpecialEventDays([
    { id: 'ev1', date: FUTURE_DATE, title: 'Full Day', purposeId: 'acara', isPublished: true },
    { id: 'ev2', date: '2099-01-07', title: 'Window', purposeId: 'acara', coverage: 'time_window', startTime: '10:00', endTime: '11:00' },
    { id: 'bad', date: '2099-01-08', title: 'Bad Window', purposeId: 'acara', coverage: 'time_window', startTime: '11:00', endTime: '10:00' }
  ]);

  assert.equal(normalized.length, 2);
  assert.equal(normalized[0].coverage, 'full_day');
  assert.equal(normalized[1].coverage, 'time_window');
  assert.equal(normalized[1].startTime, '10:00');
  assert.equal(normalized[1].endTime, '11:00');
});

test('full_day special event blocks normal purposes and allows event purpose', () => {
  const config: SystemConfig = {
    ...CONFIG,
    specialEventDays: [
      { id: 'ev1', date: FUTURE_DATE, title: 'Maulid', purposeId: 'acara', isPublished: true, coverage: 'full_day' }
    ]
  };

  const normal = getGlobalAvailability(FUTURE_DATE, config, 'silaturahmi');
  const event = getGlobalAvailability(FUTURE_DATE, config, 'acara');
  assert.equal(normal.available, false);
  assert.match(normal.reason, /Khusus acara/);
  assert.equal(event.available, true);

  const normalSlots = generateTimeSlots(FUTURE_DATE, config, [], new Date(2099, 0, 1, 8, 0, 0), { purpose: 'silaturahmi' });
  assert.ok(normalSlots.length > 0);
  assert.ok(normalSlots.every((s) => !s.isAvailable));

  const eventSlots = generateTimeSlots(FUTURE_DATE, config, [], new Date(2099, 0, 1, 8, 0, 0), { purpose: 'acara' });
  assert.ok(eventSlots.some((s) => s.isAvailable));
});

test('time_window special event reserves only window for event purpose', () => {
  const config: SystemConfig = {
    ...CONFIG,
    specialEventDays: [
      {
        id: 'ev2',
        date: FUTURE_DATE,
        title: 'Open House',
        purposeId: 'acara',
        isPublished: true,
        coverage: 'time_window',
        startTime: '10:00',
        endTime: '11:00'
      }
    ]
  };

  const normal = getGlobalAvailability(FUTURE_DATE, config, 'silaturahmi');
  const event = getGlobalAvailability(FUTURE_DATE, config, 'acara');
  assert.equal(normal.available, true);
  assert.equal(event.available, true);

  const normalSlots = generateTimeSlots(FUTURE_DATE, config, [], new Date(2099, 0, 1, 8, 0, 0), { purpose: 'silaturahmi' });
  const nineNormal = normalSlots.find((s) => s.start === '09:00')!;
  const tenNormal = normalSlots.find((s) => s.start === '10:00')!;
  const elevenNormal = normalSlots.find((s) => s.start === '11:00')!;
  assert.equal(nineNormal.isAvailable, true);
  assert.equal(tenNormal.isAvailable, false);
  assert.match(tenNormal.reason || '', /Khusus acara/);
  assert.equal(elevenNormal.isAvailable, true);

  const eventSlots = generateTimeSlots(FUTURE_DATE, config, [], new Date(2099, 0, 1, 8, 0, 0), { purpose: 'acara' });
  assert.deepEqual(eventSlots.map((s) => s.start), ['10:00']);
  assert.equal(eventSlots[0].isAvailable, true);
});

test('time_window event capacity uses event overrides only for event purpose', () => {
  const config: SystemConfig = {
    ...CONFIG,
    maxVisitorsPerDay: 30,
    specialEventDays: [
      {
        id: 'ev3',
        date: FUTURE_DATE,
        title: 'Workshop',
        purposeId: 'acara',
        isPublished: true,
        coverage: 'time_window',
        startTime: '10:00',
        endTime: '11:00',
        maxVisitorsTotal: 5,
        maxVisitorsPerSlot: 5
      }
    ]
  };

  const bookings = [makeBooking({ id: 'b1', purpose: 'acara', timeSlotStart: '10:00', timeSlotEnd: '11:00', visitorCount: 5 })];
  const eventCap = getDailyCapacity(FUTURE_DATE, config, bookings, 'acara');
  const normalCap = getDailyCapacity(FUTURE_DATE, config, bookings, 'silaturahmi');

  assert.equal(eventCap.status, 'full');
  assert.equal(eventCap.eventCoverage, 'time_window');
  assert.notEqual(normalCap.status, 'full');
});

test('missing coverage defaults to full_day for backward compatibility', () => {
  const config: SystemConfig = {
    ...CONFIG,
    specialEventDays: [
      { id: 'legacy', date: FUTURE_DATE, title: 'Legacy', purposeId: 'acara', isPublished: true, startTime: '10:00', endTime: '11:00' } as any
    ]
  };
  const ev = findSpecialEventDay(FUTURE_DATE, config.specialEventDays);
  assert.equal(ev?.coverage, 'full_day');
  const normal = getGlobalAvailability(FUTURE_DATE, config, 'silaturahmi');
  assert.equal(normal.available, false);
});
