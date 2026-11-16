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
      className={`flex flex-col gap-2 border-t border-slate-100 bg-slate-50/30 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4 ${className}`}
    >
      <p className="text-xs text-slate-500 sm:text-[13px]">
        {from != null && to != null && totalItems != null ? (
          <>
            <span className="font-medium tabular-nums text-slate-700">
              {from}–{to}
            </span>{' '}
            dari <span className="font-medium tabular-nums text-slate-700">{totalItems}</span> reservasi
          </>
        ) : (
          <>
            Halaman <span className="font-medium tabular-nums text-slate-700">{safePage}</span> dari{' '}
            <span className="font-medium tabular-nums text-slate-700">{safeTotalPages}</span>
          </>
        )}
      </p>

      <div className="flex items-center gap-2 self-end sm:self-auto">
        <button
          type="button"
          onClick={() => onPageChange(safePage - 1)}
          disabled={!canPrev}
          aria-label="Halaman sebelumnya"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-600 ring-1 ring-slate-200 transition-[color,background-color,transform,box-shadow] duration-150 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        <span className="min-w-[4rem] text-center text-xs font-medium tabular-nums text-slate-600 sm:text-[13px]">
          {safePage} / {safeTotalPages}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(safePage + 1)}
          disabled={!canNext}
          aria-label="Halaman berikutnya"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-600 ring-1 ring-slate-200 transition-[color,background-color,transform,box-shadow] duration-150 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
};
