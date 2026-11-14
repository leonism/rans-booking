import React from 'react';
import type { BookingStatus } from '../../../types/booking';

interface BookingStatusBadgeProps {
  status: BookingStatus;
  size?: 'sm' | 'md';
}

interface StatusStyle {
  label: string;
  sm: string;
  md: string;
}

const STATUS_STYLES: Partial<Record<BookingStatus, StatusStyle>> = {
  pending: {
    label: 'Menunggu Review',
    sm: 'bg-amber-50 text-amber-700 border border-amber-200',
    md: 'bg-amber-50 text-amber-800 border border-amber-200'
  },
  approved: {
    label: 'Disetujui',
    sm: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    md: 'bg-emerald-50 text-emerald-800 border border-emerald-200'
  },
  completed: {
    label: 'Selesai',
    sm: 'bg-blue-50 text-blue-700 border border-blue-200',
    md: 'bg-blue-50 text-blue-800 border border-blue-200'
  },
  declined: {
    label: 'Ditolak',
    sm: 'bg-slate-100 text-slate-600 border border-slate-200',
    md: 'bg-slate-100 text-slate-600 border border-slate-200'
  },
  cancelled: {
    label: 'Dibatalkan',
    sm: 'bg-slate-200 text-slate-700 border border-slate-300',
    md: 'bg-slate-200 text-slate-800 border border-slate-300'
  }
};

export const BookingStatusBadge: React.FC<BookingStatusBadgeProps> = ({ status, size = 'sm' }) => {
  const style = STATUS_STYLES[status];
  if (!style) return null;

  const sizing = size === 'md' ? 'px-2.5 py-0.5 text-xs font-bold' : 'px-2 py-0.5 text-xs font-semibold';

  return (
    <span className={`rounded-full ${sizing} ${style[size]}`}>
      {style.label}
    </span>
  );
};
