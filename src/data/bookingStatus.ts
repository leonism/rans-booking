import type { Booking, BookingStatus } from '@/src/types/booking';
import { DEFAULT_VISIT_PURPOSES } from '@/src/data/visitPurposes';

export type BookingPurposeValue = Booking['purpose'];
export type BookingStatusValue = BookingStatus;

export const BOOKING_PURPOSES: BookingPurposeValue[] = DEFAULT_VISIT_PURPOSES.map((p) => p.id);

export const BOOKING_STATUSES: BookingStatusValue[] = [
  'pending',
  'approved',
  'declined',
  'completed',
  'cancelled',
  'no_show'
];

export function isActiveBookingStatus(status: BookingStatusValue | string): boolean {
  return status === 'approved' || status === 'pending';
}
