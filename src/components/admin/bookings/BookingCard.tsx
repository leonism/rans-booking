import React from 'react';
import type { Booking, BookingStatus, SystemConfig } from '@/src/types/booking';
import { BookingActions } from '@/src/components/admin/bookings/BookingActions';
import { BookingCardHeader } from '@/src/components/admin/bookings/BookingCardHeader';
import { BookingCustomer } from '@/src/components/admin/bookings/BookingCustomer';
import { BookingNotes } from '@/src/components/admin/bookings/BookingNotes';
import { BookingSchedule } from '@/src/components/admin/bookings/BookingSchedule';

interface BookingCardProps {
  booking: Booking;
  config: SystemConfig;
  isBusy: boolean;
  pendingAction?: BookingStatus | null;
  compact?: boolean;
  showNotes?: boolean;
  showActions?: boolean;
  showAccent?: boolean;
  hideBorder?: boolean;
  onApprove?: (id: string) => void;
  onComplete?: (id: string) => void;
  onCancel?: (id: string) => void;
  onDecline?: (booking: Booking) => void;
  onEdit?: (booking: Booking) => void;
  onDetail?: (booking: Booking) => void;
  onMarkNoShow?: (id: string) => void;
}

/** Left rail colour echoes the booking state. */
const ACCENTS: Record<BookingStatus, string> = {
  pending: 'bg-amber-400',
  approved: 'bg-emerald-500',
  completed: 'bg-blue-400',
  declined: 'bg-slate-300',
  cancelled: 'bg-slate-300',
  no_show: 'bg-orange-400'
};

const noopId = (_id: string) => {};
const noopBooking = (_booking: Booking) => {};

function buildWhatsappLink(raw?: string): string | null {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return null;
  const normalized = digits.startsWith('0')
    ? `62${digits.slice(1)}`
    : digits.startsWith('62')
      ? digits
      : `62${digits}`;
  return `https://wa.me/${normalized}`;
}

export const BookingCard: React.FC<BookingCardProps> = ({
  booking,
  config,
  isBusy,
  pendingAction = null,
  compact = false,
  showNotes = true,
  showActions = true,
  showAccent = true,
  hideBorder = false,
  onApprove = noopId,
  onComplete = noopId,
  onCancel = noopId,
  onDecline = noopBooking,
  onEdit = noopBooking,
  onDetail = noopBooking,
  onMarkNoShow = noopId
}) => {
  const whatsappLink = buildWhatsappLink(booking.whatsapp);
  const note = booking.donationNotes?.trim() || '';

  return (
    <div
      className={`@container relative overflow-hidden rounded-card bg-white transition-[box-shadow,border-color] duration-200 motion-reduce:transition-none ${
        hideBorder
          ? 'border border-transparent shadow-none hover:border-transparent hover:shadow-none'
          : 'border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-slate-300/80 hover:shadow-[0_4px_12px_rgba(15,23,42,0.06)]'
      } ${compact ? 'p-3' : 'p-3.5 sm:p-4'}`}
    >
      {showAccent && (
        <span
          className={`absolute inset-y-3 left-0 w-[3px] rounded-r-full sm:inset-y-4 ${ACCENTS[booking.status]}`}
          aria-hidden="true"
        />
      )}

      <div className={compact ? 'space-y-2.5' : 'space-y-3'}>
        <BookingCardHeader
          booking={booking}
          config={config}
          compact={compact}
          onApprove={onApprove}
          onComplete={onComplete}
          onCancel={onCancel}
          onDecline={onDecline}
          onEdit={onEdit}
          onDetail={onDetail}
          onMarkNoShow={onMarkNoShow}
        />
        <BookingCustomer booking={booking} compact={compact} />
        <BookingSchedule booking={booking} config={config} compact={compact} />
        {showNotes && <BookingNotes note={note} compact={compact} />}
        {showActions && (
          <BookingActions
            booking={booking}
            isBusy={isBusy}
            pendingAction={pendingAction}
            compact={compact}
            onApprove={onApprove}
            onComplete={onComplete}
            onDetail={onDetail}
            whatsappLink={whatsappLink}
          />
        )}
      </div>
    </div>
  );
};
