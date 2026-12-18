import * as React from 'react';

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="skeleton"
      className={cx('animate-pulse rounded-md bg-slate-200/80 dark:bg-slate-700/60', className)}
      {...props}
    />
  );
}

export { Skeleton };
