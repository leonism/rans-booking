import { useEffect, useMemo, useRef, useState } from 'react';
import type { Booking, BookingStatus, SubmitBookingResult, SystemConfig } from '@/src/types/booking';
import type { BookingSortId } from '@/src/components/admin/bookings/BookingToolbar';
import {
  BOOKINGS_PAGE_SIZE,
  bookingLabel,
  filterAndSortBookings,
  getBookingsViewSummary,
  isVisitEndOverdue
} from '@/src/components/admin/bookings/bookingsViewHelpers';

export { BOOKINGS_PAGE_SIZE };
export type { BookingSortId };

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
  onUpdateBookingSchedule
}: UseBookingsViewArgs) {
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const [declineTarget, setDeclineTarget] = useState<Booking | null>(null);
  const [editTarget, setEditTarget] = useState<Booking | null>(null);
  const [noShowTargetId, setNoShowTargetId] = useState<string | null>(null);
  const [cancelTargetId, setCancelTargetId] = useState<string | null>(null);
  const [completeTargetId, setCompleteTargetId] = useState<string | null>(null);
  const [undoAction, setUndoAction] = useState<{ id: number; message: string; run: () => Promise<void>; commit?: () => Promise<void> } | null>(null);
  const [pendingBookingId, setPendingBookingId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<BookingStatus | null>(null);
  const [actionError, setActionError] = useState<string>('');
  const pendingBookingIdRef = useRef<string | null>(null);
  const undoActionRef = useRef<{ id: number; message: string; run: () => Promise<void>; commit?: () => Promise<void> } | null>(null);
  const queuedUndoRef = useRef<(() => Promise<void>) | null>(null);
  const undoQueuedConsumedRef = useRef(false);
  const onUpdateBookingStatusRef = useRef(onUpdateBookingStatus);
  const onUpdateBookingScheduleRef = useRef(onUpdateBookingSchedule);
  const [page, setPage] = useState(1);
  const [capacityOpen, setCapacityOpen] = useState(true);
  const listTopRef = useRef<HTMLDivElement | null>(null);

  onUpdateBookingStatusRef.current = onUpdateBookingStatus;
  onUpdateBookingScheduleRef.current = onUpdateBookingSchedule;

  const selectedBookingDetail = selectedBookingId ? bookings.find((b) => b.id === selectedBookingId) ?? null : null;

  const { statusCounts, filteredBookings } = useMemo(
    () => filterAndSortBookings(bookings, searchQuery, statusFilter, sortBy),
    [bookings, searchQuery, statusFilter, sortBy]
  );

  const totalPages = Math.max(1, Math.ceil(filteredBookings.length / BOOKINGS_PAGE_SIZE));

  useEffect(() => { setPage(1); }, [searchQuery, statusFilter, sortBy]);
  useEffect(() => { if (page > totalPages) setPage(totalPages); }, [page, totalPages]);

  const pagedBookings = useMemo(() => {
    const start = (page - 1) * BOOKINGS_PAGE_SIZE;
    return filteredBookings.slice(start, start + BOOKINGS_PAGE_SIZE);
  }, [filteredBookings, page]);

  const summary = useMemo(() => getBookingsViewSummary(config, bookings), [config, bookings]);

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

  const dismissUndoAction = () => {
    undoActionRef.current = null;
    setUndoAction(null);
    if (!pendingBookingIdRef.current) {
      setPendingBookingId(null);
      setPendingAction(null);
    }
  };
  const showUndoAction = (message: string, run: () => Promise<void>, commit?: () => Promise<void>) => {
    const next = { id: Date.now(), message, run, commit };
    undoActionRef.current = next;
    setUndoAction(next);
  };

  const commitUndoAction = async () => {
    const action = undoActionRef.current;
    if (!action) return;
    // Clear first to avoid re-entry from timer/dismiss races.
    undoActionRef.current = null;
    setUndoAction(null);
    if (action.commit) {
      try { await action.commit(); } catch { setActionError('Gagal menyelesaikan aksi. Coba lagi.'); }
    }
  };

  const runStatusUpdateWithUndo = async (
    id: string, status: BookingStatus, adminNotes: string | undefined,
    undoMessage: string, previousStatus: BookingStatus, previousAdminNotes?: string
  ) => {
    // If another delayed action is pending, finalize it before queuing a new one.
    if (undoActionRef.current?.commit && !pendingBookingIdRef.current) {
      await commitUndoAction();
    }
    if (pendingBookingIdRef.current) return false;
    setActionError('');
    // Mark as queued so the same booking can't be actioned twice during undo window.
    setPendingBookingId(id);
    setPendingAction(status);

    let committed = false;
    const restoreNotes = previousAdminNotes ?? '';
    const commit = async () => {
      committed = true;
      await runStatusUpdate(id, status, adminNotes);
    };
    const cancelOrRevert = async () => {
      if (committed || pendingBookingIdRef.current === id) {
        // Already committed/in-flight: revert via API (skip notification to avoid extra email).
        await runStatusUpdate(id, previousStatus, restoreNotes, true);
        return;
      }
      // Not yet committed: just cancel, no API/email.
    };

    // Delay API/email until undo window finalizes (timer/close = commit, urungkan = cancel).
    showUndoAction(undoMessage, cancelOrRevert, commit);
    return true;
  };

  const handleApprove = (id: string) => {
    const booking = bookings.find((b) => b.id === id);
    void runStatusUpdateWithUndo(id, 'approved', undefined, `Reservasi ${bookingLabel(booking, id)} akan disetujui.`, 'pending', booking?.adminNotes);
  };

  const completeBooking = async (id: string) => {
    const booking = bookings.find((b) => b.id === id);
    await runStatusUpdateWithUndo(id, 'completed', undefined, `Reservasi ${bookingLabel(booking, id)} akan ditandai selesai.`, 'approved', booking?.adminNotes);
  };

  const handleComplete = (id: string) => {
    if (pendingBookingId) return;
    const booking = bookings.find((b) => b.id === id);
    if (booking?.status === 'approved' && !isVisitEndOverdue(booking)) { setSelectedBookingId(null); setCompleteTargetId(id); return; }
    void completeBooking(id);
  };

  const handleConfirmComplete = () => { const id = completeTargetId; setCompleteTargetId(null); if (id) void completeBooking(id); };
  const handleUndoAction = async () => {
    const action = undoActionRef.current;
    if (!action) return;
    // If an API commit is in flight, queue the cancel/revert once it finishes.
    if (pendingBookingIdRef.current) { queuedUndoRef.current = action.run; dismissUndoAction(); return; }
    dismissUndoAction();
    try { await action.run(); } catch { setActionError('Gagal mengurungkan aksi. Coba lagi.'); }
  };
  const handleMarkNoShow = (id: string) => { if (pendingBookingId) return; setSelectedBookingId(null); setNoShowTargetId(id); };
  const handleCancel = (id: string) => { if (pendingBookingId) return; setSelectedBookingId(null); setCancelTargetId(id); };

  const handleConfirmNoShow = () => {
    const id = noShowTargetId; setNoShowTargetId(null); if (!id) return;
    const booking = bookings.find((b) => b.id === id);
    void runStatusUpdateWithUndo(id, 'no_show', 'Pengunjung tidak hadir (ditandai oleh admin)', `Reservasi ${bookingLabel(booking, id)} akan ditandai tidak hadir.`, 'approved', booking?.adminNotes);
  };

  const handleConfirmCancel = () => {
    const id = cancelTargetId; setCancelTargetId(null); if (!id) return;
    const booking = bookings.find((b) => b.id === id);
    void runStatusUpdateWithUndo(id, 'cancelled', 'Dibatalkan oleh pengurus (pengunjung tidak dapat hadir)', `Reservasi ${bookingLabel(booking, id)} akan dibatalkan.`, 'approved', booking?.adminNotes);
  };

  const handleConfirmDecline = (reason: string) => {
    const target = declineTarget; setDeclineTarget(null); if (!target) return;
    void runStatusUpdateWithUndo(target.id, 'declined', reason, `Reservasi ${bookingLabel(target, target.id)} akan ditolak.`, 'pending', target.adminNotes);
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
      if (!restore.ok) setActionError(restore.error || 'Gagal mengurungkan perubahan jadwal.');
    });
    const result = await updateSchedule(editTarget.id, visitDate, timeSlotStart);
    if (!result.ok) { queuedUndoRef.current = null; dismissUndoAction(); return { ok: false, error: result.error || 'Gagal memperbarui jadwal reservasi.' }; }
    setActionError('');
    const queuedUndo = queuedUndoRef.current;
    if (queuedUndo) { queuedUndoRef.current = null; undoQueuedConsumedRef.current = true; void queuedUndo(); }
    if (undoQueuedConsumedRef.current) { undoQueuedConsumedRef.current = false; undoActionRef.current = null; setUndoAction(null); }
    return { ok: true };
  };

  const openDetail = (booking: Booking) => setSelectedBookingId(booking.id);

  const pendingPageScrollRef = useRef(false);
  const handlePageChange = (nextPage: number) => {
    if (nextPage === page) return;
    pendingPageScrollRef.current = true;
    setPage(nextPage);
  };
  useEffect(() => {
    if (!pendingPageScrollRef.current) return;
    pendingPageScrollRef.current = false;
    const el = listTopRef.current;
    if (!el) return;
    const reduceMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }, [page]);

  const openDecline = (booking: Booking | null) => { if (booking) setSelectedBookingId(null); setDeclineTarget(booking); };
  const openEdit = (booking: Booking | null) => { if (booking) setSelectedBookingId(null); setEditTarget(booking); };

  return {
    selectedBookingDetail, setSelectedBookingId,
    declineTarget, setDeclineTarget: openDecline, editTarget, setEditTarget: openEdit,
    noShowTargetId, setNoShowTargetId, cancelTargetId, setCancelTargetId, completeTargetId, setCompleteTargetId,
    undoAction, dismissUndoAction, handleUndoAction, commitUndoAction,
    pendingBookingId, pendingAction, actionError,
    page, totalPages, listTopRef, capacityOpen, setCapacityOpen,
    statusCounts, filteredBookings, pagedBookings,
    ...summary,
    handleApprove, handleComplete, handleConfirmComplete,
    handleMarkNoShow, handleCancel, handleConfirmNoShow, handleConfirmCancel,
    handleConfirmDecline, handleSaveSchedule, handlePageChange, openDetail
  };
}

export type BookingsView = ReturnType<typeof useBookingsView>;
