import React from 'react';
import { Ban, Loader2, UserX } from 'lucide-react';
import type { Booking } from '@/src/types/booking';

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
  const showPending = booking.status === 'pending' && onApprove && onDecline;
  const showApproved = booking.status === 'approved' && (onComplete || onCancel || onMarkNoShow);
  if (!showPending && !showApproved) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 bg-white px-4 pt-3 pb-safe-modal sm:px-6">
      {showPending && (
        <>
          <button type="button" onClick={() => onApprove(booking.id)} disabled={isBusy} className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark active:scale-[var(--scale-press-xs)] disabled:cursor-not-allowed disabled:opacity-60">
            {isBusy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            Setujui
          </button>
          <button type="button" onClick={() => onDecline(booking)} disabled={isBusy} className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark active:scale-[var(--scale-press-xs)] disabled:cursor-not-allowed disabled:opacity-60">
            Tolak
          </button>
        </>
      )}
      {showApproved && (
        <>
          {onComplete && (
            <button type="button" onClick={() => onComplete(booking.id)} disabled={isBusy} className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark active:scale-[var(--scale-press-xs)] disabled:cursor-not-allowed disabled:opacity-60">
              {isBusy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Selesai
            </button>
          )}
          {onMarkNoShow && (
            <button type="button" onClick={() => onMarkNoShow(booking.id)} disabled={isBusy} className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark active:scale-[var(--scale-press-xs)] disabled:cursor-not-allowed disabled:opacity-60">
              {isBusy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <UserX className="h-4 w-4" aria-hidden="true" />}
              Tidak Hadir
            </button>
          )}
          {onCancel && (
            <button type="button" onClick={() => onCancel(booking.id)} disabled={isBusy} className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark active:scale-[var(--scale-press-xs)] disabled:cursor-not-allowed disabled:opacity-60">
              {isBusy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Ban className="h-4 w-4" aria-hidden="true" />}
              Batalkan
            </button>
          )}
        </>
      )}
    </div>
  );
};
