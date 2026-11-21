import React, { useEffect, useRef, useState } from 'react';
import { Ban, CalendarClock, CalendarPlus, Copy, Eye, UserX, XCircle } from 'lucide-react';
import type { Booking, SystemConfig } from '../../../types/booking';
import { openBookingGoogleCalendar } from '../../../utils/ics';
import { BookingStatusBadge } from '../shared/BookingStatusBadge';
import { CopyBookingIdButton } from './CopyBookingIdButton';
import { BookingOverflowMenu, type BookingOverflowMenuItem } from './BookingOverflowMenu';

interface BookingCardHeaderProps {
  booking: Booking;
  config: SystemConfig;
  compact?: boolean;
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

  const menuItems: BookingOverflowMenuItem[] = [
    {
      id: 'detail',
      label: 'Lihat detail',
      icon: Eye,
      onSelect: () => onDetail(booking)
    },
    ...(((booking.status === 'pending' && config.allowPendingScheduleEdit) ||
      (booking.status === 'approved' && config.allowApprovedScheduleEdit))
      ? [
          {
            id: 'edit-schedule',
            label: 'Ubah jadwal',
            icon: CalendarClock,
            onSelect: () => onEdit(booking)
          }
        ]
      : []),
    ...(booking.status === 'pending'
      ? [
          {
            id: 'decline',
            label: 'Tolak kunjungan',
            icon: XCircle,
            destructive: true,
            onSelect: () => onDecline(booking)
          }
        ]
      : []),
    ...(booking.status === 'approved'
      ? [
          ...(onMarkNoShow
            ? [{
                id: 'no-show',
                label: 'Tandai tidak hadir',
                icon: UserX,
                destructive: true,
                onSelect: () => onMarkNoShow(booking.id)
              } as BookingOverflowMenuItem]
            : []),
          {
            id: 'cancel',
            label: 'Batalkan kunjungan',
            icon: Ban,
            destructive: true,
            onSelect: () => onCancel(booking.id)
          }
        ]
      : []),
    {
      id: 'calendar',
      label: 'Buka di Google Calendar',
      icon: CalendarPlus,
      onSelect: () => openBookingGoogleCalendar(booking, config)
    },
    {
      id: 'copy',
      label: 'Salin ID reservasi',
      icon: Copy,
      onSelect: () => {
        void copyToClipboard(booking.id).then(ok => flashCopyState(ok ? 'done' : 'error'));
      }
    }
  ];

  return (
    <header className="flex items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-1.5">
        {/* Booking ID — monospace, small, brand pill */}
        <span className={`max-w-[12rem] truncate rounded-md bg-brand-primary font-mono font-medium tracking-tight text-white ${compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-1 text-[10.5px] @min-[300px]:px-2.5 @min-[300px]:text-[11px]'}`}>
          {booking.id}
        </span>
        <CopyBookingIdButton
          value={booking.id}
          className={compact ? 'h-5 w-5 shrink-0' : 'h-6 w-6 shrink-0'}
          iconClassName={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'}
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
