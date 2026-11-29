import type { BookingActionContext } from '@/src/hooks/rans/bookingActions/types';
import { createUpdateBookingStatus } from '@/src/hooks/rans/bookingActions/statusActions';
import { createUpdateBookingSchedule } from '@/src/hooks/rans/bookingActions/scheduleActions';
import { createAdminCreateBooking, createSubmitBooking } from '@/src/hooks/rans/bookingActions/createActions';
import { createSyncBookingCalendar } from '@/src/hooks/rans/bookingActions/calendarSyncActions';

export type UseBookingActionsArgs = BookingActionContext;

/**
 * Booking mutations: public submit, admin create, status and schedule changes.
 * Webhook and local API share the same optimistic-state contract.
 */
export function useBookingActions(ctx: UseBookingActionsArgs) {
  return {
    handleUpdateBookingStatus: createUpdateBookingStatus(ctx),
    handleUpdateBookingSchedule: createUpdateBookingSchedule(ctx),
    handleSubmitBooking: createSubmitBooking(ctx),
    handleAdminCreateBooking: createAdminCreateBooking(ctx),
    handleSyncBookingCalendar: createSyncBookingCalendar(ctx)
  };
}
