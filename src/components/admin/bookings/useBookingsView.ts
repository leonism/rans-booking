import { useEffect, useMemo, useRef, useState } from 'react';
import type { Booking, BookingStatus, SubmitBookingResult, SystemConfig } from '@/src/types/booking';
import { getDailyCapacity, normalizeTimeSlotBlockers } from '@/src/data/mockDatabase';
import { combineDateTime, todayString, normalizeTimezone } from '@/src/utils/date';
import { STATUS_FILTER_OPTIONS } from '@/src/components/admin/constants';
import type { BookingSortId } from '@/src/components/admin/bookings/BookingToolbar';

export const BOOKINGS_PAGE_SIZE = 10;

interface UseBookingsViewArgs {
  config: SystemConfig;
  bookings: Booking[];
  searchQuery: string;
  statusFilter: string;
  sortBy: BookingSortId;
  onUpdateBookingStatus: (id: string, status: BookingStatus, adminNotes?: string, skipNotification?: boolean) => Promise<boolean>;
  onUpdateBookingSchedule: (id: string, visitDate: string, timeSlotStart: string, skipNotification?: boolean) => Promise<SubmitBookingResult>;
  onSyncBookingCalendar?: (id: string) => Promise<{ ok: boolean; message?: string; booking?: Booking }>;
}

/**
 * Owns the Bookings tab's local UI state and derived data: filtering, sorting,
 * pagination, action feedback, and the today/upcoming capacity summaries.
 */
export function useBookingsView({
  config,
  bookings,
  searchQuery,
  statusFilter,
  sortBy,
  onUpdateBookingStatus,
  onUpdateBookingSchedule,
  onSyncBookingCalendar
}: UseBookingsViewArgs) {
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const [declineTarget, setDeclineTarget] = useState<Booking | null>(null);
  const [editTarget, setEditTarget] = useState<Booking | null>(null);
  const [noShowTargetId, setNoShowTargetId] = useState<string | null>(null);
  const [cancelTargetId, setCancelTargetId] = useState<string | null>(null);
  const [completeTargetId, setCompleteTargetId] = useState<string | null>(null);
  const [undoAction, setUndoAction] = useState<{ id: number; message: string; run: () => Promise<void> } | null>(null);
  const [pendingBookingId, setPendingBookingId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<BookingStatus | null>(null);
  const [actionError, setActionError] = useState<string>('');
  const pendingBookingIdRef = useRef<string | null>(null);
  const undoActionRef = useRef<{ id: number; message: string; run: () => Promise<void> } | null>(null);
  const queuedUndoRef = useRef<(() => Promise<void>) | null>(null);
  const undoQueuedConsumedRef = useRef(false);
  const onUpdateBookingStatusRef = useRef(onUpdateBookingStatus);
  const onUpdateBookingScheduleRef = useRef(onUpdateBookingSchedule);
  const [page, setPage] = useState(1);
  const [capacityOpen, setCapacityOpen] = useState(true);
  const listTopRef = useRef<HTMLDivElement | null>(null);

  onUpdateBookingStatusRef.current = onUpdateBookingStatus;
  onUpdateBookingScheduleRef.current = onUpdateBookingSchedule;

  const selectedBookingDetail = selectedBookingId
    ? bookings.find((b) => b.id === selectedBookingId) ?? null
    : null;

  const todayStr = todayString();
  const todayCapacity = getDailyCapacity(todayStr, config, bookings);
  const todayBookings = bookings.filter((b) => b.visitDate === todayStr && b.status === 'approved');
  const todayPendingBookings = bookings.filter((b) => b.visitDate === todayStr && b.status === 'pending');
  const todayVisitors = todayCapacity.totalVisitors;

  // Upcoming confirmed visits for dashboard-01 activity column
  const upcomingApprovedBookings = bookings
    .filter((b) => b.status === 'approved' && (b.visitDate || '') >= todayStr)
    .sort((a, b) => (a.visitDate || '').localeCompare(b.visitDate || '') || (a.timeSlotStart || '').localeCompare(b.timeSlotStart || ''))
    .slice(0, 5);

  // Search matches across all statuses; counts drive the status tabs.
  const q = searchQuery.toLowerCase();
  const searchMatched = useMemo(
    () =>
      bookings.filter((b) => {
        return (
          (b.visitorName || '').toLowerCase().includes(q) ||
          (b.email || '').toLowerCase().includes(q) ||
          (b.whatsapp || '').includes(searchQuery) ||
          (b.id || '').toLowerCase().includes(q)
        );
      }),
    [bookings, q, searchQuery]
  );

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: searchMatched.length };
    STATUS_FILTER_OPTIONS.forEach((opt) => {
      if (opt.id === 'all') return;
      counts[opt.id] = searchMatched.filter((b) => b.status === opt.id).length;
    });
    return counts;
  }, [searchMatched]);

  const filteredBookings = useMemo(() => {
    const base =
      statusFilter === 'all' ? searchMatched : searchMatched.filter((b) => b.status === statusFilter);
    const sorted = [...base];
    sorted.sort((a, b) => {
      if (sortBy === 'visit_asc') {
        const da = `${a.visitDate || ''} ${a.timeSlotStart || ''}`;
        const db = `${b.visitDate || ''} ${b.timeSlotStart || ''}`;
        return da.localeCompare(db);
      }
      if (sortBy === 'visit_desc') {
        const da = `${a.visitDate || ''} ${a.timeSlotStart || ''}`;
        const db = `${b.visitDate || ''} ${b.timeSlotStart || ''}`;
        return db.localeCompare(da);
      }
      // created_desc
      const ca = a.createdAt || '';
      const cb = b.createdAt || '';
      if (ca !== cb) return cb.localeCompare(ca);
      return (b.id || '').localeCompare(a.id || '');
    });
    return sorted;
  }, [searchMatched, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredBookings.length / BOOKINGS_PAGE_SIZE));

  useEffect(() => {
    setPage(1);
  }, [searchQuery, statusFilter, sortBy]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const pagedBookings = useMemo(() => {
    const start = (page - 1) * BOOKINGS_PAGE_SIZE;
    return filteredBookings.slice(start, start + BOOKINGS_PAGE_SIZE);
  }, [filteredBookings, page]);

  const runStatusUpdate = async (id: string, status: BookingStatus, adminNotes?: string, skipNotification?: boolean) => {
    if (pendingBookingIdRef.current) return false;
    const updateStatus = onUpdateBookingStatusRef.current;
    if (!updateStatus) {
      setActionError('Aksi status tidak tersedia. Muat ulang halaman dan coba lagi.');
      return false;
    }
    setActionError('');
    pendingBookingIdRef.current = id;
    setPendingBookingId(id);
    setPendingAction(status);
    let ok = false;
    try {
      ok = await updateStatus(id, status, adminNotes, skipNotification);
    } finally {
      pendingBookingIdRef.current = null;
      setPendingBookingId(null);
      setPendingAction(null);
    }
    if (!ok) {
      setActionError('Status reservasi gagal diperbarui. Periksa koneksi atau pesan galat, lalu coba lagi.');
    }
    const queuedUndo = queuedUndoRef.current;
    if (queuedUndo) {
      queuedUndoRef.current = null;
      undoQueuedConsumedRef.current = true;
      void queuedUndo();
    }
    return ok;
  };

  const handleApprove = (id: string) => {
    const booking = bookings.find((b) => b.id === id);
    void runStatusUpdateWithUndo(
      id,
      'approved',
      undefined,
      `Reservasi ${bookingLabel(booking, id)} disetujui.`,
      'pending',
      booking?.adminNotes
    );
  };

  const isVisitEndOverdue = (booking: Booking) => {
    const end = combineDateTime(booking.visitDate || '', booking.timeSlotEnd || '');
    if (Number.isNaN(end.getTime())) return true;
    return Date.now() >= end.getTime();
  };

  const dismissUndoAction = () => {
    undoActionRef.current = null;
    setUndoAction(null);
  };

  const showUndoAction = (message: string, run: () => Promise<void>) => {
    const next = { id: Date.now(), message, run };
    undoActionRef.current = next;
    setUndoAction(next);
  };

  const bookingLabel = (booking: Booking | undefined, fallbackId: string) =>
    booking?.visitorName || fallbackId;

  const runStatusUpdateWithUndo = async (
    id: string,
    status: BookingStatus,
    adminNotes: string | undefined,
    undoMessage: string,
    previousStatus: BookingStatus,
    previousAdminNotes?: string
  ) => {
    const restoreNotes = previousAdminNotes ?? '';
    const undoRun = async () => {
      await runStatusUpdate(id, previousStatus, restoreNotes, true);
    };
    showUndoAction(undoMessage, undoRun);
    undoQueuedConsumedRef.current = false;
    const ok = await runStatusUpdate(id, status, adminNotes);
    if (!ok) {
      queuedUndoRef.current = null;
      undoQueuedConsumedRef.current = false;
      dismissUndoAction();
    } else {
      if (undoQueuedConsumedRef.current) {
        undoQueuedConsumedRef.current = false;
        undoActionRef.current = null;
        setUndoAction(null);
      } else {
        const next = { id: Date.now(), message: undoMessage, run: undoRun };
        undoActionRef.current = next;
        setUndoAction(next);
      }
    }
    return ok;
  };

  const completeBooking = async (id: string) => {
    const booking = bookings.find((b) => b.id === id);
    await runStatusUpdateWithUndo(
      id,
      'completed',
      undefined,
      `Reservasi ${bookingLabel(booking, id)} ditandai selesai.`,
      'approved',
      booking?.adminNotes
    );
  };

  const handleComplete = (id: string) => {
    if (pendingBookingId) return;
    const booking = bookings.find((b) => b.id === id);
    if (booking?.status === 'approved' && !isVisitEndOverdue(booking)) {
      setCompleteTargetId(id);
      return;
    }
    void completeBooking(id);
  };

  const handleConfirmComplete = () => {
    const id = completeTargetId;
    setCompleteTargetId(null);
    if (id) void completeBooking(id);
  };

  const handleUndoAction = async () => {
    const action = undoActionRef.current;
    if (!action) return;
    if (pendingBookingIdRef.current) {
      queuedUndoRef.current = action.run;
      dismissUndoAction();
      return;
    }
    dismissUndoAction();
    try {
      await action.run();
    } catch {
      setActionError('Gagal mengurungkan aksi. Coba lagi.');
    }
  };

  const handleMarkNoShow = (id: string) => {
    if (pendingBookingId) return;
    setNoShowTargetId(id);
  };

  const handleCancel = (id: string) => {
    if (pendingBookingId) return;
    setCancelTargetId(id);
  };

  const handleConfirmNoShow = () => {
    const id = noShowTargetId;
    setNoShowTargetId(null);
    if (!id) return;
    const booking = bookings.find((b) => b.id === id);
    void runStatusUpdateWithUndo(
      id,
      'no_show',
      'Pengunjung tidak hadir (ditandai oleh admin)',
      `Reservasi ${bookingLabel(booking, id)} ditandai tidak hadir.`,
      'approved',
      booking?.adminNotes
    );
  };

  const handleConfirmCancel = () => {
    const id = cancelTargetId;
    setCancelTargetId(null);
    if (!id) return;
    const booking = bookings.find((b) => b.id === id);
    void runStatusUpdateWithUndo(
      id,
      'cancelled',
      'Dibatalkan oleh pengurus (pengunjung tidak dapat hadir)',
      `Reservasi ${bookingLabel(booking, id)} dibatalkan.`,
      'approved',
      booking?.adminNotes
    );
  };

  const handleConfirmDecline = (reason: string) => {
    const target = declineTarget;
    setDeclineTarget(null);
    if (!target) return;
    void runStatusUpdateWithUndo(
      target.id,
      'declined',
      reason,
      `Reservasi ${bookingLabel(target, target.id)} ditolak.`,
      'pending',
      target.adminNotes
    );
  };

  const handleSaveSchedule = async (visitDate: string, timeSlotStart: string) => {
    if (!editTarget) return { ok: false, error: 'Reservasi tidak ditemukan.' };
    const updateSchedule = onUpdateBookingScheduleRef.current;
    if (!updateSchedule) return { ok: false, error: 'Aksi ubah jadwal tidak tersedia.' };
    const booking = bookings.find((b) => b.id === editTarget.id) || editTarget;
    const previousDate = booking.visitDate;
    const previousStart = booking.timeSlotStart;
    showUndoAction(`Jadwal reservasi ${bookingLabel(booking, editTarget.id)} diperbarui.`, async () => {
      const restore = await updateSchedule(editTarget.id, previousDate, previousStart, true);
      if (!restore.ok) {
        setActionError(restore.error || 'Gagal mengurungkan perubahan jadwal.');
      }
    });
    const result = await updateSchedule(editTarget.id, visitDate, timeSlotStart);
    if (!result.ok) {
      queuedUndoRef.current = null;
      dismissUndoAction();
      return { ok: false, error: result.error || 'Gagal memperbarui jadwal reservasi.' };
    }
    setActionError('');
    const queuedUndo = queuedUndoRef.current;
    if (queuedUndo) {
      queuedUndoRef.current = null;
      undoQueuedConsumedRef.current = true;
      void queuedUndo();
    }
    if (undoQueuedConsumedRef.current) {
      undoQueuedConsumedRef.current = false;
      undoActionRef.current = null;
      setUndoAction(null);
    } else {
      const nextUndo = {
        id: Date.now(),
        message: `Jadwal reservasi ${bookingLabel(booking, editTarget.id)} diperbarui.`,
        run: async () => {
          const restore = await updateSchedule(editTarget.id, previousDate, previousStart, true);
          if (!restore.ok) {
            setActionError(restore.error || 'Gagal mengurungkan perubahan jadwal.');
          }
        },
      };
      undoActionRef.current = nextUndo;
      setUndoAction(nextUndo);
    }
    return { ok: true };
  };

  const openDetail = (booking: Booking) => setSelectedBookingId(booking.id);

  // Paging swaps the rows below the viewport's bottom edge, so pull the list back
  // into view instead of leaving the reader parked on the pagination footer.
  const pendingPageScrollRef = useRef(false);

  const handlePageChange = (nextPage: number) => {
    if (nextPage === page) return;
    pendingPageScrollRef.current = true;
    setPage(nextPage);
  };

  // Runs after the new page has rendered (and the list has resized), so the
  // scroll target is measured against the final layout.
  useEffect(() => {
    if (!pendingPageScrollRef.current) return;
    pendingPageScrollRef.current = false;
    const el = listTopRef.current;
    if (!el) return;
    const reduceMotion =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }, [page]);


  const blockers = useMemo(
    () => normalizeTimeSlotBlockers(config.timeSlotBlockers, config.breakStartTime, config.breakEndTime),
    [config.timeSlotBlockers, config.breakStartTime, config.breakEndTime]
  );
  const blockerSummary =
    blockers.length === 0
      ? 'Tanpa waktu blokir terjadwal.'
      : blockers.length === 1
      ? `${blockers[0].label} ${blockers[0].startTime}–${blockers[0].endTime} ${normalizeTimezone(config.timezone)}.`
      : `Waktu blokir: ${blockers.map((b) => `${b.label} ${b.startTime}–${b.endTime}`).join(', ')} ${normalizeTimezone(config.timezone)}.`;

  const maxVisitorsToday = Number(config.maxVisitorsPerDay) || 25;
  const todayUsedPercent = maxVisitorsToday > 0 ? Math.min(100, Math.round((todayVisitors / maxVisitorsToday) * 100)) : 0;
  const todayRemaining = Math.max(0, maxVisitorsToday - todayVisitors);
  const todayCapacityTone =
    todayCapacity.status === 'closed'
      ? { label: 'Tutup', chip: 'bg-slate-100 text-slate-600 ring-slate-200/70', bar: 'bg-slate-400', panel: 'bg-slate-50/80 ring-slate-200/70' }
      : todayCapacity.status === 'full'
      ? { label: 'Penuh', chip: 'bg-red-50 text-red-700 ring-red-200/70', bar: 'bg-red-500', panel: 'bg-red-50/60 ring-red-100/80' }
      : todayCapacity.status === 'moderate'
      ? { label: 'Hampir Penuh', chip: 'bg-amber-50 text-amber-700 ring-amber-200/70', bar: 'bg-amber-500', panel: 'bg-amber-50/50 ring-amber-100/70' }
      : { label: 'Tersedia', chip: 'bg-emerald-50 text-emerald-700 ring-emerald-200/70', bar: 'bg-emerald-500', panel: 'bg-emerald-50/40 ring-emerald-100/70' };
  const sortedTodayBookings = [...todayBookings].sort((a, b) =>
    (a.timeSlotStart || '').localeCompare(b.timeSlotStart || '') || (a.timeSlotEnd || '').localeCompare(b.timeSlotEnd || '')
  );
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const toMinutes = (hhmm?: string) => {
    const [h, m] = String(hhmm || '').split(':').map((v) => Number(v));
    if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
    return h * 60 + m;
  };
  const currentTodayBooking = sortedTodayBookings.find((b) => {
    const start = toMinutes(b.timeSlotStart);
    const end = toMinutes(b.timeSlotEnd);
    if (start == null || end == null) return false;
    return nowMinutes >= start && nowMinutes < end;
  });
  const nextTodayBooking = sortedTodayBookings.find((b) => {
    if (currentTodayBooking && b.id === currentTodayBooking.id) return false;
    const start = toMinutes(b.timeSlotStart);
    if (start == null) return false;
    return start > nowMinutes;
  });

  return {
    selectedBookingDetail,
    setSelectedBookingId,
    declineTarget,
    setDeclineTarget,
    editTarget,
    setEditTarget,
    noShowTargetId,
    setNoShowTargetId,
    cancelTargetId,
    setCancelTargetId,
    completeTargetId,
    setCompleteTargetId,
    undoAction,
    dismissUndoAction,
    handleUndoAction,
    pendingBookingId,
    pendingAction,
    actionError,
    page,
    totalPages,
    listTopRef,
    capacityOpen,
    setCapacityOpen,
    statusCounts,
    filteredBookings,
    pagedBookings,
    upcomingApprovedBookings,
    todayBookings,
    todayPendingBookings,
    todayVisitors,
    maxVisitorsToday,
    todayUsedPercent,
    todayRemaining,
    todayCapacityTone,
    currentTodayBooking,
    nextTodayBooking,
    blockerSummary,
    handleApprove,
    handleComplete,
    handleConfirmComplete,
    handleMarkNoShow,
    handleCancel,
    handleConfirmNoShow,
    handleConfirmCancel,
    handleConfirmDecline,
    handleSaveSchedule,
    handlePageChange,
    openDetail
  };
}

export type BookingsView = ReturnType<typeof useBookingsView>;
export type { BookingSortId };
