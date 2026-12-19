import React from 'react';
import { Check, CheckCircle2, ChevronRight, Loader2 } from 'lucide-react';
import type { Booking, BookingStatus } from '@/src/types/booking';
import { useI18n } from '@/src/i18n/LanguageContext';

const WhatsAppIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M20.52 3.48A11.94 11.94 0 0 0 12.02 0C5.4 0 .02 5.38.02 12c0 2.12.55 4.19 1.6 6.02L0 24l6.15-1.6A11.95 11.95 0 0 0 12.02 24C18.64 24 24 18.62 24 12c0-3.2-1.25-6.21-3.48-8.52ZM12.02 21.8c-1.86 0-3.68-.5-5.27-1.44l-.38-.22-3.65.95.97-3.56-.25-.37A9.79 9.79 0 0 1 2.22 12c0-5.4 4.4-9.8 9.8-9.8 2.62 0 5.08 1.02 6.93 2.87A9.74 9.74 0 0 1 21.82 12c0 5.4-4.4 9.8-9.8 9.8Zm5.38-7.34c-.29-.15-1.73-.85-2-.95-.27-.1-.47-.15-.67.15-.2.3-.77.95-.95 1.14-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.44-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.87 1.22 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.63.71.23 1.35.2 1.86.12.57-.09 1.73-.71 1.97-1.39.25-.68.25-1.26.17-1.39-.07-.12-.27-.2-.56-.35Z" />
  </svg>
);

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
}

/**
 * Context-aware action row.
 * Primary action depends on status; WhatsApp contact renders as an equal-width button.
 */
export const BookingActions: React.FC<BookingActionsProps> = ({
  booking,
  isBusy,
  pendingAction = null,
  compact = false,
  onApprove,
  onComplete,
  onDetail,
  whatsappLink
}) => {
  const { t } = useI18n();
  const busy = isBusy;
  const completing = busy && (pendingAction === 'completed' || pendingAction === null);
  const approving = busy && (pendingAction === 'approved' || pendingAction === null);

  const baseBtn = [
    'inline-flex min-h-[var(--size-tap-target)] min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl px-2',
    'text-[length:var(--text-13)] font-semibold',
    'transition-[color,background-color,transform,opacity] duration-150',
    'focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[var(--scale-press)]',
    'disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100',
    'motion-reduce:transition-none motion-reduce:active:scale-100',
    compact ? 'gap-1 px-1.5 text-[length:var(--text-12)]' : '',
  ].join(' ');
  const iconClass = compact ? 'h-4 w-4 shrink-0' : 'h-[18px] w-[18px] shrink-0';

  const primaryClass = `${baseBtn} bg-brand-primary text-white shadow-sm hover:bg-brand-dark focus-visible:outline-brand-primary`;
  const whatsappClass = `${baseBtn} bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-600/15 hover:bg-emerald-100 focus-visible:outline-emerald-600`;

  return (
    <div className={`flex items-stretch ${compact ? 'gap-1.5' : 'gap-2'}`}>
      {booking.status === 'pending' && (
        <button
          type="button"
          className={primaryClass}
          disabled={busy}
          aria-busy={approving || undefined}
          onClick={() => onApprove(booking.id)}
          aria-label={String(t('admin.a11y.approveVisit')) + (booking.visitorName ? ` ${booking.visitorName}` : '')}
        >
          {approving ? <Loader2 className={`${iconClass} animate-spin`} aria-hidden="true" /> : <Check className={iconClass} aria-hidden="true" />}
          <span className="truncate">{approving ? String(t('admin.common.loading')) : String(t('admin.bookings.approve'))}</span>
        </button>
      )}

      {booking.status === 'approved' && (
        <button
          type="button"
          className={primaryClass}
          disabled={busy}
          aria-busy={completing || undefined}
          onClick={() => onComplete(booking.id)}
          aria-label={String(t('admin.a11y.completeVisit')) + (booking.visitorName ? ` ${booking.visitorName}` : '')}
        >
          {completing ? <Loader2 className={`${iconClass} animate-spin`} aria-hidden="true" /> : <CheckCircle2 className={iconClass} aria-hidden="true" />}
          <span className="truncate">{completing ? String(t('admin.common.loading')) : String(t('admin.bookings.markComplete'))}</span>
        </button>
      )}

      {booking.status !== 'pending' && booking.status !== 'approved' && (
        <button
          type="button"
          className={primaryClass}
          disabled={busy}
          onClick={() => onDetail(booking)}
          aria-label={String(t('admin.a11y.viewBookingDetail')) + (booking.visitorName ? ` ${booking.visitorName}` : '')}
        >
          <ChevronRight className={iconClass} aria-hidden="true" />
          <span className="truncate">{String(t('admin.common.detail'))}</span>
        </button>
      )}

      {whatsappLink && (
        <a
          href={whatsappLink}
          target="_blank"
          rel="noreferrer"
          className={whatsappClass}
          aria-label={String(t('admin.a11y.contactWhatsapp'))}
        >
          <WhatsAppIcon className={iconClass} />
          <span className="truncate">WhatsApp</span>
        </a>
      )}
    </div>
  );
};
