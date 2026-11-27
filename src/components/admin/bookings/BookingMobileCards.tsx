import React from 'react';
import { CalendarX2 } from 'lucide-react';
import type { Booking, BookingStatus, SystemConfig } from '@/src/types/booking';
import { BookingCard } from '@/src/components/admin/bookings/BookingCard';

interface BookingMobileCardsProps {
  bookings: Booking[];
  config: SystemConfig;
  pendingBookingId?: string | null;
  pendingAction?: BookingStatus | null;
  onApprove?: (id: string) => void;
  onComplete?: (id: string) => void;
  onCancel?: (id: string) => void;
  onDecline?: (booking: Booking) => void;
  onEdit?: (booking: Booking) => void;
  onDetail: (booking: Booking) => void;
  onMarkNoShow?: (id: string) => void;
}

/**
 * Booking card list, used below the desktop table breakpoint (tablets and
 * phones). Cards own their framing (no wrapper card) and are composed from
 * small, single-purpose pieces.
 */
export const BookingMobileCards: React.FC<BookingMobileCardsProps> = ({
  bookings,
  config,
  pendingBookingId = null,
  pendingAction = null,
  onApprove,
  onComplete,
  onCancel,
  onDecline,
  onEdit,
  onDetail,
  onMarkNoShow
}) => {
  return (
    <div className="grid grid-cols-1 gap-3 px-0 sm:gap-4 md:gap-4 md:px-4 md:pb-4 lg:hidden">
      {bookings.length === 0 ? (
        <div className="mx-4 rounded-card border border-dashed border-slate-300 bg-white/60 px-4 py-10 text-center md:mx-0">
          <CalendarX2 className="mx-auto mb-2 h-8 w-8 text-slate-300" aria-hidden="true" />
          <p className="text-sm font-semibold text-slate-700">Tidak ada reservasi</p>
          <p className="mx-auto mt-1 max-w-[16rem] text-xs leading-snug text-slate-500">
            Coba ubah filter, urutan, atau kata kunci pencarian.
          </p>
        </div>
      ) : (
        bookings.map(booking => (
          <BookingCard
            key={booking.id}
            booking={booking}
            config={config}
            isBusy={pendingBookingId === booking.id}
            pendingAction={pendingAction}
            onApprove={onApprove}
            onComplete={onComplete}
            onCancel={onCancel}
            onDecline={onDecline}
            onEdit={onEdit}
            onDetail={onDetail}
            onMarkNoShow={onMarkNoShow}
          />
        ))
      )}
    </div>
  );
};
