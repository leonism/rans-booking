import React from 'react';
import { Calendar as CalendarIcon, Info, Sparkles } from 'lucide-react';
import type { Booking, DailyCapacity, SpecialEventDay, SystemConfig, TimeSlotOption } from '@/src/types/booking';
import { getDailyCapacity } from '@/src/data/mockDatabase';
import { formatDisplayDate, formatDisplayTimeRange, normalizeTimezone } from '@/src/utils/date';
import { useI18n } from '@/src/i18n/LanguageContext';
import { Skeleton } from '@/src/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import type { NextDayOption } from '@/src/components/wizard/wizardUtils';
import { dailyCapacityFromAvailability, localizeSlotReason, localizeSlotWarning, type PublicAvailabilityMap } from '@/src/components/wizard/steps/stepScheduleUtils';

interface StepScheduleProps {
  config: SystemConfig;
  existingBookings: Booking[];
  publicAvailability?: PublicAvailabilityMap;
  selectedDate: string;
  selectedSlot: TimeSlotOption | null;
  errors: Record<string, string>;
  availableSlots: TimeSlotOption[];
  dateCapacity: DailyCapacity | null;
  nextDays: NextDayOption[];
  selectedEventDay?: SpecialEventDay | null;
  onSelectDate: (dateStr: string) => void;
  onSelectSlot: (slot: TimeSlotOption) => void;
  onFieldBlur?: (field: string) => void;
}

const LabelHint: React.FC<{ label: React.ReactNode; hint: string; infoLabel: string }> = ({ label, hint, infoLabel }) => (
  <span className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-800">
    <span>{label}</span>
    <Tooltip placement="top">
      <TooltipTrigger>
        <button
          type="button"
          className="inline-flex h-4 w-4 items-center justify-center rounded-full text-slate-400 transition-colors hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
          aria-label={infoLabel}
        >
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent showArrow className="max-w-[var(--size-tooltip-max)] text-left font-normal">
        {hint}
      </TooltipContent>
    </Tooltip>
  </span>
);

export const StepSchedule: React.FC<StepScheduleProps> = ({
  config,
  existingBookings,
  publicAvailability,
  selectedDate,
  selectedSlot,
  errors,
  availableSlots,
  dateCapacity,
  nextDays,
  selectedEventDay,
  onSelectDate,
  onSelectSlot,
  onFieldBlur
}) => {
  const { t } = useI18n();

  const getDayCapacity = (dateStr: string): DailyCapacity => {
    const eventDay = (config.specialEventDays || []).find((e) => e.date === dateStr && e.isPublished !== false);
    const purposeForDate = eventDay && eventDay.coverage !== 'time_window' ? eventDay.purposeId : undefined;
    const availabilitySlots = publicAvailability?.[dateStr];
    if (availabilitySlots && availabilitySlots.length > 0 && !(eventDay && eventDay.coverage === 'time_window')) {
      return dailyCapacityFromAvailability(dateStr, config, availabilitySlots, purposeForDate);
    }
    return getDailyCapacity(dateStr, config, existingBookings, purposeForDate);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-slate-900 mb-1">{t('wizard.step2Title')}</h2>
        <p className="text-xs text-slate-500">{t('wizard.step2Desc')}</p>
      </div>

      {selectedEventDay && (() => {
        const purposeLabel = (config.visitPurposes || []).find((p) => p.id === selectedEventDay.purposeId)?.label;
        const isTimeWindow = selectedEventDay.coverage === 'time_window' && !!selectedEventDay.startTime && !!selectedEventDay.endTime;
        return (
          <div className="relative overflow-hidden rounded-2xl border border-brand-primary/20 bg-gradient-to-br from-brand-soft via-white to-brand-light/40 p-4 shadow-sm">
            <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-brand-light/70 blur-2xl" aria-hidden="true" />
            <div className="relative flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-primary text-white shadow-sm">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-brand-primary px-2.5 py-1 text-[length:var(--text-11)] font-semibold uppercase tracking-wide text-white">Hari Acara Khusus</span>
                  {isTimeWindow ? <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-1 text-[length:var(--text-11)] font-medium text-amber-800 ring-1 ring-amber-200">{selectedEventDay.startTime}–{selectedEventDay.endTime}</span> : null}
                  {purposeLabel ? <span className="inline-flex items-center rounded-full bg-white/80 px-2.5 py-1 text-[length:var(--text-11)] font-medium text-brand-dark ring-1 ring-brand-primary/15">{purposeLabel}</span> : null}
                </div>
                <p className="mt-2 text-base font-bold text-slate-900">{selectedEventDay.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {isTimeWindow
                    ? `Periode ${selectedEventDay.startTime}–${selectedEventDay.endTime} dikhususkan untuk acara ini. Di luar periode tersebut, kunjungan biasa tetap dapat dipesan.`
                    : 'Tanggal ini dibuka khusus untuk pendaftaran acara. Tujuan kunjungan akan dikunci otomatis ke acara ini.'}
                </p>
                {selectedEventDay.description ? (
                  <p className="mt-2 rounded-lg bg-white/80 px-3 py-2 text-xs leading-relaxed text-slate-700 ring-1 ring-brand-primary/10">{selectedEventDay.description}</p>
                ) : null}
              </div>
            </div>
          </div>
        );
      })()}

      <div>
        <LabelHint
          label={<>{t('wizard.selectDate')} <span className="text-brand-primary">*</span></>}
          hint={t('wizard.hintDate')}
          infoLabel={t('common.info')}
        />
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
          {nextDays.map((d) => {
            const isSelected = selectedDate === d.dateStr;
            const dayCap = getDayCapacity(d.dateStr);
            const isClosed = dayCap.status === 'closed';
            const isFull = dayCap.status === 'full';
            const isEvent = dayCap.status === 'event' || (!!dayCap.isEventDay && !isClosed && !isFull);

            return (
              <button
                key={d.dateStr}
                type="button"
                disabled={isClosed || isFull}
                onClick={() => onSelectDate(d.dateStr)}
                className={`flex flex-col items-center justify-center min-w-[var(--size-date-chip-min)] py-2.5 px-2 rounded-xl border transition-all shrink-0 active:scale-[var(--scale-press-sm)] motion-reduce:active:scale-100 ${
                  isSelected
                    ? 'border-brand-primary bg-brand-primary text-white shadow-sm'
                    : isClosed
                    ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed opacity-60'
                    : isFull
                    ? 'bg-red-50 border-red-200 text-red-400 cursor-not-allowed'
                    : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                }`}
              >
                <span className="text-2xs uppercase font-semibold block leading-tight">{d.dayName}</span>
                <span className="text-base font-bold my-0.5 block leading-tight font-mono">{d.dayNum}</span>
                <span className="text-xs block leading-tight">
                  {isClosed ? t('wizard.closed') : isFull ? t('wizard.full') : isEvent ? 'Acara' : d.monthName}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {dateCapacity ? (
        <div className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-3 ${
          selectedEventDay
            ? 'border-brand-primary/20 bg-gradient-to-r from-brand-soft via-white to-brand-light/30 text-brand-dark'
            : 'bg-slate-50 border-slate-200'
        }`}>
          <div className="flex items-center gap-2 min-w-0">
            <CalendarIcon className={`w-4 h-4 shrink-0 ${selectedEventDay ? 'text-brand-primary' : 'text-brand-primary'}`} />
            <span className={`font-semibold truncate ${selectedEventDay ? 'text-brand-dark' : 'text-slate-900'}`}>
              {t('wizard.selectedDate')} {formatDisplayDate(selectedDate, config.dateFormat)}
            </span>
            {selectedEventDay ? <span className="hidden sm:inline-flex rounded-full bg-brand-primary px-2 py-0.5 text-[length:var(--text-10)] font-semibold uppercase tracking-wide text-white">Acara</span> : null}
          </div>
          <div className={`${selectedEventDay ? 'text-brand-dark/80' : 'text-slate-500'} shrink-0`}>
            {t('wizard.totalRegistered')} <strong className={`${selectedEventDay ? 'text-brand-dark' : 'text-slate-900'} font-mono`}>{dateCapacity.totalVisitors}</strong> /{' '}
            {selectedEventDay?.maxVisitorsTotal ?? config.maxVisitorsPerDay} {t('wizard.peopleShort')}
          </div>
        </div>
      ) : (
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between gap-3" aria-busy="true" aria-label="Memuat kapasitas tanggal">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <Skeleton className="h-4 w-4 shrink-0 rounded" />
            <Skeleton className="h-3.5 w-48 max-w-full" />
          </div>
          <Skeleton className="h-3.5 w-24 shrink-0" />
        </div>
      )}

      <div>
        <LabelHint
          label={<>{t('wizard.selectTime', { minutes: selectedEventDay?.slotIntervalMinutes ?? config.slotIntervalMinutes })} <span className="text-brand-primary">*</span></>}
          hint={t('wizard.hintTime')}
          infoLabel={t('common.info')}
        />

        {!dateCapacity ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" aria-busy="true" aria-label="Memuat slot waktu">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="p-3 rounded-xl border border-slate-200 bg-white space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Skeleton className="h-3.5 w-28" />
                  <Skeleton className="h-5 w-16 rounded" />
                </div>
                <Skeleton className="h-3 w-4/5" />
              </div>
            ))}
          </div>
        ) : availableSlots.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500 bg-slate-50 rounded-xl border border-slate-200">
            {t('wizard.noSlots')}
          </div>
        ) : (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
            role="group"
            aria-label={t('wizard.selectTime', { minutes: selectedEventDay?.slotIntervalMinutes ?? config.slotIntervalMinutes })}
            aria-describedby={errors.selectedSlot ? 'selectedSlot-error' : undefined}
          >
            {availableSlots.map((slot) => {
              const isSelected = selectedSlot?.start === slot.start;
              return (
                <button
                  key={slot.start}
                  type="button"
                  disabled={!slot.isAvailable}
                  onClick={() => onSelectSlot(slot)}
                  className={`p-3 text-left rounded-xl border transition-all active:scale-[var(--scale-press-xs)] motion-reduce:active:scale-100 ${
                    isSelected
                      ? 'border-brand-primary bg-rose-50/50 ring-1 ring-brand-primary'
                      : !slot.isAvailable
                      ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed opacity-75'
                      : 'bg-white border-slate-200 hover:border-slate-300 text-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1 gap-2">
                    <span className="font-bold text-xs font-mono">
                      {formatDisplayTimeRange(slot.start, slot.end, config.timeFormat)} {normalizeTimezone(config.timezone)}
                    </span>
                    {slot.isAvailable ? (
                      slot.warning ? (
                        <span className="text-[length:var(--text-11)] text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded font-medium text-right">
                          {t('wizard.warningNeedsAttention')}
                        </span>
                      ) : (
                        <span className="text-xs text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded font-medium">
                          {t('wizard.remaining', { count: slot.remainingCapacity })}
                        </span>
                      )
                    ) : (
                      <span className="text-xs text-slate-500 italic">{localizeSlotReason(t as any, slot.reason) || t('wizard.unavailable')}</span>
                    )}
                  </div>
                  {slot.isAvailable && slot.warning ? (
                    <span className="text-[length:var(--text-11)] text-amber-700 block leading-snug">{localizeSlotWarning(t as any, slot.warning)}</span>
                  ) : (
                    <span className="text-xs text-slate-500 block">
                      {slot.isAvailable ? t('wizard.slotAvailableDesc') : t('wizard.slotClosedDesc')}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
        {errors.selectedSlot && <p id="selectedSlot-error" className="text-xs text-red-500 mt-1">{errors.selectedSlot}</p>}
      </div>

    </div>
  );
};