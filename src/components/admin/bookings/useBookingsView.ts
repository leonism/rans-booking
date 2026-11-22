import { useEffect, useMemo, useRef, useState } from 'react';
import type { Booking, BookingStatus, SubmitBookingResult, SystemConfig } from '../../../types/booking';
import { getDailyCapacity, normalizeTimeSlotBlockers } from '../../../data/mockDatabase';
import { todayString } from '../../../utils/date';
import { STATUS_FILTER_OPTIONS } from '../constants';
import type { BookingSortId } from './BookingToolbar';

export const BOOKINGS_PAGE_SIZE = 10;

interface UseBookingsViewArgs {
  config: SystemConfig;
  bookings: Booking[];
  searchQuery: string;
  statusFilter: string;
  sortBy: BookingSortId;
  onUpdateBookingStatus: (id: string, status: BookingStatus, adminNotes?: string) => Promise<boolean>;
  onUpdateBookingSchedule: (id: string, visitDate: string, timeSlotStart: string) => Promise<SubmitBookingResult>;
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
  const [pendingBookingId, setPendingBookingId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<BookingStatus | null>(null);
  const [actionError, setActionError] = useState<string>('');
  const [page, setPage] = useState(1);
  const [capacityOpen, setCapacityOpen] = useState(true);
  const listTopRef = useRef<HTMLDivElement | null>(null);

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

  const runStatusUpdate = async (id: string, status: BookingStatus, adminNotes?: string) => {
    if (pendingBookingId) return;
    setActionError('');
    setPendingBookingId(id);
    setPendingAction(status);
    let ok = false;
    try {
      ok = await onUpdateBookingStatus(id, status, adminNotes);
    } finally {
      setPendingBookingId(null);
      setPendingAction(null);
    }
    if (!ok) {
      setActionError('Status reservasi gagal diperbarui. Periksa koneksi atau pesan galat, lalu coba lagi.');
    }
  };

  const handleApprove = (id: string) => {
    void runStatusUpdate(id, 'approved');
  };

  const handleComplete = (id: string) => {
    void runStatusUpdate(id, 'completed');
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
    if (id) void runStatusUpdate(id, 'no_show', 'Pengunjung tidak hadir (ditandai oleh admin)');
  };

  const handleConfirmCancel = () => {
    const id = cancelTargetId;
    setCancelTargetId(null);
    if (id) void runStatusUpdate(id, 'cancelled', 'Dibatalkan oleh pengurus (pengunjung tidak dapat hadir)');
  };

  const handleConfirmDecline = (reason: string) => {
    const target = declineTarget;
    setDeclineTarget(null);
    if (target) {
      void runStatusUpdate(target.id, 'declined', reason);
    }
  };

  const handleSaveSchedule = async (visitDate: string, timeSlotStart: string) => {
    if (!editTarget) return { ok: false, error: 'Reservasi tidak ditemukan.' };
    const result = await onUpdateBookingSchedule(editTarget.id, visitDate, timeSlotStart);
    if (!result.ok) {
      return { ok: false, error: result.error || 'Gagal memperbarui jadwal reservasi.' };
    }
    setActionError('');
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
      ? `${blockers[0].label} ${blockers[0].startTime}–${blockers[0].endTime} WIB.`
      : `Waktu blokir: ${blockers.map((b) => `${b.label} ${b.startTime}–${b.endTime}`).join(', ')} WIB.`;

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
  const nextTodayBooking = [...todayBookings].sort((a, b) => (a.timeSlotStart || '').localeCompare(b.timeSlotStart || ''))[0];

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
    nextTodayBooking,
    blockerSummary,
    handleApprove,
    handleComplete,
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
