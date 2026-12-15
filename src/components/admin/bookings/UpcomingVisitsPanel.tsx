import React, { useId, useState } from 'react';
import { ArrowRight, CalendarCheck, CalendarClock, ChevronDown } from 'lucide-react';
import type { Booking, BookingStatus, SystemConfig } from '@/src/types/booking';
import { Skeleton } from '@/src/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import { BookingCard } from '@/src/components/admin/bookings/BookingCard';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/src/components/ui/carousel';
import { useI18n } from '@/src/i18n/LanguageContext';

interface UpcomingVisitsPanelProps {
  bookings: Booking[];
  config: SystemConfig;
  onOpenCalendar: () => void;
  onDetail: (booking: Booking) => void;
  onApprove?: (id: string) => void;
  onComplete?: (id: string) => void;
  onCancel?: (id: string) => void;
  onDecline?: (booking: Booking) => void;
  onEdit?: (booking: Booking) => void;
  onMarkNoShow?: (id: string) => void;
  pendingBookingId?: string | null;
  pendingAction?: BookingStatus | null;
  isLoading?: boolean;
  className?: string;
}

export const UpcomingVisitsPanel: React.FC<UpcomingVisitsPanelProps> = ({
  bookings,
  config,
  onOpenCalendar,
  onDetail,
  onApprove,
  onComplete,
  onCancel,
  onDecline,
  onEdit,
  onMarkNoShow,
  pendingBookingId = null,
  pendingAction = null,
  isLoading = false,
  className = ''
}) => {
  const { t } = useI18n();
  const [open, setOpen] = useState(true);
  const contentId = useId();
  const isEmpty = !isLoading && bookings.length === 0;

  const sectionClass = [
    'flex flex-col md:max-h-[var(--size-bookings-panel-h)] md:overflow-hidden',
    'md:portrait:max-h-none md:portrait:h-full ipad-mini-portrait:max-h-none ipad-mini-portrait:h-full',
    'md:landscape:h-[var(--size-bookings-panel-h)] md:landscape:max-h-[var(--size-bookings-panel-h)] md:landscape:overflow-hidden',
    isEmpty
      ? 'rounded-2xl border border-slate-200/90 bg-white max-md:dark:!bg-slate-900'
      : 'rounded-2xl border border-slate-200/70 border-b border-b-slate-200/90 bg-white/85 max-md:dark:!bg-slate-900 shadow-surface md:rounded-2xl md:border-slate-200/90 md:border-b md:bg-white md:shadow-none',
    className,
  ].join(' ').trim();

  return (
    <section className={sectionClass}>
      <div className={`flex items-center justify-between gap-3 border-b border-slate-200/90 px-4 py-4 sm:px-5 sm:py-5 md:p-5`}>
        {isLoading ? (
          <div className="min-w-0 flex-1 space-y-2" aria-busy="true" aria-label={String(t('admin.bookings.upcomingLoading'))}>
            <Skeleton className="h-4 w-28 sm:h-[15px] sm:w-32" />
            <Skeleton className="h-3 w-44 max-w-full" />
          </div>
        ) : (
          <div className="min-w-0 flex-1">
            <h3 className="flex items-center gap-2 font-jakarta text-[length:var(--text-20)] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900">
              <CalendarClock className="h-4 w-4 shrink-0 text-brand-dark" aria-hidden="true" />
              <span>{String(t('admin.bookings.upcomingTitle'))}</span>
            </h3>
            <p className="mt-0.5 text-xs leading-snug text-slate-500">
              {String(t('admin.bookings.upcomingSubtitle'))}
            </p>
          </div>
        )}

        <div className="flex shrink-0 items-center gap-1.5">
          {isLoading ? (
            <Skeleton className="h-8 w-20 rounded-full" aria-label={String(t('admin.a11y.loadingCalendarButton'))} />
          ) : (
            <button
              type="button"
              onClick={onOpenCalendar}
              className="inline-flex items-center gap-1 rounded-full bg-brand-primary px-2.5 py-1 text-[length:var(--text-11)] font-semibold text-white transition-colors hover:bg-brand-dark lg:px-3 lg:py-1.5 lg:text-xs"
            >
              <span>{String(t('admin.bookings.openCalendarShort'))}</span>
              <ArrowRight className="h-3 w-3 lg:h-3.5 lg:w-3.5" aria-hidden="true" />
            </button>
          )}
          <Tooltip placement="top">
            <TooltipTrigger>
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-controls={contentId}
                aria-label={String(t(open ? 'admin.bookings.hideUpcoming' : 'admin.bookings.showUpcoming'))}
                className={[
                  'hidden h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500',
                  'transition-colors hover:bg-slate-50 hover:text-slate-700',
                  'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary md:inline-flex lg:hidden',
                ].join(' ')}
              >
                <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
            </TooltipTrigger>
            <TooltipContent showArrow>{String(t(open ? 'admin.common.hideSection' : 'admin.common.showSection'))}</TooltipContent>
          </Tooltip>
        </div>
      </div>

      <div
        id={contentId}
        className={`animate-enter block min-h-0 px-0 py-4 sm:py-5 md:min-h-0 md:flex-1 md:overflow-y-auto md:p-5 ipad-mini-portrait:min-h-0 ipad-mini-portrait:flex-1 ipad-mini-portrait:overflow-y-auto ${open ? '' : 'md:hidden lg:block'}`}
      >
        {isLoading ? (
          <div className="space-y-3 px-4 sm:px-5 md:px-0" aria-busy="true" aria-label={String(t('admin.bookings.upcomingLoading'))}>
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-44 w-full rounded-2xl" />
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className={`pr-1 ${isEmpty ? 'flex min-h-[10rem] flex-col justify-center md:min-h-full' : ''}`}>
            <div className="mx-4 flex min-h-[10rem] flex-1 flex-col items-center justify-center rounded-xl bg-slate-50/70 px-4 py-8 text-center sm:mx-5 md:mx-0 md:min-h-0">
              <CalendarCheck className="mx-auto mb-2 h-8 w-8 text-slate-300" aria-hidden="true" />
              <p className="text-sm font-medium text-slate-700">{String(t('admin.bookings.upcomingEmptyTitle'))}</p>
              <p className="mt-0.5 text-xs text-slate-500">{String(t('admin.bookings.upcomingEmptyDesc'))}</p>
            </div>
          </div>
        ) : (
          <>
            <div className="md:hidden px-4 pb-2 sm:px-5">
              <Carousel opts={{ align: 'start', containScroll: 'trimSnaps' }} className="w-full">
                <CarouselContent className="-ml-3 py-1">
                  {bookings.map((b) => (
                    <CarouselItem key={b.id} className="basis-full pl-3">
                      <BookingCard
                        booking={b}
                        config={config}
                        isBusy={pendingBookingId === b.id}
                        pendingAction={pendingAction}
                        compact
                        showNotes={false}
                        showActions={false}
                        showAccent={false}
                        hideBorder
                        onApprove={onApprove}
                        onComplete={onComplete}
                        onCancel={onCancel}
                        onDecline={onDecline}
                        onEdit={onEdit}
                        onDetail={onDetail}
                        onMarkNoShow={onMarkNoShow}
                      />
                    </CarouselItem>
                  ))}
                </CarouselContent>
                {bookings.length > 1 && (
                  <>
                    <CarouselPrevious className="-left-3 top-1/2 z-10 -translate-y-1/2 border-slate-200/90 bg-white/95 shadow-md backdrop-blur-sm hover:bg-white disabled:opacity-0 sm:-left-4" />
                    <CarouselNext className="-right-3 top-1/2 z-10 -translate-y-1/2 border-slate-200/90 bg-white/95 shadow-md backdrop-blur-sm hover:bg-white disabled:opacity-0 sm:-right-4" />
                  </>
                )}
              </Carousel>
            </div>
            <div className="hidden md:block space-y-2.5 pr-1">
              {bookings.map((b) => (
                <BookingCard
                  key={b.id}
                  booking={b}
                  config={config}
                  isBusy={pendingBookingId === b.id}
                  pendingAction={pendingAction}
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
          </>
        )}
      </div>
    </section>
  );
};
