import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, CalendarRange, ListOrdered } from 'lucide-react';
import type { Booking, BookingStatus, DataMode, SubmitBookingResult, SystemConfig } from '@/src/types/booking';
import { todayString } from '@/src/utils/date';
import { Skeleton } from '@/src/components/ui/skeleton';
import { CalendarGrid } from '@/src/components/admin/calendar/CalendarGrid';
import { CalendarDayBookingsCard, CalendarDaySummaryCard } from '@/src/components/admin/calendar/CalendarDayDetail';
import { BookingDetailModal } from '@/src/components/admin/bookings/modals/BookingDetailModal';
import { DeclineBookingModal } from '@/src/components/admin/bookings/modals/DeclineBookingModal';
import { EditBookingScheduleModal } from '@/src/components/admin/bookings/modals/EditBookingScheduleModal';
import { ConfirmDialog } from '@/src/components/admin/shared/ConfirmDialog';
import { UndoToast } from '@/src/components/admin/shared/UndoToast';
import { CalendarWeekView } from '@/src/components/admin/calendar/CalendarWeekView';
import { CalendarAgendaView } from '@/src/components/admin/calendar/CalendarAgendaView';

type CalendarViewMode = 'month' | 'week' | 'agenda';

interface CalendarTabProps {
  config: SystemConfig;
  bookings: Booking[];
  isLoading?: boolean;
  onUpdateConfig?: (config: SystemConfig) => void | Promise<unknown>;
  onUpdateBookingStatus?: (id: string, status: BookingStatus, adminNotes?: string, skipNotification?: boolean) => Promise<boolean>;
  onUpdateBookingSchedule?: (id: string, visitDate: string, timeSlotStart: string, skipNotification?: boolean) => Promise<SubmitBookingResult>;
  onSyncBookingCalendar?: (id: string) => Promise<{ ok: boolean; message?: string; booking?: Booking }>;
  readOnly?: boolean;
  dataMode?: DataMode | null;
  lastSyncedAt?: number | null;
  syncError?: string;
}

const DATA_MODE_LABEL: Record<DataMode, string> = {
  webhook: 'Google Sheets / Apps Script',
  api: 'Server lokal',
  local: 'Mode lokal (browser)'
};

function getConnectionHealth(dataMode: DataMode | null | undefined, lastSyncedAt: number | null | undefined, syncError?: string): 'good' | 'warning' | 'bad' | null {
  if (dataMode !== 'webhook') return null;
  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
  const message = String(syncError || '').toLowerCase();
  const disconnectedPattern = /\b(timeout|timed out|melebihi batas waktu|gagal terhubung|tidak dapat terhubung|tidak dapat memuat data terbaru|tidak dapat dihubungi|network|offline|failed to fetch|load failed|fetch failed|econn|enotfound|etimedout|cors)\b/i;
  if (isOffline || disconnectedPattern.test(message)) return 'bad';
  if (message.trim()) return 'warning';
  if (!lastSyncedAt) return 'warning';
  return 'good';
}

const HEALTH_CLASS = {
  good: { outer: 'bg-emerald-500/30', inner: 'bg-emerald-500', label: 'Koneksi stabil' },
  warning: { outer: 'bg-amber-500/30', inner: 'bg-amber-500', label: 'Ada kendala koneksi' },
  bad: { outer: 'bg-red-500/30', inner: 'bg-red-500', label: 'Koneksi terputus' }
} as const;

export const CalendarTab: React.FC<CalendarTabProps> = ({
  config,
  bookings,
  isLoading = false,
  onUpdateConfig,
  onUpdateBookingStatus,
  onUpdateBookingSchedule,
  onSyncBookingCalendar,
  readOnly = false,
  dataMode = null,
  lastSyncedAt = null,
  syncError
}) => {
  const [viewMode, setViewMode] = useState<CalendarViewMode>('month');
  const [calYear, setCalYear] = useState<number>(new Date().getFullYear());
  const [calMonth, setCalMonth] = useState<number>(new Date().getMonth());
  // Which way the month is travelling, so the grid enters from the matching side.
  const [monthDirection, setMonthDirection] = useState<'next' | 'prev'>('next');
  // Today is pre-selected so the detail panel is useful on first paint (mobile especially).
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

  const selectedBookingDetail = detailBookingId
    ? bookings.find((b) => b.id === detailBookingId) ?? null
    : null;

  const dismissUndoAction = () => {
    undoActionRef.current = null;
    setUndoAction(null);
  };

  const showUndoAction = (message: string, run: () => Promise<void>) => {
    const next = { id: Date.now(), message, run };
    undoActionRef.current = next;
    setUndoAction(next);
  };

  const bookingLabel = (booking: Booking | undefined, fallbackId: string) => booking?.visitorName || fallbackId;

  const runStatusUpdate = async (id: string, status: BookingStatus, adminNotes?: string, skipNotification?: boolean) => {
    const updateStatus = onUpdateBookingStatusRef.current;
    if (!updateStatus || pendingBookingIdRef.current) {
      if (!updateStatus) setActionError('Aksi status tidak tersedia. Muat ulang halaman dan coba lagi.');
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

  const handleApprove = (id: string) => {
    const booking = bookings.find((b) => b.id === id);
    void runStatusUpdateWithUndo(id, 'approved', undefined, `Reservasi ${bookingLabel(booking, id)} disetujui.`, 'pending', booking?.adminNotes);
  };
  const handleComplete = (id: string) => { setCompleteTargetId(id); };
  const handleCancel = (id: string) => { setCancelTargetId(id); };
  const handleMarkNoShow = (id: string) => { setNoShowTargetId(id); };
  const handleDeclineConfirm = (reason: string) => {
    const target = declineTarget;
    setDeclineTarget(null);
    if (target) void runStatusUpdateWithUndo(target.id, 'declined', reason, `Reservasi ${bookingLabel(target, target.id)} ditolak.`, 'pending', target.adminNotes);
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
  const handleSaveSchedule = async (visitDate: string, timeSlotStart: string) => {
    const updateSchedule = onUpdateBookingScheduleRef.current;
    if (!editTarget || !updateSchedule) return { ok: false, error: 'Tidak dapat memperbarui jadwal.' };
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

  // On mobile, bring "Kalender & Kepadatan" into view when the tab opens.
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia('(max-width: 767px)').matches) return;
    const el = headingRef.current;
    if (!el) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const id = window.requestAnimationFrame(() => {
      el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  const handlePrevMonth = () => {
    setMonthDirection('prev');
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear(calYear - 1);
    } else {
      setCalMonth(calMonth - 1);
    }
  };

  const handleNextMonth = () => {
    setMonthDirection('next');
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear(calYear + 1);
    } else {
      setCalMonth(calMonth + 1);
    }
  };

  const handleToday = () => {
    const now = new Date();
    const nextMonth = now.getMonth();
    const nextYear = now.getFullYear();
    setMonthDirection(nextMonth === calMonth && nextYear === calYear ? 'next' : nextMonth + nextYear * 12 < calMonth + calYear * 12 ? 'prev' : 'next');
    setCalYear(nextYear);
    setCalMonth(nextMonth);
    setSelectedCalendarDate(todayString());
  };

  const shiftSelectedDate = (days: number) => {
    const base = selectedCalendarDate || todayString();
    const d = new Date(`${base}T00:00:00`);
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const next = `${y}-${m}-${day}`;
    setSelectedCalendarDate(next);
    setCalYear(y);
    setCalMonth(Number(m) - 1);
  };

  // On small screens the detail sits below the grid — bring it into view after a selection.
  // Skip the initial mount so opening the Kalender tab can land on "Kalender & Kepadatan" instead.
  useEffect(() => {
    if (!selectedCalendarDate) return;
    if (!didMountDetailScroll.current) {
      didMountDetailScroll.current = true;
      return;
    }
    if (typeof window === 'undefined' || !window.matchMedia('(max-width: 1023px)').matches) return;
    const el = detailRef.current;
    if (!el) return;
    const id = window.requestAnimationFrame(() => {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    return () => window.cancelAnimationFrame(id);
  }, [selectedCalendarDate]);

  const viewModes: { id: CalendarViewMode; label: string; icon: React.ElementType }[] = [
    { id: 'month', label: 'Bulan', icon: CalendarDays },
    { id: 'week', label: 'Minggu', icon: CalendarRange },
    { id: 'agenda', label: 'Agenda', icon: ListOrdered }
  ];

  return (
    <div className="space-y-3 sm:space-y-6">
      <div className="space-y-3 rounded-2xl border-0 bg-transparent px-0 pb-4 pt-0 shadow-none sm:space-y-4 sm:pb-5 md:border md:border-slate-200/90 md:bg-white md:p-6 md:shadow-surface">
        <div ref={headingRef} className="scroll-mt-4 flex flex-col gap-3 pb-2 sm:flex-row sm:items-start sm:justify-between sm:pb-4">
          <div>
            <h2 className="flex items-center gap-2 font-jakarta text-[20px] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900">
              <CalendarDays className="h-4 w-4 text-brand-dark" aria-hidden="true" />
              <span>Kalender & Kepadatan</span>
            </h2>
            <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[13px]">
              Pantau kepadatan harian, tanggal libur, dan rincian tamu terjadwal.
            </p>
            {(dataMode || lastSyncedAt) && (
              <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] leading-snug text-slate-500 sm:text-xs md:hidden">
                {dataMode ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 font-medium text-slate-700 ring-1 ring-slate-200/80 shadow-sm">
                    {(() => {
                      const health = getConnectionHealth(dataMode, lastSyncedAt, syncError);
                      return (
                        <span
                          className="relative flex h-2 w-2 shrink-0"
                          aria-hidden={health ? undefined : true}
                          role={health ? 'img' : undefined}
                          aria-label={health ? HEALTH_CLASS[health].label : undefined}
                          title={health ? HEALTH_CLASS[health].label : undefined}
                        >
                          <span className={`absolute inline-flex h-full w-full rounded-full ${health ? HEALTH_CLASS[health].outer : 'bg-brand-primary/30'}`} />
                          <span className={`relative inline-flex h-2 w-2 rounded-full ${health ? HEALTH_CLASS[health].inner : 'bg-brand-primary'}`} />
                        </span>
                      );
                    })()}
                    {DATA_MODE_LABEL[dataMode]}
                  </span>
                ) : null}
                {lastSyncedAt ? (
                  <span className="text-slate-500">
                    Sinkron {new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(lastSyncedAt))}
                  </span>
                ) : null}
              </div>
            )}
          </div>
          <div className="inline-flex w-full rounded-xl bg-slate-100 p-1 sm:w-auto" role="tablist" aria-label="Mode tampilan kalender">
            {viewModes.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={viewMode === id}
                onClick={() => setViewMode(id)}
                className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors sm:flex-none sm:text-[13px] ${
                  viewMode === id ? 'bg-white text-slate-900 shadow-sm ring-2 ring-brand-primary' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-5" aria-busy="true" aria-label="Memuat kalender">
            <div className="space-y-3 rounded-2xl border border-slate-200/70 bg-slate-50/30 p-4 lg:col-span-2 lg:row-start-1">
              <div className="flex items-center justify-between gap-2">
                <Skeleton className="h-8 w-28 rounded-lg" />
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-8 w-28 rounded-lg" />
              </div>
              <div className="grid grid-cols-7 gap-2">
                {Array.from({ length: 7 }).map((_, i) => (
                  <Skeleton key={`h-${i}`} className="h-4 w-full rounded" />
                ))}
              </div>
              <div className="grid grid-cols-7 gap-2">
                {Array.from({ length: 35 }).map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full rounded-xl sm:h-20" />
                ))}
              </div>
            </div>
            <div className="space-y-4 md:grid md:grid-cols-2 md:gap-4 md:space-y-0 lg:col-span-1 lg:col-start-3 lg:row-start-1 lg:block lg:space-y-5">
              <div className="space-y-3 rounded-2xl border border-slate-200/70 bg-slate-50/30 p-4">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-4 w-28" />
                <div className="space-y-2 pt-2">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-14 w-full rounded-xl" />
                  ))}
                </div>
              </div>
              <div className="space-y-3 rounded-2xl border border-slate-200/70 bg-slate-50/30 p-4">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-4 w-28" />
                <div className="space-y-2 pt-2">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full rounded-xl" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            {actionError ? (
              <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-800 ring-1 ring-red-200/70">
                {actionError}
              </p>
            ) : null}
            <div className="grid animate-enter grid-cols-1 gap-4 motion-reduce:animate-none lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <div className="min-w-0 lg:row-start-1">
              {viewMode === 'month' && (
                <CalendarGrid
                  config={config}
                  bookings={bookings}
                  calYear={calYear}
                  calMonth={calMonth}
                  monthDirection={monthDirection}
                  selectedDate={selectedCalendarDate}
                  onSelectDate={setSelectedCalendarDate}
                  onPrevMonth={handlePrevMonth}
                  onNextMonth={handleNextMonth}
                  onToday={handleToday}
                />
              )}
              {viewMode === 'week' && (
                <CalendarWeekView
                  config={config}
                  bookings={bookings}
                  anchorDate={selectedCalendarDate || todayString()}
                  selectedDate={selectedCalendarDate}
                  onSelectDate={setSelectedCalendarDate}
                  onPrevWeek={() => shiftSelectedDate(-7)}
                  onNextWeek={() => shiftSelectedDate(7)}
                  onToday={handleToday}
                />
              )}
              {viewMode === 'agenda' && (
                <CalendarAgendaView
                  config={config}
                  bookings={bookings}
                  onSelectDate={setSelectedCalendarDate}
                  onDetail={(booking) => setDetailBookingId(booking.id)}
                  onApprove={handleApprove}
                  onComplete={handleComplete}
                  onCancel={handleCancel}
                  onDecline={setDeclineTarget}
                  onEdit={setEditTarget}
                  onMarkNoShow={handleMarkNoShow}
                  pendingBookingId={pendingBookingId}
                  pendingAction={pendingAction}
                />
              )}
            </div>

            <div ref={detailRef} className="scroll-mt-28 min-w-0 space-y-4 md:grid md:grid-cols-2 md:gap-4 md:space-y-0 lg:col-start-2 lg:row-start-1 lg:block lg:space-y-5">
              <CalendarDaySummaryCard
                selectedDate={selectedCalendarDate}
                config={config}
                bookings={bookings}
                onDetail={(booking) => setDetailBookingId(booking.id)}
                onUpdateConfig={onUpdateConfig}
                readOnly={readOnly}
              />

              <CalendarDayBookingsCard
                selectedDate={selectedCalendarDate}
                config={config}
                bookings={bookings}
                onDetail={(booking) => setDetailBookingId(booking.id)}
                onApprove={handleApprove}
                onComplete={handleComplete}
                onCancel={handleCancel}
                onDecline={setDeclineTarget}
                onEdit={setEditTarget}
                onMarkNoShow={handleMarkNoShow}
                pendingBookingId={pendingBookingId}
                pendingAction={pendingAction}
              />
            </div>
          </div>
          </>
        )}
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
          onMarkNoShow={handleMarkNoShow}
          onSyncCalendar={onSyncBookingCalendar}
          onClose={() => setDetailBookingId(null)}
        />
      )}

      {declineTarget && (
        <DeclineBookingModal
          booking={declineTarget}
          onCancel={() => setDeclineTarget(null)}
          onConfirm={handleDeclineConfirm}
        />
      )}

      {noShowTargetId && (() => {
        const t = bookings.find((b) => b.id === noShowTargetId);
        if (!t) return null;
        return (
          <ConfirmDialog
            title="Tandai Tidak Hadir"
            description={<>Tandai reservasi <strong>{t.visitorName || t.id}</strong> sebagai tidak hadir?</>}
            confirmLabel="Tandai Tidak Hadir"
            tone="warning"
            busy={pendingBookingId === t.id}
            onCancel={() => setNoShowTargetId(null)}
            onConfirm={() => { setNoShowTargetId(null); void runStatusUpdateWithUndo(t.id, 'no_show', 'Pengunjung tidak hadir (ditandai oleh admin)', `Reservasi ${bookingLabel(t, t.id)} ditandai tidak hadir.`, 'approved', t.adminNotes); }}
          />
        );
      })()}

      {cancelTargetId && (() => {
        const t = bookings.find((b) => b.id === cancelTargetId);
        if (!t) return null;
        return (
          <ConfirmDialog
            title="Batalkan Kunjungan"
            description={<>Batalkan kunjungan <strong>{t.visitorName || t.id}</strong>? Slot akan tersedia kembali.</>}
            confirmLabel="Batalkan Kunjungan"
            tone="danger"
            busy={pendingBookingId === t.id}
            onCancel={() => setCancelTargetId(null)}
            onConfirm={() => { setCancelTargetId(null); void runStatusUpdateWithUndo(t.id, 'cancelled', 'Dibatalkan oleh pengurus (pengunjung tidak dapat hadir)', `Reservasi ${bookingLabel(t, t.id)} dibatalkan.`, 'approved', t.adminNotes); }}
          />
        );
      })()}

      {completeTargetId && (() => {
        const t = bookings.find((b) => b.id === completeTargetId);
        if (!t) return null;
        return (
          <ConfirmDialog
            title="Tandai Selesai Hadir"
            description="Tandai kunjungan sudah selesai? Waktu kunjungan belum terlampaui & kadaluarsa."
            confirmLabel="Tandai Selesai"
            tone="warning"
            busy={pendingBookingId === t.id}
            onCancel={() => setCompleteTargetId(null)}
            onConfirm={() => { setCompleteTargetId(null); void runStatusUpdateWithUndo(t.id, 'completed', undefined, `Reservasi ${bookingLabel(t, t.id)} ditandai selesai.`, 'approved', t.adminNotes); }}
          />
        );
      })()}

      {editTarget && (
        <EditBookingScheduleModal
          booking={editTarget}
          config={config}
          bookings={bookings}
          onClose={() => setEditTarget(null)}
          onSave={handleSaveSchedule}
        />
      )}

      {undoAction && (
        <UndoToast
          key={undoAction.id}
          message={undoAction.message}
          onUndo={handleUndoAction}
          onDismiss={dismissUndoAction}
        />
      )}
    </div>
  );
};
