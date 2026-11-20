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
  compact?: boolean;
  showNotes?: boolean;
  showActions?: boolean;
  showAccent?: boolean;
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

const noop = () => {};
const noopId = (_id: string) => {};
const noopBooking = (_booking: Booking) => {};

export const BookingCard: React.FC<BookingCardProps> = ({
  booking,
  config,
  isBusy,
  pendingAction = null,
  compact = false,
  showNotes = true,
  showActions = true,
  showAccent = true,
  onApprove = noopId,
  onComplete = noopId,
  onCancel = noopId,
  onDecline = noopBooking,
  onEdit = noopBooking,
  onDetail = noopBooking,
  onMarkNoShow = noopId
}) => {
  const whatsappDigits = String(booking.whatsapp || '').replace(/\D/g, '');
  const whatsappLink = whatsappDigits ? `https://wa.me/${whatsappDigits}` : null;
  const hasContacts = Boolean(whatsappLink || booking.email);

  /**
   * Contact buttons: labelled pill-style buttons with icon + text.
   * Touch targets are ≥44px tall; text is visible and identifiable.
   */
  const contactBtnClass = compact
    ? 'inline-flex min-h-[34px] flex-1 items-center justify-center gap-1 rounded-lg px-2 text-[11px] font-semibold ring-1 ring-inset transition-[background-color,transform] duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none motion-reduce:active:scale-100'
    : 'inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-50 px-2.5 text-[12px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/15 transition-[background-color,transform] duration-150 hover:bg-emerald-100 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 motion-reduce:transition-none motion-reduce:active:scale-100 sm:min-h-[44px] sm:gap-2 sm:px-3 sm:text-[13px]';

  const contacts = hasContacts ? (
    <>
      {whatsappLink && (
        <a
          href={whatsappLink}
          target="_blank"
          rel="noreferrer"
          aria-label={`Hubungi ${booking.visitorName || 'tamu'} via WhatsApp`}
          className={compact
            ? `${contactBtnClass} bg-emerald-50 text-emerald-700 ring-emerald-600/15 hover:bg-emerald-100 focus-visible:outline-emerald-600`
            : contactBtnClass}
        >
          <MessageCircle className={compact ? 'h-3.5 w-3.5 shrink-0' : 'h-4 w-4 shrink-0'} aria-hidden="true" />
          <span className="truncate">WhatsApp</span>
        </a>
      )}
      {booking.email && (
        <a
          href={`mailto:${booking.email}`}
          aria-label={`Kirim email ke ${booking.visitorName || 'tamu'}`}
          className={compact
            ? `${contactBtnClass} bg-slate-100 text-slate-600 ring-slate-200/70 hover:bg-slate-200 focus-visible:outline-slate-500`
            : 'inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-2.5 text-[12px] font-semibold text-slate-600 ring-1 ring-inset ring-slate-200/70 transition-[background-color,transform] duration-150 hover:bg-slate-200 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 motion-reduce:transition-none motion-reduce:active:scale-100 sm:min-h-[44px] sm:gap-2 sm:px-3 sm:text-[13px]'}
        >
          <Mail className={compact ? 'h-3.5 w-3.5 shrink-0' : 'h-4 w-4 shrink-0'} aria-hidden="true" />
          <span className="truncate">Email</span>
        </a>
      )}
    </>
  ) : null;

  return (
    <Card className={compact ? '@container font-jakarta p-2' : '@container font-jakarta p-3 sm:p-3.5'}>
      {showAccent && (
        <span
          className={`absolute ${compact ? 'bottom-2.5 top-2.5' : 'bottom-4 left-0 top-4 sm:bottom-5 sm:top-5'} left-0 w-px rounded-r-full ${ACCENTS[booking.status]}`}
          aria-hidden="true"
        />
      )}

      <div className={compact ? 'space-y-1.5 [&>:nth-child(2)]:!mt-0.5' : 'space-y-2.5 sm:space-y-3'}>
        <BookingCardHeader
          booking={booking}
          config={config}
          compact={compact}
          onCancel={onCancel}
          onDecline={onDecline}
          onEdit={onEdit}
          onDetail={onDetail}
          onMarkNoShow={onMarkNoShow}
        />
        <BookingCustomer booking={booking} compact={compact} />
        <BookingSchedule booking={booking} config={config} compact={compact} />
        {showNotes && <BookingNotes note={booking.donationNotes} compact={compact} />}
        {showActions && (
          <BookingActions
            booking={booking}
            isBusy={isBusy}
            pendingAction={pendingAction}
            compact={compact}
            onApprove={onApprove}
            onComplete={onComplete}
            onDetail={onDetail}
            contacts={contacts}
          />
        )}
      </div>
    </Card>
  );
};
