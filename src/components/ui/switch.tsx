import * as React from 'react';

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

export interface SwitchProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'children'> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  size?: 'sm' | 'md';
}

export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(function Switch(
  {
    checked,
    defaultChecked,
    onCheckedChange,
    size = 'md',
    className,
    disabled,
    onClick,
    onKeyDown,
    ...props
  },
  ref
) {
  const [uncontrolled, setUncontrolled] = React.useState(!!defaultChecked);
  const isControlled = typeof checked === 'boolean';
  const isOn = isControlled ? checked : uncontrolled;

  const sizes = {
    sm: { track: 'h-5 w-9', thumb: 'h-4 w-4', translate: 'translate-x-4' },
    md: { track: 'h-6 w-11', thumb: 'h-5 w-5', translate: 'translate-x-5' }
  } as const;
  const s = sizes[size];

  const toggle = (event?: React.SyntheticEvent) => {
    if (disabled) return;
    const next = !isOn;
    if (!isControlled) setUncontrolled(next);
    onCheckedChange?.(next);
    return next;
  };

  return (
    <button
      ref={ref}
      type="button"
      role="switch"
      aria-checked={isOn}
      data-state={isOn ? 'checked' : 'unchecked'}
      disabled={disabled}
      className={cx(
        'relative inline-flex shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary disabled:cursor-not-allowed disabled:opacity-50',
        s.track,
        isOn ? 'bg-brand-primary' : 'bg-slate-200 hover:bg-slate-300',
        className
      )}
      onClick={e => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        toggle(e);
      }}
      onKeyDown={e => {
        onKeyDown?.(e);
        if (e.defaultPrevented) return;
        if (e.key === 'Enter') {
          e.preventDefault();
          toggle(e);
        }
      }}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cx(
          'pointer-events-none inline-block rounded-full bg-white shadow-sm ring-0 transition-transform duration-200 ease-out',
          s.thumb,
          isOn ? s.translate : 'translate-x-0'
        )}
      />
    </button>
  );
});
