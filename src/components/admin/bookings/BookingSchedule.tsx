import React, { useId, useState } from 'react';
import { Calendar as CalendarIcon, ChevronDown, Clock, Star, Users } from 'lucide-react';
import type { Booking, BookingStatus, SystemConfig } from '../../../types/booking';
import { resolvePurposeLabel } from '../../../data/mockDatabase';
import { formatDisplayDate, formatDisplayTime } from '../../../utils/date';

interface BookingScheduleProps {
  booking: Booking;
  config: SystemConfig;
  compact?: boolean;
}

/** Panel tint follows the booking state like a boarding-pass ticket. */
const TINTS: Record<BookingStatus, { panel: string; divider: string; date: string; pill: string }> = {
  pending: {
    panel: 'bg-amber-50/80 ring-amber-500/15',
    divider: 'bg-amber-500/20',
    date: 'text-amber-900',
    pill: 'bg-amber-100 text-amber-800'
  },
  approved: {
    panel: 'bg-emerald-50/80 ring-emerald-500/15',
    divider: 'bg-emerald-500/20',
    date: 'text-emerald-900',
    pill: 'bg-emerald-100 text-emerald-800'
  },
  completed: {
    panel: 'bg-blue-50/80 ring-blue-500/15',
    divider: 'bg-blue-500/20',
    date: 'text-blue-900',
    pill: 'bg-blue-100 text-blue-800'
  },
  declined: {
    panel: 'bg-slate-50 ring-slate-300/40',
    divider: 'bg-slate-300/60',
    date: 'text-slate-700',
    pill: 'bg-slate-100 text-slate-600'
  },
  cancelled: {
    panel: 'bg-slate-50 ring-slate-300/40',
    divider: 'bg-slate-300/60',
    date: 'text-slate-700',
    pill: 'bg-slate-100 text-slate-600'
  },
  no_show: {
    panel: 'bg-orange-50/80 ring-orange-500/15',
    divider: 'bg-orange-500/20',
    date: 'text-orange-900',
    pill: 'bg-orange-100 text-orange-800'
  }
};

/**
 * One tinted surface for the whole visit: date + time on the left,
 * purpose chip + group size on the right, split by a hairline divider.
 *
 * Layout is a fixed two-column grid so both sides stay stable across
 * viewport widths; individual items use flex for icon + text alignment.
 */
export const BookingSchedule: React.FC<BookingScheduleProps> = ({ booking, config, compact = false }) => {
  const [open, setOpen] = useState(true);
  const contentId = useId();
  const purpose = resolvePurposeLabel(booking.purpose, config.visitPurposes);
  const tint = TINTS[booking.status];
  const timeRange = `${formatDisplayTime(booking.timeSlotStart, config.timeFormat)}–${formatDisplayTime(
    booking.timeSlotEnd,
    config.timeFormat
  )}`;

  return (
    <section
      aria-label="Jadwal kunjungan"
      className={`rounded-panel ring-1 ring-inset ${tint.panel} ${compact ? 'px-2.5 py-2' : 'px-3 py-2.5'}`}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={contentId}
        className={`flex w-full items-center justify-between gap-2 text-left ${compact ? 'mb-0' : 'mb-0'}`}
      >
        <span className={`font-semibold uppercase tracking-[0.07em] text-slate-400 ${compact ? 'text-[9px]' : 'text-[10px]'}`}>
          Jadwal Kunjungan
        </span>
        <ChevronDown
          className={`shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''} ${compact ? 'h-3.5 w-3.5' : 'h-4 w-4'}`}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div id={contentId} className={compact ? 'mt-1' : 'mt-1.5'}>
          <div className={`grid grid-cols-[minmax(0,1.1fr)_1px_minmax(0,1fr)] ${compact ? 'gap-x-2' : 'gap-x-2.5'}`}>
            {/* Left: Date + Time */}
            <div className="min-w-0">
              <div className="flex items-start gap-1.5">
                <CalendarIcon className={`mt-[2px] shrink-0 text-slate-400 ${compact ? 'h-3 w-3' : 'h-3.5 w-3.5 sm:h-4 sm:w-4'}`} aria-hidden="true" />
                <span className={`min-w-0 font-bold leading-snug tracking-tight ${tint.date} ${compact ? 'text-[12px]' : 'text-[13px] sm:text-[14px]'}`}>
                  {formatDisplayDate(booking.visitDate, config.dateFormat)}
                </span>
              </div>
              <div className={`flex items-center gap-1.5 leading-snug text-slate-500 ${compact ? 'mt-0.5 text-[10.5px]' : 'mt-1 text-[11.5px] sm:mt-1.5 sm:text-[12px]'}`}>
                <Clock className={`shrink-0 text-slate-400 ${compact ? 'h-3 w-3' : 'h-3.5 w-3.5'}`} aria-hidden="true" />
                <span className="min-w-0 whitespace-nowrap font-medium">
                  {timeRange}
                  <span className={`ml-1 font-normal text-slate-400 ${compact ? 'text-[9.5px]' : 'text-[10.5px] sm:text-[11px]'}`}>WIB</span>
                </span>
              </div>
            </div>

            {/* Hairline divider */}
            <span className={`my-0.5 w-px rounded-full ${tint.divider}`} aria-hidden="true" />

            {/* Right: Visitor count + Purpose chip */}
            <div className="min-w-0">
              <div className={`flex items-center gap-1.5 leading-snug text-slate-600 ${compact ? 'text-[10.5px]' : 'text-[11.5px] sm:text-[12px]'}`}>
                <Users className={`shrink-0 text-slate-400 ${compact ? 'h-3 w-3' : 'h-3.5 w-3.5 sm:h-4 sm:w-4'}`} aria-hidden="true" />
                <span className="truncate tabular-nums">
                  <span className={`font-bold text-slate-800 ${compact ? 'text-[12px]' : 'text-[13px] sm:text-[14px]'}`}>{booking.visitorCount}</span>
                  <span className="ml-1 text-slate-500">orang</span>
                </span>
              </div>
              <div className={compact ? 'mt-0.5' : 'mt-1 sm:mt-1.5'}>
                <span
                  className={`inline-flex max-w-full items-center gap-1 rounded-full font-semibold leading-tight ${tint.pill} ${compact ? 'px-1.5 py-[2px] text-[10px]' : 'px-2 py-[3px] text-[10.5px] sm:text-[11px]'}`}
                >
                  <Star className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{purpose}</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
};
