import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDays,
  combineDateTime,
  dayOfWeek,
  formatDisplayDate,
  formatDisplayTime,
  formatDisplayTimeRange,
  formatWhatsappDisplay,
  isValidDateString,
  minutesToTime,
  normalizeDateFormat,
  normalizeTimeFormat,
  normalizeTimezone,
  parseDateString,
  timeToMinutes,
  toLocalDateString,
  toWhatsAppNumber
} from '@/src/utils/date.ts';

test('toLocalDateString formats local calendar date', () => {
  assert.equal(toLocalDateString(new Date(2026, 0, 5)), '2026-01-05');
  assert.equal(toLocalDateString(new Date(2026, 11, 31)), '2026-12-31');
});

test('parseDateString and isValidDateString validate calendar dates', () => {
  assert.equal(isValidDateString('2026-02-28'), true);
  assert.equal(isValidDateString('2024-02-29'), true);
  assert.equal(isValidDateString('2026-02-29'), false);
  assert.equal(isValidDateString('2026-13-01'), false);
  assert.equal(isValidDateString('not-a-date'), false);
  assert.equal(Number.isNaN(parseDateString('bad').getTime()), true);
});

test('addDays preserves local calendar arithmetic', () => {
  assert.equal(addDays('2026-03-01', -1), '2026-02-28');
  assert.equal(addDays('2024-02-28', 1), '2024-02-29');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
});

test('dayOfWeek returns local weekday index', () => {
  assert.equal(dayOfWeek('2026-12-07'), 1); // Monday
  assert.equal(dayOfWeek('bad'), -1);
});

test('time conversion helpers validate and round-trip', () => {
  assert.equal(timeToMinutes('09:30'), 570);
  assert.equal(timeToMinutes('23:59'), 1439);
  assert.equal(Number.isNaN(timeToMinutes('24:00')), true);
  assert.equal(Number.isNaN(timeToMinutes('09:60')), true);
  assert.equal(minutesToTime(570), '09:30');
});

test('combineDateTime builds local datetime', () => {
  const d = combineDateTime('2026-12-07', '09:15');
  assert.equal(d.getFullYear(), 2026);
  assert.equal(d.getMonth(), 11);
  assert.equal(d.getDate(), 7);
  assert.equal(d.getHours(), 9);
  assert.equal(d.getMinutes(), 15);
});

test('formatDisplayDate supports configured formats and preserves invalid input', () => {
  assert.equal(formatDisplayDate('2026-11-13', 'DD/MM/YYYY'), '13/11/2026');
  assert.equal(formatDisplayDate('2026-11-13', 'YYYY-MM-DD'), '2026-11-13');
  assert.equal(formatDisplayDate('2026-11-13', 'D MMMM YYYY'), '13 November 2026');
  assert.equal(formatDisplayDate('bad-date', 'DD/MM/YYYY'), 'bad-date');
});

test('formatDisplayTime and range handle formats and invalid values', () => {
  assert.equal(formatDisplayTime('09:05', 'HH:mm'), '09:05');
  assert.equal(formatDisplayTime('09:05', 'HH.mm'), '09.05');
  assert.equal(formatDisplayTime('09:05', 'h:mm A'), '9:05 AM');
  assert.equal(formatDisplayTime('bad', 'HH:mm'), 'bad');
  assert.equal(formatDisplayTimeRange('09:00', '10:00', 'HH:mm'), '09:00 - 10:00');
});

test('normalizers fall back safely', () => {
  assert.equal(normalizeDateFormat('nope'), 'D MMMM YYYY');
  assert.equal(normalizeTimeFormat('nope'), 'HH:mm');
  assert.equal(normalizeTimezone('GMT+7'), 'WIB');
  assert.equal(normalizeTimezone('nope'), 'WIB');
});

test('WhatsApp normalization/formatting', () => {
  assert.equal(toWhatsAppNumber('0812-3456-7890'), '6281234567890');
  assert.equal(toWhatsAppNumber('+62 812 3456 7890'), '6281234567890');
  assert.equal(formatWhatsappDisplay('081234567890'), '+6281234567890');
  assert.equal(formatWhatsappDisplay('6281234567890'), '+6281234567890');
  assert.equal(formatWhatsappDisplay(''), '');
});
