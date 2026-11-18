import React from 'react';
import type { BookingStatus } from '../../../types/booking';

interface BookingStatusBadgeProps {
  status: BookingStatus;
  size?: 'sm' | 'md';
  className?: string;
}

interface StatusStyle {
  label: string;
  classes: string;
  dot: string;
}

const STATUS_STYLES: Partial<Record<BookingStatus, StatusStyle>> = {
  pending: {
    label: 'Menunggu',
    classes: 'bg-amber-50 text-amber-800 ring-amber-200/80',
    dot: 'bg-amber-500'
  },
  approved: {
    label: 'Disetujui',
    classes: 'bg-emerald-50 text-emerald-800 ring-emerald-200/80',
    dot: 'bg-emerald-500'
  },
  completed: {
    label: 'Selesai',
    classes: 'bg-blue-50 text-blue-800 ring-blue-200/80',
    dot: 'bg-blue-500'
  },
  declined: {
    label: 'Ditolak',
    classes: 'bg-slate-100 text-slate-600 ring-slate-200',
    dot: 'bg-slate-400'
  },
  cancelled: {
    label: 'Dibatalkan',
    classes: 'bg-red-50 text-red-700 ring-red-200/80',
    dot: 'bg-red-500'
  }
};

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

/**
 * Single source of truth for booking status presentation.
 * Status is always paired with a text label — never colour alone.
 */
export const BookingStatusBadge: React.FC<BookingStatusBadgeProps> = ({
  status,
  size = 'sm',
  className
}) => {
  const style = STATUS_STYLES[status];
  if (!style) return null;

  return (
    <span
      className={cx(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full font-semibold leading-none ring-1 ring-inset',
        size === 'md' ? 'px-2.5 py-1 text-[11px]' : 'px-2 py-0.5 text-[11px]',
        style.classes,
        className
      )}
    >
      <span className={cx('h-1.5 w-1.5 shrink-0 rounded-full', style.dot)} aria-hidden="true" />
      {style.label}
    </span>
  );
};
