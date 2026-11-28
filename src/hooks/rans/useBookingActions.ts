import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import type {
  AdminSession,
  Booking,
  BookingStatus,
  DataMode,
  NewBookingInput,
  SubmitBookingResult,
  SystemConfig
} from '@/src/types/booking';
import { ApiError, authHeader, callWebhook, fetchJson, isAuthError } from '@/src/utils/apiClient';
import { buildLocalBooking, normalizeBooking } from '@/src/utils/bookingTransforms';
import { generateTimeSlots, isActiveBookingStatus, normalizeOperationPolicies } from '@/src/data/mockDatabase';
import posthog, { isPostHogConfigured } from '@/src/lib/posthog';

interface UseBookingActionsArgs {
  bookings: Booking[];
  session: AdminSession | null;
  dataMode: DataMode | null;
  configRef: MutableRefObject<SystemConfig>;
  setBookings: Dispatch<SetStateAction<Booking[]>>;
  setPublicBookings: Dispatch<SetStateAction<Booking[]>>;
  setSyncError: Dispatch<SetStateAction<string>>;
  getWebhookUrl: () => string;
  loadPublicData: () => Promise<DataMode>;
  handleAuthFailure: () => void;
}

/**
 * Booking mutations: public submit, admin create, status and schedule changes.
 * Webhook and local API share the same optimistic-state contract.
 */
export function useBookingActions({
  bookings,
  session,
  dataMode,
  configRef,
  setBookings,
  setPublicBookings,
  setSyncError,
  getWebhookUrl,
  loadPublicData,
  handleAuthFailure
}: UseBookingActionsArgs) {
  const track = (event: string, properties: Record<string, string | number | boolean>) => {
    if (!isPostHogConfigured) return;
    posthog.capture(event, properties);
    posthog.logger.info('booking workflow completed', { event_name: event, ...properties });
  };

  const handleUpdateBookingStatus = async (
    id: string,
    status: BookingStatus,
    adminNotes?: string,
    skipNotification?: boolean
  ): Promise<boolean> => {
    const previous = bookings;
    const optimistic = bookings.map(b =>
      b.id === id ? { ...b, status, adminNotes: adminNotes ?? b.adminNotes } : b
    );
    setBookings(optimistic);
    setPublicBookings(prev =>
      prev.map(b => (b.id === id ? { ...b, status, adminNotes: adminNotes ?? b.adminNotes } : b))
    );

    if (!session) {
      setBookings(previous);
      return false;
    }

    try {
      if (session.mode === 'webhook') {
        const data = await callWebhook(getWebhookUrl(), {
          action: 'update_status',
          token: session.token,
          bookingId: id,
          status,
          adminNotes,
          ...(skipNotification ? { skipNotification: true } : {})
        });
        if (data.booking) {
          setBookings(prev =>
            prev.map(b => {
              if (b.id !== id) return b;
              const normalized = normalizeBooking(data.booking, b);
              return adminNotes !== undefined ? { ...normalized, adminNotes } : normalized;
            })
          );
        }
        track('booking_status_updated', {
          previous_status: bookings.find((booking) => booking.id === id)?.status || 'unknown',
          new_status: status,
          notification_skipped: Boolean(skipNotification),
          data_mode: session.mode
        });
        return true;
      }

      if (session.mode === 'api') {
        const data = await fetchJson(`/api/bookings/${encodeURIComponent(id)}/status`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', ...authHeader(session.token) },
          body: JSON.stringify({ status, adminNotes, ...(skipNotification ? { skipNotification: true } : {}) })
        });
        if (data.booking) {
          setBookings(prev =>
            prev.map(b => {
              if (b.id !== id) return b;
              const normalized = normalizeBooking(data.booking, b);
              return adminNotes !== undefined ? { ...normalized, adminNotes } : normalized;
            })
          );
        }
        track('booking_status_updated', {
          previous_status: bookings.find((booking) => booking.id === id)?.status || 'unknown',
          new_status: status,
          notification_skipped: Boolean(skipNotification),
          data_mode: session.mode
        });
        return true;
      }

      track('booking_status_updated', {
        previous_status: bookings.find((booking) => booking.id === id)?.status || 'unknown',
        new_status: status,
        notification_skipped: Boolean(skipNotification),
        data_mode: session.mode
      });
      return true;
    } catch (error) {
      setBookings(previous);
      if (isAuthError(error)) {
        handleAuthFailure();
      } else {
        setSyncError(error instanceof Error ? error.message : 'Gagal memperbarui status booking.');
      }
      return false;
    }
  };

  const handleUpdateBookingSchedule = async (
    id: string,
    visitDate: string,
    timeSlotStart: string,
    skipNotification?: boolean
  ): Promise<SubmitBookingResult> => {
    if (!session) {
      return { ok: false, error: 'Sesi admin tidak ditemukan. Silakan masuk kembali.' };
    }

    try {
      if (session.mode === 'webhook') {
        const data = await callWebhook(getWebhookUrl(), {
          action: 'update_booking_schedule',
          token: session.token,
          bookingId: id,
          visitDate,
          timeSlotStart,
          ...(skipNotification ? { skipNotification: true } : {})
        });
        if (data.booking) {
          const updated = normalizeBooking(data.booking);
          setBookings(prev => prev.map(b => (b.id === id ? normalizeBooking(data.booking, b) : b)));
          setPublicBookings(prev => prev.map(b => (b.id === id ? normalizeBooking(data.booking, b) : b)));
          track('booking_schedule_updated', {
            booking_status: updated.status,
            notification_skipped: Boolean(skipNotification),
            data_mode: session.mode
          });
          return { ok: true, booking: updated };
        }
        track('booking_schedule_updated', {
          notification_skipped: Boolean(skipNotification),
          data_mode: session.mode
        });
        return { ok: true };
      }

      if (session.mode === 'api') {
        const data = await fetchJson(`/api/bookings/${encodeURIComponent(id)}/schedule`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', ...authHeader(session.token) },
          body: JSON.stringify({ visitDate, timeSlotStart, ...(skipNotification ? { skipNotification: true } : {}) })
        });
        if (data.booking) {
          const updated = normalizeBooking(data.booking);
          setBookings(prev => prev.map(b => (b.id === id ? normalizeBooking(data.booking, b) : b)));
          setPublicBookings(prev => prev.map(b => (b.id === id ? normalizeBooking(data.booking, b) : b)));
          track('booking_schedule_updated', {
            booking_status: updated.status,
            notification_skipped: Boolean(skipNotification),
            data_mode: session.mode
          });
          return { ok: true, booking: updated };
        }
        track('booking_schedule_updated', {
          notification_skipped: Boolean(skipNotification),
          data_mode: session.mode
        });
        return { ok: true };
      }

      // Local mode: update in-browser state (admin context).
      const current = bookings.find(b => b.id === id);
      if (!current) return { ok: false, error: 'Reservasi tidak ditemukan.' };
      const currentConfig = configRef.current;
      const canEditPending = current.status === 'pending' && currentConfig.allowPendingScheduleEdit === true;
      const canEditApproved = current.status === 'approved' && currentConfig.allowApprovedScheduleEdit === true;
      if (!canEditPending && !canEditApproved) {
        if (current.status === 'pending') {
          return { ok: false, error: 'Pengubahan jadwal reservasi menunggu tidak diaktifkan.' };
        }
        if (current.status === 'approved') {
          return { ok: false, error: 'Pengubahan jadwal reservasi yang sudah disetujui tidak diaktifkan.' };
        }
        return { ok: false, error: 'Hanya reservasi berstatus Menunggu atau Disetujui yang dapat diubah jadwalnya.' };
      }
      const bookingsExcluding = bookings.filter(b => b.id !== id);
      const slots = generateTimeSlots(visitDate, currentConfig, bookingsExcluding, new Date(), { actor: 'admin' });
      const slot = slots.find(s => s.start === timeSlotStart);
      if (!slot) return { ok: false, error: 'Slot waktu yang dipilih tidak tersedia pada tanggal tersebut.' };
      if (!slot.isAvailable) return { ok: false, error: slot.reason || 'Slot waktu yang dipilih tidak tersedia.' };

      const visitorCount = Number(current.visitorCount) || 1;
      const policies = normalizeOperationPolicies(currentConfig.operationPolicies);
      const blockedSlotApplied = slot.overridesApplied?.blockedSlot === true;
      const maxPerSlot = Number(currentConfig.maxVisitorsPerSlot) || 10;
      const maxPerDay = Number(currentConfig.maxVisitorsPerDay) || 25;
      const slotUsed = Number(slot.currentBookedVisitors) || 0;
      const dayUsed = bookingsExcluding
        .filter(b => b.visitDate === visitDate && isActiveBookingStatus(b.status))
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
      if (!dayCapAllowed) {
        return { ok: false, error: 'Kapasitas harian pada tanggal tersebut sudah terpenuhi.' };
      }

      const updatedBooking: Booking = {
        ...current,
        visitDate,
        timeSlotStart: slot.start,
        timeSlotEnd: slot.end
      };
      setBookings(prev => prev.map(b => (b.id === id ? updatedBooking : b)));
      setPublicBookings(prev => prev.map(b => (b.id === id ? { ...b, visitDate, timeSlotStart: slot.start, timeSlotEnd: slot.end } : b)));
      track('booking_schedule_updated', {
        booking_status: updatedBooking.status,
        notification_skipped: Boolean(skipNotification),
        data_mode: session.mode
      });
      return { ok: true, booking: updatedBooking };
    } catch (error) {
      if (isAuthError(error)) {
        handleAuthFailure();
        return { ok: false, error: 'Sesi admin sudah berakhir. Silakan masuk kembali.' };
      }
      return {
        ok: false,
        error: error instanceof Error ? error.message : 'Gagal memperbarui jadwal reservasi.'
      };
    }
  };

  const handleSubmitBooking = async (data: NewBookingInput): Promise<SubmitBookingResult> => {
    let mode = dataMode;
    if (!mode) mode = await loadPublicData();

    const url = getWebhookUrl();

    try {
      let booking: Booking;

      if (mode === 'webhook') {
        const payload = buildLocalBooking(data, configRef.current);
        const response = await callWebhook(url, { action: 'create_booking', booking: payload }, 30000);
        booking = response.booking
          ? normalizeBooking(response.booking, payload)
          : payload;
      } else if (mode === 'api') {
        const response = await fetchJson('/api/bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        if (!response.booking) {
          throw new ApiError('Server tidak mengembalikan data reservasi.');
        }
        booking = normalizeBooking(response.booking);
      } else {
        booking = buildLocalBooking(data, configRef.current);
      }

      setPublicBookings(prev => [booking, ...prev.filter(b => b.id !== booking.id)]);
      if (session || mode === 'local') {
        setBookings(prev => [booking, ...prev.filter(b => b.id !== booking.id)]);
      }
      track('booking_submitted', {
        purpose: booking.purpose,
        visitor_count: booking.visitorCount,
        booking_status: booking.status,
        data_mode: mode
      });
      return { ok: true, booking };
    } catch (error) {
      return {
        ok: false,
        error: error instanceof Error
          ? error.message
          : 'Reservasi gagal dikirim. Silakan periksa koneksi Anda dan coba lagi.'
      };
    }
  };

  const handleAdminCreateBooking = async (data: NewBookingInput): Promise<SubmitBookingResult> => {
    if (!session) {
      return { ok: false, error: 'Sesi admin tidak ditemukan. Silakan masuk kembali.' };
    }

    const currentConfig = configRef.current;
    const mode = session.mode;
    const url = getWebhookUrl();

    try {
      let booking: Booking;

      if (mode === 'webhook') {
        const payload = buildLocalBooking(data, currentConfig);
        const response = await callWebhook(
          url,
          { action: 'admin_create_booking', token: session.token, booking: payload },
          30000
        );
        booking = response.booking ? normalizeBooking(response.booking, payload) : payload;
      } else if (mode === 'api') {
        const response = await fetchJson('/api/admin/bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...authHeader(session.token) },
          body: JSON.stringify(data)
        });
        if (!response.booking) {
          throw new ApiError('Server tidak mengembalikan data reservasi.');
        }
        booking = normalizeBooking(response.booking);
      } else {
        // Local mode: validate with admin context and operation policies.
        const visitDate = String(data.visitDate || '').trim();
        const timeSlotStart = String(data.timeSlotStart || '').trim();
        const visitorCount = Math.floor(Number(data.visitorCount) || 0);
        const slots = generateTimeSlots(visitDate, currentConfig, bookings, new Date(), { actor: 'admin' });
        const slot = slots.find((s) => s.start === timeSlotStart);
        if (!slot) return { ok: false, error: 'Slot waktu yang dipilih tidak tersedia pada tanggal tersebut.' };
        if (!slot.isAvailable) return { ok: false, error: slot.reason || 'Slot waktu yang dipilih tidak tersedia.' };

        const policies = normalizeOperationPolicies(currentConfig.operationPolicies);
        const blockedSlotApplied = slot.overridesApplied?.blockedSlot === true;
        const maxPerSlot = Number(currentConfig.maxVisitorsPerSlot) || 10;
        const maxPerDay = Number(currentConfig.maxVisitorsPerDay) || 25;
        const slotUsed = Number(slot.currentBookedVisitors) || 0;
        const dayUsed = bookings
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
        if (!dayCapAllowed) {
          return { ok: false, error: 'Kapasitas harian pada tanggal tersebut sudah terpenuhi.' };
        }

        booking = buildLocalBooking(data, currentConfig);
      }

      setPublicBookings((prev) => [booking, ...prev.filter((b) => b.id !== booking.id)]);
      setBookings((prev) => [booking, ...prev.filter((b) => b.id !== booking.id)]);
      track('admin_booking_created', {
        purpose: booking.purpose,
        visitor_count: booking.visitorCount,
        booking_status: booking.status,
        data_mode: session.mode
      });
      return { ok: true, booking };
    } catch (error) {
      if (isAuthError(error)) {
        handleAuthFailure();
        return { ok: false, error: 'Sesi admin sudah berakhir. Silakan masuk kembali.' };
      }
      return {
        ok: false,
        error: error instanceof Error ? error.message : 'Gagal menambahkan reservasi. Silakan coba lagi.'
      };
    }
  };

  const handleSyncBookingCalendar = async (
    id: string
  ): Promise<{ ok: boolean; message?: string; booking?: Booking }> => {
    if (!session) {
      return { ok: false, message: 'Sesi admin tidak ditemukan. Silakan masuk kembali.' };
    }

    try {
      if (session.mode === 'webhook') {
        const data = await callWebhook(getWebhookUrl(), {
          action: 'sync_booking_calendar',
          token: session.token,
          bookingId: id
        });
        if (data.booking) {
          const updated = normalizeBooking(data.booking);
          setBookings(prev => prev.map(b => (b.id === id ? normalizeBooking(data.booking, b) : b)));
          setPublicBookings(prev => prev.map(b => (b.id === id ? normalizeBooking(data.booking, b) : b)));
          track('booking_calendar_synced', { data_mode: session.mode, booking_status: updated.status });
          return { ok: true, booking: updated, message: data.message || 'Sinkronisasi kalender berhasil.' };
        }
        track('booking_calendar_synced', { data_mode: session.mode });
        return { ok: true, message: data.message || 'Sinkronisasi kalender berhasil.' };
      }

      if (session.mode === 'api') {
        return { ok: false, message: 'Sinkronisasi kalender otomatis saat ini tersedia di mode Google Apps Script webhook.' };
      }

      return { ok: false, message: 'Sinkronisasi kalender otomatis tidak tersedia di mode lokal browser.' };
    } catch (error) {
      if (isAuthError(error)) {
        handleAuthFailure();
        return { ok: false, message: 'Sesi admin sudah berakhir. Silakan masuk kembali.' };
      }
      return {
        ok: false,
        message: error instanceof Error ? error.message : 'Gagal menyinkronkan kalender.'
      };
    }
  };

  return {
    handleUpdateBookingStatus,
    handleUpdateBookingSchedule,
    handleSubmitBooking,
    handleAdminCreateBooking,
    handleSyncBookingCalendar
  };
}
