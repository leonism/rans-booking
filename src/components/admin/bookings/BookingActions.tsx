import React from 'react';
import { Check, CheckCircle2, ChevronRight, Loader2, Mail, MessageCircle } from 'lucide-react';
import type { Booking, BookingStatus } from '../../../types/booking';

interface BookingActionsProps {
  booking: Booking;
  isBusy: boolean;
  /** Which action is currently running, when known. */
  pendingAction?: BookingStatus | null;
  compact?: boolean;
  onApprove: (id: string) => void;
  onComplete: (id: string) => void;
  onDetail: (booking: Booking) => void;
  whatsappLink?: string | null;
  email?: string | null;
}

/**
 * Context-aware action row.
 * Primary action depends on status; WhatsApp/Email contacts render as equal-width buttons.
 */
export const BookingActions: React.FC<BookingActionsProps> = ({
  booking,
  isBusy,
  pendingAction = null,
  compact = false,
  onApprove,
  onComplete,
  onDetail,
  whatsappLink,
  email
}) => {
  const busy = isBusy;
  const completing = busy && (pendingAction === 'completed' || pendingAction === null);
  const approving = busy && (pendingAction === 'approved' || pendingAction === null);

  const baseBtn = `inline-flex min-h-[44px] min-w-0 flex-1 items-center justify-center gap-1.5 rounded-[12px] px-2 text-[13px] font-semibold transition-[color,background-color,transform,opacity] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100 motion-reduce:transition-none motion-reduce:active:scale-100 ${
    compact ? 'gap-1 px-1.5 text-[12px]' : ''
  }`;
  const iconClass = compact ? 'h-4 w-4 shrink-0' : 'h-[18px] w-[18px] shrink-0';

  const primaryClass = `${baseBtn} bg-brand-primary text-white shadow-sm hover:bg-brand-dark focus-visible:outline-brand-primary`;
  const whatsappClass = `${baseBtn} bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-600/15 hover:bg-emerald-100 focus-visible:outline-emerald-600`;
  const emailClass = `${baseBtn} bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200/70 hover:bg-slate-200 focus-visible:outline-slate-500`;

  return (
    <div className={`flex items-stretch ${compact ? 'gap-1.5' : 'gap-2'}`}>
      {booking.status === 'pending' && (
        <button
          type="button"
          className={primaryClass}
          disabled={busy}
          aria-busy={approving || undefined}
          onClick={() => onApprove(booking.id)}
          aria-label={`Setujui kunjungan ${booking.visitorName || ''}`.trim()}
        >
          {approving ? <Loader2 className={`${iconClass} animate-spin`} aria-hidden="true" /> : <Check className={iconClass} aria-hidden="true" />}
          <span className="truncate">{approving ? 'Memproses…' : 'Setujui'}</span>
        </button>
      )}

      {booking.status === 'approved' && (
        <button
          type="button"
          className={primaryClass}
          disabled={busy}
          aria-busy={completing || undefined}
          onClick={() => onComplete(booking.id)}
          aria-label={`Selesaikan kunjungan ${booking.visitorName || ''}`.trim()}
        >
          {completing ? <Loader2 className={`${iconClass} animate-spin`} aria-hidden="true" /> : <CheckCircle2 className={iconClass} aria-hidden="true" />}
          <span className="truncate">{completing ? 'Memproses…' : 'Selesaikan'}</span>
        </button>
      )}

      {booking.status !== 'pending' && booking.status !== 'approved' && (
        <button
          type="button"
          className={primaryClass}
          disabled={busy}
          onClick={() => onDetail(booking)}
          aria-label={`Lihat detail ${booking.visitorName || ''}`.trim()}
        >
          <ChevronRight className={iconClass} aria-hidden="true" />
          <span className="truncate">Detail</span>
        </button>
      )}

      {whatsappLink && (
        <a
          href={whatsappLink}
          target="_blank"
          rel="noreferrer"
          className={whatsappClass}
          aria-label={`Hubungi ${booking.visitorName || 'tamu'} via WhatsApp`}
        >
          <MessageCircle className={iconClass} aria-hidden="true" />
          <span className="truncate">WhatsApp</span>
        </a>
      )}

      {email && (
        <a
          href={`mailto:${email}`}
          className={emailClass}
          aria-label={`Kirim email ke ${booking.visitorName || 'tamu'}`}
        >
          <Mail className={iconClass} aria-hidden="true" />
          <span className="truncate">Email</span>
        </a>
      )}
    </div>
  );
};
