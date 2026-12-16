import React, { useMemo } from 'react';
import { CalendarCheck2, CalendarDays, CalendarRange, ChevronLeft, ChevronRight, List } from 'lucide-react';
import type { Booking, SystemConfig } from '@/src/types/booking';
import { getDailyCapacity } from '@/src/data/mockDatabase';
import { formatDisplayDate, todayString } from '@/src/utils/date';
import { useI18n } from '@/src/i18n/LanguageContext';
import { Tabs } from '@/src/components/ui/Tabs';

interface CalendarWeekViewProps {
  config: SystemConfig;
  bookings: Booking[];
  anchorDate: string; // YYYY-MM-DD
  selectedDate: string | null;
  onSelectDate: (date: string) => void;
  onPrevWeek: () => void;
  onNextWeek: () => void;
  onToday: () => void;
  viewMode?: 'month' | 'week' | 'agenda';
  onViewModeChange?: (mode: 'month' | 'week' | 'agenda') => void;
}

function toDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function startOfWeek(dateStr: string): Date {
  const d = new Date(`${dateStr}T00:00:00`);
  const day = d.getDay(); // 0 Sun
  d.setDate(d.getDate() - day);
  return d;
}

const TONE: Record<string, string> = {
  available: 'bg-emerald-50 text-emerald-800 ring-emerald-200/70',
  moderate: 'bg-amber-50 text-amber-800 ring-amber-200/70',
  full: 'bg-red-50 text-red-700 ring-red-200/70',
  closed: 'bg-slate-100 text-slate-500 ring-slate-200/70',
  past: 'bg-slate-50 text-slate-500 ring-slate-200/70',
  event: 'bg-amber-50 text-amber-900 ring-amber-200/70'
};

const DOT: Record<string, string> = {
  available: 'bg-emerald-500',
  moderate: 'bg-amber-500',
  full: 'bg-red-500',
  closed: 'bg-slate-400',
  past: 'bg-slate-300',
  event: 'bg-amber-500'
};

export const CalendarWeekView: React.FC<CalendarWeekViewProps> = ({
  config,
  bookings,
  anchorDate,
  selectedDate,
  onSelectDate,
  onPrevWeek,
  onNextWeek,
  onToday,
  viewMode,
  onViewModeChange
}) => {
  const { t } = useI18n();
  const today = todayString();
  const days = useMemo(() => {
    const start = startOfWeek(anchorDate);
    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const dateStr = toDateStr(d);
      const capacity = getDailyCapacity(dateStr, config, bookings);
      const dayBookings = bookings.filter((b) => b.visitDate === dateStr);
      const upcoming = dayBookings
        .filter((b) => b.status === 'approved' || b.status === 'pending')
        .sort((a, b) => (a.timeSlotStart || '').localeCompare(b.timeSlotStart || ''))[0];
      return { dateStr, date: d, capacity, upcomingCount: dayBookings.filter((b) => b.status !== 'declined' && b.status !== 'cancelled').length, upcoming };
    });
  }, [anchorDate, bookings, config]);

  const weekStart = days[0]?.dateStr;
  const weekEnd = days[6]?.dateStr;
  const maxVisitors = Number(config.maxVisitorsPerDay) || 25;

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white mobile-dark-main-bg p-3 sm:p-5 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none dark:lg:bg-transparent">
      <div className="mb-3 flex flex-col gap-2 sm:mb-4 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-jakarta text-[length:var(--text-20)] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900">{String(t('admin.a11y.weekly'))}</h2>
            <div className="flex shrink-0 items-center gap-1 sm:hidden">
              <button type="button" onClick={onPrevWeek} aria-label={String(t('admin.a11y.prevWeek'))} className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white ring-1 ring-slate-200 transition-colors hover:bg-slate-50"><ChevronLeft className="h-4 w-4 text-slate-600" /></button>
              <button type="button" onClick={onNextWeek} aria-label={String(t('admin.a11y.nextWeek'))} className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white ring-1 ring-slate-200 transition-colors hover:bg-slate-50"><ChevronRight className="h-4 w-4 text-slate-600" /></button>
            </div>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-[length:var(--text-13)]">
            {weekStart ? formatDisplayDate(weekStart, config.dateFormat) : ''} – {weekEnd ? formatDisplayDate(weekEnd, config.dateFormat) : ''}
          </p>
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
          {!(onViewModeChange && viewMode) && (
            <button type="button" onClick={onToday} className="inline-flex h-8 items-center rounded-xl bg-white px-2 text-[length:var(--text-11)] font-medium text-slate-700 ring-1 ring-slate-200 transition-colors hover:bg-slate-50 sm:h-9 sm:px-2.5 sm:text-xs">{String(t('admin.calendar.today')) === 'admin.calendar.today' ? String(t('admin.a11y.today')) : String(t('admin.calendar.today'))}</button>
          )}
          <button type="button" onClick={onPrevWeek} aria-label={String(t('admin.a11y.prevWeek'))} className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white ring-1 ring-slate-200 transition-colors hover:bg-slate-50 sm:inline-flex sm:h-9 sm:w-9"><ChevronLeft className="h-4 w-4 text-slate-600" /></button>
          <button type="button" onClick={onNextWeek} aria-label={String(t('admin.a11y.nextWeek'))} className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white ring-1 ring-slate-200 transition-colors hover:bg-slate-50 sm:inline-flex sm:h-9 sm:w-9"><ChevronRight className="h-4 w-4 text-slate-600" /></button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {days.map(({ dateStr, date, capacity, upcomingCount, upcoming }) => {
          const isToday = dateStr === today;
          const isSelected = dateStr === selectedDate;
          const tone = TONE[capacity.status] || TONE.available;
          const pct = Math.min(100, Math.round((capacity.totalVisitors / maxVisitors) * 100));
          return (
            <button
              key={dateStr}
              type="button"
              onClick={() => onSelectDate(dateStr)}
              className={`rounded-xl p-3 text-left ring-1 transition-[box-shadow,border-color,transform] duration-150 active:scale-[var(--scale-press-xs)] motion-reduce:active:scale-100 ${tone} ${
                isSelected ? 'ring-2 ring-brand-primary/40' : 'ring-inset'
              } ${isToday ? 'outline outline-1 outline-brand-primary/30' : ''}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[length:var(--text-11)] font-medium uppercase tracking-[length:var(--tracking-label)] text-slate-500">
                  {date.toLocaleDateString('id-ID', { weekday: 'short' })}
                </span>
                {isToday && <span className="rounded bg-brand-primary px-1 py-px text-[length:var(--text-10)] font-semibold text-white">{String(t('admin.a11y.today'))}</span>}
              </div>
              <div className="mt-1 flex items-end justify-between gap-2">
                <span className="font-mono text-lg font-semibold text-slate-900">{date.getDate()}</span>
                <span className={`h-2 w-2 rounded-full ${DOT[capacity.status] || DOT.available}`} aria-hidden="true" />
              </div>
              <div className="mt-2 text-[length:var(--text-11)] text-slate-600">
                <span className="font-mono font-semibold text-slate-800">{capacity.totalVisitors}</span>/{maxVisitors} tamu
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/70 ring-1 ring-inset ring-slate-200/50">
                <div
                  className={`h-full rounded-full ${
                    capacity.status === 'full' ? 'bg-red-500'
                    : capacity.status === 'moderate' || capacity.status === 'event' ? 'bg-amber-500'
                    : capacity.status === 'closed' || capacity.status === 'past' ? 'bg-slate-400'
                    : 'bg-emerald-500'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="mt-2 text-[length:var(--text-11)] text-slate-500">
                {capacity.isClosedDay || capacity.isBlocked ? 'Tutup/libur' : capacity.isEventDay ? `Acara khusus${capacity.eventTitle ? `: ${capacity.eventTitle}` : ''}` : `${upcomingCount} reservasi aktif`}
              </div>
              {upcoming && !capacity.isClosedDay && !capacity.isBlocked && (
                <div className="mt-1 truncate text-[length:var(--text-11)] text-slate-600">
                  <span className="font-mono">{upcoming.timeSlotStart}</span> · {upcoming.visitorName}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};