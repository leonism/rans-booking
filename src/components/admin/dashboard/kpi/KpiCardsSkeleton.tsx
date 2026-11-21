import React from 'react';
import { Skeleton } from '../../../ui/skeleton';

export const KpiCardsSkeleton: React.FC = () => (
<<<<<<< HEAD
  <div className="grid grid-cols-2 gap-3 sm:gap-3 lg:grid-cols-4 lg:gap-4" aria-busy="true" aria-label="Memuat ringkasan">
=======
  <div
    className="grid grid-cols-1 gap-3 sm:gap-3 lg:grid-cols-4 lg:gap-4"
    aria-busy="true"
    aria-label="Memuat ringkasan"
  >
>>>>>>> dev
    {Array.from({ length: 4 }).map((_, i) => (
      <div
        key={i}
        className="rounded-2xl bg-white p-3.5 shadow-surface ring-1 ring-slate-200/70 sm:p-4"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-3 w-24 max-w-full" />
            <div className="flex items-baseline gap-2">
              <Skeleton className="h-8 w-14 sm:h-9" />
              <Skeleton className="h-3 w-16" />
            </div>
          </div>
          <Skeleton className="h-7 w-7 shrink-0 rounded-xl sm:h-8 sm:w-8" />
        </div>
        <Skeleton className="mt-3 h-[60px] w-full rounded-xl min-[420px]:h-[72px] sm:h-[80px]" />
        <Skeleton className="mt-2 h-3 w-3/4" />
      </div>
    ))}
  </div>
);
