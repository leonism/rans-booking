import * as React from 'react';

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

export function Card({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      className={cx(
        'relative rounded-card border border-slate-200/70 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05),0_0_0_0.5px_rgba(15,23,42,0.03)]',
        className
      )}
      {...props}
    />
  );
}
