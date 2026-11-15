import React, { useEffect, useRef, useState } from 'react';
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
  // Which way the month is travelling, so the grid enters from the matching side.
  const [monthDirection, setMonthDirection] = useState<'next' | 'prev'>('next');
  // Today is pre-selected so the detail panel is useful on first paint (mobile especially).
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string | null>(() => todayString());
  const detailRef = useRef<HTMLDivElement | null>(null);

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

  // On small screens the detail sits below the grid — bring it into view after a selection.
  useEffect(() => {
    if (!selectedCalendarDate) return;
    if (typeof window === 'undefined' || !window.matchMedia('(max-width: 1023px)').matches) return;
    const el = detailRef.current;
    if (!el) return;
    const id = window.requestAnimationFrame(() => {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    return () => window.cancelAnimationFrame(id);
  }, [selectedCalendarDate]);

  return (
    <div className="space-y-6">
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:space-y-6 sm:p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <CalendarDays className="h-4 w-4 text-brand-dark" aria-hidden="true" />
              <span>Kalender & Kepadatan</span>
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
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
            monthDirection={monthDirection}
            selectedDate={selectedCalendarDate}
            onSelectDate={setSelectedCalendarDate}
            onPrevMonth={handlePrevMonth}
            onNextMonth={handleNextMonth}
            onToday={handleToday}
          />

          <div ref={detailRef} className="scroll-mt-24">
            <CalendarDayDetail
              selectedDate={selectedCalendarDate}
              config={config}
              bookings={bookings}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
