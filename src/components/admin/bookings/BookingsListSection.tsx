import React from 'react';
import { ClipboardList } from 'lucide-react';
import type { Booking, BookingStatus, SystemConfig } from '../../../types/booking';
import { Pagination } from '../../ui/Pagination';
import { Skeleton } from '../../ui/skeleton';
import { BookingMobileCards } from './BookingMobileCards';
import { BookingTable } from './BookingTable';
import { BookingsListSkeleton } from './BookingsListSkeleton';
import { BOOKINGS_PAGE_SIZE } from './useBookingsView';

interface BookingsListSectionProps {
  listTopRef: React.RefObject<HTMLDivElement | null>;
  isLoading: boolean;
  config: SystemConfig;
  pagedBookings: Booking[];
  pendingBookingId: string | null;
  pendingAction: BookingStatus | null;
  onApprove: (id: string) => void;
  onComplete: (id: string) => void;
  onCancel: (id: string) => void;
  onDecline: (booking: Booking) => void;
  onEdit: (booking: Booking) => void;
  onDetail: (booking: Booking) => void;
  onMarkNoShow: (id: string) => void;
  filteredCount: number;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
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
  page,
  totalPages,
  onPageChange
}) => (
  <section
    ref={listTopRef}
    className="flex scroll-mt-24 flex-col overflow-visible border-0 md:scroll-mt-28 lg:overflow-hidden lg:rounded-2xl lg:bg-slate-50/30 lg:ring-1 lg:ring-slate-200/70 xl:col-span-2"
  >
    <div className="hidden items-start justify-between gap-2 px-4 py-3 lg:flex lg:border-b lg:border-slate-200/70 lg:bg-white/70">
      {isLoading ? (
        <div className="min-w-0 flex-1 space-y-2" aria-busy="true" aria-label="Memuat hasil reservasi">
          <Skeleton className="h-4 w-32 sm:h-[15px] sm:w-36" />
          <Skeleton className="h-3 w-72 max-w-full" />
        </div>
      ) : (
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 font-jakarta text-[16px] font-semibold leading-[1.35] tracking-[-0.01em] text-slate-900 sm:text-[18px]">
            <ClipboardList className="h-4 w-4 shrink-0 text-brand-dark" aria-hidden="true" />
            <span>Hasil Reservasi</span>
          </h2>
          <p className="mt-0.5 text-[12px] leading-[1.4] text-slate-500">
            Daftar reservasi sesuai pencarian, filter, dan urutan yang dipilih.
          </p>
        </div>
      )}
    </div>

    <div>
      {isLoading ? (
        <BookingsListSkeleton />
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
          />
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
      )}
    </div>
  </section>
);
