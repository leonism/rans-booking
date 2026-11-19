import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ChevronDown, Sparkles } from 'lucide-react';
import type { Booking, BookingStatus, SubmitBookingResult, SystemConfig } from '../../../types/booking';
import { normalizeTimeSlotBlockers } from '../../../data/mockDatabase';
import { todayString } from '../../../utils/date';
import { Pagination } from '../../ui/Pagination';
import { Skeleton } from '../../ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../ui/tooltip';
import { STATUS_FILTER_OPTIONS } from '../constants';
import { BookingToolbar } from './BookingToolbar';
import type { BookingSortId } from './BookingToolbar';
import { BookingTable } from './BookingTable';
import { BookingMobileCards } from './BookingMobileCards';
import { UpcomingVisitsPanel } from './UpcomingVisitsPanel';
import { BookingDetailModal } from './modals/BookingDetailModal';
import { DeclineBookingModal } from './modals/DeclineBookingModal';
import { EditBookingScheduleModal } from './modals/EditBookingScheduleModal';

interface BookingsTabProps {
  config: SystemConfig;
  bookings: Booking[];
  isLoading?: boolean;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  sortBy: BookingSortId;
  onSortByChange: (value: BookingSortId) => void;
  onUpdateBookingStatus: (id: string, status: BookingStatus, adminNotes?: string) => Promise<boolean>;
  onUpdateBookingSchedule: (id: string, visitDate: string, timeSlotStart: string) => Promise<SubmitBookingResult>;
  onOpenCalendar: () => void;
}

const PAGE_SIZE = 10;

export const BookingsTab: React.FC<BookingsTabProps> = ({
  config,
  bookings,
  isLoading = false,
  searchQuery,
  onSearchQueryChange,
  statusFilter,
  onStatusFilterChange,
  sortBy,
  onSortByChange,
  onUpdateBookingStatus,
  onUpdateBookingSchedule,
  onOpenCalendar
}) => {
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const [declineTarget, setDeclineTarget] = useState<Booking | null>(null);
  const [editTarget, setEditTarget] = useState<Booking | null>(null);
  const [pendingBookingId, setPendingBookingId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<BookingStatus | null>(null);
  const [actionError, setActionError] = useState<string>('');
  const [page, setPage] = useState(1);
  const listTopRef = useRef<HTMLDivElement | null>(null);
  const [capacityOpen, setCapacityOpen] = useState(true);
  const capacityMobileId = useId();
  const capacityDesktopId = useId();

  const selectedBookingDetail = selectedBookingId
    ? bookings.find(b => b.id === selectedBookingId) ?? null
    : null;

  const todayStr = todayString();
  const todayBookings = bookings.filter(b => b.visitDate === todayStr && b.status === 'approved');
  const todayVisitors = todayBookings.reduce((sum, b) => sum + (Number(b.visitorCount) || 0), 0);
  const todayPendingBookings = bookings.filter(b => b.visitDate === todayStr && b.status === 'pending');

  // Upcoming confirmed visits for dashboard-01 activity column
  const upcomingApprovedBookings = bookings
    .filter(b => b.status === 'approved' && (b.visitDate || '') >= todayStr)
    .sort((a, b) => (a.visitDate || '').localeCompare(b.visitDate || '') || (a.timeSlotStart || '').localeCompare(b.timeSlotStart || ''))
    .slice(0, 5);

  // Search matches across all statuses; counts drive the status tabs.
  const q = searchQuery.toLowerCase();
  const searchMatched = useMemo(
    () =>
      bookings.filter(b => {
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
    STATUS_FILTER_OPTIONS.forEach(opt => {
      if (opt.id === 'all') return;
      counts[opt.id] = searchMatched.filter(b => b.status === opt.id).length;
    });
    return counts;
  }, [searchMatched]);

  const filteredBookings = useMemo(() => {
    const base =
      statusFilter === 'all' ? searchMatched : searchMatched.filter(b => b.status === statusFilter);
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

  const totalPages = Math.max(1, Math.ceil(filteredBookings.length / PAGE_SIZE));

  useEffect(() => {
    setPage(1);
  }, [searchQuery, statusFilter, sortBy]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const pagedBookings = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredBookings.slice(start, start + PAGE_SIZE);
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

  const handleCancel = (id: string) => {
    if (typeof window !== 'undefined') {
      const confirmed = window.confirm('Batalkan kunjungan ini? Slot akan tersedia kembali.');
      if (!confirmed) return;
    }
    void runStatusUpdate(id, 'cancelled', 'Dibatalkan oleh pengurus (pengunjung tidak dapat hadir)');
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
    todayVisitors >= maxVisitorsToday
      ? { label: 'Penuh', chip: 'bg-red-50 text-red-700 ring-red-200/70', bar: 'bg-red-500', panel: 'bg-red-50/60 ring-red-100/80' }
      : todayVisitors >= maxVisitorsToday * 0.7
      ? { label: 'Hampir Penuh', chip: 'bg-amber-50 text-amber-700 ring-amber-200/70', bar: 'bg-amber-500', panel: 'bg-amber-50/50 ring-amber-100/70' }
      : { label: 'Tersedia', chip: 'bg-emerald-50 text-emerald-700 ring-emerald-200/70', bar: 'bg-emerald-500', panel: 'bg-emerald-50/40 ring-emerald-100/70' };
  const nextTodayBooking = [...todayBookings].sort((a, b) => (a.timeSlotStart || '').localeCompare(b.timeSlotStart || ''))[0];

  const capacityCardContent = isLoading ? (
    <div className="space-y-3" aria-busy="true" aria-label="Memuat kapasitas hari ini">
      <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-100">
        <div className="flex items-end justify-between gap-2">
          <div className="space-y-2">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-7 w-28" />
          </div>
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
        <Skeleton className="mt-3 h-2 w-full rounded-full" />
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Skeleton className="h-14 rounded-xl" />
        <Skeleton className="h-14 rounded-xl" />
        <Skeleton className="h-14 rounded-xl" />
      </div>
      <Skeleton className="h-10 w-full rounded-xl" />
    </div>
  ) : (
    <div className="space-y-3">
      <div className={`rounded-xl p-3 ring-1 ${todayCapacityTone.panel}`}>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="block text-[11px] font-medium uppercase tracking-[0.04em] text-slate-500">Terisi Hari Ini</span>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="font-mono text-2xl font-semibold tabular-nums tracking-tight text-slate-900">{todayVisitors}</span>
              <span className="text-sm font-medium text-slate-500">/ {maxVisitorsToday} tamu</span>
            </div>
          </div>
          <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${todayCapacityTone.chip}`}>
            {todayCapacityTone.label}
          </span>
        </div>
        <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-white/70 ring-1 ring-inset ring-slate-200/60" role="progressbar" aria-valuemin={0} aria-valuemax={maxVisitorsToday} aria-valuenow={todayVisitors} aria-label="Keterisian kapasitas hari ini">
          <div className={`h-full rounded-full transition-[width] duration-300 ${todayCapacityTone.bar}`} style={{ width: `${todayUsedPercent}%` }} />
        </div>
        <p className="mt-1.5 text-xs text-slate-600">
          <span className="font-semibold text-slate-800">{todayRemaining}</span> tamu tersisa · {todayUsedPercent}% terisi
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-slate-50/80 p-2.5 ring-1 ring-slate-100">
          <span className="block text-[10px] font-medium uppercase tracking-[0.04em] text-slate-500">Disetujui</span>
          <span className="mt-0.5 block font-mono text-lg font-semibold tabular-nums text-slate-900">{todayBookings.length}</span>
          <span className="text-[11px] text-slate-500">reservasi</span>
        </div>
        <div className="rounded-xl bg-slate-50/80 p-2.5 ring-1 ring-slate-100">
          <span className="block text-[10px] font-medium uppercase tracking-[0.04em] text-slate-500">Menunggu</span>
          <span className={`mt-0.5 block font-mono text-lg font-semibold tabular-nums ${todayPendingBookings.length > 0 ? 'text-amber-700' : 'text-slate-900'}`}>{todayPendingBookings.length}</span>
          <span className="text-[11px] text-slate-500">reservasi</span>
        </div>
        <div className="rounded-xl bg-slate-50/80 p-2.5 ring-1 ring-slate-100">
          <span className="block text-[10px] font-medium uppercase tracking-[0.04em] text-slate-500">Sisa Kuota</span>
          <span className="mt-0.5 block font-mono text-lg font-semibold tabular-nums text-slate-900">{todayRemaining}</span>
          <span className="text-[11px] text-slate-500">tamu</span>
        </div>
      </div>

      <div className="space-y-1.5 rounded-xl bg-slate-50/60 p-3 ring-1 ring-slate-100">
        {nextTodayBooking ? (
          <p className="text-xs text-slate-700">
            <span className="font-medium text-slate-900">Kunjungan berikutnya hari ini:</span>{' '}
            <span className="font-mono">{nextTodayBooking.timeSlotStart || '—'}</span>
            {nextTodayBooking.visitorName ? (
              <>
                {' · '}
                <span className="rounded-full bg-brand-primary px-1.5 py-0.5 font-medium text-white">
                  {nextTodayBooking.visitorName}
                </span>
              </>
            ) : null}
          </p>
        ) : (
          <p className="text-xs text-slate-600">Belum ada kunjungan disetujui terjadwal hari ini.</p>
        )}
        <p className="text-[11px] leading-snug text-slate-500">{blockerSummary}</p>
      </div>
    </div>
  );

  return (
    <>
      <div className="space-y-4 sm:space-y-6">
        <section className="rounded-2xl border border-slate-200/90 bg-white xl:hidden">
          <div className="flex items-start gap-2 p-4 sm:p-5">
            {isLoading ? (
              <div className="min-w-0 flex-1 space-y-2" aria-busy="true" aria-label="Memuat kapasitas hari ini">
                <Skeleton className="h-4 w-32 sm:h-[15px] sm:w-36" />
                <Skeleton className="h-3 w-52 max-w-full" />
              </div>
            ) : (
              <div className="min-w-0 flex-1">
                <h2 className="font-jakarta text-sm font-bold leading-[1.2] tracking-[-0.015em] text-slate-900 sm:text-[15px] md:font-sans md:font-semibold md:leading-tight md:tracking-tight">Kapasitas Hari Ini</h2>
                <p className="mt-0.5 text-xs leading-snug text-slate-500">Ringkasan kuota kunjungan hari ini.</p>
              </div>
            )}
            <Tooltip placement="top">
              <TooltipTrigger>
                <button
                  type="button"
                  onClick={() => setCapacityOpen((v) => !v)}
                  aria-expanded={capacityOpen}
                  aria-controls={capacityMobileId}
                  aria-label={capacityOpen ? 'Sembunyikan Kapasitas Hari Ini' : 'Tampilkan Kapasitas Hari Ini'}
                  disabled={isLoading}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <ChevronDown className={`h-4 w-4 transition-transform ${capacityOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>
              </TooltipTrigger>
              <TooltipContent showArrow>{capacityOpen ? 'Sembunyikan bagian ini' : 'Tampilkan bagian ini'}</TooltipContent>
            </Tooltip>
          </div>
          {capacityOpen ? <div id={capacityMobileId} className="px-4 pb-4 sm:px-5 sm:pb-5">{capacityCardContent}</div> : null}
        </section>

        <div className="space-y-4 sm:space-y-5 lg:rounded-2xl lg:bg-white lg:p-6 lg:shadow-surface lg:ring-1 lg:ring-slate-200/70">
          <BookingToolbar
            searchQuery={searchQuery}
            onSearchQueryChange={onSearchQueryChange}
            statusFilter={statusFilter}
            onStatusFilterChange={onStatusFilterChange}
            sortBy={sortBy}
            onSortByChange={onSortByChange}
            statusCounts={statusCounts}
            isLoading={isLoading}
          />

          {actionError && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 px-3 py-2.5 text-sm font-medium text-red-800 ring-1 ring-red-200/70"
            >
              {actionError}
            </div>
          )}

          <div className="grid gap-4 xl:grid-cols-3 xl:gap-5">
            <section
              ref={listTopRef}
              className="flex scroll-mt-24 flex-col overflow-visible border-0 md:scroll-mt-28 lg:overflow-hidden lg:rounded-2xl lg:bg-slate-50/30 lg:ring-1 lg:ring-slate-200/70 xl:col-span-2"
            >
              <div className="hidden items-start justify-between gap-2 px-4 py-3 lg:flex lg:border-b lg:border-slate-200/70 lg:bg-white/70">
                {isLoading ? (
                  <div className="min-w-0 flex-1 space-y-2" aria-busy="true" aria-label="Memuat hasil reservasi">
                    <Skeleton className="h-4 w-32 sm:h-[15px] sm:w-36" />
                    <Skeleton className="h-3 w-72 max-w-full" />
                  </div>
                ) : (
                  <div className="min-w-0">
                    <h2 className="text-sm font-semibold text-slate-900 sm:text-[15px]">Hasil Reservasi</h2>
                    <p className="mt-0.5 text-xs leading-snug text-slate-500">
                      Daftar reservasi sesuai pencarian, filter, dan urutan yang dipilih.
                    </p>
                  </div>
                )}
              </div>

              <div>
                {isLoading ? (
                  <div className="space-y-3 lg:p-5" aria-busy="true" aria-label="Memuat data reservasi">
                    <Skeleton className="hidden h-4 w-36 lg:block" />
                    <div className="hidden space-y-2 lg:block">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="flex items-center gap-3 rounded-xl bg-slate-50/60 p-3 ring-1 ring-slate-100">
                          <Skeleton className="h-10 w-10 rounded-lg" />
                          <div className="flex-1 space-y-2">
                            <Skeleton className="h-3.5 w-40 max-w-full" />
                            <Skeleton className="h-3 w-56 max-w-full" />
                          </div>
                          <Skeleton className="h-6 w-20 rounded-full" />
                          <Skeleton className="h-8 w-24 rounded-lg" />
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:hidden">
                      {Array.from({ length: 3 }).map((_, i) => (
                        <div
                          key={i}
                          className="space-y-4 rounded-card border border-slate-200/80 bg-white p-[1.125rem]"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <Skeleton className="h-6 w-28 max-w-[45%] rounded-md" />
                            <div className="flex shrink-0 items-center gap-1.5">
                              <Skeleton className="h-6 w-24 rounded-full" />
                              <Skeleton className="h-10 w-10 rounded-full" />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Skeleton className="h-5 w-44 max-w-full" />
                            <Skeleton className="h-4 w-32 max-w-full" />
                          </div>
                          <Skeleton className="h-[4.75rem] w-full rounded-panel" />
                          <div className="flex gap-2">
                            <Skeleton className="h-11 flex-1 rounded-xl" />
                            <Skeleton className="h-11 flex-1 rounded-xl" />
                          </div>
                          <div className="space-y-2">
                            <Skeleton className="h-12 w-full rounded-xl" />
                            <div className="flex gap-2">
                              <Skeleton className="h-11 flex-1 rounded-xl" />
                              <Skeleton className="h-11 flex-1 rounded-xl" />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="hidden text-sm text-slate-500 lg:block">Memuat data reservasi…</p>
                  </div>
                ) : (
                  <>
                    <BookingTable
                      bookings={pagedBookings}
                      config={config}
                      pendingBookingId={pendingBookingId}
                      onApprove={handleApprove}
                      onComplete={handleComplete}
                      onCancel={handleCancel}
                      onDecline={setDeclineTarget}
                      onEdit={setEditTarget}
                      onDetail={openDetail}
                    />
                    <BookingMobileCards
                      bookings={pagedBookings}
                      config={config}
                      pendingBookingId={pendingBookingId}
                      pendingAction={pendingAction}
                      onApprove={handleApprove}
                      onComplete={handleComplete}
                      onCancel={handleCancel}
                      onDecline={setDeclineTarget}
                      onEdit={setEditTarget}
                      onDetail={openDetail}
                    />
                    {filteredBookings.length > 0 && (
                      <Pagination
                        page={page}
                        totalPages={totalPages}
                        onPageChange={handlePageChange}
                        totalItems={filteredBookings.length}
                        pageSize={PAGE_SIZE}
                      />
                    )}
                  </>
                )}
              </div>
            </section>

            {/* Right Column: Upcoming visits + capacity */}
            <div className="space-y-4 xl:col-span-1">
              <UpcomingVisitsPanel
                bookings={upcomingApprovedBookings}
                config={config}
                onOpenCalendar={onOpenCalendar}
                onDetail={openDetail}
                onApprove={handleApprove}
                onComplete={handleComplete}
                onCancel={handleCancel}
                onDecline={setDeclineTarget}
                onEdit={setEditTarget}
                pendingBookingId={pendingBookingId}
                pendingAction={pendingAction}
                isLoading={isLoading}
              />
              <section className="hidden rounded-2xl border border-slate-200/90 bg-white xl:block">
                <div className="flex items-start gap-2 p-4 sm:p-5">
                  {isLoading ? (
                    <div className="min-w-0 flex-1 space-y-2" aria-busy="true" aria-label="Memuat kapasitas hari ini">
                      <Skeleton className="h-4 w-32 sm:h-[15px] sm:w-36" />
                      <Skeleton className="h-3 w-52 max-w-full" />
                    </div>
                  ) : (
                    <div className="min-w-0 flex-1">
                      <h3 className="font-jakarta text-sm font-bold leading-[1.2] tracking-[-0.015em] text-slate-900 sm:text-[15px] md:font-sans md:font-semibold md:leading-tight md:tracking-tight">Kapasitas Hari Ini</h3>
                      <p className="mt-0.5 text-xs leading-snug text-slate-500">Ringkasan kuota kunjungan hari ini.</p>
                    </div>
                  )}
                  <Tooltip placement="top">
                    <TooltipTrigger>
                      <button
                        type="button"
                        onClick={() => setCapacityOpen((v) => !v)}
                        aria-expanded={capacityOpen}
                        aria-controls={capacityDesktopId}
                        aria-label={capacityOpen ? 'Sembunyikan Kapasitas Hari Ini' : 'Tampilkan Kapasitas Hari Ini'}
                        disabled={isLoading}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <ChevronDown className={`h-4 w-4 transition-transform ${capacityOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent showArrow>{capacityOpen ? 'Sembunyikan bagian ini' : 'Tampilkan bagian ini'}</TooltipContent>
                  </Tooltip>
                </div>
                {capacityOpen ? <div id={capacityDesktopId} className="px-4 pb-4 sm:px-5 sm:pb-5">{capacityCardContent}</div> : null}
              </section>
            </div>
          </div>
        </div>
      </div>

      {selectedBookingDetail && (
        <BookingDetailModal
          booking={selectedBookingDetail}
          config={config}
          isBusy={pendingBookingId === selectedBookingDetail.id}
          onApprove={handleApprove}
          onComplete={handleComplete}
          onCancel={handleCancel}
          onDecline={setDeclineTarget}
          onClose={() => setSelectedBookingId(null)}
        />
      )}

      {declineTarget && (
        <DeclineBookingModal
          booking={declineTarget}
          onCancel={() => setDeclineTarget(null)}
          onConfirm={handleConfirmDecline}
        />
      )}

      {editTarget && (
        <EditBookingScheduleModal
          booking={editTarget}
          config={config}
          bookings={bookings}
          onClose={() => setEditTarget(null)}
          onSave={handleSaveSchedule}
        />
      )}
    </>
  );
};
