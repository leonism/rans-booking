import React from 'react';
import { CalendarCheck2, CalendarDays, CalendarRange, ChevronLeft, ChevronRight, List } from 'lucide-react';
import type { Booking, SystemConfig } from '@/src/types/booking';
import { getDailyCapacity } from '@/src/data/mockDatabase';
import { todayString } from '@/src/utils/date';
import { CALENDAR_WEEKDAYS, MONTH_NAMES } from '@/src/components/admin/constants';
import { useI18n } from '@/src/i18n/LanguageContext';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';
import { Tabs } from '@/src/components/ui/Tabs';

interface CalendarGridProps {
  config: SystemConfig;
  bookings: Booking[];
  calYear: number;
  calMonth: number;
  monthDirection?: 'next' | 'prev';
  selectedDate: string | null;
  onSelectDate: (date: string) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onToday: () => void;
  viewMode?: 'month' | 'week' | 'agenda';
  onViewModeChange?: (mode: 'month' | 'week' | 'agenda') => void;
}

/** Tone per capacity status, shared by the day cell and the legend. */
const DAY_TONES = {
  available: {
    cell: 'bg-emerald-50/70 text-emerald-800 sm:bg-white sm:text-slate-800',
    dot: 'bg-emerald-500',
    badge: 'bg-emerald-50 text-emerald-700'
  },
  moderate: {
    cell: 'bg-amber-50/80 text-amber-800 sm:bg-white sm:text-slate-800',
    dot: 'bg-amber-500',
    badge: 'bg-amber-100 text-amber-700'
  },
  full: {
    cell: 'bg-red-50/80 text-red-800 sm:bg-white sm:text-slate-800',
    dot: 'bg-red-500',
    badge: 'bg-red-100 text-red-700 font-bold'
  },
  closed: {
    cell: 'bg-slate-100/80 text-slate-500 sm:bg-white sm:text-slate-800',
    dot: 'bg-slate-400',
    badge: 'bg-slate-200 text-slate-500'
  },
  past: {
    cell: 'bg-slate-50 text-slate-400 sm:bg-white sm:text-slate-400',
    dot: 'bg-slate-300',
    badge: 'bg-slate-100 text-slate-400'
  },
  event: {
    cell: 'bg-amber-50/80 text-amber-900 sm:bg-white sm:text-slate-800',
    dot: 'bg-amber-500',
    badge: 'bg-amber-100 text-amber-800 font-semibold'
  }
} as const;

export const CalendarGrid: React.FC<CalendarGridProps> = ({
  config,
  bookings,
  calYear,
  calMonth,
  monthDirection = 'next',
  selectedDate,
  onSelectDate,
  onPrevMonth,
  onNextMonth,
  onToday,
  viewMode,
  onViewModeChange
}) => {
  const { t } = useI18n();
  const tr = useAdminGlossary();
  // Month and weekday labels follow the admin language; constants stay the ID fallback.
  const monthNames = (t('admin.calendar.monthsShort') as string[] | undefined) ?? MONTH_NAMES;
  const weekdayNames = (t('admin.calendar.weekdaysShort') as string[] | undefined) ?? CALENDAR_WEEKDAYS;
  const todayStr = todayString();
  const monthPrefix = `${calYear}-${(calMonth + 1).toString().padStart(2, '0')}`;
  const now = new Date();
  const isPastMonth =
    calYear < now.getFullYear() || (calYear === now.getFullYear() && calMonth < now.getMonth());

  // Month summary: enough context to read the grid without opening each day.
  const monthStats = bookings.reduce(
    (acc, booking) => {
      if (!(booking.visitDate || '').startsWith(monthPrefix)) return acc;
      const countsAsRecorded = booking.status === 'approved' || booking.status === 'completed';
      if (isPastMonth ? countsAsRecorded : booking.status === 'approved') {
        acc.visits += 1;
        acc.visitors += Number(booking.visitorCount) || 0;
      } else if (!isPastMonth && booking.status === 'pending') {
        acc.pending += 1;
      }
      return acc;
    },
    { visits: 0, visitors: 0, pending: 0 }
  );

  const renderCalendarDays = () => {
    const firstDayIndex = new Date(calYear, calMonth, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const grid: React.ReactNode[] = [];

    // Empty lead slots
    for (let i = 0; i < firstDayIndex; i++) {
      grid.push(
        <div
          key={`empty-${i}`}
          className="h-12 rounded-lg border border-transparent sm:h-16 sm:rounded-xl md:h-[4.5rem] lg:h-20"
        />
      );
    }

    // Days in current month
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${monthPrefix}-${day.toString().padStart(2, '0')}`;
      const dayCapacity = getDailyCapacity(dateStr, config, bookings);
      const isSelected = selectedDate === dateStr;
      const tone = DAY_TONES[dayCapacity.status];
      const isToday = dateStr === todayStr;
      const maxVisitors = Number(config.maxVisitorsPerDay) || 25;
      const isHistoricalOpenDay = dayCapacity.isPast && !dayCapacity.isClosedDay && !dayCapacity.isBlocked;
      const mobileLabel = dayCapacity.isClosedDay
        ? String(t('admin.calendar.closed'))
        : isHistoricalOpenDay
          ? `${dayCapacity.totalVisitors}/${maxVisitors}`
          : String(dayCapacity.totalVisitors);
      const smLabel = dayCapacity.isClosedDay
        ? String(t('admin.calendar.closed'))
        : `${dayCapacity.totalVisitors}/${maxVisitors}`;
      const ariaOccupancy = dayCapacity.isClosedDay
        ? String(t('admin.calendar.closedOrHoliday'))
        : isHistoricalOpenDay
          ? `${String(t('admin.calendar.historicalPerf'))} ${dayCapacity.totalVisitors}/${maxVisitors} ${String(t('admin.bookings.guests'))}`
          : `${dayCapacity.totalVisitors}/${maxVisitors} ${String(t('admin.calendar.quotaFilled'))}`;

      grid.push(
        <button
          key={dateStr}
          type="button"
          onClick={() => onSelectDate(dateStr)}
          aria-pressed={isSelected}
          aria-label={`${day} ${monthNames[calMonth]} ${calYear}${isToday ? `, ${t('admin.a11y.today')}` : ''}, ${ariaOccupancy}${dayCapacity.isBlocked ? `, ${t('admin.a11y.blocked')}` : ''}`}
          className={`flex h-12 flex-col justify-between rounded-lg border p-1 text-left transition-[color,background-color,border-color,box-shadow,transform] duration-150 active:scale-[var(--scale-press-sm)] motion-reduce:active:scale-100 sm:h-16 sm:rounded-xl sm:p-2 md:h-[4.5rem] lg:h-20 ${tone.cell} ${
            isSelected
              ? 'border-brand-primary ring-2 ring-brand-primary/30'
              : isToday
                ? 'border-brand-primary/60 ring-1 ring-brand-primary/20'
                : 'border-slate-200 hover:border-slate-300'
          }`}
        >
          <span className="flex w-full items-start justify-between gap-0.5 leading-none">
            <span
              className={`font-mono text-[length:var(--text-11)] font-semibold sm:text-xs ${
                isToday ? 'rounded bg-brand-primary px-1 py-px text-white' : ''
              }`}
            >
              {day}
            </span>
            {dayCapacity.isBlocked && (
              <span className="text-[length:var(--text-10)] font-semibold leading-none text-red-600" title={String(t('admin.a11y.addBlockedDate'))} aria-hidden="true">
                ●
              </span>
            )}
          </span>

          {/* Phone: visitor count, or historical performance on past open days — the cell tint carries the status. */}
          <span className="block truncate font-mono text-[length:var(--text-11)] font-semibold leading-none sm:hidden">
            {mobileLabel}
          </span>

          {/* sm+: full "visitors / quota" or historical performance badge. */}
          <span
            className={`hidden truncate rounded-md px-1.5 py-0.5 text-[length:var(--text-11)] font-mono font-medium sm:block ${tone.badge}`}
          >
            {smLabel}
          </span>
        </button>
      );
    }

    return grid;
  };

  const legend = [
    { key: 'available', label: String(t('admin.calendar.available')) },
    { key: 'moderate', label: String(t('admin.calendar.nearQuota')) },
    { key: 'full', label: String(t('admin.calendar.fullWithCount', { count: config.maxVisitorsPerDay })) },
    { key: 'closed', label: String(t('admin.calendar.closedHoliday')) }
  ] as const;

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white mobile-dark-main-bg p-3 sm:p-5 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none dark:lg:bg-transparent">
      {/* Calendar Month Header */}
      <div className="mb-3 flex flex-col gap-2 sm:mb-4 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex min-w-0 items-center gap-2 font-jakarta text-[length:var(--text-20)] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900">
              <CalendarDays className="h-4 w-4 shrink-0 text-brand-dark" aria-hidden="true" />
              <span className="truncate">{monthNames[calMonth]} {calYear}</span>
            </h2>
            <div className="flex shrink-0 items-center gap-1 sm:hidden">
              <button type="button" onClick={onPrevMonth} aria-label={String(t('admin.a11y.prevMonth'))} className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white ring-1 ring-slate-200 transition-colors hover:bg-slate-50 active:scale-95"><ChevronLeft className="h-4 w-4 text-slate-600" /></button>
              <button type="button" onClick={onNextMonth} aria-label={String(t('admin.a11y.nextMonth'))} className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white ring-1 ring-slate-200 transition-colors hover:bg-slate-50 active:scale-95"><ChevronRight className="h-4 w-4 text-slate-600" /></button>
            </div>
          </div>
          <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">
            <span className="font-semibold tabular-nums text-slate-700">{monthStats.visitors}</span>{' '}
            {String(t('admin.bookings.guests'))} · {monthStats.visits} {isPastMonth ? String(t('admin.bookings.recordedWord')) : String(t('admin.bookings.approvedWord'))}
            {!isPastMonth && monthStats.pending > 0 && ` · ${monthStats.pending} menunggu`}
          </p>
          <p className="mt-0.5 text-[length:var(--text-11)] text-slate-500 sm:hidden">{String(t('admin.a11y.gridCapacityHint'))}</p>
        </div>
        <div className="flex shrink-0 flex-nowrap items-center gap-1 sm:justify-end">
          {onViewModeChange && viewMode && (
            <div className="inline-flex items-center gap-1">
              <Tabs selectedKey={viewMode} onSelectionChange={(key) => onViewModeChange(key as 'month' | 'week' | 'agenda')} followHover className="inline-flex">
                <Tabs.ListContainer className="inline-flex rounded-xl bg-slate-100 p-0.5 sm:p-1">
                  <Tabs.List aria-label={String(t('admin.calendar.viewMonth'))} className="flex items-center gap-0 rounded-xl" indicatorClassName="rounded-lg bg-white shadow-sm ring-2 ring-brand-primary">
                    {([
                      { id: 'month', label: String(t('admin.calendar.viewMonth')), Icon: CalendarDays },
                      { id: 'week', label: String(t('admin.calendar.viewWeek')), Icon: CalendarRange },
                      { id: 'agenda', label: String(t('admin.calendar.viewAgenda')), Icon: List },
                    ] as const).map((item) => {
                      const Icon = item.Icon;
                      return (
                        <Tabs.Tab
                          key={item.id}
                          id={item.id}
                          className={`inline-flex min-h-8 items-center justify-center gap-1.5 rounded-lg px-1.5 text-[length:var(--text-11)] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary sm:min-h-9 sm:px-2.5 sm:text-xs ${viewMode === item.id ? 'text-slate-900' : 'text-slate-600 hover:text-slate-900'}`}
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{item.label}</span>
                        </Tabs.Tab>
                      );
                    })}
                  </Tabs.List>
                </Tabs.ListContainer>
              </Tabs>
              <button
                type="button"
                onClick={onToday}
                className="inline-flex min-h-8 items-center justify-center gap-1.5 rounded-lg px-1.5 text-[length:var(--text-11)] font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary sm:min-h-9 sm:px-2.5 sm:text-xs"
              >
                <CalendarCheck2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{String(t('admin.calendar.today')) === 'admin.calendar.today' ? String(t('admin.a11y.today')) : String(t('admin.calendar.today'))}</span>
              </button>
            </div>
          )}
          <button type="button" onClick={onPrevMonth} aria-label={String(t('admin.a11y.prevMonth'))} className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white ring-1 ring-slate-200 transition-colors hover:bg-slate-50 active:scale-95 sm:inline-flex sm:h-9 sm:w-9"><ChevronLeft className="h-4 w-4 text-slate-600" /></button>
          <button type="button" onClick={onNextMonth} aria-label={String(t('admin.a11y.nextMonth'))} className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white ring-1 ring-slate-200 transition-colors hover:bg-slate-50 active:scale-95 sm:inline-flex sm:h-9 sm:w-9"><ChevronRight className="h-4 w-4 text-slate-600" /></button>
        </div>
      </div>

      {/* Weekday Names */}
      <div className="mb-1.5 grid grid-cols-7 gap-1 text-center text-[length:var(--text-11)] font-medium text-slate-500 sm:mb-2 sm:gap-1.5 sm:text-xs">
        {weekdayNames.map(day => (
          <span key={day}>{day}</span>
        ))}
      </div>

      {/* Calendar Days Grid — keyed so month changes enter from the travel direction. */}
      <div
        key={`${calYear}-${calMonth}`}
        className={`grid grid-cols-7 gap-1 sm:gap-1.5 ${
          monthDirection === 'prev' ? 'animate-calendar-prev' : 'animate-calendar-next'
        }`}
      >
        {renderCalendarDays()}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-slate-100 pt-3 text-[length:var(--text-11)] text-slate-500 sm:mt-4 sm:text-xs">
        {legend.map(item => (
          <span key={item.key} className="flex items-center gap-1.5">
            <span className={`h-2 w-2 shrink-0 rounded-full ${DAY_TONES[item.key].dot}`} />
            {item.label}
          </span>
        ))}
        <span className="flex items-center gap-1.5">
          <span className="text-[length:var(--text-10)] font-semibold leading-none text-red-600">●</span>
          Diblokir
        </span>
        <span className="flex items-center gap-1.5">
          <span className="rounded bg-brand-primary px-1 py-px text-[length:var(--text-10)] font-semibold leading-none text-white">N</span>{tr('Hari ini')}</span>
      </div>
    </div>
  );
};
