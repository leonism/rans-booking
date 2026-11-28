import type { MutableRefObject } from 'react';
import type { Booking, DataMode, SystemConfig } from '@/src/types/booking';
import { callWebhook, fetchJson, isAuthError } from '@/src/utils/apiClient';
import { normalizeBooking } from '@/src/utils/bookingTransforms';
import { generateTimeSlots, isActiveBookingStatus, normalizeOperationPolicies } from '@/src/data/mockDatabase';
import { useI18n } from '@/src/i18n/LanguageContext';
import posthog, { isPostHogConfigured } from '@/src/lib/posthog';

export interface PublicBookingPermissions {
  canCancel: boolean;
  canReschedule: boolean;
}

export interface PublicManagedBooking {
  id: string;
  createdAt?: string;
  visitorName: string;
  organization?: string;
  visitDate: string;
  timeSlotStart: string;
  timeSlotEnd: string;
  visitorCount: number;
  purpose: string;
  donationNotes?: string;
  status: Booking['status'];
}

interface UsePublicBookingActionsArgs {
  dataMode: DataMode | null;
  configRef: MutableRefObject<SystemConfig>;
  bookings: Booking[];
  setBookings: React.Dispatch<React.SetStateAction<Booking[]>>;
  setPublicBookings: React.Dispatch<React.SetStateAction<Booking[]>>;
  getWebhookUrl: () => string;
  loadPublicData: () => Promise<DataMode>;
}

export function usePublicBookingActions({
  dataMode,
  configRef,
  bookings,
  setBookings,
  setPublicBookings,
  getWebhookUrl,
  loadPublicData
}: UsePublicBookingActionsArgs) {
  const { language } = useI18n();
  const en = language === 'en';
  const msg = (idText: string, enText: string) => (en ? enText : idText);
  const lang = en ? 'en' : 'id';

  const lookupPublicBooking = async (
    bookingId: string,
    confirmationCode: string
  ): Promise<{ ok: boolean; booking?: PublicManagedBooking; permissions?: PublicBookingPermissions; error?: string }> => {
    const id = String(bookingId || '').trim();
    const code = String(confirmationCode || '').trim();
    if (!id || !code) return { ok: false, error: msg('ID reservasi dan kode konfirmasi wajib diisi.', 'Booking ID and confirmation code are required.') };

    let mode = dataMode;
    if (!mode) mode = await loadPublicData();

    try {
      if (mode === 'webhook') {
        const data = await callWebhook(getWebhookUrl(), {
          action: 'lookup_public_booking',
          bookingId: id,
          confirmationCode: code,
          lang
        });
        return { ok: true, booking: data.booking, permissions: data.permissions };
      }

      if (mode === 'local') {
        const booking = bookings.find((b) => b.id === id && String(b.confirmationCode || '').trim() === code);
        if (!booking) return { ok: false, error: msg('Reservasi tidak ditemukan atau kode konfirmasi tidak sesuai.', 'Booking not found or confirmation code does not match.') };
        const workflow = configRef.current.approvalWorkflow;
        if (!workflow?.publicSelfServiceEnabled) return { ok: false, error: msg('Layanan mandiri publik tidak tersedia.', 'Public self-service is not available.') };
        const canCancel = workflow.publicCancelEnabled === true &&
          (booking.status === 'pending' || (booking.status === 'approved' && workflow.allowCancelApproved !== false));
        const canReschedule = workflow.publicRescheduleEnabled === true &&
          (booking.status === 'pending' || booking.status === 'approved');
        return {
          ok: true,
          booking: {
            id: booking.id,
            createdAt: booking.createdAt,
            visitorName: booking.visitorName,
            organization: booking.organization,
            visitDate: booking.visitDate,
            timeSlotStart: booking.timeSlotStart,
            timeSlotEnd: booking.timeSlotEnd,
            visitorCount: booking.visitorCount,
            purpose: booking.purpose,
            donationNotes: booking.donationNotes,
            status: booking.status
          },
          permissions: { canCancel, canReschedule }
        };
      }

      return { ok: false, error: msg('Layanan mandiri publik belum tersedia di mode ini.', 'Public self-service is not available in this mode.') };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : msg('Gagal mencari reservasi.', 'Failed to look up booking.') };
    }
  };

  const publicCancelBooking = async (
    bookingId: string,
    confirmationCode: string,
    reason?: string
  ): Promise<{ ok: boolean; booking?: PublicManagedBooking; error?: string; message?: string }> => {
    const id = String(bookingId || '').trim();
    const code = String(confirmationCode || '').trim();
    if (!id || !code) return { ok: false, error: msg('ID reservasi dan kode konfirmasi wajib diisi.', 'Booking ID and confirmation code are required.') };

    let mode = dataMode;
    if (!mode) mode = await loadPublicData();

    try {
      if (mode === 'webhook') {
        const data = await callWebhook(getWebhookUrl(), {
          action: 'public_cancel_booking',
          bookingId: id,
          confirmationCode: code,
          reason: reason || '',
          lang
        });
        if (data.booking) {
          const updated = normalizeBooking({ ...data.booking, confirmationCode: code });
          setBookings(prev => prev.map(b => (b.id === id ? { ...b, ...updated, status: updated.status } : b)));
          setPublicBookings(prev => prev.map(b => (b.id === id ? { ...b, status: updated.status } : b)));
        }
        if (isPostHogConfigured) {
          posthog.capture('public_booking_cancelled', { data_mode: mode });
          posthog.logger.info('public booking cancelled', { data_mode: mode });
        }
        return { ok: true, booking: data.booking, message: data.message };
      }

      if (mode === 'local') {
        const booking = bookings.find((b) => b.id === id && String(b.confirmationCode || '').trim() === code);
        if (!booking) return { ok: false, error: msg('Reservasi tidak ditemukan atau kode konfirmasi tidak sesuai.', 'Booking not found or confirmation code does not match.') };
        const workflow = configRef.current.approvalWorkflow;
        if (!workflow?.publicSelfServiceEnabled || !workflow.publicCancelEnabled) {
          return { ok: false, error: msg('Pembatalan publik tidak diaktifkan.', 'Public cancellation is not enabled.') };
        }
        if (booking.status === 'cancelled') return { ok: true, booking: booking as any, message: msg('Reservasi sudah dibatalkan.', 'This booking has already been cancelled.') };
        if (booking.status !== 'pending' && !(booking.status === 'approved' && workflow.allowCancelApproved !== false)) {
          return { ok: false, error: msg('Reservasi ini tidak dapat dibatalkan melalui layanan mandiri.', 'This booking cannot be cancelled through self-service.') };
        }
        if (workflow.requireCancelReason === true && !String(reason || '').trim()) {
          return { ok: false, error: msg('Alasan pembatalan wajib diisi.', 'A cancellation reason is required.') };
        }
        const updated: Booking = { ...booking, status: 'cancelled', adminNotes: reason?.trim() ? reason.trim() : booking.adminNotes };
        setBookings(prev => prev.map(b => (b.id === id ? updated : b)));
        setPublicBookings(prev => prev.map(b => (b.id === id ? { ...b, status: 'cancelled' } : b)));
        if (isPostHogConfigured) {
          posthog.capture('public_booking_cancelled', { data_mode: mode });
          posthog.logger.info('public booking cancelled', { data_mode: mode });
        }
        return { ok: true, booking: updated as any, message: msg('Reservasi berhasil dibatalkan.', 'Booking cancelled successfully.') };
      }

      return { ok: false, error: msg('Layanan mandiri publik belum tersedia di mode ini.', 'Public self-service is not available in this mode.') };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : msg('Gagal membatalkan reservasi.', 'Failed to cancel booking.') };
    }
  };

  const publicRescheduleBooking = async (
    bookingId: string,
    confirmationCode: string,
    visitDate: string,
    timeSlotStart: string
  ): Promise<{ ok: boolean; booking?: PublicManagedBooking; error?: string; message?: string }> => {
    const id = String(bookingId || '').trim();
    const code = String(confirmationCode || '').trim();
    if (!id || !code) return { ok: false, error: msg('ID reservasi dan kode konfirmasi wajib diisi.', 'Booking ID and confirmation code are required.') };

    let mode = dataMode;
    if (!mode) mode = await loadPublicData();

    try {
      if (mode === 'webhook') {
        const data = await callWebhook(getWebhookUrl(), {
          action: 'public_reschedule_booking',
          bookingId: id,
          confirmationCode: code,
          visitDate,
          timeSlotStart,
          lang
        });
        if (data.booking) {
          setBookings(prev => prev.map(b => (b.id === id ? { ...b, ...data.booking } : b)));
          setPublicBookings(prev => prev.map(b => (b.id === id ? { ...b, visitDate: data.booking.visitDate, timeSlotStart: data.booking.timeSlotStart, timeSlotEnd: data.booking.timeSlotEnd } : b)));
        }
        if (isPostHogConfigured) {
          posthog.capture('public_booking_rescheduled', { data_mode: mode });
          posthog.logger.info('public booking rescheduled', { data_mode: mode });
        }
        return { ok: true, booking: data.booking, message: data.message };
      }

      if (mode === 'local') {
        const booking = bookings.find((b) => b.id === id && String(b.confirmationCode || '').trim() === code);
        if (!booking) return { ok: false, error: msg('Reservasi tidak ditemukan atau kode konfirmasi tidak sesuai.', 'Booking not found or confirmation code does not match.') };
        const workflow = configRef.current.approvalWorkflow;
        if (!workflow?.publicSelfServiceEnabled || !workflow.publicRescheduleEnabled) {
          return { ok: false, error: msg('Perubahan jadwal publik tidak diaktifkan.', 'Public rescheduling is not enabled.') };
        }
        if (booking.status !== 'pending' && booking.status !== 'approved') {
          return { ok: false, error: msg('Reservasi ini tidak dapat diubah jadwalnya melalui layanan mandiri.', 'This booking cannot be rescheduled through self-service.') };
        }
        const bookingsExcluding = bookings.filter(b => b.id !== id);
        const slots = generateTimeSlots(visitDate, configRef.current, bookingsExcluding, new Date(), { actor: 'public' });
        const slot = slots.find(s => s.start === timeSlotStart);
        if (!slot) return { ok: false, error: msg('Slot waktu yang dipilih tidak tersedia pada tanggal tersebut.', 'The selected time slot is not available on that date.') };
        if (!slot.isAvailable) return { ok: false, error: slot.reason || msg('Slot waktu yang dipilih tidak tersedia.', 'The selected time slot is not available.') };

        const visitorCount = Number(booking.visitorCount) || 1;
        const policies = normalizeOperationPolicies(configRef.current.operationPolicies);
        const blockedSlotApplied = slot.overridesApplied?.blockedSlot === true;
        const maxPerSlot = Number(configRef.current.maxVisitorsPerSlot) || 10;
        const maxPerDay = Number(configRef.current.maxVisitorsPerDay) || 25;
        const slotUsed = Number(slot.currentBookedVisitors) || 0;
        const dayUsed = bookingsExcluding
          .filter(b => b.visitDate === visitDate && isActiveBookingStatus(b.status))
          .reduce((sum, b) => sum + (Number(b.visitorCount) || 0), 0);

        const slotCapAllowed = (slotUsed + visitorCount <= maxPerSlot) || (blockedSlotApplied && policies.blockedSlotOverride.enforceSlotCapacity === false);
        if (!slotCapAllowed) return { ok: false, error: msg(`Sisa kapasitas slot ini hanya ${Math.max(0, maxPerSlot - slotUsed)} orang.`, `Only ${Math.max(0, maxPerSlot - slotUsed)} spots remain in this slot.`) };
        const dayCapAllowed = (dayUsed + visitorCount <= maxPerDay) || (blockedSlotApplied && policies.blockedSlotOverride.enforceDailyCapacity === false);
        if (!dayCapAllowed) return { ok: false, error: msg('Kapasitas harian pada tanggal tersebut sudah terpenuhi.', 'Daily capacity for that date is full.') };

        const updated: Booking = { ...booking, visitDate, timeSlotStart: slot.start, timeSlotEnd: slot.end };
        setBookings(prev => prev.map(b => (b.id === id ? updated : b)));
        setPublicBookings(prev => prev.map(b => (b.id === id ? { ...b, visitDate, timeSlotStart: slot.start, timeSlotEnd: slot.end } : b)));
        if (isPostHogConfigured) {
          posthog.capture('public_booking_rescheduled', { data_mode: mode });
          posthog.logger.info('public booking rescheduled', { data_mode: mode });
        }
        return { ok: true, booking: updated as any, message: msg('Jadwal reservasi berhasil diperbarui.', 'Booking schedule updated successfully.') };
      }

      return { ok: false, error: msg('Layanan mandiri publik belum tersedia di mode ini.', 'Public self-service is not available in this mode.') };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : msg('Gagal mengubah jadwal reservasi.', 'Failed to reschedule booking.') };
    }
  };

  return { lookupPublicBooking, publicCancelBooking, publicRescheduleBooking };
}
