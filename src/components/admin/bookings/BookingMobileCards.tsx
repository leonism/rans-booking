import React from 'react';
import { CalendarX2 } from 'lucide-react';
import type { Booking, BookingStatus, SystemConfig } from '@/src/types/booking';
import { BookingCard } from '@/src/components/admin/bookings/BookingCard';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/src/components/ui/carousel';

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
  emptyKind?: 'empty' | 'no_results';
}

/**
 * Booking card list, used below the desktop table breakpoint (tablets and
 * phones). Cards are swipeable via shadcn Carousel.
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
  onMarkNoShow,
  emptyKind = 'empty'
}) => {
  if (bookings.length === 0) {
    const noResults = emptyKind === 'no_results';
    return (
      <div className="px-4 pb-4 md:px-4 md:pb-4 lg:hidden">
        <div className="mb-2 rounded-xl bg-slate-50/70 px-4 py-8 text-center">
          <CalendarX2 className="mx-auto mb-2 h-8 w-8 text-slate-300" aria-hidden="true" />
          <p className="text-sm font-medium text-slate-700">{noResults ? 'Tidak ada hasil' : 'Belum ada reservasi'}</p>
          <p className="mt-0.5 text-xs text-slate-500">{noResults ? 'Coba ubah filter, urutan, atau kata kunci pencarian.' : 'Reservasi baru akan muncul di sini.'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 pb-2 md:px-4 md:pb-4 lg:hidden">
      <Carousel opts={{ align: 'center', containScroll: 'trimSnaps' }} className="w-full">
        <CarouselContent className="-ml-3 py-1">
          {bookings.map(booking => (
            <CarouselItem key={booking.id} className="basis-full pl-3">
              <BookingCard
                booking={booking}
                config={config}
                isBusy={pendingBookingId === booking.id}
                pendingAction={pendingAction}
                showNotes={false}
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
  );
};
