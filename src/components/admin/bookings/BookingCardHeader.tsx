import React, { useEffect, useRef, useState } from 'react';
import { CalendarPlus, Copy } from 'lucide-react';
import type { Booking, SystemConfig } from '../../../types/booking';
import { openBookingGoogleCalendar } from '../../../utils/ics';
import { BookingStatusBadge } from '../shared/BookingStatusBadge';
import { BookingOverflowMenu, type BookingOverflowMenuItem } from './BookingOverflowMenu';

interface BookingCardHeaderProps {
  booking: Booking;
  config: SystemConfig;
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

export const BookingCardHeader: React.FC<BookingCardHeaderProps> = ({ booking, config }) => {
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
    <header className="flex items-start justify-between gap-2">
      <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1">
        <span className="max-w-[11rem] truncate rounded-md bg-slate-100 px-2 py-1 font-mono text-[11px] font-semibold tracking-tight text-slate-600 ring-1 ring-inset ring-slate-200/70">
          {booking.id}
        </span>
        <span
          aria-live="polite"
          className={`text-[11px] font-medium transition-opacity duration-150 motion-reduce:transition-none ${
            copyState === 'error' ? 'text-red-600' : 'text-emerald-700'
          } ${copyState === 'idle' ? 'sr-only' : ''}`}
        >
          {copyState === 'done' ? 'Tersalin' : copyState === 'error' ? 'Gagal menyalin' : ''}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <BookingStatusBadge status={booking.status} size="md" />
        <BookingOverflowMenu
          contextLabel={booking.visitorName || booking.id}
          items={menuItems}
        />
      </div>
    </header>
  );
};
