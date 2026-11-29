import type { Booking } from '@/src/types/booking';
import { callWebhook, isAuthError } from '@/src/utils/apiClient';
import { normalizeBooking } from '@/src/utils/bookingTransforms';
import type { BookingActionContext } from '@/src/hooks/rans/bookingActions/types';

export function createSyncBookingCalendar(ctx: BookingActionContext) {
  return async (id: string): Promise<{ ok: boolean; message?: string; booking?: Booking }> => {
    if (!ctx.session) return { ok: false, message: 'Sesi admin tidak ditemukan. Silakan masuk kembali.' };

    try {
      if (ctx.session.mode === 'webhook') {
        const data = await callWebhook(ctx.getWebhookUrl(), {
          action: 'sync_booking_calendar', token: ctx.session.token, bookingId: id
        });
        if (data.booking) {
          const updated = normalizeBooking(data.booking);
          ctx.setBookings((prev) => prev.map((b) => (b.id === id ? normalizeBooking(data.booking, b) : b)));
          ctx.setPublicBookings((prev) => prev.map((b) => (b.id === id ? normalizeBooking(data.booking, b) : b)));
          return { ok: true, booking: updated, message: data.message || 'Sinkronisasi kalender berhasil.' };
        }
        return { ok: true, message: data.message || 'Sinkronisasi kalender berhasil.' };
      }

      if (ctx.session.mode === 'api') {
        return { ok: false, message: 'Sinkronisasi kalender otomatis saat ini tersedia di mode Google Apps Script webhook.' };
      }

      return { ok: false, message: 'Sinkronisasi kalender otomatis tidak tersedia di mode lokal browser.' };
    } catch (error) {
      if (isAuthError(error)) { ctx.handleAuthFailure(); return { ok: false, message: 'Sesi admin sudah berakhir. Silakan masuk kembali.' }; }
      return { ok: false, message: error instanceof Error ? error.message : 'Gagal menyinkronkan kalender.' };
    }
  };
}
