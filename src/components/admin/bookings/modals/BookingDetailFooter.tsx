import React from 'react';
import { Ban, Loader2, UserX } from 'lucide-react';
import type { Booking } from '@/src/types/booking';
import { useI18n } from '@/src/i18n/LanguageContext';

const ACTION_BTN = [
  'inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-xl bg-brand-primary px-4 py-2.5',
  'text-sm font-semibold text-white transition-colors hover:bg-brand-dark',
  'active:scale-[var(--scale-press-xs)] disabled:cursor-not-allowed disabled:opacity-60',
].join(' ');

interface BookingDetailFooterProps {
  booking: Booking;
  isBusy: boolean;
  onApprove?: (id: string) => void;
  onComplete?: (id: string) => void;
  onCancel?: (id: string) => void;
  onDecline?: (booking: Booking) => void;
  onMarkNoShow?: (id: string) => void;
}

export const BookingDetailFooter: React.FC<BookingDetailFooterProps> = ({ booking, isBusy, onApprove, onComplete, onCancel, onDecline, onMarkNoShow }) => {
  const { t } = useI18n();
  const showPending = booking.status === 'pending' && onApprove && onDecline;
  const showApproved = booking.status === 'approved' && (onComplete || onCancel || onMarkNoShow);
  if (!showPending && !showApproved) return null;

  return (
    <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 bg-white px-4 pt-3 pb-safe-modal sm:px-6">
      {showPending && (
        <>
          <button type="button" onClick={() => onApprove(booking.id)} disabled={isBusy} className={ACTION_BTN}>
            {isBusy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {String(t('admin.bookings.approve'))}
          </button>
          <button type="button" onClick={() => onDecline(booking)} disabled={isBusy} className={ACTION_BTN}>
            {String(t('admin.bookings.decline'))}
          </button>
        </>
      )}
      {showApproved && (
        <>
          {onComplete && (
            <button type="button" onClick={() => onComplete(booking.id)} disabled={isBusy} className={ACTION_BTN}>
              {isBusy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {String(t('admin.bookings.actionComplete'))}
            </button>
          )}
          {onMarkNoShow && (
            <button type="button" onClick={() => onMarkNoShow(booking.id)} disabled={isBusy} className={ACTION_BTN}>
              {isBusy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <UserX className="h-4 w-4" aria-hidden="true" />}
              {String(t('admin.bookings.actionNoShow'))}
            </button>
          )}
          {onCancel && (
            <button type="button" onClick={() => onCancel(booking.id)} disabled={isBusy} className={ACTION_BTN}>
              {isBusy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Ban className="h-4 w-4" aria-hidden="true" />}
              {String(t('admin.bookings.actionCancel'))}
            </button>
          )}
        </>
      )}
    </div>
  );
};
