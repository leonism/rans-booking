import { useEffect, useRef, useState } from 'react';
import type { Booking, BookingStatus, SubmitBookingResult } from '@/src/types/booking';
import { todayString } from '@/src/utils/date';

export type CalendarViewMode = 'month' | 'week' | 'agenda';

interface UseCalendarTabArgs {
  bookings: Booking[];
  onUpdateBookingStatus?: (id: string, status: BookingStatus, adminNotes?: string, skipNotification?: boolean) => Promise<boolean>;
  onUpdateBookingSchedule?: (id: string, visitDate: string, timeSlotStart: string, skipNotification?: boolean) => Promise<SubmitBookingResult>;
}

export function useCalendarTab({ bookings, onUpdateBookingStatus, onUpdateBookingSchedule }: UseCalendarTabArgs) {
  const [viewMode, setViewMode] = useState<CalendarViewMode>('month');
  const [calYear, setCalYear] = useState<number>(new Date().getFullYear());
  const [calMonth, setCalMonth] = useState<number>(new Date().getMonth());
  const [monthDirection, setMonthDirection] = useState<'next' | 'prev'>('next');
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string | null>(() => todayString());
  const [detailBookingId, setDetailBookingId] = useState<string | null>(null);
  const [declineTarget, setDeclineTarget] = useState<Booking | null>(null);
  const [editTarget, setEditTarget] = useState<Booking | null>(null);
  const [cancelTargetId, setCancelTargetId] = useState<string | null>(null);
  const [noShowTargetId, setNoShowTargetId] = useState<string | null>(null);
  const [completeTargetId, setCompleteTargetId] = useState<string | null>(null);
  const [pendingBookingId, setPendingBookingId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<BookingStatus | null>(null);
  const [actionError, setActionError] = useState<string>('');
  const [undoAction, setUndoAction] = useState<{ id: number; message: string; run: () => Promise<void> } | null>(null);
  const pendingBookingIdRef = useRef<string | null>(null);
  const undoActionRef = useRef<{ id: number; message: string; run: () => Promise<void> } | null>(null);
  const queuedUndoRef = useRef<(() => Promise<void>) | null>(null);
  const undoQueuedConsumedRef = useRef(false);
  const onUpdateBookingStatusRef = useRef(onUpdateBookingStatus);
  const onUpdateBookingScheduleRef = useRef(onUpdateBookingSchedule);
  const detailRef = useRef<HTMLDivElement | null>(null);
  const headingRef = useRef<HTMLDivElement | null>(null);
  const didMountDetailScroll = useRef(false);

  onUpdateBookingStatusRef.current = onUpdateBookingStatus;
  onUpdateBookingScheduleRef.current = onUpdateBookingSchedule;

  const selectedBookingDetail = detailBookingId ? bookings.find((b) => b.id === detailBookingId) ?? null : null;

  const dismissUndoAction = () => { undoActionRef.current = null; setUndoAction(null); };
  const showUndoAction = (message: string, run: () => Promise<void>) => {
    const next = { id: Date.now(), message, run };
    undoActionRef.current = next; setUndoAction(next);
  };
  const bookingLabel = (booking: Booking | undefined, fallbackId: string) => booking?.visitorName || fallbackId;

  const runStatusUpdate = async (id: string, status: BookingStatus, adminNotes?: string, skipNotification?: boolean) => {
    const updateStatus = onUpdateBookingStatusRef.current;
    if (!updateStatus || pendingBookingIdRef.current) {
      if (!updateStatus) setActionError('Aksi status tidak tersedia. Muat ulang halaman dan coba lagi.');
      return false;
    }
    setActionError('');
    pendingBookingIdRef.current = id; setPendingBookingId(id); setPendingAction(status);
    let ok = false;
    try { ok = await updateStatus(id, status, adminNotes, skipNotification); }
    finally { pendingBookingIdRef.current = null; setPendingBookingId(null); setPendingAction(null); }
    if (!ok) setActionError('Status reservasi gagal diperbarui. Periksa koneksi atau pesan galat, lalu coba lagi.');
    const queuedUndo = queuedUndoRef.current;
    if (queuedUndo) { queuedUndoRef.current = null; undoQueuedConsumedRef.current = true; void queuedUndo(); }
    return ok;
  };

  const runStatusUpdateWithUndo = async (
    id: string, status: BookingStatus, adminNotes: string | undefined,
    undoMessage: string, previousStatus: BookingStatus, previousAdminNotes?: string
  ) => {
    const restoreNotes = previousAdminNotes ?? '';
    showUndoAction(undoMessage, async () => { await runStatusUpdate(id, previousStatus, restoreNotes, true); });
    undoQueuedConsumedRef.current = false;
    const ok = await runStatusUpdate(id, status, adminNotes);
    if (!ok) { queuedUndoRef.current = null; undoQueuedConsumedRef.current = false; dismissUndoAction(); }
    else if (undoQueuedConsumedRef.current) { undoQueuedConsumedRef.current = false; undoActionRef.current = null; setUndoAction(null); }
    return ok;
  };

  const handleApprove = (id: string) => {
    const booking = bookings.find((b) => b.id === id);
    void runStatusUpdateWithUndo(id, 'approved', undefined, `Reservasi ${bookingLabel(booking, id)} disetujui.`, 'pending', booking?.adminNotes);
  };
  const handleComplete = (id: string) => { setCompleteTargetId(id); };
  const handleCancel = (id: string) => { setCancelTargetId(id); };
  const handleMarkNoShow = (id: string) => { setNoShowTargetId(id); };
  const handleDeclineConfirm = (reason: string) => {
    const target = declineTarget; setDeclineTarget(null);
    if (target) void runStatusUpdateWithUndo(target.id, 'declined', reason, `Reservasi ${bookingLabel(target, target.id)} ditolak.`, 'pending', target.adminNotes);
  };
  const handleUndoAction = async () => {
    const action = undoActionRef.current;
    if (!action) return;
    if (pendingBookingIdRef.current) { queuedUndoRef.current = action.run; dismissUndoAction(); return; }
    dismissUndoAction();
    try { await action.run(); } catch { setActionError('Gagal mengurungkan aksi. Coba lagi.'); }
  };
  const handleSaveSchedule = async (visitDate: string, timeSlotStart: string) => {
    const updateSchedule = onUpdateBookingScheduleRef.current;
    if (!editTarget || !updateSchedule) return { ok: false, error: 'Tidak dapat memperbarui jadwal.' };
    const booking = bookings.find((b) => b.id === editTarget.id) || editTarget;
    showUndoAction(`Jadwal reservasi ${bookingLabel(booking, editTarget.id)} diperbarui.`, async () => {
      const restore = await updateSchedule(editTarget.id, booking.visitDate, booking.timeSlotStart, true);
      if (!restore.ok) setActionError(restore.error || 'Gagal mengurungkan perubahan jadwal.');
    });
    const result = await updateSchedule(editTarget.id, visitDate, timeSlotStart);
    if (!result.ok) { dismissUndoAction(); return { ok: false, error: result.error || 'Gagal memperbarui jadwal reservasi.' }; }
    setActionError('');
    const queuedUndo = queuedUndoRef.current;
    if (queuedUndo) { queuedUndoRef.current = null; undoQueuedConsumedRef.current = true; void queuedUndo(); }
    if (undoQueuedConsumedRef.current) { undoQueuedConsumedRef.current = false; undoActionRef.current = null; setUndoAction(null); }
    return { ok: true };
  };

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia('(max-width: 767px)').matches) return;
    const el = headingRef.current;
    if (!el) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const id = window.requestAnimationFrame(() => { el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' }); });
    return () => window.cancelAnimationFrame(id);
  }, []);

  const handlePrevMonth = () => {
    setMonthDirection('prev');
    if (calMonth === 0) { setCalMonth(11); setCalYear(calYear - 1); } else { setCalMonth(calMonth - 1); }
  };
  const handleNextMonth = () => {
    setMonthDirection('next');
    if (calMonth === 11) { setCalMonth(0); setCalYear(calYear + 1); } else { setCalMonth(calMonth + 1); }
  };
  const handleToday = () => {
    const now = new Date();
    const nextMonth = now.getMonth(); const nextYear = now.getFullYear();
    setMonthDirection(nextMonth === calMonth && nextYear === calYear ? 'next' : nextMonth + nextYear * 12 < calMonth + calYear * 12 ? 'prev' : 'next');
    setCalYear(nextYear); setCalMonth(nextMonth); setSelectedCalendarDate(todayString());
  };
  const shiftSelectedDate = (days: number) => {
    const base = selectedCalendarDate || todayString();
    const d = new Date(`${base}T00:00:00`);
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    setSelectedCalendarDate(`${y}-${m}-${day}`);
    setCalYear(y); setCalMonth(Number(m) - 1);
  };

  useEffect(() => {
    if (!selectedCalendarDate) return;
    if (!didMountDetailScroll.current) { didMountDetailScroll.current = true; return; }
    if (typeof window === 'undefined' || !window.matchMedia('(max-width: 1023px)').matches) return;
    const el = detailRef.current;
    if (!el) return;
    const id = window.requestAnimationFrame(() => { el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); });
    return () => window.cancelAnimationFrame(id);
  }, [selectedCalendarDate]);

  return {
    viewMode, setViewMode, calYear, calMonth, monthDirection, selectedCalendarDate, setSelectedCalendarDate,
    detailBookingId, setDetailBookingId, selectedBookingDetail,
    declineTarget, setDeclineTarget, editTarget, setEditTarget,
    cancelTargetId, setCancelTargetId, noShowTargetId, setNoShowTargetId, completeTargetId, setCompleteTargetId,
    pendingBookingId, pendingAction, actionError, undoAction,
    headingRef, detailRef,
    handlePrevMonth, handleNextMonth, handleToday, shiftSelectedDate,
    handleApprove, handleComplete, handleCancel, handleMarkNoShow, handleDeclineConfirm,
    handleUndoAction, handleSaveSchedule, dismissUndoAction, runStatusUpdateWithUndo, bookingLabel
  };
}
