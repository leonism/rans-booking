import React from 'react';
import type { Booking, SystemConfig } from '../../../types/booking';
import { formatDisplayDate, formatDisplayTime } from '../../../utils/date';
import { getDailyCapacity } from '../../../data/mockDatabase';
import { BookingStatusBadge } from '../shared/BookingStatusBadge';
import { PURPOSE_LABELS } from '../constants';

interface CalendarDayDetailProps {
  selectedDate: string | null;
  config: SystemConfig;
  bookings: Booking[];
}

const CAPACITY_LABEL: Record<string, { label: string; chip: string }> = {
  available: { label: 'Tersedia', chip: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  moderate: { label: 'Mendekati kuota', chip: 'bg-amber-50 text-amber-700 border-amber-200' },
  full: { label: 'Kuota penuh', chip: 'bg-red-50 text-red-700 border-red-200' },
  closed: { label: 'Tutup / libur', chip: 'bg-slate-100 text-slate-600 border-slate-200' },
  past: { label: 'Sudah lewat', chip: 'bg-slate-100 text-slate-500 border-slate-200' }
};

export const CalendarDayDetail: React.FC<CalendarDayDetailProps> = ({
  selectedDate,
  config,
  bookings
}) => {
  if (!selectedDate) {
    return (
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5">
        <h3 className="font-jakarta text-[20px] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900 md:font-sans md:text-[15px] md:font-semibold md:leading-tight md:tracking-tight">Rincian Harian</h3>
        <p className="py-8 text-center text-sm text-slate-500">
          Pilih tanggal pada kalender untuk melihat rincian kunjungan.
        </p>
      </div>
    );
  }

  const dayBookings = bookings.filter(b => b.visitDate === selectedDate);
  const activeBookings = dayBookings.filter(b => b.status === 'approved');
  const pendingBookings = dayBookings.filter(b => b.status === 'pending');
  const capacity = getDailyCapacity(selectedDate, config, bookings);
  const blocked = config.blockedDates.find(b => b.date === selectedDate);
  const tone = CAPACITY_LABEL[capacity.status];
  const maxVisitors = Number(config.maxVisitorsPerDay) || 25;
  const usedPercent = Math.min(100, Math.round((capacity.totalVisitors / maxVisitors) * 100));
  const remaining = Math.max(0, maxVisitors - capacity.totalVisitors);

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5">
      <h3 className="font-jakarta text-[20px] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900 md:font-sans md:text-[15px] md:font-semibold md:leading-tight md:tracking-tight">Rincian Harian</h3>

      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs font-medium text-brand-dark">
          {formatDisplayDate(selectedDate, config.dateFormat)}
        </span>
        <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${tone.chip}`}>
          {tone.label}
        </span>
      </div>

      <div className="mt-3 rounded-xl bg-slate-50/80 p-3 ring-1 ring-slate-100">
        <div className="flex items-end justify-between gap-2">
          <div>
            <span className="block text-[11px] font-medium uppercase tracking-[0.04em] text-slate-500">
              Tamu terjadwal
            </span>
            <span className="font-mono text-xl font-semibold tabular-nums tracking-tight text-slate-900">
              {capacity.totalVisitors}
              <span className="text-sm font-medium text-slate-400"> / {maxVisitors}</span>
            </span>
          </div>
          <span className="text-right text-[11px] text-slate-500">
            <span className="block font-mono font-semibold text-slate-700">
              {capacity.isClosedDay ? '—' : `${remaining} slot`}
            </span>
            tersisa
          </span>
        </div>
        <div
          className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200/70"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={maxVisitors}
          aria-valuenow={capacity.totalVisitors}
          aria-label="Keterisian kuota harian"
        >
          <div
            className={`h-full rounded-full transition-[width] duration-300 ${
              capacity.totalVisitors >= maxVisitors
                ? 'bg-red-500'
                : capacity.totalVisitors >= maxVisitors * 0.7
                  ? 'bg-amber-500'
                  : 'bg-emerald-500'
            }`}
            style={{ width: `${usedPercent}%` }}
          />
        </div>
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500">
          <span>{capacity.totalBookings} reservasi aktif</span>
          {pendingBookings.length > 0 && (
            <span className="font-medium text-amber-700">{pendingBookings.length} menunggu persetujuan</span>
          )}
        </div>
      </div>

      {blocked && (
        <div className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200/70">
          <strong className="font-semibold">Tanggal Diblokir:</strong> {blocked.reason}
        </div>
      )}

      <div className="mt-3 space-y-2">
        {dayBookings.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/30 p-4 text-center text-sm text-slate-500">
            Belum ada jadwal kunjungan pada tanggal ini.
          </p>
        ) : (
          dayBookings.map(b => (
            <div key={b.id} className="rounded-xl bg-white p-3 ring-1 ring-slate-100">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="min-w-0 truncate text-sm font-semibold text-slate-900">{b.visitorName}</span>
                <BookingStatusBadge status={b.status} size="sm" />
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                <span className="font-mono font-medium text-brand-dark">
                  {formatDisplayTime(b.timeSlotStart, config.timeFormat)}–{formatDisplayTime(b.timeSlotEnd, config.timeFormat)}
                </span>
                <span>{b.visitorCount} orang · {PURPOSE_LABELS[b.purpose] ?? 'Lainnya'}</span>
              </div>
              {b.organization && <div className="mt-0.5 truncate text-xs text-slate-400">{b.organization}</div>}
            </div>
          ))
        )}
      </div>

      {activeBookings.length > 0 && (
        <p className="mt-3 border-t border-slate-100 pt-2 text-xs text-slate-500">
          {activeBookings.length} kunjungan disetujui ·{' '}
          {activeBookings.reduce((sum, b) => sum + (Number(b.visitorCount) || 0), 0)} tamu
        </p>
      )}
    </div>
  );
};
