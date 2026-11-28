import React from 'react';
import { Calendar as CalendarIcon, Info } from 'lucide-react';
import type { Booking, DailyCapacity, SystemConfig, TimeSlotOption } from '@/src/types/booking';
import { getDailyCapacity, getGlobalAvailability } from '@/src/data/mockDatabase';
import { formatDisplayDate, formatDisplayTimeRange, normalizeTimezone } from '@/src/utils/date';
import { useI18n } from '@/src/i18n/LanguageContext';
import { Skeleton } from '@/src/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import type { NextDayOption } from '@/src/components/wizard/wizardUtils';

type PublicAvailabilityMap = Record<string, Array<{
  start: string;
  end: string;
  remainingCapacity: number;
  isAvailable: boolean;
  reason?: string;
  warning?: string;
}>>;

interface StepScheduleProps {
  config: SystemConfig;
  existingBookings: Booking[];
  publicAvailability?: PublicAvailabilityMap;
  selectedDate: string;
  selectedSlot: TimeSlotOption | null;
  consentChecked: boolean;
  errors: Record<string, string>;
  availableSlots: TimeSlotOption[];
  dateCapacity: DailyCapacity | null;
  nextDays: NextDayOption[];
  onSelectDate: (dateStr: string) => void;
  onSelectSlot: (slot: TimeSlotOption) => void;
  onConsentChange: (checked: boolean) => void;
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
      <TooltipContent showArrow className="max-w-[18rem] text-left font-normal">
        {hint}
      </TooltipContent>
    </Tooltip>
  </span>
);

function dailyCapacityFromAvailability(
  dateStr: string,
  config: SystemConfig,
  slots: PublicAvailabilityMap[string]
): DailyCapacity {
  const globalState = getGlobalAvailability(dateStr, config);
  const maxPerSlot = Number(config.maxVisitorsPerSlot) || 10;
  const maxPerDay = Number(config.maxVisitorsPerDay) || 25;
  const totalVisitors = slots.reduce((sum, slot) => {
    const remaining = Math.max(0, Number(slot.remainingCapacity) || 0);
    return sum + Math.max(0, maxPerSlot - remaining);
  }, 0);

  let status: DailyCapacity['status'] = 'available';
  if (globalState.isPast) {
    status = 'past';
  } else if (globalState.isClosedDay || globalState.isBlocked) {
    status = 'closed';
  } else if (totalVisitors >= maxPerDay) {
    status = 'full';
  } else if (totalVisitors >= maxPerDay * 0.7) {
    status = 'moderate';
  }

  return {
    date: dateStr,
    totalVisitors,
    totalBookings: 0,
    confirmedVisitors: totalVisitors,
    pendingVisitors: 0,
    isBlocked: globalState.isBlocked,
    isPast: globalState.isPast,
    isClosedDay: globalState.isClosedDay,
    status
  };
}

export const StepSchedule: React.FC<StepScheduleProps> = ({
  config,
  existingBookings,
  publicAvailability,
  selectedDate,
  selectedSlot,
  consentChecked,
  errors,
  availableSlots,
  dateCapacity,
  nextDays,
  onSelectDate,
  onSelectSlot,
  onConsentChange,
  onFieldBlur
}) => {
  const { t } = useI18n();

  const getDayCapacity = (dateStr: string): DailyCapacity => {
    const availabilitySlots = publicAvailability?.[dateStr];
    if (availabilitySlots && availabilitySlots.length > 0) {
      return dailyCapacityFromAvailability(dateStr, config, availabilitySlots);
    }
    return getDailyCapacity(dateStr, config, existingBookings);
  };

  const localizeSlotReason = (reason?: string): string => {
    const raw = String(reason || '').trim();
    if (!raw) return '';
    if (raw === 'Slot Penuh') return t('wizard.reasonSlotFull');
    if (raw === 'Kapasitas Harian Terpenuhi') return t('wizard.reasonDayFull');
    if (raw === 'Waktu sudah lewat') return t('wizard.reasonTimePassed');
    if (raw === 'Tanggal sudah lewat') return t('wizard.reasonDatePast');
    if (raw === 'Hari ini panti tutup untuk kunjungan publik') return t('wizard.reasonClosedDay');
    if (raw === 'Tanggal ditutup untuk agenda internal') return t('wizard.reasonDateClosedDefault');
    if (raw.startsWith('Tanggal ditutup:')) {
      const suffix = raw.slice('Tanggal ditutup:'.length).trim();
      return suffix ? `${t('wizard.reasonDateClosedPrefix')} ${suffix}` : t('wizard.reasonDateClosedDefault');
    }
    const tooSoon = raw.match(/^Minimal (\d+) jam sebelumnya$/);
    if (tooSoon) return t('wizard.reasonTooSoon', { hours: tooSoon[1] });
    return raw;
  };

  const localizeSlotWarning = (warning?: string): string => {
    const raw = String(warning || '').trim();
    if (!raw) return '';
    const parts = raw.split(' • ').map((part) => {
      const text = part.trim();
      if (!text) return '';
      if (text === 'Melewati batas minimal waktu pemesanan') return t('wizard.warningLeadTime');
      if (text === 'Melewati kuota harian') return t('wizard.warningDailyCapacity');
      if (text === 'Melewati kuota per slot') return t('wizard.warningSlotCapacity');
      if (text.startsWith('Masuk waktu blokir:')) {
        const suffix = text.slice('Masuk waktu blokir:'.length).trim();
        return suffix ? `${t('wizard.warningBlockedSlotPrefix')} ${suffix}` : t('wizard.warningBlockedSlotPrefix');
      }
      return text;
    }).filter(Boolean);
    return parts.join(' • ');
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-slate-900 mb-1">{t('wizard.step3Title')}</h2>
        <p className="text-xs text-slate-500">{t('wizard.step3Desc')}</p>
      </div>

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
                  {isClosed ? t('wizard.closed') : isFull ? t('wizard.full') : d.monthName}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {dateCapacity ? (
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-4 h-4 text-brand-primary" />
            <span className="font-semibold text-slate-900">
              {t('wizard.selectedDate')} {formatDisplayDate(selectedDate, config.dateFormat)}
            </span>
          </div>
          <div className="text-slate-500">
            {t('wizard.totalRegistered')} <strong className="text-slate-900 font-mono">{dateCapacity.totalVisitors}</strong> /{' '}
            {config.maxVisitorsPerDay} {t('wizard.peopleShort')}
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
          label={<>{t('wizard.selectTime', { minutes: config.slotIntervalMinutes })} <span className="text-brand-primary">*</span></>}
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
            aria-label={t('wizard.selectTime', { minutes: config.slotIntervalMinutes })}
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
                        <span className="text-[11px] text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded font-medium text-right">
                          {t('wizard.warningNeedsAttention')}
                        </span>
                      ) : (
                        <span className="text-xs text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded font-medium">
                          {t('wizard.remaining', { count: slot.remainingCapacity })}
                        </span>
                      )
                    ) : (
                      <span className="text-xs text-slate-500 italic">{localizeSlotReason(slot.reason) || t('wizard.unavailable')}</span>
                    )}
                  </div>
                  {slot.isAvailable && slot.warning ? (
                    <span className="text-[11px] text-amber-700 block leading-snug">{localizeSlotWarning(slot.warning)}</span>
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

      <div className="pt-2">
        <span className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-800">
          <span>{t('wizard.consentLabel')} <span className="text-red-500">*</span></span>
          <Tooltip placement="top">
            <TooltipTrigger>
              <button
                type="button"
                className="inline-flex h-4 w-4 items-center justify-center rounded-full text-slate-400 transition-colors hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
                aria-label={`${t('common.info')}: ${t('wizard.consentLabel')}`}
              >
                <Info className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </TooltipTrigger>
            <TooltipContent showArrow className="max-w-[18rem] text-left font-normal">
              {t('wizard.hintConsent')}
            </TooltipContent>
          </Tooltip>
        </span>
        <label className="flex items-start gap-3 p-3 bg-rose-50/50 border border-rose-100 rounded-xl cursor-pointer">
          <input
            type="checkbox"
            checked={consentChecked}
            onChange={(e) => onConsentChange(e.target.checked)}
            onBlur={() => onFieldBlur?.('consentChecked')}
            aria-invalid={!!errors.consentChecked}
            aria-describedby={errors.consentChecked ? 'consentChecked-error' : undefined}
            className="mt-0.5 w-4 h-4 rounded text-brand-primary focus:ring-brand-primary border-slate-300"
          />
          <div className="text-xs text-slate-700 leading-relaxed">
            <span className="font-semibold block text-slate-900 mb-0.5">{t('wizard.consentTitle')}</span>
            {t('wizard.consentText')}
          </div>
        </label>
        {errors.consentChecked && <p id="consentChecked-error" className="text-xs text-red-500 mt-1">{errors.consentChecked}</p>}
      </div>
    </div>
  );
};
