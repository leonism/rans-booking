import React, { useId, useState } from 'react';
import { CalendarDays, ChevronDown, Clock, Star, Users } from 'lucide-react';
import type { Booking, SystemConfig } from '@/src/types/booking';
import { resolvePurposeLabel } from '@/src/data/mockDatabase';
import { formatDisplayDate, formatDisplayTime, normalizeTimezone } from '@/src/utils/date';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface BookingScheduleProps {
  booking: Booking;
  config: SystemConfig;
  compact?: boolean;
}

/**
 * Visit schedule panel.
 * Preserves mint-green visual identity while keeping information dense and readable.
 * Layout: two logical columns; date/count on first row, time/category on second row.
 */
export const BookingSchedule: React.FC<BookingScheduleProps> = ({ booking, config, compact = false }) => {
  const tr = useAdminGlossary();
  const [open, setOpen] = useState(true);
  const contentId = useId();
  const purpose = resolvePurposeLabel(booking.purpose, config.visitPurposes);
  const timeRange = `${formatDisplayTime(booking.timeSlotStart, config.timeFormat)}–${formatDisplayTime(
    booking.timeSlotEnd,
    config.timeFormat
  )}`;

  const headerTextClass = 'text-[length:var(--text-11)]';
  const mainTextClass = compact ? 'text-[length:var(--text-14)]' : 'text-[length:var(--text-15)]';
  const secondaryTextClass = 'text-[length:var(--text-12)]';
  const iconClass = compact ? 'h-4 w-4' : 'h-[18px] w-[18px]';

  return (
    <section
      aria-label={tr('Jadwal kunjungan')}
      className={`rounded-panel border border-emerald-200/70 bg-emerald-50/70 ${compact ? 'px-3 py-2.5' : 'px-3.5 py-3'}`}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={contentId}
        className="flex w-full items-center justify-between gap-2 text-left rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
      >
        <span className={`font-semibold uppercase tracking-[length:var(--tracking-caps)] text-slate-500 ${headerTextClass}`}>
          {tr('Jadwal Kunjungan')}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      <div
        id={contentId}
        aria-hidden={!open}
        className={`grid transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <div className={compact ? 'pt-2' : 'pt-2.5'}>
            <div className={`grid grid-cols-[minmax(0,1.15fr)_1px_minmax(0,1fr)] items-start ${compact ? 'gap-x-2.5' : 'gap-x-3'}`}>
              <div className="min-w-0 space-y-2">
                <div className="flex items-start gap-2">
                  <CalendarDays className={`${iconClass} mt-0.5 shrink-0 text-emerald-700/70`} aria-hidden="true" />
                  <span className={`min-w-0 font-semibold leading-snug tracking-tight text-slate-900 ${mainTextClass}`}>
                    {formatDisplayDate(booking.visitDate, config.dateFormat)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className={`${iconClass} shrink-0 text-emerald-700/70`} aria-hidden="true" />
                  <span className={`min-w-0 whitespace-nowrap font-medium text-slate-600 ${secondaryTextClass}`}>
                    {timeRange}
                    <span className="ml-1 font-normal text-slate-500">{normalizeTimezone(config.timezone)}</span>
                  </span>
                </div>
              </div>

              <span className="self-stretch w-px rounded-full bg-emerald-600/15" aria-hidden="true" />

              <div className="min-w-0 space-y-2">
                <div className="flex items-center gap-2">
                  <Users className={`${iconClass} shrink-0 text-emerald-700/70`} aria-hidden="true" />
                  <span className={`min-w-0 truncate tabular-nums text-slate-600 ${secondaryTextClass}`}>
                    <span className={`font-semibold text-slate-900 ${mainTextClass}`}>{booking.visitorCount}</span>
                    <span className="ml-1">orang</span>
                  </span>
                </div>
                <div className="flex items-center gap-2 min-w-0">
                  <Star className={`${iconClass} shrink-0 text-emerald-700/70`} aria-hidden="true" />
                  <span
                    className={`inline-flex max-w-full min-w-0 items-center rounded-full bg-emerald-100 px-2.5 py-1 font-medium text-emerald-800 ${compact ? 'text-[length:var(--text-11)]' : 'text-[length:var(--text-12)]'}`}
                    title={purpose}
                  >
                    <span className="truncate">{purpose}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
