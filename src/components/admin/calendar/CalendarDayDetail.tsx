import React from 'react';
import type { CalendarDayDetailProps } from '@/src/components/admin/calendar/calendarDayDetailShared';
import { CalendarDaySummaryCard } from '@/src/components/admin/calendar/CalendarDaySummaryCard';
import { CalendarDayBookingsCard } from '@/src/components/admin/calendar/CalendarDayBookingsCard';

export { CalendarDaySummaryCard } from '@/src/components/admin/calendar/CalendarDaySummaryCard';
export { CalendarDayBookingsCard } from '@/src/components/admin/calendar/CalendarDayBookingsCard';
export type { CalendarDayDetailProps } from '@/src/components/admin/calendar/calendarDayDetailShared';

/** Backward-compatible combined view (Rincian Harian + Daftar Reservasi). */
export const CalendarDayDetail: React.FC<CalendarDayDetailProps> = ({
  selectedDate,
  config,
  bookings,
  className = '',
  onDetail
}) => {
  if (!selectedDate) {
    return <CalendarDaySummaryCard selectedDate={selectedDate} config={config} bookings={bookings} className={className} />;
  }

  return (
    <div className={`space-y-3 sm:space-y-4 ${className}`}>
      <CalendarDaySummaryCard selectedDate={selectedDate} config={config} bookings={bookings} />
      <CalendarDayBookingsCard selectedDate={selectedDate} config={config} bookings={bookings} onDetail={onDetail} />
    </div>
  );
};
