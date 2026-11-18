import React from 'react';
import { Calendar as CalendarIcon, Clock, Users } from 'lucide-react';
import type { Booking, SystemConfig } from '../../../types/booking';
import { PURPOSE_LABELS } from '../constants';
import { formatDisplayDate, formatDisplayTimeRange } from '../../../utils/date';
import { Badge } from '../../ui/badge';

interface BookingScheduleProps {
  booking: Booking;
  config: SystemConfig;
}

/**
 * One tinted surface for the whole visit: date and time on the left, group size
 * and purpose on the right. Stacks below 400px so 320px screens never clip.
 */
export const BookingSchedule: React.FC<BookingScheduleProps> = ({ booking, config }) => {
  const purpose = PURPOSE_LABELS[booking.purpose] ?? 'Lainnya';

  return (
    <section
      aria-label="Jadwal kunjungan"
      className="rounded-panel bg-slate-50/80 px-3.5 py-3 ring-1 ring-inset ring-slate-200/60"
    >
      <div className="grid gap-3 @min-[340px]:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] @min-[340px]:gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <CalendarIcon className="h-4 w-4 shrink-0 text-brand-dark" aria-hidden="true" />
            <span className="min-w-0 break-words text-[15px] font-semibold leading-snug text-slate-900">
              {formatDisplayDate(booking.visitDate, config.dateFormat)}
            </span>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-mono text-xs text-slate-600">
            <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
            <span className="whitespace-nowrap">
              {formatDisplayTimeRange(booking.timeSlotStart, booking.timeSlotEnd, config.timeFormat)}
            </span>
            <span className="font-sans text-[11px] text-slate-400">WIB</span>
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[13px] font-semibold text-slate-800">
            <Users className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
            <span className="tabular-nums">{booking.visitorCount} orang</span>
          </div>
          <Badge className="mt-1.5 max-w-full">
            <span className="truncate">{purpose}</span>
          </Badge>
        </div>
      </div>
    </section>
  );
};
