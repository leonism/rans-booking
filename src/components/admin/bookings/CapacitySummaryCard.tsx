import React from 'react';
import { ChevronDown, Users } from 'lucide-react';
import type { Booking } from '@/src/types/booking';
import { Skeleton } from '@/src/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import { useI18n } from '@/src/i18n/LanguageContext';

interface CapacityTone {
  label: string;
  chip: string;
  bar: string;
  panel: string;
}

interface CapacitySummarySectionProps {
  variant: 'mobile' | 'desktop';
  contentId: string;
  open: boolean;
  onToggle: () => void;
  isLoading: boolean;
  todayVisitors: number;
  maxVisitorsToday: number;
  todayBookingsCount: number;
  todayPendingCount: number;
  todayRemaining: number;
  todayUsedPercent: number;
  todayCapacityTone: CapacityTone;
  currentTodayBooking?: Booking;
  nextTodayBooking?: Booking;
  blockerSummary: string;
  onDetail?: (booking: Booking) => void;
  className?: string;
}

const CapacityCardContent: React.FC<Omit<CapacitySummarySectionProps, 'variant' | 'contentId' | 'open' | 'onToggle'>> = ({
  isLoading,
  todayVisitors,
  maxVisitorsToday,
  todayBookingsCount,
  todayPendingCount,
  todayRemaining,
  todayUsedPercent,
  todayCapacityTone,
  currentTodayBooking,
  nextTodayBooking,
  blockerSummary,
  onDetail
}) => {
  const { t } = useI18n();
  if (isLoading) {
    return (
      <div className="space-y-3" aria-busy="true" aria-label={String(t('admin.bookings.capacityLoading'))}>
        <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-100">
          <div className="flex items-end justify-between gap-2">
            <div className="space-y-2">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-7 w-28" />
            </div>
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
          <Skeleton className="mt-3 h-2 w-full rounded-full" />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <Skeleton className="h-14 rounded-xl" />
          <Skeleton className="h-14 rounded-xl" />
          <Skeleton className="h-14 rounded-xl" />
        </div>
        <Skeleton className="h-10 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className={`rounded-xl p-3 ring-1 ${todayCapacityTone.panel}`}>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="block text-[length:var(--text-11)] font-medium uppercase tracking-[length:var(--tracking-label)] text-slate-500">{String(t('admin.bookings.capacityUsed'))}</span>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="font-mono text-2xl font-semibold tabular-nums tracking-tight text-slate-900">{todayVisitors}</span>
              <span className="text-sm font-medium text-slate-500">/ {maxVisitorsToday} tamu</span>
            </div>
          </div>
          <span className={`shrink-0 rounded-full px-2 py-0.5 text-[length:var(--text-11)] font-semibold ring-1 ${todayCapacityTone.chip}`}>
            {todayCapacityTone.label}
          </span>
        </div>
        <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-white/70 ring-1 ring-inset ring-slate-200/60" role="progressbar" aria-valuemin={0} aria-valuemax={maxVisitorsToday} aria-valuenow={todayVisitors} aria-label={String(t('admin.bookings.capacityProgress'))}>
          <div className={`h-full rounded-full transition-[width] duration-300 ${todayCapacityTone.bar}`} style={{ width: `${todayUsedPercent}%` }} />
        </div>
        <p className="mt-1.5 text-xs text-slate-600">
          <span className="font-semibold text-slate-800">{todayRemaining}</span> {String(t('admin.bookings.capacityGuests'))} · {todayUsedPercent}% {String(t('admin.bookings.capacityFilled'))}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-slate-50/80 p-2.5 ring-1 ring-slate-100">
          <span className="block text-[length:var(--text-10)] font-medium uppercase tracking-[length:var(--tracking-label)] text-slate-500">{String(t('admin.bookings.capacityApproved'))}</span>
          <span className="mt-0.5 block font-mono text-lg font-semibold tabular-nums text-slate-900">{todayBookingsCount}</span>
          <span className="text-[length:var(--text-11)] text-slate-500">{String(t('admin.bookings.capacityReservations'))}</span>
        </div>
        <div className="rounded-xl bg-slate-50/80 p-2.5 ring-1 ring-slate-100">
          <span className="block text-[length:var(--text-10)] font-medium uppercase tracking-[length:var(--tracking-label)] text-slate-500">{String(t('admin.bookings.capacityPending'))}</span>
          <span className={`mt-0.5 block font-mono text-lg font-semibold tabular-nums ${todayPendingCount > 0 ? 'text-amber-700' : 'text-slate-900'}`}>{todayPendingCount}</span>
          <span className="text-[length:var(--text-11)] text-slate-500">{String(t('admin.bookings.capacityReservations'))}</span>
        </div>
        <div className="rounded-xl bg-slate-50/80 p-2.5 ring-1 ring-slate-100">
          <span className="block text-[length:var(--text-10)] font-medium uppercase tracking-[length:var(--tracking-label)] text-slate-500">{String(t('admin.bookings.capacityRemaining'))}</span>
          <span className="mt-0.5 block font-mono text-lg font-semibold tabular-nums text-slate-900">{todayRemaining}</span>
          <span className="text-[length:var(--text-11)] text-slate-500">{String(t('admin.bookings.capacityGuests'))}</span>
        </div>
      </div>

      <div className="space-y-1.5 rounded-xl bg-slate-50/60 p-3 ring-1 ring-slate-100">
        {currentTodayBooking || nextTodayBooking ? (
          <div className="space-y-1">
            {currentTodayBooking ? (
              <p className="text-xs/6 text-slate-700">
                <span className="font-medium text-emerald-700">{String(t('admin.bookings.capacityCurrent'))}</span>{' '}
                <span className="font-mono">{currentTodayBooking.timeSlotStart || '—'}–{currentTodayBooking.timeSlotEnd || '—'}</span>
                {currentTodayBooking.visitorName ? (
                  <>
                    {' · '}
                    {onDetail ? (
                      <button
                        type="button"
                        onClick={() => onDetail(currentTodayBooking)}
                        className="rounded-full bg-brand-primary px-1.5 py-px text-[length:var(--text-11)] font-medium leading-5 text-white transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
                      >
                        {currentTodayBooking.visitorName}
                      </button>
                    ) : (
                      <span className="rounded-full bg-brand-primary px-1.5 py-px text-[length:var(--text-11)] font-medium leading-5 text-white">
                        {currentTodayBooking.visitorName}
                      </span>
                    )}
                  </>
                ) : null}
              </p>
            ) : null}
            {nextTodayBooking ? (
              <p className="text-xs/6 text-slate-700">
                <span className="font-medium text-slate-900">{String(t('admin.bookings.capacityNext'))}</span>{' '}
                <span className="font-mono">{nextTodayBooking.timeSlotStart || '—'}</span>
                {nextTodayBooking.visitorName ? (
                  <>
                    {' · '}
                    {onDetail ? (
                      <button
                        type="button"
                        onClick={() => onDetail(nextTodayBooking)}
                        className="rounded-full bg-brand-primary px-1.5 py-px text-[length:var(--text-11)] font-medium leading-5 text-white transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
                      >
                        {nextTodayBooking.visitorName}
                      </button>
                    ) : (
                      <span className="rounded-full bg-brand-primary px-1.5 py-px text-[length:var(--text-11)] font-medium leading-5 text-white">
                        {nextTodayBooking.visitorName}
                      </span>
                    )}
                  </>
                ) : null}
              </p>
            ) : null}
          </div>
        ) : (
          <p className="text-xs text-slate-600">{String(t('admin.bookings.capacityNone'))}</p>
        )}
        <p className="text-[length:var(--text-11)] leading-snug text-slate-500">{blockerSummary}</p>
      </div>
    </div>
  );
};

/**
 * "Kapasitas Hari Ini" card. The same content is rendered in two responsive
 * slots (mobile above the list, desktop in the right column), so variant only
 * controls visibility, heading level, and the wrapper.
 */
export const CapacitySummarySection: React.FC<CapacitySummarySectionProps> = ({
  variant,
  contentId,
  open,
  onToggle,
  isLoading,
  className = '',
  ...contentProps
}) => {
  const { t } = useI18n();
  const isOpen = variant === 'desktop' ? true : open;

  const sectionClass =
    variant === 'mobile'
      ? [
          'rounded-2xl border border-slate-200/90 bg-white max-md:dark:!bg-slate-900 lg:hidden',
          'ipad-air-13-portrait:block! ipad-pro-13-portrait:block!',
          'md:portrait:max-h-[var(--size-bookings-panel-h)] md:portrait:overflow-y-auto',
          'ipad-mini-portrait:max-h-[var(--size-bookings-panel-h)] ipad-mini-portrait:overflow-y-auto',
          'md:landscape:max-h-none md:landscape:overflow-visible',
        ].join(' ')
      : 'hidden rounded-2xl border border-slate-200/90 bg-white lg:block ipad-air-13-portrait:hidden! ipad-pro-13-portrait:hidden!';

  return (
    <section className={`${sectionClass} ${className}`.trim()}>
      <div className="flex items-start gap-2 border-b border-slate-200/90 p-4 sm:p-5">
        {isLoading ? (
          <div className="min-w-0 flex-1 space-y-2" aria-busy="true" aria-label={String(t('admin.bookings.capacityLoading'))}>
            <Skeleton className="h-4 w-32 sm:h-[15px] sm:w-36" />
            <Skeleton className="h-3 w-52 max-w-full" />
          </div>
        ) : (
          <div className="min-w-0 flex-1">
            <h2 className="flex items-center gap-2 font-jakarta font-bold leading-[1.2] tracking-[-0.015em] text-slate-900">
              <Users className="h-4 w-4 shrink-0 text-brand-dark" aria-hidden="true" />
              <span>{String(t('admin.bookings.capacityTitle'))}</span>
            </h2>
            <p className="mt-0.5 text-xs leading-snug text-slate-500">{String(t('admin.bookings.capacitySubtitle'))}</p>
          </div>
        )}
        {variant !== 'desktop' && (
          <Tooltip placement="top">
            <TooltipTrigger>
              <button
                type="button"
                onClick={onToggle}
                aria-expanded={open}
                aria-controls={contentId}
                aria-label={String(t(open ? 'admin.common.hideSection' : 'admin.common.showSection'))}
                disabled={isLoading}
                className={[
                  'hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500',
                  'transition-colors hover:bg-slate-50 hover:text-slate-700',
                  'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary',
                  'disabled:cursor-not-allowed disabled:opacity-60 sm:inline-flex',
                ].join(' ')}
              >
                <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
            </TooltipTrigger>
            <TooltipContent showArrow>{String(t(open ? 'admin.common.hideSection' : 'admin.common.showSection'))}</TooltipContent>
          </Tooltip>
        )}
      </div>
      {isOpen ? (
        <div id={contentId} className="px-4 pb-4 pt-4 sm:px-5 sm:pb-5 sm:pt-5">
          <CapacityCardContent isLoading={isLoading} {...contentProps} />
        </div>
      ) : null}
    </section>
  );
};
