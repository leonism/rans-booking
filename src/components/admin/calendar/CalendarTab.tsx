import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, CalendarRange, ListOrdered } from 'lucide-react';
import type { Booking, SystemConfig } from '../../../types/booking';
import { todayString } from '../../../utils/date';
import { Skeleton } from '../../ui/skeleton';
import { CalendarGrid } from './CalendarGrid';
import { CalendarDayBookingsCard, CalendarDaySummaryCard } from './CalendarDayDetail';
import { BookingDetailModal } from '../bookings/modals/BookingDetailModal';
import { CalendarWeekView } from './CalendarWeekView';
import { CalendarAgendaView } from './CalendarAgendaView';

type CalendarViewMode = 'month' | 'week' | 'agenda';

interface CalendarTabProps {
  config: SystemConfig;
  bookings: Booking[];
  isLoading?: boolean;
  onUpdateConfig?: (config: SystemConfig) => void | Promise<unknown>;
  readOnly?: boolean;
}

export const CalendarTab: React.FC<CalendarTabProps> = ({
  config,
  bookings,
  isLoading = false,
  onUpdateConfig,
  readOnly = false
}) => {
  const [viewMode, setViewMode] = useState<CalendarViewMode>('month');
  const [calYear, setCalYear] = useState<number>(new Date().getFullYear());
  const [calMonth, setCalMonth] = useState<number>(new Date().getMonth());
  // Which way the month is travelling, so the grid enters from the matching side.
  const [monthDirection, setMonthDirection] = useState<'next' | 'prev'>('next');
  // Today is pre-selected so the detail panel is useful on first paint (mobile especially).
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string | null>(() => todayString());
  const [detailBookingId, setDetailBookingId] = useState<string | null>(null);
  const detailRef = useRef<HTMLDivElement | null>(null);
  const headingRef = useRef<HTMLDivElement | null>(null);
  const didMountDetailScroll = useRef(false);

  const selectedBookingDetail = detailBookingId
    ? bookings.find((b) => b.id === detailBookingId) ?? null
    : null;

  // On mobile, bring "Kalender & Kepadatan" into view when the tab opens.
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia('(max-width: 767px)').matches) return;
    const el = headingRef.current;
    if (!el) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const id = window.requestAnimationFrame(() => {
      el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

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

  const shiftSelectedDate = (days: number) => {
    const base = selectedCalendarDate || todayString();
    const d = new Date(`${base}T00:00:00`);
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const next = `${y}-${m}-${day}`;
    setSelectedCalendarDate(next);
    setCalYear(y);
    setCalMonth(Number(m) - 1);
  };

  // On small screens the detail sits below the grid — bring it into view after a selection.
  // Skip the initial mount so opening the Kalender tab can land on "Kalender & Kepadatan" instead.
  useEffect(() => {
    if (!selectedCalendarDate) return;
    if (!didMountDetailScroll.current) {
      didMountDetailScroll.current = true;
      return;
    }
    if (typeof window === 'undefined' || !window.matchMedia('(max-width: 1023px)').matches) return;
    const el = detailRef.current;
    if (!el) return;
    const id = window.requestAnimationFrame(() => {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    return () => window.cancelAnimationFrame(id);
  }, [selectedCalendarDate]);

  const viewModes: { id: CalendarViewMode; label: string; icon: React.ElementType }[] = [
    { id: 'month', label: 'Bulan', icon: CalendarDays },
    { id: 'week', label: 'Minggu', icon: CalendarRange },
    { id: 'agenda', label: 'Agenda', icon: ListOrdered }
  ];

  return (
    <div className="space-y-3 sm:space-y-6">
      <div className="space-y-3 rounded-2xl border-0 bg-transparent px-0 pb-4 pt-0 shadow-none sm:space-y-4 sm:pb-5 md:border md:border-slate-200/90 md:bg-white md:p-6 md:shadow-surface">
        <div ref={headingRef} className="scroll-mt-4 flex flex-col gap-3 pb-2 sm:flex-row sm:items-start sm:justify-between sm:pb-4">
          <div>
            <h2 className="flex items-center gap-2 font-jakarta text-[20px] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900">
              <CalendarDays className="h-4 w-4 text-brand-dark" aria-hidden="true" />
              <span>Kalender & Kepadatan</span>
            </h2>
            <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[13px]">
              Pantau kepadatan harian, tanggal libur, dan rincian tamu terjadwal.
            </p>
          </div>
          <div className="inline-flex w-full rounded-xl bg-slate-100 p-1 sm:w-auto" role="tablist" aria-label="Mode tampilan kalender">
            {viewModes.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={viewMode === id}
                onClick={() => setViewMode(id)}
                className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors sm:flex-none sm:text-[13px] ${
                  viewMode === id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-5" aria-busy="true" aria-label="Memuat kalender">
            <div className="space-y-3 rounded-2xl border border-slate-200/70 bg-slate-50/30 p-4 lg:col-span-2 lg:row-start-1">
              <div className="flex items-center justify-between gap-2">
                <Skeleton className="h-8 w-28 rounded-lg" />
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-8 w-28 rounded-lg" />
              </div>
              <div className="grid grid-cols-7 gap-2">
                {Array.from({ length: 7 }).map((_, i) => (
                  <Skeleton key={`h-${i}`} className="h-4 w-full rounded" />
                ))}
              </div>
              <div className="grid grid-cols-7 gap-2">
                {Array.from({ length: 35 }).map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full rounded-xl sm:h-20" />
                ))}
              </div>
            </div>
            <div className="space-y-4 md:grid md:grid-cols-2 md:gap-4 md:space-y-0 lg:col-span-1 lg:col-start-3 lg:row-start-1 lg:block lg:space-y-5">
              <div className="space-y-3 rounded-2xl border border-slate-200/70 bg-slate-50/30 p-4">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-4 w-28" />
                <div className="space-y-2 pt-2">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-14 w-full rounded-xl" />
                  ))}
                </div>
              </div>
              <div className="space-y-3 rounded-2xl border border-slate-200/70 bg-slate-50/30 p-4">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-4 w-28" />
                <div className="space-y-2 pt-2">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full rounded-xl" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid animate-enter grid-cols-1 gap-4 motion-reduce:animate-none lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <div className="min-w-0 lg:row-start-1">
              {viewMode === 'month' && (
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
              )}
              {viewMode === 'week' && (
                <CalendarWeekView
                  config={config}
                  bookings={bookings}
                  anchorDate={selectedCalendarDate || todayString()}
                  selectedDate={selectedCalendarDate}
                  onSelectDate={setSelectedCalendarDate}
                  onPrevWeek={() => shiftSelectedDate(-7)}
                  onNextWeek={() => shiftSelectedDate(7)}
                  onToday={handleToday}
                />
              )}
              {viewMode === 'agenda' && (
                <CalendarAgendaView
                  config={config}
                  bookings={bookings}
                  onSelectDate={setSelectedCalendarDate}
                  onDetail={(booking) => setDetailBookingId(booking.id)}
                />
              )}
            </div>

            <div ref={detailRef} className="scroll-mt-28 min-w-0 space-y-4 md:grid md:grid-cols-2 md:gap-4 md:space-y-0 lg:col-start-2 lg:row-start-1 lg:block lg:space-y-5">
              <CalendarDaySummaryCard
                selectedDate={selectedCalendarDate}
                config={config}
                bookings={bookings}
                onDetail={(booking) => setDetailBookingId(booking.id)}
                onUpdateConfig={onUpdateConfig}
                readOnly={readOnly}
              />

              <CalendarDayBookingsCard
                selectedDate={selectedCalendarDate}
                config={config}
                bookings={bookings}
                onDetail={(booking) => setDetailBookingId(booking.id)}
              />
            </div>
          </div>
        )}
      </div>

      {selectedBookingDetail && (
        <BookingDetailModal
          booking={selectedBookingDetail}
          config={config}
          onClose={() => setDetailBookingId(null)}
        />
      )}
    </div>
  );
};
