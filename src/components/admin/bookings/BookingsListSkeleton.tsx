import React from 'react';
import { Skeleton } from '@/src/components/ui/skeleton';
import { useI18n } from '@/src/i18n/LanguageContext';

/**
 * Loading placeholder for the reservation list (desktop rows + mobile cards).
 */
export const BookingsListSkeleton: React.FC = () => {
  const { t } = useI18n();
  return (
  <div className="space-y-3 lg:p-5" aria-busy="true" aria-label={String(t('admin.a11y.loadingBookings'))}>
    <Skeleton className="hidden h-4 w-36 lg:block" />
    <div className="hidden space-y-2 lg:block">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 rounded-xl bg-slate-50/60 p-3 ring-1 ring-slate-100">
          <Skeleton className="h-10 w-10 rounded-lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-40 max-w-full" />
            <Skeleton className="h-3 w-56 max-w-full" />
          </div>
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-8 w-24 rounded-lg" />
        </div>
      ))}
    </div>
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:hidden">
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="space-y-4 rounded-card border border-slate-200/80 bg-white p-[1.125rem]"
        >
          <div className="flex items-start justify-between gap-2">
            <Skeleton className="h-6 w-28 max-w-[45%] rounded-md" />
            <div className="flex shrink-0 items-center gap-1.5">
              <Skeleton className="h-6 w-24 rounded-full" />
              <Skeleton className="h-10 w-10 rounded-full" />
            </div>
          </div>
          <div className="space-y-2">
            <Skeleton className="h-5 w-44 max-w-full" />
            <Skeleton className="h-4 w-32 max-w-full" />
          </div>
          <Skeleton className="h-[4.75rem] w-full rounded-panel" />
          <div className="flex gap-2">
            <Skeleton className="h-11 flex-1 rounded-xl" />
            <Skeleton className="h-11 flex-1 rounded-xl" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-12 w-full rounded-xl" />
            <div className="flex gap-2">
              <Skeleton className="h-11 flex-1 rounded-xl" />
              <Skeleton className="h-11 flex-1 rounded-xl" />
            </div>
          </div>
        </div>
      ))}
    </div>
    <p className="hidden items-center gap-2 text-sm font-medium text-slate-700 lg:flex" role="status" aria-live="polite">
      <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-300 border-t-brand-primary" aria-hidden="true" />
      <span className="animate-pulse">{String(t('admin.a11y.loadingBookingsEllipsis'))}</span>
    </p>
  </div>
  );
};
