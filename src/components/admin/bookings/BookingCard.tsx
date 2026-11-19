import React from 'react';
import { Mail, MessageCircle } from 'lucide-react';
import type { Booking, BookingStatus, SystemConfig } from '../../../types/booking';
import { Card } from '../../ui/card';
import { BookingActions } from './BookingActions';
import { BookingCardHeader } from './BookingCardHeader';
import { BookingCustomer } from './BookingCustomer';
import { BookingNotes } from './BookingNotes';
import { BookingSchedule } from './BookingSchedule';

interface BookingCardProps {
  booking: Booking;
  config: SystemConfig;
  isBusy: boolean;
  pendingAction?: BookingStatus | null;
  onApprove: (id: string) => void;
  onComplete: (id: string) => void;
  onCancel: (id: string) => void;
  onDecline: (booking: Booking) => void;
  onEdit: (booking: Booking) => void;
  onDetail: (booking: Booking) => void;
}

/** Left rail colour echoes the booking state. */
const ACCENTS: Record<BookingStatus, string> = {
  pending: 'bg-amber-400',
  approved: 'bg-brand-primary',
  completed: 'bg-blue-400',
  declined: 'bg-slate-300',
  cancelled: 'bg-slate-300'
};

export const BookingCard: React.FC<BookingCardProps> = ({
  booking,
  config,
  isBusy,
  pendingAction = null,
  onApprove,
  onComplete,
  onCancel,
  onDecline,
  onEdit,
  onDetail
}) => {
  const whatsappDigits = String(booking.whatsapp || '').replace(/\D/g, '');
  const whatsappLink = whatsappDigits ? `https://wa.me/${whatsappDigits}` : null;
  const hasContacts = Boolean(whatsappLink || booking.email);

  /**
   * Contact buttons: labelled pill-style buttons with icon + text.
   * Touch targets are ≥44px tall; text is visible and identifiable.
   */
  const contacts = hasContacts ? (
    <>
      {whatsappLink && (
        <a
          href={whatsappLink}
          target="_blank"
          rel="noreferrer"
          aria-label={`Hubungi ${booking.visitorName || 'tamu'} via WhatsApp`}
          className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-50 px-2.5 text-[12px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/15 transition-[background-color,transform] duration-150 hover:bg-emerald-100 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 motion-reduce:transition-none motion-reduce:active:scale-100 sm:min-h-[44px] sm:gap-2 sm:px-3 sm:text-[13px]"
        >
          <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">WhatsApp</span>
        </a>
      )}
      {booking.email && (
        <a
          href={`mailto:${booking.email}`}
          aria-label={`Kirim email ke ${booking.visitorName || 'tamu'}`}
          className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-2.5 text-[12px] font-semibold text-slate-600 ring-1 ring-inset ring-slate-200/70 transition-[background-color,transform] duration-150 hover:bg-slate-200 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 motion-reduce:transition-none motion-reduce:active:scale-100 sm:min-h-[44px] sm:gap-2 sm:px-3 sm:text-[13px]"
        >
          <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">Email</span>
        </a>
      )}
    </>
  ) : null;

  return (
    <Card className="@container font-jakarta p-3 sm:p-3.5">
      <span
        className={`absolute bottom-4 left-0 top-4 w-px rounded-r-full sm:bottom-5 sm:top-5 ${ACCENTS[booking.status]}`}
        aria-hidden="true"
      />

      <div className="space-y-2.5 sm:space-y-3">
        <BookingCardHeader
          booking={booking}
          config={config}
          onCancel={onCancel}
          onDecline={onDecline}
          onEdit={onEdit}
          onDetail={onDetail}
        />
        <BookingCustomer booking={booking} />
        <BookingSchedule booking={booking} config={config} />
        <BookingNotes note={booking.donationNotes} />
        <BookingActions
          booking={booking}
          isBusy={isBusy}
          pendingAction={pendingAction}
          onApprove={onApprove}
          onComplete={onComplete}
          onDetail={onDetail}
          contacts={contacts}
        />
      </div>
    </Card>
  );
};
