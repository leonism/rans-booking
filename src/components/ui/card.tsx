import * as React from 'react';

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

export function Card({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      className={cx(
        'relative rounded-card border border-slate-200/70 bg-white shadow-card',
        className
      )}
      {...props}
    />
  );
}
