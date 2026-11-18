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

const ACCENTS: Record<BookingStatus, string> = {
  pending: 'bg-amber-400',
  approved: 'bg-brand-primary',
  completed: 'bg-slate-300',
  declined: 'bg-slate-300',
  cancelled: 'bg-slate-300'
};

const contactClasses =
  'inline-flex min-h-11 min-w-0 flex-1 basis-0 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold transition-[color,background-color,transform] duration-150 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none motion-reduce:active:scale-100';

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

  return (
    <Card className="@container p-[1.125rem]">
      <span
        className={`absolute bottom-5 left-0 top-5 w-[3px] rounded-r-full ${ACCENTS[booking.status]}`}
        aria-hidden="true"
      />

      <div className="space-y-4">
        <BookingCardHeader booking={booking} config={config} />
        <BookingCustomer booking={booking} />
        <BookingSchedule booking={booking} config={config} />
        <BookingNotes note={booking.donationNotes} />

        {hasContacts && (
          <div className="flex items-stretch gap-2">
            {whatsappLink ? (
              <a
                href={whatsappLink}
                target="_blank"
                rel="noreferrer"
                title="Hubungi via WhatsApp"
                className={`${contactClasses} bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-600/15 hover:bg-emerald-100 focus-visible:outline-emerald-600`}
              >
                <Phone className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                <span className="truncate">WhatsApp</span>
              </a>
            ) : (
              <span className={`${contactClasses} cursor-default bg-slate-50 text-slate-400 ring-1 ring-inset ring-slate-200/70`}>
                <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">Tanpa WA</span>
              </span>
            )}
            {booking.email && (
              <a
                href={`mailto:${booking.email}`}
                title="Kirim email"
                className={`${contactClasses} bg-slate-100 text-slate-700 hover:bg-slate-200 focus-visible:outline-slate-500`}
              >
                <Mail className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                <span className="truncate">Email</span>
              </a>
            )}
          </div>
        )}

        <BookingActions
          booking={booking}
          isBusy={isBusy}
          pendingAction={pendingAction}
          onApprove={onApprove}
          onComplete={onComplete}
          onCancel={onCancel}
          onDecline={onDecline}
          onDetail={onDetail}
        />
      </div>
    </Card>
  );
};
