import React from 'react';
import { Mail, Phone } from 'lucide-react';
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
  onDetail: (booking: Booking) => void;
}

/** Left rail colour echoes the booking state. */
const ACCENTS: Record<BookingStatus, string> = {
  pending: 'bg-amber-400',
  approved: 'bg-brand-primary',
  completed: 'bg-violet-400',
  declined: 'bg-slate-300',
  cancelled: 'bg-slate-300'
};

const contactClasses =
  'inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-[color,background-color,transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none motion-reduce:active:scale-100';

export const BookingCard: React.FC<BookingCardProps> = ({
  booking,
  config,
  isBusy,
  pendingAction = null,
  onApprove,
  onComplete,
  onCancel,
  onDecline,
  onDetail
}) => {
  const whatsappDigits = String(booking.whatsapp || '').replace(/\D/g, '');
  const whatsappLink = whatsappDigits ? `https://wa.me/${whatsappDigits}` : null;
  const hasContacts = Boolean(whatsappLink || booking.email);

  const contacts = hasContacts ? (
    <>
      {whatsappLink && (
        <a
          href={whatsappLink}
          target="_blank"
          rel="noreferrer"
          aria-label={`Hubungi ${booking.visitorName || 'tamu'} via WhatsApp`}
          title="Hubungi via WhatsApp"
          className={`${contactClasses} bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/15 hover:bg-emerald-100 focus-visible:outline-emerald-600`}
        >
          <Phone className="h-[18px] w-[18px]" aria-hidden="true" />
        </a>
      )}
      {booking.email && (
        <a
          href={`mailto:${booking.email}`}
          aria-label={`Kirim email ke ${booking.visitorName || 'tamu'}`}
          title="Kirim email"
          className={`${contactClasses} bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-300/50 hover:bg-slate-200 focus-visible:outline-slate-500`}
        >
          <Mail className="h-[18px] w-[18px]" aria-hidden="true" />
        </a>
      )}
    </>
  ) : null;

  return (
    <Card className="@container font-jakarta p-[1.125rem]">
      <span
        className={`absolute bottom-5 left-0 top-5 w-[3px] rounded-r-full ${ACCENTS[booking.status]}`}
        aria-hidden="true"
      />

      <div className="space-y-3.5">
        <BookingCardHeader
          booking={booking}
          config={config}
          onCancel={onCancel}
          onDecline={onDecline}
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
