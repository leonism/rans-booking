import test from 'node:test';
import assert from 'node:assert/strict';
import { isBookingDueForAutoCompletion, isBookingVisitPast } from '@/src/utils/bookingCompletion';

const base = {
  visitDate: '2026-11-19',
  timeSlotEnd: '10:00'
};

test('approved booking is due after slot end when delay is 0', () => {
  const now = new Date(2026, 10, 19, 10, 0, 0, 0); // 2026-11-19 10:00 local
  assert.equal(isBookingDueForAutoCompletion({ ...base, status: 'approved' }, 0, now), true);
});

test('approved booking is not due before slot end + delay', () => {
  const beforeGrace = new Date(2026, 10, 19, 13, 59, 59, 0); // end 10:00 + 4h
  assert.equal(isBookingDueForAutoCompletion({ ...base, status: 'approved' }, 4, beforeGrace), false);
});

test('approved booking is due at/after slot end + delay', () => {
  const atGrace = new Date(2026, 10, 19, 14, 0, 0, 0);
  assert.equal(isBookingDueForAutoCompletion({ ...base, status: 'approved' }, 4, atGrace), true);
});

test('non-approved statuses are never auto-completed', () => {
  const now = new Date(2026, 10, 20, 12, 0, 0, 0);
  for (const status of ['pending', 'declined', 'cancelled', 'completed'] as const) {
    assert.equal(
      isBookingDueForAutoCompletion({ ...base, status }, 0, now),
      false,
      `status ${status} must not auto-complete`
    );
  }
});

test('invalid or missing schedule is never due', () => {
  const now = new Date(2026, 10, 20, 12, 0, 0, 0);
  assert.equal(isBookingDueForAutoCompletion({ status: 'approved', visitDate: '', timeSlotEnd: '10:00' }, 0, now), false);
  assert.equal(isBookingDueForAutoCompletion({ status: 'approved', visitDate: '2026-11-19', timeSlotEnd: '' }, 0, now), false);
  assert.equal(isBookingDueForAutoCompletion({ status: 'approved', visitDate: 'invalid', timeSlotEnd: '10:00' }, 0, now), false);
});

test('isBookingVisitPast is true only after the visit slot has ended', () => {
  assert.equal(isBookingVisitPast(base, new Date(2026, 10, 19, 9, 59, 59)), false);
  assert.equal(isBookingVisitPast(base, new Date(2026, 10, 19, 10, 0, 1)), true);
  assert.equal(isBookingVisitPast({ visitDate: '', timeSlotEnd: '10:00' }, new Date(2026, 10, 19, 10, 0, 1)), false);
  assert.equal(isBookingVisitPast({ visitDate: '2026-11-19', timeSlotEnd: '' }, new Date(2026, 10, 19, 10, 0, 1)), false);
});
