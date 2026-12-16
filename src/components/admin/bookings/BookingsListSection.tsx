import React from 'react';
import { ClipboardList } from 'lucide-react';
import type { Booking, BookingStatus, SystemConfig } from '@/src/types/booking';
import { Pagination } from '@/src/components/ui/Pagination';
import { Skeleton } from '@/src/components/ui/skeleton';
import { BookingMobileCards } from '@/src/components/admin/bookings/BookingMobileCards';
import { BookingTable } from '@/src/components/admin/bookings/BookingTable';
import { BookingsListSkeleton } from '@/src/components/admin/bookings/BookingsListSkeleton';
import { BOOKINGS_PAGE_SIZE } from '@/src/components/admin/bookings/useBookingsView';
import { ViewStatePanel } from '@/src/components/ui/ViewStatePanel';
import { useI18n } from '@/src/i18n/LanguageContext';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface BookingsListSectionProps {
  listTopRef: React.RefObject<HTMLDivElement | null>;
  isLoading: boolean;
  config: SystemConfig;
  pagedBookings: Booking[];
  pendingBookingId: string | null;
  pendingAction: BookingStatus | null;
  onApprove?: (id: string) => void;
  onComplete?: (id: string) => void;
  onCancel?: (id: string) => void;
  onDecline?: (booking: Booking) => void;
  onEdit?: (booking: Booking) => void;
  onDetail: (booking: Booking) => void;
  onMarkNoShow?: (id: string) => void;
  filteredCount: number;
  totalCount?: number;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
  loadError?: string;
  isOffline?: boolean;
  onRetry?: () => void;
}

/**
 * The desktop table / mobile card list plus pagination. The toolbar and action
 * banner stay in `BookingsTab` above the two-column grid.
 */
export const BookingsListSection: React.FC<BookingsListSectionProps> = ({
  listTopRef,
  isLoading,
  config,
  pagedBookings,
  pendingBookingId,
  pendingAction,
  onApprove,
  onComplete,
  onCancel,
  onDecline,
  onEdit,
  onDetail,
  onMarkNoShow,
  filteredCount,
  totalCount = 0,
  page,
  totalPages,
  onPageChange,
  className = '',
  loadError,
  isOffline = false,
  onRetry
}) => {
  const { t } = useI18n();
  const tr = useAdminGlossary();
  const sectionClass = [
    'hidden md:flex scroll-mt-24 flex-col overflow-visible border-0 md:scroll-mt-28',
    'md:portrait:max-h-[var(--size-bookings-panel-h)] md:portrait:overflow-hidden',
    'ipad-mini-portrait:max-h-[var(--size-bookings-panel-h)] ipad-mini-portrait:overflow-hidden',
    'md:landscape:max-h-none md:landscape:overflow-visible md:rounded-2xl md:bg-white md:ring-1 md:ring-slate-200/70',
    'md:portrait:col-span-1 ipad-mini-portrait:col-span-1 ipad-air-13-portrait:col-span-1! ipad-pro-13-portrait:col-span-1! lg:col-span-2',
    className,
  ].join(' ').trim();

  // No premature empty flash: only show empty/no-results/error after loading finished.
  const emptyKind: 'empty' | 'no_results' = totalCount > 0 ? 'no_results' : 'empty';
  const showError = !isLoading && !!loadError && filteredCount === 0;
  const showOffline = !isLoading && !loadError && isOffline && filteredCount === 0;

  return (
  <section ref={listTopRef} className={sectionClass}>
    <div className="hidden items-start justify-between gap-2 px-4 py-3 md:flex md:border-b md:border-slate-200/70 md:bg-white/70">
      {isLoading ? (
        <div className="min-w-0 flex-1 space-y-2" aria-busy="true" aria-label={String(t('admin.bookings.loadingResults'))}>
          <Skeleton className="h-4 w-32 sm:h-[15px] sm:w-36" />
          <Skeleton className="h-3 w-72 max-w-full" />
        </div>
      ) : (
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 font-jakarta font-bold leading-[1.2] tracking-[-0.015em] text-slate-900">
            <ClipboardList className="h-4 w-4 shrink-0 text-brand-dark" aria-hidden="true" />
            <span>{tr('Hasil Reservasi')}</span>
          </h2>
          <p className="mt-0.5 text-[length:var(--text-12)] leading-[1.4] text-slate-500">{tr('Daftar reservasi sesuai pencarian, filter, dan urutan yang dipilih.')}</p>
        </div>
      )}
    </div>

    <div className="md:portrait:min-h-0 md:portrait:flex-1 md:portrait:overflow-y-auto ipad-mini-portrait:min-h-0 ipad-mini-portrait:flex-1 ipad-mini-portrait:overflow-y-auto md:landscape:overflow-visible">
      {isLoading ? (
        <BookingsListSkeleton />
      ) : showOffline ? (
        <ViewStatePanel kind="offline" title={String(t('admin.bookings.loadOfflineTitle'))} description={String(t('admin.bookings.loadOfflineDesc'))} actionLabel={onRetry ? String(t('admin.bookings.retry')) : undefined} onAction={onRetry} />
      ) : showError ? (
        <ViewStatePanel kind="error" title={String(t('admin.bookings.loadErrorTitle'))} description={loadError} actionLabel={onRetry ? String(t('admin.bookings.retry')) : undefined} onAction={onRetry} />
      ) : (
        <div key="bookings-loaded" className="animate-enter motion-reduce:animate-none">
          <BookingTable
            bookings={pagedBookings}
            config={config}
            pendingBookingId={pendingBookingId}
            onApprove={onApprove}
            onComplete={onComplete}
            onCancel={onCancel}
            onDecline={onDecline}
            onEdit={onEdit}
            onDetail={onDetail}
            onMarkNoShow={onMarkNoShow}
            emptyKind={emptyKind}
          />
          <div className="hidden md:block">
            <BookingMobileCards
              bookings={pagedBookings}
              config={config}
              pendingBookingId={pendingBookingId}
              pendingAction={pendingAction}
              onApprove={onApprove}
              onComplete={onComplete}
              onCancel={onCancel}
              onDecline={onDecline}
              onEdit={onEdit}
              onDetail={onDetail}
              onMarkNoShow={onMarkNoShow}
              emptyKind={emptyKind}
            />
            {filteredCount > 0 && (
              <Pagination
                page={page}
                totalPages={totalPages}
                onPageChange={onPageChange}
                totalItems={filteredCount}
                pageSize={BOOKINGS_PAGE_SIZE}
              />
            )}
          </div>
        </div>
      )}
    </div>
  </section>
  );
};
