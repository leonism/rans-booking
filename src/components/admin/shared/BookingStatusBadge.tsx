import React from 'react';
import { Ban, Check, Clock, UserX, X, type LucideIcon } from 'lucide-react';
import type { BookingStatus } from '@/src/types/booking';
import { useI18n } from '@/src/i18n/LanguageContext';

interface BookingStatusBadgeProps {
  status: BookingStatus;
  size?: 'sm' | 'md';
  className?: string;
}

interface StatusStyle {
  label: string;
  classes: string;
  /* Solid circle that carries the glyph, mirroring the card design. */
  dot: string;
  icon: LucideIcon;
}

const STATUS_STYLES: Partial<Record<BookingStatus, Omit<StatusStyle,'label'> & {labelKey:string}>> = {
  pending: { labelKey: 'admin.status.pending', classes: 'bg-amber-100 text-amber-900', dot: 'bg-amber-500', icon: Clock },
  approved: { labelKey: 'admin.status.approved', classes: 'bg-emerald-100 text-emerald-900', dot: 'bg-emerald-600', icon: Check },
  completed: { labelKey: 'admin.status.completed', classes: 'bg-[var(--status-completed-bg)] text-[var(--status-completed-text)]', dot: 'bg-blue-500', icon: Check },
  declined: { labelKey: 'admin.status.declined', classes: 'bg-slate-200 text-slate-700', dot: 'bg-slate-500', icon: X },
  cancelled: { labelKey: 'admin.status.cancelled', classes: 'bg-red-100 text-red-800', dot: 'bg-red-500', icon: Ban },
  no_show: { labelKey: 'admin.status.no_show', classes: 'bg-orange-100 text-orange-900', dot: 'bg-orange-500', icon: UserX }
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
  const { t } = useI18n();
  const style = STATUS_STYLES[status];
  if (!style) return null;
  const label = String(t(style.labelKey));
  const Icon = style.icon;

  return (
    <span
      className={cx(
        'inline-flex shrink-0 items-center rounded-full font-semibold leading-none',
        size === 'md' ? 'gap-1.5 py-1 pl-1 pr-2.5 text-[length:var(--text-12)]' : 'gap-1 py-0.5 pl-0.5 pr-2 text-[length:var(--text-11)]',
        style.classes,
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cx(
          'inline-flex shrink-0 items-center justify-center rounded-full text-white',
          size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5',
          style.dot
        )}
      >
        <Icon className={size === 'md' ? 'h-2.5 w-2.5' : 'h-2 w-2'} strokeWidth={3} />
      </span>
      <span className={cx('truncate', size === 'md' ? 'leading-4' : 'leading-[14px]')}>{label}</span>
    </span>
  );
};
