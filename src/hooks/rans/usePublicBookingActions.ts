import type { MutableRefObject } from 'react';
import type { Booking, DataMode, SystemConfig } from '../../types/booking';
import { callWebhook, fetchJson, isAuthError } from '../../utils/apiClient';
import { normalizeBooking } from '../../utils/bookingTransforms';
import { generateTimeSlots, isActiveBookingStatus, normalizeOperationPolicies } from '../../data/mockDatabase';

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
  const lookupPublicBooking = async (
    bookingId: string,
    confirmationCode: string
  ): Promise<{ ok: boolean; booking?: PublicManagedBooking; permissions?: PublicBookingPermissions; error?: string }> => {
    const id = String(bookingId || '').trim();
    const code = String(confirmationCode || '').trim();
    if (!id || !code) return { ok: false, error: 'ID reservasi dan kode konfirmasi wajib diisi.' };

    let mode = dataMode;
    if (!mode) mode = await loadPublicData();

    try {
      if (mode === 'webhook') {
        const data = await callWebhook(getWebhookUrl(), {
          action: 'lookup_public_booking',
          bookingId: id,
          confirmationCode: code
        });
        return { ok: true, booking: data.booking, permissions: data.permissions };
      }

      if (mode === 'local') {
        const booking = bookings.find((b) => b.id === id && String(b.confirmationCode || '').trim() === code);
        if (!booking) return { ok: false, error: 'Reservasi tidak ditemukan atau kode konfirmasi tidak sesuai.' };
        const workflow = configRef.current.approvalWorkflow;
        if (!workflow?.publicSelfServiceEnabled) return { ok: false, error: 'Layanan mandiri publik tidak tersedia.' };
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

      return { ok: false, error: 'Layanan mandiri publik belum tersedia di mode ini.' };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : 'Gagal mencari reservasi.' };
    }
  };

  const publicCancelBooking = async (
    bookingId: string,
    confirmationCode: string,
    reason?: string
  ): Promise<{ ok: boolean; booking?: PublicManagedBooking; error?: string; message?: string }> => {
    const id = String(bookingId || '').trim();
    const code = String(confirmationCode || '').trim();
    if (!id || !code) return { ok: false, error: 'ID reservasi dan kode konfirmasi wajib diisi.' };

    let mode = dataMode;
    if (!mode) mode = await loadPublicData();

    try {
      if (mode === 'webhook') {
        const data = await callWebhook(getWebhookUrl(), {
          action: 'public_cancel_booking',
          bookingId: id,
          confirmationCode: code,
          reason: reason || ''
        });
        if (data.booking) {
          const updated = normalizeBooking({ ...data.booking, confirmationCode: code });
          setBookings(prev => prev.map(b => (b.id === id ? { ...b, ...updated, status: updated.status } : b)));
          setPublicBookings(prev => prev.map(b => (b.id === id ? { ...b, status: updated.status } : b)));
        }
        return { ok: true, booking: data.booking, message: data.message };
      }

      if (mode === 'local') {
        const booking = bookings.find((b) => b.id === id && String(b.confirmationCode || '').trim() === code);
        if (!booking) return { ok: false, error: 'Reservasi tidak ditemukan atau kode konfirmasi tidak sesuai.' };
        const workflow = configRef.current.approvalWorkflow;
        if (!workflow?.publicSelfServiceEnabled || !workflow.publicCancelEnabled) {
          return { ok: false, error: 'Pembatalan publik tidak diaktifkan.' };
        }
        if (booking.status === 'cancelled') return { ok: true, booking: booking as any, message: 'Reservasi sudah dibatalkan.' };
        if (booking.status !== 'pending' && !(booking.status === 'approved' && workflow.allowCancelApproved !== false)) {
          return { ok: false, error: 'Reservasi ini tidak dapat dibatalkan melalui layanan mandiri.' };
        }
        const updated: Booking = { ...booking, status: 'cancelled', adminNotes: reason?.trim() ? reason.trim() : booking.adminNotes };
        setBookings(prev => prev.map(b => (b.id === id ? updated : b)));
        setPublicBookings(prev => prev.map(b => (b.id === id ? { ...b, status: 'cancelled' } : b)));
        return { ok: true, booking: updated as any, message: 'Reservasi berhasil dibatalkan.' };
      }

      return { ok: false, error: 'Layanan mandiri publik belum tersedia di mode ini.' };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : 'Gagal membatalkan reservasi.' };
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
    if (!id || !code) return { ok: false, error: 'ID reservasi dan kode konfirmasi wajib diisi.' };

    let mode = dataMode;
    if (!mode) mode = await loadPublicData();

    try {
      if (mode === 'webhook') {
        const data = await callWebhook(getWebhookUrl(), {
          action: 'public_reschedule_booking',
          bookingId: id,
          confirmationCode: code,
          visitDate,
          timeSlotStart
        });
        if (data.booking) {
          setBookings(prev => prev.map(b => (b.id === id ? { ...b, ...data.booking } : b)));
          setPublicBookings(prev => prev.map(b => (b.id === id ? { ...b, visitDate: data.booking.visitDate, timeSlotStart: data.booking.timeSlotStart, timeSlotEnd: data.booking.timeSlotEnd } : b)));
        }
        return { ok: true, booking: data.booking, message: data.message };
      }

      if (mode === 'local') {
        const booking = bookings.find((b) => b.id === id && String(b.confirmationCode || '').trim() === code);
        if (!booking) return { ok: false, error: 'Reservasi tidak ditemukan atau kode konfirmasi tidak sesuai.' };
        const workflow = configRef.current.approvalWorkflow;
        if (!workflow?.publicSelfServiceEnabled || !workflow.publicRescheduleEnabled) {
          return { ok: false, error: 'Perubahan jadwal publik tidak diaktifkan.' };
        }
        if (booking.status !== 'pending' && booking.status !== 'approved') {
          return { ok: false, error: 'Reservasi ini tidak dapat diubah jadwalnya melalui layanan mandiri.' };
        }
        const bookingsExcluding = bookings.filter(b => b.id !== id);
        const slots = generateTimeSlots(visitDate, configRef.current, bookingsExcluding, new Date(), { actor: 'public' });
        const slot = slots.find(s => s.start === timeSlotStart);
        if (!slot) return { ok: false, error: 'Slot waktu yang dipilih tidak tersedia pada tanggal tersebut.' };
        if (!slot.isAvailable) return { ok: false, error: slot.reason || 'Slot waktu yang dipilih tidak tersedia.' };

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
        if (!slotCapAllowed) return { ok: false, error: `Sisa kapasitas slot ini hanya ${Math.max(0, maxPerSlot - slotUsed)} orang.` };
        const dayCapAllowed = (dayUsed + visitorCount <= maxPerDay) || (blockedSlotApplied && policies.blockedSlotOverride.enforceDailyCapacity === false);
        if (!dayCapAllowed) return { ok: false, error: 'Kapasitas harian pada tanggal tersebut sudah terpenuhi.' };

        const updated: Booking = { ...booking, visitDate, timeSlotStart: slot.start, timeSlotEnd: slot.end };
        setBookings(prev => prev.map(b => (b.id === id ? updated : b)));
        setPublicBookings(prev => prev.map(b => (b.id === id ? { ...b, visitDate, timeSlotStart: slot.start, timeSlotEnd: slot.end } : b)));
        return { ok: true, booking: updated as any, message: 'Jadwal reservasi berhasil diperbarui.' };
      }

      return { ok: false, error: 'Layanan mandiri publik belum tersedia di mode ini.' };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : 'Gagal mengubah jadwal reservasi.' };
    }
  };

  return { lookupPublicBooking, publicCancelBooking, publicRescheduleBooking };
}
