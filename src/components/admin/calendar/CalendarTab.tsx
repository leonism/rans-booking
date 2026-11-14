import React, { useState } from 'react';
import type { Booking, SystemConfig } from '../../../types/booking';
import { CalendarGrid } from './CalendarGrid';
import { CalendarDayDetail } from './CalendarDayDetail';

interface CalendarTabProps {
  config: SystemConfig;
  bookings: Booking[];
}

export const CalendarTab: React.FC<CalendarTabProps> = ({ config, bookings }) => {
  const [calYear, setCalYear] = useState<number>(new Date().getFullYear());
  const [calMonth, setCalMonth] = useState<number>(new Date().getMonth());
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string | null>(null);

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
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
  );
};
