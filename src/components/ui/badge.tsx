import * as React from 'react';

type BadgeTone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info';

const TONES: Record<BadgeTone, string> = {
  neutral: 'bg-white text-slate-600 ring-slate-200/80',
  brand: 'bg-brand-soft text-brand-dark ring-brand-primary/15',
  success: 'bg-emerald-50 text-emerald-700 ring-emerald-200/80',
  warning: 'bg-amber-50 text-amber-800 ring-amber-200/80',
  danger: 'bg-red-50 text-red-700 ring-red-200/80',
  info: 'bg-blue-50 text-blue-700 ring-blue-200/80'
};

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

export interface BadgeProps extends React.ComponentProps<'span'> {
  tone?: BadgeTone;
}

export function Badge({ tone = 'neutral', className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[length:var(--text-11)] font-semibold leading-tight ring-1 ring-inset',
        TONES[tone],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
