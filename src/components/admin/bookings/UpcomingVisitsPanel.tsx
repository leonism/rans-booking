import React from 'react';
import { ArrowRight, CalendarCheck, Phone, Sparkles } from 'lucide-react';
import type { Booking, SystemConfig } from '../../../types/booking';
import { formatDisplayDate, formatDisplayTimeRange } from '../../../utils/date';
import { Skeleton } from '../../ui/skeleton';

interface UpcomingVisitsPanelProps {
  bookings: Booking[];
  config: SystemConfig;
  todayVisitors: number;
  onOpenCalendar: () => void;
  onDetail: (booking: Booking) => void;
  isLoading?: boolean;
}

export const UpcomingVisitsPanel: React.FC<UpcomingVisitsPanelProps> = ({
  bookings,
  config,
  todayVisitors,
  onOpenCalendar,
  onDetail,
  isLoading = false
}) => {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white xl:col-span-1">
      <div>
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 p-4 sm:p-5">
          {isLoading ? (
            <>
              <div className="min-w-0 space-y-2" aria-busy="true" aria-label="Memuat jadwal terdekat">
                <Skeleton className="h-4 w-28 sm:h-[15px] sm:w-32" />
                <Skeleton className="h-3 w-44 max-w-full" />
              </div>
              <Skeleton className="h-8 w-20 rounded-lg" aria-label="Memuat tombol kalender" />
            </>
          ) : (
            <>
              <div>
                <h3 className="text-sm font-semibold tracking-tight text-slate-900 sm:text-[15px]">
                  Jadwal Terdekat
                </h3>
                <p className="mt-0.5 text-xs leading-snug text-slate-500">
                  Kunjungan terkonfirmasi mendatang.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenCalendar}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-brand-dark transition-colors hover:bg-rose-50"
              >
                <span>Kalender</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </>
          )}
        </div>

        <div className="p-4 sm:p-5">
          {isLoading ? (
            <div className="space-y-2.5" aria-busy="true" aria-label="Memuat jadwal terdekat">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3">
                  <Skeleton className="h-9 w-9 shrink-0 rounded-xl" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Skeleton className="h-4 w-28 max-w-full" />
                      <Skeleton className="h-5 w-8 rounded-md" />
                    </div>
                    <Skeleton className="h-3 w-36 max-w-full" />
                    <Skeleton className="h-3 w-24 max-w-full" />
                    <div className="flex items-center gap-3 border-t border-slate-200/50 pt-2">
                      <Skeleton className="h-3 w-16" />
                      <Skeleton className="ml-auto h-3 w-10" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : bookings.length === 0 ? (
            <div className="rounded-xl bg-slate-50/70 px-4 py-8 text-center">
              <CalendarCheck className="mx-auto mb-2 h-8 w-8 text-slate-300" aria-hidden="true" />
              <p className="text-sm font-medium text-slate-700">Belum ada jadwal</p>
              <p className="mt-0.5 text-xs text-slate-500">Kunjungan yang disetujui akan muncul di sini.</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {bookings.map(b => (
                <div
                  key={b.id}
                  className="group flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3 transition-colors hover:border-slate-200 hover:bg-white"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-light text-xs font-semibold text-brand-dark">
                    {(b.visitorName || 'P').charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-slate-900">
                        {b.visitorName || 'Pengunjung'}
                      </span>
                      <span className="shrink-0 rounded-md bg-white px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-slate-600 ring-1 ring-slate-200/70">
                        +{b.visitorCount || 1}
                      </span>
                    </div>
                    <div className="mt-0.5 font-mono text-xs text-slate-500">
                      <span>{formatDisplayDate(b.visitDate, config.dateFormat)}</span>
                      <span className="mx-1 text-slate-300">·</span>
                      <span>{formatDisplayTimeRange(b.timeSlotStart, b.timeSlotEnd, config.timeFormat)}</span>
                    </div>
                    {b.organization && (
                      <p className="mt-0.5 truncate text-xs text-slate-500">{b.organization}</p>
                    )}
                    <div className="mt-2 flex items-center gap-3 border-t border-slate-200/50 pt-2">
                      {b.whatsapp ? (
                        <a
                          href={`https://wa.me/${String(b.whatsapp).replace(/\D/g, '')}`}
                          target="_blank"
                          rel="noreferrer"
                          title="Hubungi via WhatsApp"
                          className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-800"
                        >
                          <Phone className="h-3 w-3" aria-hidden="true" />
                          <span>WhatsApp</span>
                        </a>
                      ) : (
                        <span className="text-xs text-slate-400">Terjadwal</span>
                      )}
                      <button
                        onClick={() => onDetail(b)}
                        className="ml-auto text-xs font-semibold text-slate-600 hover:text-slate-900"
                      >
                        Detail
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="p-4 pt-0 sm:p-5 sm:pt-0">
        <div className="rounded-xl bg-rose-50/50 p-3.5 text-xs text-slate-600 ring-1 ring-rose-100/70">
          {isLoading ? (
            <div className="space-y-2" aria-busy="true" aria-label="Memuat kapasitas hari ini">
              <Skeleton className="h-3.5 w-32 bg-rose-100/80" />
              <div className="space-y-1.5">
                <Skeleton className="h-3 w-full bg-rose-100/80" />
                <Skeleton className="h-3 w-4/5 bg-rose-100/80" />
              </div>
            </div>
          ) : (
            <>
              <div className="mb-1 flex items-center gap-1.5 font-semibold text-brand-dark">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Kapasitas Hari Ini</span>
              </div>
              <p className="leading-relaxed">
                {todayVisitors} dari {config.maxVisitorsPerDay} pengunjung (
                {config.maxVisitorsPerDay > 0 ? Math.round((todayVisitors / config.maxVisitorsPerDay) * 100) : 0}% kuota). Istirahat{' '}
                {config.breakStartTime}–{config.breakEndTime} WIB.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
