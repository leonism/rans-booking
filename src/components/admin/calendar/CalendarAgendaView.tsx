import React, { useMemo, useState } from 'react';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';
import { useI18n } from '@/src/i18n/LanguageContext';
import { CalendarDays, CalendarRange, CalendarX2, List } from 'lucide-react';
import type { Booking, BookingStatus, SystemConfig } from '@/src/types/booking';
import { formatDisplayDate, todayString } from '@/src/utils/date';
import { BookingCard } from '@/src/components/admin/bookings/BookingCard';
import { Tabs } from '@/src/components/ui/Tabs';

interface CalendarAgendaViewProps {
  config: SystemConfig;
  bookings: Booking[];
  onSelectDate: (date: string) => void;
  onDetail: (booking: Booking) => void;
  onApprove?: (id: string) => void;
  onComplete?: (id: string) => void;
  onCancel?: (id: string) => void;
  onDecline?: (booking: Booking) => void;
  onEdit?: (booking: Booking) => void;
  onMarkNoShow?: (id: string) => void;
  pendingBookingId?: string | null;
  pendingAction?: BookingStatus | null;
  viewMode?: 'month' | 'week' | 'agenda';
  onViewModeChange?: (mode: 'month' | 'week' | 'agenda') => void;
}

type RangeKey = 'today' | 'tomorrow' | '7d' | '30d';

function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const CalendarAgendaView: React.FC<CalendarAgendaViewProps> = ({
  config,
  bookings,
  onSelectDate,
  onDetail,
  onApprove,
  onComplete,
  onCancel,
  onDecline,
  onEdit,
  onMarkNoShow,
  pendingBookingId = null,
  pendingAction = null,
  viewMode,
  onViewModeChange
}) => {
  const tr = useAdminGlossary();
  const { t } = useI18n();
  const today = todayString();
  const [range, setRange] = useState<RangeKey>('7d');

  const { start, end, label } = useMemo(() => {
    if (range === 'today') return { start: today, end: today, label: 'Hari Ini' };
    if (range === 'tomorrow') {
      const t = addDays(today, 1);
      return { start: t, end: t, label: 'Besok' };
    }
    if (range === '30d') return { start: today, end: addDays(today, 30), label: '30 Hari Ke Depan' };
    return { start: today, end: addDays(today, 7), label: '7 Hari Ke Depan' };
  }, [range, today]);

  const grouped = useMemo(() => {
    const items = bookings
      .filter((b) => b.visitDate >= start && b.visitDate <= end)
      .filter((b) => b.status !== 'declined' && b.status !== 'cancelled')
      .sort((a, b) => (a.visitDate + a.timeSlotStart).localeCompare(b.visitDate + b.timeSlotStart));
    const map = new Map<string, Booking[]>();
    for (const b of items) {
      const list = map.get(b.visitDate) || [];
      list.push(b);
      map.set(b.visitDate, list);
    }
    return Array.from(map.entries());
  }, [bookings, start, end]);

  const ranges: { key: RangeKey; label: string }[] = [
    { key: 'today', label: 'Hari Ini' },
    { key: 'tomorrow', label: 'Besok' },
    { key: '7d', label: '7 Hari' },
    { key: '30d', label: '30 Hari' }
  ];

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white mobile-dark-main-bg p-3 sm:p-5 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none dark:lg:bg-transparent">
      <div className="mb-3 flex flex-col gap-3 sm:mb-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="font-jakarta text-[length:var(--text-20)] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900">{tr('Agenda')}</h2>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-[length:var(--text-13)]">{tr('Kunjungan mendatang dikelompokkan berdasarkan tanggal.')}</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
          {onViewModeChange && viewMode && (
            <Tabs selectedKey={viewMode} onSelectionChange={(key) => onViewModeChange(key as 'month' | 'week' | 'agenda')} followHover className="inline-flex w-full sm:w-auto">
              <Tabs.ListContainer className="w-full rounded-xl bg-slate-100 p-1 sm:w-auto">
                <Tabs.List aria-label={String(t('admin.calendar.modeSwitch'))} className="flex items-center gap-0 rounded-xl" indicatorClassName="rounded-lg bg-white shadow-sm ring-2 ring-brand-primary">
                  {([
                    { id: 'month', label: String(t('admin.calendar.viewMonth')), Icon: CalendarDays },
                    { id: 'week', label: String(t('admin.calendar.viewWeek')), Icon: CalendarRange },
                    { id: 'agenda', label: String(t('admin.calendar.viewAgenda')), Icon: List },
                  ] as const).map(({ id, label, Icon }) => (
                    <Tabs.Tab key={id} id={id} className={`inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary sm:flex-none ${viewMode === id ? 'text-slate-900' : 'text-slate-600 hover:text-slate-900'}`}>
                      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{label}</span>
                    </Tabs.Tab>
                  ))}
                </Tabs.List>
              </Tabs.ListContainer>
            </Tabs>
          )}
          <div className="flex w-full flex-wrap gap-1.5 sm:w-auto">
            {ranges.map((r) => (
              <button
                key={r.key}
                type="button"
                onClick={() => setRange(r.key)}
                className={`inline-flex min-h-[36px] items-center rounded-lg px-3 text-xs font-medium transition-colors ${
                  range === r.key ? 'bg-brand-primary text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {grouped.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/30 px-4 py-8 text-center">
          <CalendarX2 className="mx-auto mb-2 h-7 w-7 text-slate-300" aria-hidden="true" />
          <p className="text-sm font-medium text-slate-700">{tr('Tidak ada agenda')}</p>
          <p className="mt-0.5 text-xs text-slate-500">Belum ada reservasi pada rentang {label.toLowerCase()}.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {grouped.map(([dateStr, items]) => (
            <section key={dateStr} className="space-y-2">
              <button
                type="button"
                onClick={() => onSelectDate(dateStr)}
                className="flex w-full items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-left ring-1 ring-slate-200/70 hover:bg-slate-100"
              >
                <span className="text-sm font-semibold text-slate-900">{formatDisplayDate(dateStr, config.dateFormat)}</span>
                <span className="text-xs text-slate-500">{items.length} reservasi</span>
              </button>
              <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-1">
                {items.map((b) => (
                  <BookingCard
                    key={b.id}
                    booking={b}
                    config={config}
                    isBusy={pendingBookingId === b.id}
                    pendingAction={pendingBookingId === b.id ? pendingAction : null}
                    compact
                    showNotes={false}
                    showActions={false}
                    showAccent={false}
                    onApprove={onApprove}
                    onComplete={onComplete}
                    onCancel={onCancel}
                    onDecline={onDecline}
                    onEdit={onEdit}
                    onDetail={onDetail}
                    onMarkNoShow={onMarkNoShow}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
