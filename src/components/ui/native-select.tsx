import * as React from 'react';
import { ChevronDown } from 'lucide-react';

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

export interface NativeSelectProps
  extends Omit<React.ComponentProps<'select'>, 'size'> {
  size?: 'sm' | 'default';
  wrapperClassName?: string;
}

export function NativeSelect({
  className,
  wrapperClassName,
  size = 'default',
  children,
  ...props
}: NativeSelectProps) {
  return (
    <div
      className={cx(
        'group/native-select relative w-full has-[select:disabled]:opacity-50',
        wrapperClassName
      )}
      data-slot="native-select-wrapper"
    >
      <select
        data-slot="native-select"
        data-size={size}
        className={cx(
          'w-full min-w-0 appearance-none rounded-xl border border-slate-200 bg-white px-3 pr-9 text-sm text-slate-900 shadow-2xs transition-[color,box-shadow,border-color] outline-none disabled:pointer-events-none disabled:cursor-not-allowed sm:text-[length:var(--text-13)]',
          'focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/15',
          'aria-invalid:border-red-500 aria-invalid:ring-red-500/20',
          size === 'sm' ? 'h-9 rounded-lg py-1' : 'h-11 py-2',
          className
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-500 opacity-70 select-none"
        aria-hidden="true"
        data-slot="native-select-icon"
      />
    </div>
  );
}

export function NativeSelectOption({
  className,
  ...props
}: React.ComponentProps<'option'>) {
  return (
    <option
      data-slot="native-select-option"
      className={cx('bg-white text-slate-900', className)}
      {...props}
    />
  );
}

export function NativeSelectOptGroup({
  className,
  ...props
}: React.ComponentProps<'optgroup'>) {
  return (
    <optgroup
      data-slot="native-select-optgroup"
      className={cx('bg-white text-slate-900', className)}
      {...props}
    />
  );
}
