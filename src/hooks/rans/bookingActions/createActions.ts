import type { Booking, NewBookingInput, SubmitBookingResult } from '@/src/types/booking';
import { ApiError, authHeader, callWebhook, fetchJson, isAuthError } from '@/src/utils/apiClient';
import { buildLocalBooking, normalizeBooking } from '@/src/utils/bookingTransforms';
import { generateTimeSlots, isActiveBookingStatus, normalizeOperationPolicies } from '@/src/data/mockDatabase';
import type { BookingActionContext } from '@/src/hooks/rans/bookingActions/types';

export function createSubmitBooking(ctx: BookingActionContext) {
  return async (data: NewBookingInput): Promise<SubmitBookingResult> => {
    let mode = ctx.dataMode;
    if (!mode) mode = await ctx.loadPublicData();
    const url = ctx.getWebhookUrl();

    try {
      let booking: Booking;
      if (mode === 'webhook') {
        const payload = buildLocalBooking(data, ctx.configRef.current);
        const response = await callWebhook(url, {
          action: 'create_booking',
          booking: { ...payload, botCheck: data.botCheck }
        }, 30000);
        booking = response.booking ? normalizeBooking(response.booking, payload) : payload;
      } else if (mode === 'api') {
        const response = await fetchJson('/api/bookings', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
        });
        if (!response.booking) throw new ApiError('Server tidak mengembalikan data reservasi.');
        booking = normalizeBooking(response.booking);
      } else {
        booking = buildLocalBooking(data, ctx.configRef.current);
      }

      ctx.setPublicBookings((prev) => [booking, ...prev.filter((b) => b.id !== booking.id)]);
      if (ctx.session || mode === 'local') {
        ctx.setBookings((prev) => [booking, ...prev.filter((b) => b.id !== booking.id)]);
      }
      return { ok: true, booking };
    } catch (error) {
      return {
        ok: false,
        error: error instanceof Error ? error.message : 'Reservasi gagal dikirim. Silakan periksa koneksi Anda dan coba lagi.'
      };
    }
  };
}

export function createAdminCreateBooking(ctx: BookingActionContext) {
  return async (data: NewBookingInput): Promise<SubmitBookingResult> => {
    if (!ctx.session) return { ok: false, error: 'Sesi admin tidak ditemukan. Silakan masuk kembali.' };
    const currentConfig = ctx.configRef.current;
    const mode = ctx.session.mode;
    const url = ctx.getWebhookUrl();

    try {
      let booking: Booking;
      if (mode === 'webhook') {
        const payload = buildLocalBooking(data, currentConfig);
        const response = await callWebhook(url, { action: 'admin_create_booking', token: ctx.session.token, booking: payload }, 30000);
        booking = response.booking ? normalizeBooking(response.booking, payload) : payload;
      } else if (mode === 'api') {
        const response = await fetchJson('/api/admin/bookings', {
          method: 'POST', headers: { 'Content-Type': 'application/json', ...authHeader(ctx.session.token) }, body: JSON.stringify(data)
        });
        if (!response.booking) throw new ApiError('Server tidak mengembalikan data reservasi.');
        booking = normalizeBooking(response.booking);
      } else {
        const visitDate = String(data.visitDate || '').trim();
        const timeSlotStart = String(data.timeSlotStart || '').trim();
        const visitorCount = Math.floor(Number(data.visitorCount) || 0);
        const slots = generateTimeSlots(visitDate, currentConfig, ctx.bookings, new Date(), { actor: 'admin' });
        const slot = slots.find((s) => s.start === timeSlotStart);
        if (!slot) return { ok: false, error: 'Slot waktu yang dipilih tidak tersedia pada tanggal tersebut.' };
        if (!slot.isAvailable) return { ok: false, error: slot.reason || 'Slot waktu yang dipilih tidak tersedia.' };

        const policies = normalizeOperationPolicies(currentConfig.operationPolicies);
        const blockedSlotApplied = slot.overridesApplied?.blockedSlot === true;
        const maxPerSlot = Number(currentConfig.maxVisitorsPerSlot) || 10;
        const maxPerDay = Number(currentConfig.maxVisitorsPerDay) || 25;
        const slotUsed = Number(slot.currentBookedVisitors) || 0;
        const dayUsed = ctx.bookings
          .filter((b) => b.visitDate === visitDate && isActiveBookingStatus(b.status))
          .reduce((sum, b) => sum + (Number(b.visitorCount) || 0), 0);

        const slotCapAllowed =
          (slotUsed + visitorCount <= maxPerSlot) ||
          (blockedSlotApplied && policies.blockedSlotOverride.enforceSlotCapacity === false) ||
          policies.slotCapacityOverride.allowAdmin;
        if (!slotCapAllowed) {
          const remaining = Math.max(0, maxPerSlot - slotUsed);
          return { ok: false, error: `Sisa kapasitas slot ini hanya ${remaining} orang.` };
        }

        const dayCapAllowed =
          (dayUsed + visitorCount <= maxPerDay) ||
          (blockedSlotApplied && policies.blockedSlotOverride.enforceDailyCapacity === false) ||
          policies.dailyCapacityOverride.allowAdmin;
        if (!dayCapAllowed) return { ok: false, error: 'Kapasitas harian pada tanggal tersebut sudah terpenuhi.' };

        booking = buildLocalBooking(data, currentConfig);
      }

      ctx.setPublicBookings((prev) => [booking, ...prev.filter((b) => b.id !== booking.id)]);
      ctx.setBookings((prev) => [booking, ...prev.filter((b) => b.id !== booking.id)]);
      return { ok: true, booking };
    } catch (error) {
      if (isAuthError(error)) { ctx.handleAuthFailure(); return { ok: false, error: 'Sesi admin sudah berakhir. Silakan masuk kembali.' }; }
      return { ok: false, error: error instanceof Error ? error.message : 'Gagal menambahkan reservasi. Silakan coba lagi.' };
    }
  };
}
