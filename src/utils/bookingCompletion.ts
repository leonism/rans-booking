import { combineDateTime } from './date';
import type { Booking } from '../types/booking';

/**
 * Returns true when an approved booking's visit slot has ended and the
 * configured grace period (thankYouDelayHours) has passed, so it can be
 * auto-completed. Only `approved` bookings are eligible.
 */
export function isBookingDueForAutoCompletion(
  booking: Pick<Booking, 'status' | 'visitDate' | 'timeSlotEnd'>,
  thankYouDelayHours: number,
  now: Date = new Date()
): boolean {
  if (booking.status !== 'approved') return false;

  const end = combineDateTime(booking.visitDate || '', booking.timeSlotEnd || '');
  if (Number.isNaN(end.getTime())) return false;

  const delayMs = Math.max(0, Number(thankYouDelayHours) || 0) * 60 * 60 * 1000;
  return now.getTime() >= end.getTime() + delayMs;
}
