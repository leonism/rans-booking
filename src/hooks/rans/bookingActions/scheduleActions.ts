import type { Booking, SubmitBookingResult } from '@/src/types/booking';
import { authHeader, callWebhook, fetchJson, isAuthError } from '@/src/utils/apiClient';
import { normalizeBooking } from '@/src/utils/bookingTransforms';
import { generateTimeSlots, isActiveBookingStatus, normalizeOperationPolicies } from '@/src/data/mockDatabase';
import type { BookingActionContext } from '@/src/hooks/rans/bookingActions/types';

export function createUpdateBookingSchedule(ctx: BookingActionContext) {
  return async (id: string, visitDate: string, timeSlotStart: string, skipNotification?: boolean): Promise<SubmitBookingResult> => {
    if (!ctx.session) return { ok: false, error: 'Sesi admin tidak ditemukan. Silakan masuk kembali.' };

    try {
      if (ctx.session.mode === 'webhook') {
        const data = await callWebhook(ctx.getWebhookUrl(), {
          action: 'update_booking_schedule', token: ctx.session.token, bookingId: id, visitDate, timeSlotStart,
          ...(skipNotification ? { skipNotification: true } : {})
        });
        if (data.booking) {
          const updated = normalizeBooking(data.booking);
          ctx.setBookings((prev) => prev.map((b) => (b.id === id ? normalizeBooking(data.booking, b) : b)));
          ctx.setPublicBookings((prev) => prev.map((b) => (b.id === id ? normalizeBooking(data.booking, b) : b)));
          return { ok: true, booking: updated };
        }
        return { ok: true };
      }

      if (ctx.session.mode === 'api') {
        const data = await fetchJson(`/api/bookings/${encodeURIComponent(id)}/schedule`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', ...authHeader(ctx.session.token) },
          body: JSON.stringify({ visitDate, timeSlotStart, ...(skipNotification ? { skipNotification: true } : {}) })
        });
        if (data.booking) {
          const updated = normalizeBooking(data.booking);
          ctx.setBookings((prev) => prev.map((b) => (b.id === id ? normalizeBooking(data.booking, b) : b)));
          ctx.setPublicBookings((prev) => prev.map((b) => (b.id === id ? normalizeBooking(data.booking, b) : b)));
          return { ok: true, booking: updated };
        }
        return { ok: true };
      }

      const current = ctx.bookings.find((b) => b.id === id);
      if (!current) return { ok: false, error: 'Reservasi tidak ditemukan.' };
      const currentConfig = ctx.configRef.current;
      const canEditPending = current.status === 'pending' && currentConfig.allowPendingScheduleEdit === true;
      const canEditApproved = current.status === 'approved' && currentConfig.allowApprovedScheduleEdit === true;
      if (!canEditPending && !canEditApproved) {
        if (current.status === 'pending') return { ok: false, error: 'Pengubahan jadwal reservasi menunggu tidak diaktifkan.' };
        if (current.status === 'approved') return { ok: false, error: 'Pengubahan jadwal reservasi yang sudah disetujui tidak diaktifkan.' };
        return { ok: false, error: 'Hanya reservasi berstatus Menunggu atau Disetujui yang dapat diubah jadwalnya.' };
      }
      const bookingsExcluding = ctx.bookings.filter((b) => b.id !== id);
      const slots = generateTimeSlots(visitDate, currentConfig, bookingsExcluding, new Date(), { actor: 'admin' });
      const slot = slots.find((s) => s.start === timeSlotStart);
      if (!slot) return { ok: false, error: 'Slot waktu yang dipilih tidak tersedia pada tanggal tersebut.' };
      if (!slot.isAvailable) return { ok: false, error: slot.reason || 'Slot waktu yang dipilih tidak tersedia.' };

      const visitorCount = Number(current.visitorCount) || 1;
      const policies = normalizeOperationPolicies(currentConfig.operationPolicies);
      const blockedSlotApplied = slot.overridesApplied?.blockedSlot === true;
      const maxPerSlot = Number(currentConfig.maxVisitorsPerSlot) || 10;
      const maxPerDay = Number(currentConfig.maxVisitorsPerDay) || 25;
      const slotUsed = Number(slot.currentBookedVisitors) || 0;
      const dayUsed = bookingsExcluding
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

      const updatedBooking: Booking = { ...current, visitDate, timeSlotStart: slot.start, timeSlotEnd: slot.end };
      ctx.setBookings((prev) => prev.map((b) => (b.id === id ? updatedBooking : b)));
      ctx.setPublicBookings((prev) => prev.map((b) => (b.id === id ? { ...b, visitDate, timeSlotStart: slot.start, timeSlotEnd: slot.end } : b)));
      return { ok: true, booking: updatedBooking };
    } catch (error) {
      if (isAuthError(error)) { ctx.handleAuthFailure(); return { ok: false, error: 'Sesi admin sudah berakhir. Silakan masuk kembali.' }; }
      return { ok: false, error: error instanceof Error ? error.message : 'Gagal memperbarui jadwal reservasi.' };
    }
  };
}
