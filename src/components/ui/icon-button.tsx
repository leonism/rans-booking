import * as React from 'react';

type IconButtonSize = 'sm' | 'md';

const SIZES: Record<IconButtonSize, string> = {
  sm: 'h-9 w-9 rounded-lg',
  md: 'h-11 w-11 rounded-xl'
};

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

export interface IconButtonProps extends React.ComponentProps<'button'> {
  /** Accessible name; also used as the native tooltip. */
  label: string;
  size?: IconButtonSize;
}

export function IconButton({
  label,
  size = 'md',
  className,
  children,
  type = 'button',
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cx(
        'inline-flex shrink-0 items-center justify-center text-slate-500 transition-[color,background-color,transform] duration-100 ease-out hover:scale-[1.02] active:scale-[0.98] hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 disabled:active:scale-100 motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:active:scale-100',
        SIZES[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
