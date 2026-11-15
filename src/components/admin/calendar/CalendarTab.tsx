import React, { useState } from 'react';
import { CalendarDays } from 'lucide-react';
import type { Booking, SystemConfig } from '../../../types/booking';
import { todayString } from '../../../utils/date';
import { CalendarGrid } from './CalendarGrid';
import { CalendarDayDetail } from './CalendarDayDetail';

interface CalendarTabProps {
  config: SystemConfig;
  bookings: Booking[];
}

export const CalendarTab: React.FC<CalendarTabProps> = ({ config, bookings }) => {
  const [calYear, setCalYear] = useState<number>(new Date().getFullYear());
  const [calMonth, setCalMonth] = useState<number>(new Date().getMonth());
  // Today is pre-selected so the detail panel is useful on first paint (mobile especially).
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string | null>(() => todayString());

  const handlePrevMonth = () => {
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear(calYear - 1);
    } else {
      setCalMonth(calMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear(calYear + 1);
    } else {
      setCalMonth(calMonth + 1);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-4 sm:p-6 space-y-4 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-[#C2185B]" aria-hidden="true" />
              <span>Kalender & Kepadatan</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Pantau kepadatan kunjungan harian, tanggal libur, dan rincian tamu terjadwal.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 pt-1 sm:gap-6 lg:grid-cols-3 lg:pt-2">
          <CalendarGrid
            config={config}
            bookings={bookings}
            calYear={calYear}
            calMonth={calMonth}
            selectedDate={selectedCalendarDate}
            onSelectDate={setSelectedCalendarDate}
            onPrevMonth={handlePrevMonth}
            onNextMonth={handleNextMonth}
          />

          <CalendarDayDetail
            selectedDate={selectedCalendarDate}
            config={config}
            bookings={bookings}
          />
        </div>
      </div>
    </div>
  );
};
