import React, { useMemo, useState } from 'react';
import { Ban, Clock3, FileText, LockOpen, Users } from 'lucide-react';
import { findRecurringBlockedDate, generateTimeSlots, getDailyCapacity } from '@/src/data/mockDatabase';
import { formatDisplayDate, formatDisplayTimeRange, todayString } from '@/src/utils/date';
import { CAPACITY_LABEL, type CalendarDayDetailProps } from '@/src/components/admin/calendar/calendarDayDetailShared';
import { useI18n } from '@/src/i18n/LanguageContext';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

export const CalendarDaySummaryCard: React.FC<CalendarDayDetailProps> = ({
  selectedDate,
  config,
  bookings,
  className = '',
  onDetail,
  onUpdateConfig,
  readOnly = false
}) => {
  const { t } = useI18n();
  const tr = useAdminGlossary();
  const [blockReason, setBlockReason] = useState('');
  const [showBlockForm, setShowBlockForm] = useState(false);
  const [isSavingBlock, setIsSavingBlock] = useState(false);

  const dayBookings = useMemo(() => bookings.filter((b) => b.visitDate === selectedDate), [bookings, selectedDate]);
  const activeBookings = useMemo(() => dayBookings.filter((b) => b.status === 'approved'), [dayBookings]);
  const pendingBookings = useMemo(() => dayBookings.filter((b) => b.status === 'pending'), [dayBookings]);
  const completedBookings = useMemo(() => dayBookings.filter((b) => b.status === 'completed'), [dayBookings]);
  const declinedBookings = useMemo(() => dayBookings.filter((b) => b.status === 'declined'), [dayBookings]);
  const cancelledBookings = useMemo(() => dayBookings.filter((b) => b.status === 'cancelled'), [dayBookings]);
  const capacity = useMemo(() => (selectedDate ? getDailyCapacity(selectedDate, config, bookings) : null), [selectedDate, config, bookings]);
  const slots = useMemo(
    () => (selectedDate ? generateTimeSlots(selectedDate, config, bookings, new Date(), { actor: 'admin' }) : []),
    [selectedDate, config, bookings]
  );

  if (!selectedDate || !capacity) {
    return (
      <div className={`rounded-2xl border border-slate-200/90 bg-white mobile-dark-main-bg p-4 sm:p-5 ${className}`}>
        <h3 className="flex items-center gap-2 font-jakarta text-[length:var(--text-20)] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900">
          <FileText className="h-4 w-4 shrink-0 text-brand-dark" aria-hidden="true" />
          <span>{String(t('admin.a11y.dailyDetail'))}</span>
        </h3>
        <p className="py-8 text-center text-sm text-slate-500">{String(t('admin.a11y.dailyDetailEmpty'))}</p>
      </div>
    );
  }

  const explicitBlocked = config.blockedDates.find((b) => b.date === selectedDate);
  const recurringBlocked = !explicitBlocked ? findRecurringBlockedDate(selectedDate, config.recurringBlockedDates) : null;
  const blocked = explicitBlocked || (recurringBlocked ? { id: recurringBlocked.id, date: selectedDate, reason: recurringBlocked.reason } : undefined);
  const tone = CAPACITY_LABEL[capacity.status] || CAPACITY_LABEL.available;
  const maxVisitors = Number(config.maxVisitorsPerDay) || 25;
  const usedPercent = Math.min(100, Math.round((capacity.totalVisitors / maxVisitors) * 100));
  const remaining = Math.max(0, maxVisitors - capacity.totalVisitors);
  const isToday = selectedDate === todayString();
  const isPast = capacity.isPast;
  const pendingVisitors = capacity.pendingVisitors;
  const approvedVisitors = capacity.confirmedVisitors;
  const nextActiveBooking = [...activeBookings].sort((a, b) => (a.timeSlotStart || '').localeCompare(b.timeSlotStart || ''))[0];

  const handleBlockDate = async () => {
    if (!onUpdateConfig || readOnly) return;
    setIsSavingBlock(true);
    try {
      const reason = blockReason.trim() || 'Ditutup manual oleh admin';
      const next = {
        ...config,
        blockedDates: [
          ...config.blockedDates.filter((b) => b.date !== selectedDate),
          { id: `blk-${selectedDate}-${Date.now()}`, date: selectedDate, reason }
        ]
      };
      await onUpdateConfig(next);
      setShowBlockForm(false);
      setBlockReason('');
    } finally {
      setIsSavingBlock(false);
    }
  };

  const handleUnblockDate = async () => {
    if (!onUpdateConfig || readOnly || !explicitBlocked) return;
    setIsSavingBlock(true);
    try {
      await onUpdateConfig({ ...config, blockedDates: config.blockedDates.filter((b) => b.date !== selectedDate) });
    } finally {
      setIsSavingBlock(false);
    }
  };

  return (
    <div className={`rounded-2xl border border-slate-200/90 bg-white mobile-dark-main-bg p-4 sm:p-5 ${className}`}>
      <div className="flex items-start justify-between gap-2 border-b border-slate-200/80 pb-3 dark:border-slate-700">
        <div className="min-w-0">
          <h3 className="flex items-center gap-2 font-jakarta text-[length:var(--text-20)] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900">
            <FileText className="h-4 w-4 shrink-0 text-brand-dark" aria-hidden="true" />
            <span>{String(t('admin.a11y.dailyDetail'))}</span>
          </h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-medium text-brand-dark">{formatDisplayDate(selectedDate, config.dateFormat)}</span>
            {isToday && <span className="rounded-full bg-brand-primary/10 px-2 py-0.5 text-[length:var(--text-11)] font-semibold text-brand-dark ring-1 ring-brand-primary/20">{String(t('admin.a11y.today'))}</span>}
            {!isToday && isPast && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[length:var(--text-11)] font-semibold text-slate-600 ring-1 ring-slate-200/70">{String(t('admin.a11y.history'))}</span>}
            <span className={`rounded-full px-2 py-0.5 text-[length:var(--text-11)] font-semibold ring-1 ${tone.chip}`}>{String(t(tone.labelKey))}</span>
          </div>
        </div>
      </div>

      <div className={`mt-3 rounded-xl p-3 ring-1 ${tone.panel}`}>
        <div className="flex items-end justify-between gap-2">
          <div>
            <span className="block text-[length:var(--text-11)] font-medium uppercase tracking-[length:var(--tracking-label)] text-slate-500">
              {isPast ? 'Tamu tercatat' : 'Kapasitas terpakai'}
            </span>
            <span className="font-mono text-xl font-semibold tabular-nums tracking-tight text-slate-900">
              {capacity.totalVisitors}
              <span className="text-sm font-medium text-slate-500"> / {maxVisitors}</span>
            </span>
          </div>
          <span className="text-right text-[length:var(--text-11)] text-slate-500">
            <span className="block font-mono font-semibold text-slate-700">{capacity.isClosedDay ? '—' : remaining}</span>
            {capacity.isClosedDay ? String(t('admin.bookings.closed')) : String(t('admin.bookings.guestsRemaining'))}
          </span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/70 ring-1 ring-inset ring-slate-200/60" role="progressbar" aria-valuemin={0} aria-valuemax={maxVisitors} aria-valuenow={capacity.totalVisitors} aria-label={String(t('admin.a11y.dailyQuotaUsage'))}>
          <div className={`h-full rounded-full transition-[width] duration-300 ${isPast ? 'bg-slate-400' : tone.bar}`} style={{ width: `${usedPercent}%` }} />
        </div>
        <p className="mt-1.5 text-xs text-slate-600">
          <span className="font-semibold text-slate-800">{usedPercent}%</span> {isPast ? 'okupansi' : 'terisi'}
          {!isPast && <span className="text-slate-500"> · {String(t('admin.bookings.waiting'))}: {pendingVisitors} {String(t('admin.bookings.guests'))}</span>}
        </p>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-slate-50/80 p-2.5 ring-1 ring-slate-100">
          <span className="flex items-center gap-1 text-[length:var(--text-10)] font-medium uppercase tracking-[length:var(--tracking-label)] text-slate-500"><Users className="h-3 w-3" aria-hidden="true" />{String(t('admin.a11y.approved'))}</span>
          <span className="mt-0.5 block font-mono text-base font-semibold tabular-nums text-slate-900">{activeBookings.length}</span>
          <span className="text-[length:var(--text-11)] text-slate-500">{approvedVisitors} {String(t('admin.bookings.guests'))}</span>
        </div>
        <div className="rounded-xl bg-slate-50/80 p-2.5 ring-1 ring-slate-100">
          <span className="flex items-center gap-1 text-[length:var(--text-10)] font-medium uppercase tracking-[length:var(--tracking-label)] text-slate-500"><Clock3 className="h-3 w-3" aria-hidden="true" />{String(t('admin.a11y.pending'))}</span>
          <span className={`mt-0.5 block font-mono text-base font-semibold tabular-nums ${pendingBookings.length > 0 ? 'text-amber-700' : 'text-slate-900'}`}>{pendingBookings.length}</span>
          <span className="text-[length:var(--text-11)] text-slate-500">{pendingVisitors} {String(t('admin.bookings.guests'))}</span>
        </div>
        <div className="rounded-xl bg-slate-50/80 p-2.5 ring-1 ring-slate-100">
          <span className="block text-[length:var(--text-10)] font-medium uppercase tracking-[length:var(--tracking-label)] text-slate-500">{String(t('admin.a11y.total'))}</span>
          <span className="mt-0.5 block font-mono text-base font-semibold tabular-nums text-slate-900">{dayBookings.length}</span>
          <span className="text-[length:var(--text-11)] text-slate-500">reservasi</span>
        </div>
      </div>

      {!isPast && slots.length > 0 && (
        <div className="mt-3 rounded-xl bg-slate-50/60 p-3 ring-1 ring-slate-200/70">
          <p className="text-[length:var(--text-11)] font-medium uppercase tracking-[length:var(--tracking-label)] text-slate-500">{String(t('admin.a11y.slotAvailability'))}</p>
          <div className="mt-2 space-y-1.5">
            {slots.map((slot) => {
              const slotMax = Number(config.maxVisitorsPerSlot) || 10;
              const booked = Number(slot.currentBookedVisitors) || 0;
              const slotPct = Math.min(100, Math.round((booked / slotMax) * 100));
              const barPct = booked > 0 ? Math.max(slotPct, 6) : 0;
              const slotTone =
                slotPct === 0 ? ''
                : slotPct <= 50 ? 'bg-emerald-500'
                : slotPct <= 75 ? 'bg-amber-500'
                : 'bg-red-500';
              return (
                <div key={`${slot.start}-${slot.end}`} className="flex items-center gap-2 text-[length:var(--text-11)]">
                  <span className="w-24 shrink-0 font-mono text-slate-600">{slot.start}-{slot.end}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200/80 ring-1 ring-inset ring-slate-200/60" title={`${booked}/${slotMax} ${String(t('admin.bookings.guests'))}`}>
                    <div className={`h-full rounded-full transition-[width] duration-300 ${slotTone}`} style={{ width: `${barPct}%` }} />
                  </div>
                  <span className="w-14 shrink-0 text-right tabular-nums text-slate-500">{booked}/{slotMax}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {isPast && !capacity.isClosedDay && (
        <div className="mt-3 rounded-xl bg-slate-50/80 p-3 ring-1 ring-slate-200/70">
          <p className="text-[length:var(--text-11)] font-medium uppercase tracking-[length:var(--tracking-label)] text-slate-500">{String(t('admin.a11y.historicalPerformance'))}</p>
          <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-slate-800">{capacity.totalVisitors}/{maxVisitors}<span className="ml-1.5 font-sans text-xs font-medium text-slate-500">· {usedPercent}% {String(t('admin.bookings.occupancy'))}</span></p>
          <div className="mt-2 flex flex-wrap gap-1.5 text-[length:var(--text-11)] font-medium">
            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-blue-700 ring-1 ring-blue-200/70">{completedBookings.length} {String(t('admin.bookings.completedWord'))}</span>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-700 ring-1 ring-emerald-200/70">{activeBookings.length} {String(t('admin.bookings.approvedWord'))}</span>
            <span className="rounded-full bg-rose-50 px-2 py-0.5 text-rose-700 ring-1 ring-rose-200/70">{declinedBookings.length} ditolak</span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600 ring-1 ring-slate-200/70">{cancelledBookings.length} dibatalkan</span>
          </div>
        </div>
      )}

      {!isPast && nextActiveBooking && !capacity.isClosedDay && (
        <div className="mt-3 rounded-xl bg-white p-2.5 text-xs text-slate-700 ring-1 ring-slate-100">
          <span className="font-medium text-slate-900">{String(t('admin.a11y.nextApprovedVisit'))}</span>{' '}
          <span className="font-mono">{formatDisplayTimeRange(nextActiveBooking.timeSlotStart, nextActiveBooking.timeSlotEnd, config.timeFormat)}</span>
          {nextActiveBooking.visitorName ? (
            <>
              {' · '}
              {onDetail ? (
                <button
                  type="button"
                  onClick={() => onDetail(nextActiveBooking)}
                  className="rounded-full bg-brand-primary px-1.5 py-px text-[length:var(--text-11)] font-medium leading-5 text-white transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
                >
                  {nextActiveBooking.visitorName}
                </button>
              ) : (
                <span className="rounded-full bg-brand-primary px-1.5 py-px text-[length:var(--text-11)] font-medium leading-5 text-white">{nextActiveBooking.visitorName}</span>
              )}
            </>
          ) : null}
        </div>
      )}

      {blocked && (
        <div className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200/70">
          <strong className="font-semibold">{String(t('admin.a11y.blockedDateLabel'))}</strong> {blocked.reason}
          {recurringBlocked && !explicitBlocked ? <span className="ml-1 text-xs font-medium text-red-700">(pola berulang)</span> : null}
        </div>
      )}

      {onUpdateConfig && !readOnly && !isPast && (
        <div className="mt-3">
          {explicitBlocked ? (
            <button
              type="button"
              onClick={() => void handleUnblockDate()}
              disabled={isSavingBlock}
              className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl bg-slate-100 px-3 text-sm font-medium text-slate-700 ring-1 ring-slate-200 hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary disabled:opacity-60"
            >
              <LockOpen className="h-4 w-4" aria-hidden="true" />
              {isSavingBlock ? String(t('admin.common.saving')) : tr('Buka Kembali Tanggal')}
            </button>
          ) : !recurringBlocked ? (
            showBlockForm ? (
              <div className="space-y-2 rounded-xl border border-red-200 bg-red-50/40 p-3">
                <p className="text-[length:var(--text-11)] leading-relaxed text-slate-600">{tr('Tanggal yang diblokir tidak bisa dipilih untuk reservasi baru. Reservasi yang sudah ada tidak otomatis dibatalkan.')}</p>
                <label className="block text-xs font-medium text-slate-700" htmlFor={`block-reason-${selectedDate}`}>
                  {tr('Alasan penutupan')}
                </label>
                <input
                  id={`block-reason-${selectedDate}`}
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
                  placeholder={tr('Contoh: Kegiatan internal yayasan')}
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => void handleBlockDate()}
                    disabled={isSavingBlock}
                    className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-3 text-sm font-medium text-white hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-red-600 disabled:opacity-60"
                  >
                    <Ban className="h-4 w-4" aria-hidden="true" />
                    {isSavingBlock ? String(t('admin.common.saving')) : tr('Blokir Tanggal')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowBlockForm(false)}
                    className="inline-flex min-h-[40px] items-center justify-center rounded-xl px-3 text-sm font-medium text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
                  >
                    {tr('Batal')}
                  </button>
                </div>
                {dayBookings.filter((b) => b.status === 'approved' || b.status === 'pending').length > 0 && (
                  <p className="text-[length:var(--text-11)] text-red-700">{tr('Ada reservasi aktif pada tanggal ini. Pastikan ditangani sebelum menutup.')}</p>
                )}
              </div>
            ) : (
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => setShowBlockForm(true)}
                  className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl bg-slate-100 px-3 text-sm font-medium text-slate-700 ring-1 ring-slate-200 hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
                >
                  <Ban className="h-4 w-4" aria-hidden="true" />
                  {tr('Blokir Tanggal Ini')}
                </button>
                <p className="px-1 text-[length:var(--text-11)] leading-relaxed text-slate-500">{tr('Menutup tanggal agar tidak bisa dipilih untuk reservasi baru.')}</p>
              </div>
            )
          ) : null}
        </div>
      )}
    </div>
  );
};
