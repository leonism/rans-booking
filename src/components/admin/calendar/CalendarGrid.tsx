import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Booking, SystemConfig } from '../../../types/booking';
import { getDailyCapacity } from '../../../data/mockDatabase';
import { CALENDAR_WEEKDAYS, MONTH_NAMES } from '../constants';

interface CalendarGridProps {
  config: SystemConfig;
  bookings: Booking[];
  calYear: number;
  calMonth: number;
  selectedDate: string | null;
  onSelectDate: (date: string) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
}

export const CalendarGrid: React.FC<CalendarGridProps> = ({
  config,
  bookings,
  calYear,
  calMonth,
  selectedDate,
  onSelectDate,
  onPrevMonth,
  onNextMonth
}) => {
  const renderCalendarDays = () => {
    const firstDayIndex = new Date(calYear, calMonth, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const grid: React.ReactNode[] = [];

    // Empty lead slots
    for (let i = 0; i < firstDayIndex; i++) {
      grid.push(<div key={`empty-${i}`} className="h-20 bg-slate-50/50 rounded-lg border border-transparent" />);
    }

    // Days in current month
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${calYear}-${(calMonth + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
      const dayCapacity = getDailyCapacity(dateStr, config, bookings);
      const isSelected = selectedDate === dateStr;

      let badgeBg = 'bg-slate-100 text-slate-600';
      if (dayCapacity.status === 'closed') badgeBg = 'bg-slate-200 text-slate-500';
      else if (dayCapacity.status === 'full') badgeBg = 'bg-red-100 text-red-700 font-bold';
      else if (dayCapacity.status === 'moderate') badgeBg = 'bg-amber-100 text-amber-700';
      else if (dayCapacity.status === 'available') badgeBg = 'bg-emerald-50 text-emerald-700';

      grid.push(
        <button
          key={dateStr}
          type="button"
          onClick={() => onSelectDate(dateStr)}
          className={`h-20 p-2 text-left rounded-xl border flex flex-col justify-between transition-all relative ${
            isSelected
              ? 'border-[#D81B60] bg-rose-50/50 ring-2 ring-[#D81B60]/30'
              : 'border-slate-200 hover:border-slate-300 bg-white'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800 font-mono">{day}</span>
            {dayCapacity.isBlocked && (
              <span className="text-[10px] text-red-500" title="Tanggal Diblokir / Libur">
                ●
              </span>
            )}
          </div>
          <div className="mt-auto">
            {dayCapacity.isClosedDay ? (
              <span className="text-[10px] text-slate-400 block truncate">Tutup</span>
            ) : (
              <span className={`text-[10px] px-1.5 py-0.5 rounded block truncate font-mono ${badgeBg}`}>
                {dayCapacity.totalVisitors} / {config.maxVisitorsPerDay} org
              </span>
            )}
          </div>
        </button>
      );
    }

    return grid;
  };

  return (
    <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-2xs p-5">
      {/* Calendar Month Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-bold text-slate-900">
          {MONTH_NAMES[calMonth]} {calYear}
        </h2>
        <div className="flex items-center gap-1">
          <button
            onClick={onPrevMonth}
            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 transition-colors"
          >
            <ChevronLeft className="w-4 h-4 text-slate-600" />
          </button>
          <button
            onClick={onNextMonth}
            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 transition-colors"
          >
            <ChevronRight className="w-4 h-4 text-slate-600" />
          </button>
        </div>
      </div>

      {/* Weekday Names */}
      <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-slate-500 mb-2">
        {CALENDAR_WEEKDAYS.map(day => (
          <span key={day}>{day}</span>
        ))}
      </div>

      {/* Calendar Days Grid */}
      <div className="grid grid-cols-7 gap-1.5">
        {renderCalendarDays()}
      </div>

      <div className="flex items-center gap-4 text-[11px] text-slate-500 mt-4 pt-3 border-t border-slate-200">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded bg-emerald-100 border border-emerald-300" />
          Tersedia
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded bg-amber-100 border border-amber-300" />
          Mendekati Kuota
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded bg-red-100 border border-red-300" />
          Penuh ({config.maxVisitorsPerDay}+ org)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded bg-slate-200" />
          Tutup / Libur
        </span>
      </div>
    </div>
  );
};
