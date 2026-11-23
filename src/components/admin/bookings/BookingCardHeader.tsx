import React, { useEffect, useRef, useState } from 'react';
import { Ban, CalendarClock, CalendarPlus, CheckCircle2, Copy, FileText, UserX, XCircle } from 'lucide-react';
import type { Booking, SystemConfig } from '../../../types/booking';
import { openBookingGoogleCalendar } from '../../../utils/ics';
import { BookingStatusBadge } from '../shared/BookingStatusBadge';
import { CopyBookingIdButton } from './CopyBookingIdButton';
import { BookingOverflowMenu, type BookingOverflowMenuItem } from './BookingOverflowMenu';

interface BookingCardHeaderProps {
  booking: Booking;
  config: SystemConfig;
  compact?: boolean;
  onComplete?: (id: string) => void;
  onCancel: (id: string) => void;
  onDecline: (booking: Booking) => void;
  onEdit: (booking: Booking) => void;
  onDetail: (booking: Booking) => void;
  onMarkNoShow?: (id: string) => void;
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Clipboard API can be unavailable on insecure origins or older WebViews.
    try {
      const field = document.createElement('textarea');
      field.value = text;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(field);
      return copied;
    } catch {
      return false;
    }
  }
}

export const BookingCardHeader: React.FC<BookingCardHeaderProps> = ({
  booking,
  config,
  compact = false,
  onComplete,
  onCancel,
  onDecline,
  onEdit,
  onDetail,
  onMarkNoShow
}) => {
  const [copyState, setCopyState] = useState<'idle' | 'done' | 'error'>('idle');
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    []
  );

  const flashCopyState = (state: 'done' | 'error') => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setCopyState(state);
    timerRef.current = window.setTimeout(() => setCopyState('idle'), 1800);
  };

  const menuItems: BookingOverflowMenuItem[] = [];

  if (
    (booking.status === 'pending' && config.allowPendingScheduleEdit) ||
    (booking.status === 'approved' && config.allowApprovedScheduleEdit)
  ) {
    menuItems.push({
      id: 'edit-schedule',
      label: 'Ubah jadwal',
      icon: CalendarClock,
      onSelect: () => onEdit(booking)
    });
  }

  if (booking.status === 'approved' && onComplete) {
    menuItems.push({
      id: 'complete',
      label: 'Tandai selesai hadir',
      icon: CheckCircle2,
      destructive: true,
      onSelect: () => onComplete(booking.id)
    });
  }

  if (booking.status === 'approved' && onMarkNoShow) {
    menuItems.push({
      id: 'no-show',
      label: 'Tandai tidak hadir',
      icon: UserX,
      destructive: true,
      onSelect: () => onMarkNoShow(booking.id)
    });
  }

  if (booking.status === 'approved') {
    menuItems.push({
      id: 'cancel',
      label: 'Batalkan kunjungan',
      icon: Ban,
      destructive: true,
      onSelect: () => onCancel(booking.id)
    });
  }

  if (booking.status === 'pending') {
    menuItems.push({
      id: 'decline',
      label: 'Tolak kunjungan',
      icon: XCircle,
      destructive: true,
      onSelect: () => onDecline(booking)
    });
  }

  menuItems.push({
    id: 'detail',
    label: 'Lihat detail',
    icon: FileText,
    onSelect: () => onDetail(booking)
  });

  menuItems.push({
    id: 'calendar',
    label: 'Buka di Google Calendar',
    icon: CalendarPlus,
    onSelect: () => openBookingGoogleCalendar(booking, config)
  });

  menuItems.push({
    id: 'copy',
    label: 'Salin ID reservasi',
    icon: Copy,
    onSelect: () => {
      void copyToClipboard(booking.id).then(ok => flashCopyState(ok ? 'done' : 'error'));
    }
  });

  return (
    <header className="flex items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-1.5">
        <span
          className={`inline-flex min-h-[28px] max-w-[12.5rem] items-center truncate rounded-lg bg-brand-light px-2.5 font-mono text-[11px] font-medium tracking-tight text-brand-dark ${
            compact ? 'min-h-[26px] px-2 text-[10px]' : ''
          }`}
          title={booking.id}
        >
          {booking.id}
        </span>
        <CopyBookingIdButton
          value={booking.id}
          className={compact ? 'h-7 w-7 shrink-0' : 'h-8 w-8 shrink-0'}
          iconClassName={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'}
        />
        <span
          aria-live="polite"
          className={`text-[11px] font-medium transition-opacity duration-150 motion-reduce:transition-none ${
            copyState === 'error' ? 'text-red-600' : 'text-emerald-700'
          } ${copyState === 'idle' ? 'sr-only' : ''}`}
        >
          {copyState === 'done' ? 'Tersalin' : copyState === 'error' ? 'Gagal menyalin' : ''}
        </span>
      </div>

      <div className="-mr-1 flex shrink-0 items-center gap-1">
        <BookingStatusBadge status={booking.status} size={compact ? 'sm' : 'md'} />
        <BookingOverflowMenu
          contextLabel={booking.visitorName || booking.id}
          items={menuItems}
        />
      </div>
    </header>
  );
};
