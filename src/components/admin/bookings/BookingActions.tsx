import React from 'react';
import { Ban, Check, CheckCircle2, Eye, XCircle } from 'lucide-react';
import type { Booking, BookingStatus } from '../../../types/booking';
import { Button } from '../../ui/button';

interface BookingActionsProps {
  booking: Booking;
  isBusy: boolean;
  /** Which action is currently running, when known. */
  pendingAction?: BookingStatus | null;
  onApprove: (id: string) => void;
  onComplete: (id: string) => void;
  onCancel: (id: string) => void;
  onDecline: (booking: Booking) => void;
  onDetail: (booking: Booking) => void;
}

/**
 * Status-aware action stack: one primary action per state, then the paired
 * secondary actions. Every control keeps the existing handler and business rule.
 */
export const BookingActions: React.FC<BookingActionsProps> = ({
  booking,
  isBusy,
  pendingAction = null,
  onApprove,
  onComplete,
  onCancel,
  onDecline,
  onDetail
}) => {
  const isPendingAction = (status: BookingStatus) => isBusy && pendingAction === status;
  const busy = isBusy;

  if (booking.status === 'pending') {
    return (
      <div className="space-y-2">
        <Button
          variant="primary"
          size="lg"
          className="w-full"
          loading={busy && (pendingAction === 'approved' || pendingAction === null)}
          disabled={busy}
          onClick={() => onApprove(booking.id)}
          aria-label={`Setujui kunjungan ${booking.visitorName}`}
        >
          {!(busy && (pendingAction === 'approved' || pendingAction === null)) && (
            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{busy && (pendingAction === 'approved' || pendingAction === null) ? 'Memproses…' : 'Setujui Kunjungan'}</span>
        </Button>
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="danger-soft"
            loading={isPendingAction('declined')}
            disabled={busy}
            onClick={() => onDecline(booking)}
            aria-label={`Tolak kunjungan ${booking.visitorName}`}
          >
            {!isPendingAction('declined') && <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />}
            <span>{isPendingAction('declined') ? 'Memproses…' : 'Tolak'}</span>
          </Button>
          <Button variant="secondary" disabled={busy} onClick={() => onDetail(booking)}>
            <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Detail</span>
          </Button>
        </div>
      </div>
    );
  }

  if (booking.status === 'approved') {
    const completing = busy && (pendingAction === 'completed' || pendingAction === null);
    return (
      <div className="space-y-2">
        <Button
          variant="primary"
          size="lg"
          className="w-full"
          loading={completing}
          disabled={busy}
          onClick={() => onComplete(booking.id)}
          aria-label={`Selesaikan kunjungan ${booking.visitorName}`}
        >
          {!completing && <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />}
          <span>{completing ? 'Memproses…' : 'Selesaikan Kunjungan'}</span>
        </Button>
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="danger-soft"
            loading={isPendingAction('cancelled')}
            disabled={busy}
            onClick={() => onCancel(booking.id)}
            aria-label={`Batalkan kunjungan ${booking.visitorName}`}
          >
            {!isPendingAction('cancelled') && <Ban className="h-4 w-4 shrink-0" aria-hidden="true" />}
            <span>{isPendingAction('cancelled') ? 'Memproses…' : 'Batalkan'}</span>
          </Button>
          <Button variant="secondary" disabled={busy} onClick={() => onDetail(booking)}>
            <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Detail</span>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <Button
      variant="primary"
      size="lg"
      className="w-full"
      disabled={busy}
      onClick={() => onDetail(booking)}
      aria-label={`Lihat detail ${booking.visitorName}`}
    >
      <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>Lihat Detail</span>
    </Button>
  );
};
