import type { Booking, BookingStatus } from '@/src/types/booking';
import { authHeader, callWebhook, fetchJson, isAuthError } from '@/src/utils/apiClient';
import { normalizeBooking } from '@/src/utils/bookingTransforms';
import type { BookingActionContext } from '@/src/hooks/rans/bookingActions/types';

export function createUpdateBookingStatus(ctx: BookingActionContext) {
  return async (id: string, status: BookingStatus, adminNotes?: string, skipNotification?: boolean): Promise<boolean> => {
    const previous = ctx.bookings;
    const optimistic = ctx.bookings.map((b) => (b.id === id ? { ...b, status, adminNotes: adminNotes ?? b.adminNotes } : b));
    ctx.setBookings(optimistic);
    ctx.setPublicBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status, adminNotes: adminNotes ?? b.adminNotes } : b)));

    if (!ctx.session) { ctx.setBookings(previous); return false; }

    try {
      if (ctx.session.mode === 'webhook') {
        const data = await callWebhook(ctx.getWebhookUrl(), {
          action: 'update_status', token: ctx.session.token, bookingId: id, status, adminNotes,
          ...(skipNotification ? { skipNotification: true } : {})
        });
        if (data.booking) {
          ctx.setBookings((prev) => prev.map((b) => {
            if (b.id !== id) return b;
            const normalized = normalizeBooking(data.booking, b);
            return adminNotes !== undefined ? { ...normalized, adminNotes } : normalized;
          }));
        }
        return true;
      }

      if (ctx.session.mode === 'api') {
        const data = await fetchJson(`/api/bookings/${encodeURIComponent(id)}/status`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', ...authHeader(ctx.session.token) },
          body: JSON.stringify({ status, adminNotes, ...(skipNotification ? { skipNotification: true } : {}) })
        });
        if (data.booking) {
          ctx.setBookings((prev) => prev.map((b) => {
            if (b.id !== id) return b;
            const normalized = normalizeBooking(data.booking, b);
            return adminNotes !== undefined ? { ...normalized, adminNotes } : normalized;
          }));
        }
        return true;
      }

      return true;
    } catch (error) {
      ctx.setBookings(previous);
      if (isAuthError(error)) ctx.handleAuthFailure();
      else ctx.setSyncError(error instanceof Error ? error.message : 'Gagal memperbarui status booking.');
      return false;
    }
  };
}
