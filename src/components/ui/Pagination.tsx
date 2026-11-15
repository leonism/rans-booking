import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  /** Total items across all pages (for the summary label). */
  totalItems?: number;
  /** Items shown on the current page (for the summary label). */
  pageSize?: number;
  className?: string;
}

export const Pagination: React.FC<PaginationProps> = ({
  page,
  totalPages,
  onPageChange,
  totalItems,
  pageSize,
  className = ''
}) => {
  const safeTotalPages = Math.max(1, totalPages);
  const safePage = Math.min(Math.max(1, page), safeTotalPages);
  const canPrev = safePage > 1;
  const canNext = safePage < safeTotalPages;

  const from =
    totalItems != null && pageSize != null && totalItems > 0 ? (safePage - 1) * pageSize + 1 : null;
  const to =
    totalItems != null && pageSize != null && totalItems > 0
      ? Math.min(safePage * pageSize, totalItems)
      : null;

  return (
    <nav
      aria-label="Navigasi halaman reservasi"
      className={`flex flex-col gap-2 border-t border-slate-200 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4 ${className}`}
    >
      <p className="text-2xs text-slate-500 sm:text-xs">
        {from != null && to != null && totalItems != null ? (
          <>
            Menampilkan{' '}
            <span className="font-mono font-semibold text-slate-700">
              {from}–{to}
            </span>{' '}
            dari{' '}
            <span className="font-mono font-semibold text-slate-700">{totalItems}</span> reservasi
          </>
        ) : (
          <>
            Halaman{' '}
            <span className="font-mono font-semibold text-slate-700">{safePage}</span> dari{' '}
            <span className="font-mono font-semibold text-slate-700">{safeTotalPages}</span>
          </>
        )}
      </p>

      <div className="flex items-center gap-1.5 self-end sm:self-auto">
        <button
          type="button"
          onClick={() => onPageChange(safePage - 1)}
          disabled={!canPrev}
          aria-label="Halaman sebelumnya"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-[color,background-color,border-color,transform] duration-150 hover:border-rose-200 hover:bg-rose-50 hover:text-brand-dark focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary active:scale-[var(--scale-press-sm)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-600 disabled:active:scale-100 motion-reduce:active:scale-100"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        <span className="min-w-[var(--size-pagination-min)] text-center text-2xs font-medium tabular-nums text-slate-600 sm:text-xs">
          {safePage} / {safeTotalPages}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(safePage + 1)}
          disabled={!canNext}
          aria-label="Halaman berikutnya"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-[color,background-color,border-color,transform] duration-150 hover:border-rose-200 hover:bg-rose-50 hover:text-brand-dark focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary active:scale-[var(--scale-press-sm)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-600 disabled:active:scale-100 motion-reduce:active:scale-100"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
};
