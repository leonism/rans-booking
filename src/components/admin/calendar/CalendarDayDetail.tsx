import React from 'react';
import { CalendarX2, Clock3, FileText, List, Users } from 'lucide-react';
import type { Booking, SystemConfig } from '../../../types/booking';
import { findRecurringBlockedDate, getDailyCapacity } from '../../../data/mockDatabase';
import { formatDisplayDate, formatDisplayTimeRange, todayString } from '../../../utils/date';
import { ScrollArea } from '../../ui/scroll-area';
import { BookingCard } from '../bookings/BookingCard';

interface CalendarDayDetailProps {
  selectedDate: string | null;
  config: SystemConfig;
  bookings: Booking[];
  className?: string;
  onDetail?: (booking: Booking) => void;
}

const CAPACITY_LABEL: Record<string, { label: string; chip: string; bar: string; panel: string }> = {
  available: { label: 'Tersedia', chip: 'bg-emerald-50 text-emerald-700 ring-emerald-200/70', bar: 'bg-emerald-500', panel: 'bg-emerald-50/40 ring-emerald-100/70' },
  moderate: { label: 'Mendekati kuota', chip: 'bg-amber-50 text-amber-700 ring-amber-200/70', bar: 'bg-amber-500', panel: 'bg-amber-50/50 ring-amber-100/70' },
  full: { label: 'Kuota penuh', chip: 'bg-red-50 text-red-700 ring-red-200/70', bar: 'bg-red-500', panel: 'bg-red-50/60 ring-red-100/80' },
  closed: { label: 'Tutup / libur', chip: 'bg-slate-100 text-slate-600 ring-slate-200/70', bar: 'bg-slate-400', panel: 'bg-slate-50/80 ring-slate-200/70' },
  past: { label: 'Sudah lewat', chip: 'bg-slate-100 text-slate-500 ring-slate-200/70', bar: 'bg-slate-400', panel: 'bg-slate-50/80 ring-slate-200/70' }
};

export const CalendarDaySummaryCard: React.FC<CalendarDayDetailProps> = ({
  selectedDate,
  config,
  bookings,
  className = ''
}) => {
  if (!selectedDate) {
    return (
      <div className={`rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 ${className}`}>
        <h3 className="flex items-center gap-2 font-jakarta text-[20px] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900">
          <FileText className="h-4 w-4 shrink-0 text-brand-dark" aria-hidden="true" />
          <span>Rincian Harian</span>
        </h3>
        <p className="py-8 text-center text-sm text-slate-500">
          Pilih tanggal pada kalender untuk melihat rincian kunjungan.
        </p>
      </div>
    );
  }

  const dayBookings = bookings.filter(b => b.visitDate === selectedDate);
  const activeBookings = dayBookings.filter(b => b.status === 'approved');
  const pendingBookings = dayBookings.filter(b => b.status === 'pending');
  const completedBookings = dayBookings.filter(b => b.status === 'completed');
  const declinedBookings = dayBookings.filter(b => b.status === 'declined');
  const cancelledBookings = dayBookings.filter(b => b.status === 'cancelled');
  const capacity = getDailyCapacity(selectedDate, config, bookings);
  const explicitBlocked = config.blockedDates.find(b => b.date === selectedDate);
  const recurringBlocked = !explicitBlocked ? findRecurringBlockedDate(selectedDate, config.recurringBlockedDates) : null;
  const blocked = explicitBlocked || (recurringBlocked ? { id: recurringBlocked.id, date: selectedDate, reason: recurringBlocked.reason } : undefined);
  const tone = CAPACITY_LABEL[capacity.status] || CAPACITY_LABEL.available;
  const maxVisitors = Number(config.maxVisitorsPerDay) || 25;
  const usedPercent = Math.min(100, Math.round((capacity.totalVisitors / maxVisitors) * 100));
  const remaining = Math.max(0, maxVisitors - capacity.totalVisitors);
  const isToday = selectedDate === todayString();
  const isPast = capacity.isPast;
  const pendingVisitors = pendingBookings.reduce((sum, b) => sum + (Number(b.visitorCount) || 0), 0);
  const approvedVisitors = activeBookings.reduce((sum, b) => sum + (Number(b.visitorCount) || 0), 0);
  const nextActiveBooking = [...activeBookings].sort((a, b) => (a.timeSlotStart || '').localeCompare(b.timeSlotStart || ''))[0];

  return (
    <div className={`rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 ${className}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="flex items-center gap-2 font-jakarta text-[20px] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900">
            <FileText className="h-4 w-4 shrink-0 text-brand-dark" aria-hidden="true" />
            <span>Rincian Harian</span>
          </h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-medium text-brand-dark">
              {formatDisplayDate(selectedDate, config.dateFormat)}
            </span>
            {isToday && (
              <span className="rounded-full bg-brand-primary/10 px-2 py-0.5 text-[11px] font-semibold text-brand-dark ring-1 ring-brand-primary/20">
                Hari ini
              </span>
            )}
            {!isToday && isPast && (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200/70">
                Riwayat
              </span>
            )}
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${tone.chip}`}>
              {tone.label}
            </span>
          </div>
        </div>
      </div>

      <div className={`mt-3 rounded-xl p-3 ring-1 ${tone.panel}`}>
        <div className="flex items-end justify-between gap-2">
          <div>
            <span className="block text-[11px] font-medium uppercase tracking-[0.04em] text-slate-500">
              {isPast ? 'Tamu tercatat (riwayat)' : 'Tamu terjadwal (disetujui)'}
            </span>
            <span className="font-mono text-xl font-semibold tabular-nums tracking-tight text-slate-900">
              {capacity.totalVisitors}
              <span className="text-sm font-medium text-slate-400"> / {maxVisitors}</span>
            </span>
          </div>
          <span className="text-right text-[11px] text-slate-500">
            <span className="block font-mono font-semibold text-slate-700">
              {isPast ? maxVisitors : capacity.isClosedDay ? '—' : remaining}
            </span>
            {isPast ? 'kuota harian' : capacity.isClosedDay ? 'tertutup' : 'tamu tersisa'}
          </span>
        </div>
        <div
          className="mt-2 h-2 overflow-hidden rounded-full bg-white/70 ring-1 ring-inset ring-slate-200/60"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={maxVisitors}
          aria-valuenow={capacity.totalVisitors}
          aria-label={isPast ? 'Performa okupansi historis' : 'Keterisian kuota harian'}
        >
          <div
            className={`h-full rounded-full transition-[width] duration-300 ${isPast ? 'bg-slate-400' : tone.bar}`}
            style={{ width: `${usedPercent}%` }}
          />
        </div>
        <p className="mt-1.5 text-xs text-slate-600">
          <span className="font-semibold text-slate-800">{usedPercent}%</span> {isPast ? 'okupansi' : 'terisi'}
          {capacity.isClosedDay ? ' · hari tidak menerima kunjungan' : ''}
        </p>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-slate-50/80 p-2.5 ring-1 ring-slate-100">
          <span className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-[0.04em] text-slate-500">
            <Users className="h-3 w-3" aria-hidden="true" />
            Disetujui
          </span>
          <span className="mt-0.5 block font-mono text-base font-semibold tabular-nums text-slate-900">{activeBookings.length}</span>
          <span className="text-[11px] text-slate-500">{approvedVisitors} tamu</span>
        </div>
        <div className="rounded-xl bg-slate-50/80 p-2.5 ring-1 ring-slate-100">
          <span className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-[0.04em] text-slate-500">
            <Clock3 className="h-3 w-3" aria-hidden="true" />
            Menunggu
          </span>
          <span className={`mt-0.5 block font-mono text-base font-semibold tabular-nums ${pendingBookings.length > 0 ? 'text-amber-700' : 'text-slate-900'}`}>{pendingBookings.length}</span>
          <span className="text-[11px] text-slate-500">{pendingVisitors} tamu</span>
        </div>
        <div className="rounded-xl bg-slate-50/80 p-2.5 ring-1 ring-slate-100">
          <span className="block text-[10px] font-medium uppercase tracking-[0.04em] text-slate-500">Total</span>
          <span className="mt-0.5 block font-mono text-base font-semibold tabular-nums text-slate-900">{dayBookings.length}</span>
          <span className="text-[11px] text-slate-500">reservasi</span>
        </div>
      </div>

      {isPast && !capacity.isClosedDay && (
        <div className="mt-3 rounded-xl bg-slate-50/80 p-3 ring-1 ring-slate-200/70">
          <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-slate-500">Performa historis</p>
          <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-slate-800">
            {capacity.totalVisitors}/{maxVisitors}
            <span className="ml-1.5 font-sans text-xs font-medium text-slate-500">· {usedPercent}% okupansi</span>
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-medium">
            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-blue-700 ring-1 ring-blue-200/70">
              {completedBookings.length} selesai
            </span>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-700 ring-1 ring-emerald-200/70">
              {activeBookings.length} disetujui
            </span>
            <span className="rounded-full bg-rose-50 px-2 py-0.5 text-rose-700 ring-1 ring-rose-200/70">
              {declinedBookings.length} ditolak
            </span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600 ring-1 ring-slate-200/70">
              {cancelledBookings.length} dibatalkan
            </span>
          </div>
        </div>
      )}

      {!isPast && (completedBookings.length > 0 || declinedBookings.length > 0 || cancelledBookings.length > 0) && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {completedBookings.length > 0 && (
            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700 ring-1 ring-blue-200/70">
              {completedBookings.length} selesai
            </span>
          )}
          {declinedBookings.length > 0 && (
            <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-medium text-rose-700 ring-1 ring-rose-200/70">
              {declinedBookings.length} ditolak
            </span>
          )}
          {cancelledBookings.length > 0 && (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200/70">
              {cancelledBookings.length} dibatalkan
            </span>
          )}
        </div>
      )}

      {!isPast && nextActiveBooking && !capacity.isClosedDay && (
        <div className="mt-3 rounded-xl bg-white p-2.5 text-xs text-slate-700 ring-1 ring-slate-100">
          <span className="font-medium text-slate-900">Kunjungan disetujui berikutnya:</span>{' '}
          <span className="font-mono">{formatDisplayTimeRange(nextActiveBooking.timeSlotStart, nextActiveBooking.timeSlotEnd, config.timeFormat)}</span>
          {nextActiveBooking.visitorName ? (
            <>
              {' · '}
              <span className="rounded-full bg-brand-primary px-1.5 py-0.5 font-medium text-white">
                {nextActiveBooking.visitorName}
              </span>
            </>
          ) : null}
        </div>
      )}

      {blocked && (
        <div className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200/70">
          <strong className="font-semibold">Tanggal Diblokir:</strong> {blocked.reason}
          {recurringBlocked && !explicitBlocked ? (
            <span className="ml-1 text-xs font-medium text-red-700">(pola berulang)</span>
          ) : null}
        </div>
      )}

      {!isPast && activeBookings.length > 0 && (
        <p className="mt-3 text-xs text-slate-500">
          Ringkasan: {activeBookings.length} kunjungan disetujui ·{' '}
          {approvedVisitors} tamu terkonfirmasi
        </p>
      )}
    </div>
  );
};

export const CalendarDayBookingsCard: React.FC<CalendarDayDetailProps> = ({
  selectedDate,
  config,
  bookings,
  className = '',
  onDetail
}) => {
  if (!selectedDate) return null;

  const dayBookings = bookings.filter(b => b.visitDate === selectedDate);
  const capacity = getDailyCapacity(selectedDate, config, bookings);

  return (
    <div className={`rounded-none border-0 bg-transparent px-0 py-4 sm:py-5 md:rounded-2xl md:border md:border-slate-200/90 md:bg-white md:p-5 ${className}`}>
      <div className="mb-2 flex items-center justify-between gap-2 px-4 sm:px-5 md:px-0">
        <h2 className="flex items-center gap-2 font-jakarta font-bold leading-[1.2] tracking-[-0.015em] text-slate-900">
          <List className="h-4 w-4 shrink-0 text-brand-dark" aria-hidden="true" />
          <span>Daftar Reservasi</span>
        </h2>
        {dayBookings.length > 0 && (
          <span className="rounded-full bg-brand-primary px-2 py-0.5 text-[11px] font-semibold text-white">
            {dayBookings.length} entri
          </span>
        )}
      </div>
      {dayBookings.length === 0 ? (
        <div className="mx-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/30 px-4 py-6 text-center sm:mx-5 md:mx-0">
          <CalendarX2 className="mx-auto mb-2 h-7 w-7 text-slate-300" aria-hidden="true" />
          <p className="text-sm font-medium text-slate-700">Belum ada reservasi</p>
          <p className="mt-0.5 text-xs text-slate-500">
            {capacity.isClosedDay
              ? 'Tanggal ini tidak menerima kunjungan.'
              : capacity.isPast
                ? 'Tidak ada kunjungan tercatat pada tanggal ini.'
                : 'Belum ada jadwal kunjungan pada tanggal ini.'}
          </p>
        </div>
      ) : (
        <ScrollArea className="space-y-2.5 lg:max-h-[28rem] lg:pr-2">
          {dayBookings.map((b) => (
            <BookingCard
              key={b.id}
              booking={b}
              config={config}
              isBusy={false}
              compact
              showNotes={false}
              showActions={false}
              showAccent={false}
              onDetail={onDetail}
            />
          ))}
        </ScrollArea>
      )}
    </div>
  );
};

/** Backward-compatible combined view (Rincian Harian + Daftar Reservasi). */
export const CalendarDayDetail: React.FC<CalendarDayDetailProps> = ({
  selectedDate,
  config,
  bookings,
  className = '',
  onDetail
}) => {
  if (!selectedDate) {
    return <CalendarDaySummaryCard selectedDate={selectedDate} config={config} bookings={bookings} className={className} />;
  }

  return (
    <div className={`space-y-3 sm:space-y-4 ${className}`}>
      <CalendarDaySummaryCard selectedDate={selectedDate} config={config} bookings={bookings} />
      <CalendarDayBookingsCard selectedDate={selectedDate} config={config} bookings={bookings} onDetail={onDetail} />
    </div>
  );
};
