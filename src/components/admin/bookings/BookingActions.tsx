import React from 'react';
import { Check, CheckCircle2, Eye } from 'lucide-react';
import type { Booking, BookingStatus } from '../../../types/booking';
import { Button } from '../../ui/button';

interface BookingActionsProps {
  booking: Booking;
  isBusy: boolean;
  /** Which action is currently running, when known. */
  pendingAction?: BookingStatus | null;
  onApprove: (id: string) => void;
  onComplete: (id: string) => void;
  onDetail: (booking: Booking) => void;
  /** Contact shortcuts rendered in the same row, after the primary action. */
  contacts?: React.ReactNode;
}

/**
 * Context-aware action row.
 *
 * Layout:
 *   - pending / approved  → [Primary Action (flex-1)] [Contact buttons (equal flex-1 each)]
 *   - completed / others  → [Lihat Detail (flex-1)]   [Contact buttons (equal flex-1 each)]
 *
 * The primary action is always magenta. Contact buttons are labelled pill
 * buttons (icon + text) so they read without relying on colour alone.
 */
export const BookingActions: React.FC<BookingActionsProps> = ({
  booking,
  isBusy,
  pendingAction = null,
  onApprove,
  onComplete,
  onDetail,
  contacts
}) => {
  const busy = isBusy;
  const completing = busy && (pendingAction === 'completed' || pendingAction === null);
  const approving = busy && (pendingAction === 'approved' || pendingAction === null);

  const label = (long: string, short: string) => (
    <span className="truncate">
      <span className="hidden @min-[320px]:inline">{long}</span>
      <span className="@min-[320px]:hidden">{short}</span>
    </span>
  );

  return (
    <div className="flex items-stretch gap-2">
      {booking.status === 'pending' && (
        <Button
          variant="primary"
          size="lg"
          className="min-w-0 flex-1 px-3.5 text-[13px]"
          loading={approving}
          disabled={busy}
          onClick={() => onApprove(booking.id)}
          aria-label={`Setujui kunjungan ${booking.visitorName}`}
        >
          {!approving && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
          {approving ? <span className="truncate">Memproses…</span> : label('Setujui Kunjungan', 'Setujui')}
        </Button>
      )}

      {booking.status === 'approved' && (
        <Button
          variant="primary"
          size="lg"
          className="min-w-0 flex-1 px-3.5 text-[13px]"
          loading={completing}
          disabled={busy}
          onClick={() => onComplete(booking.id)}
          aria-label={`Selesaikan kunjungan ${booking.visitorName}`}
        >
          {!completing && <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />}
          {completing ? <span className="truncate">Memproses…</span> : label('Selesaikan Kunjungan', 'Selesaikan')}
        </Button>
      )}

      {booking.status !== 'pending' && booking.status !== 'approved' && (
        <Button
          variant="outline"
          size="lg"
          className="min-w-0 flex-1 px-3.5 text-[13px]"
          disabled={busy}
          onClick={() => onDetail(booking)}
          aria-label={`Lihat detail ${booking.visitorName}`}
        >
          <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">Lihat Detail</span>
        </Button>
      )}

      {contacts}
    </div>
  );
};
