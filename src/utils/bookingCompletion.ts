import { combineDateTime } from '@/src/utils/date';
import type { Booking } from '@/src/types/booking';

/**
 * Returns true when an approved booking's visit slot has ended and the
 * configured grace period has passed, so it can be auto-completed.
 * Only `approved` bookings are eligible.
 *
 * `graceHours` should be `automationSettings.autoCompleteGraceHours` (preferred)
 * or legacy `thankYouDelayHours` for backward compatibility.
 */
export function isBookingDueForAutoCompletion(
  booking: Pick<Booking, 'status' | 'visitDate' | 'timeSlotEnd'>,
  graceHours: number,
  now: Date = new Date()
): boolean {
  if (booking.status !== 'approved') return false;

  const end = combineDateTime(booking.visitDate || '', booking.timeSlotEnd || '');
  if (Number.isNaN(end.getTime())) return false;

  const delayMs = Math.max(0, Number(graceHours) || 0) * 60 * 60 * 1000;
  return now.getTime() >= end.getTime() + delayMs;
}
