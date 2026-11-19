import React, { useId, useState } from 'react';
import { ArrowRight, CalendarCheck, ChevronDown, Phone } from 'lucide-react';
import type { Booking, SystemConfig } from '../../../types/booking';
import { formatDisplayDate, formatDisplayTimeRange } from '../../../utils/date';
import { Skeleton } from '../../ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../ui/tooltip';

interface UpcomingVisitsPanelProps {
  bookings: Booking[];
  config: SystemConfig;
  onOpenCalendar: () => void;
  onDetail: (booking: Booking) => void;
  isLoading?: boolean;
}

export const UpcomingVisitsPanel: React.FC<UpcomingVisitsPanelProps> = ({
  bookings,
  config,
  onOpenCalendar,
  onDetail,
  isLoading = false
}) => {
  const [open, setOpen] = useState(true);
  const contentId = useId();

  return (
    <section className="flex flex-col rounded-2xl border border-slate-200/90 bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 p-4 sm:p-5">
        {isLoading ? (
          <div className="min-w-0 flex-1 space-y-2" aria-busy="true" aria-label="Memuat jadwal terdekat">
            <Skeleton className="h-4 w-28 sm:h-[15px] sm:w-32" />
            <Skeleton className="h-3 w-44 max-w-full" />
          </div>
        ) : (
          <div className="min-w-0 flex-1">
            <h3 className="font-jakarta text-[20px] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900 md:font-sans md:text-[15px] md:font-semibold md:leading-tight md:tracking-tight">
              Jadwal Terdekat
            </h3>
            <p className="mt-0.5 text-xs leading-snug text-slate-500">
              Kunjungan terkonfirmasi mendatang.
            </p>
          </div>
        )}

        <div className="flex shrink-0 items-center gap-1.5">
          {isLoading ? (
            <Skeleton className="h-8 w-20 rounded-full" aria-label="Memuat tombol kalender" />
          ) : (
            <button
              type="button"
              onClick={onOpenCalendar}
              className="inline-flex items-center gap-1 rounded-full bg-brand-primary px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-brand-dark"
            >
              <span>Kalender</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
          <Tooltip placement="top">
            <TooltipTrigger>
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-controls={contentId}
                aria-label={open ? 'Sembunyikan Jadwal Terdekat' : 'Tampilkan Jadwal Terdekat'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
              >
                <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
            </TooltipTrigger>
            <TooltipContent showArrow>{open ? 'Sembunyikan bagian ini' : 'Tampilkan bagian ini'}</TooltipContent>
          </Tooltip>
        </div>
      </div>

      {open ? (
        <div id={contentId} className="p-4 sm:p-5">
          {isLoading ? (
            <div className="space-y-2.5" aria-busy="true" aria-label="Memuat jadwal terdekat">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3">
                  <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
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
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-light text-xs font-semibold text-brand-dark">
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
                    <div className="mt-2 flex items-center gap-2 border-t border-dashed border-slate-200/50 pt-2 sm:border-solid">
                      {!b.whatsapp && <span className="text-xs text-slate-400">Terjadwal</span>}
                      <div className="ml-auto flex items-center gap-1.5">
                        {b.whatsapp && (
                          <Tooltip placement="top">
                            <TooltipTrigger>
                              <a
                                href={`https://wa.me/${String(b.whatsapp).replace(/\D/g, '')}`}
                                target="_blank"
                                rel="noreferrer"
                                aria-label={`Hubungi ${b.visitorName || 'pengunjung'} via WhatsApp`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70 transition-colors hover:bg-emerald-100 hover:text-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-600"
                              >
                                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                              </a>
                            </TooltipTrigger>
                            <TooltipContent showArrow>Hubungi via WhatsApp</TooltipContent>
                          </Tooltip>
                        )}
                        <button
                          onClick={() => onDetail(b)}
                          className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
                        >
                          Detail
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
};
