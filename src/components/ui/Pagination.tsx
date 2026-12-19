import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useI18n } from '@/src/i18n/LanguageContext';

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
  const { t } = useI18n();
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
      aria-label={String(t('admin.common.paginationNav'))}
      className={`flex flex-row items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/30 px-3 py-2.5 sm:px-4 sm:py-3 ${className}`}
    >
      <p className="min-w-0 truncate text-[length:var(--text-11)] text-slate-500 sm:text-[length:var(--text-13)]">
        {from != null && to != null && totalItems != null ? (
          <>
            <span className="font-medium tabular-nums text-slate-700">
              {from}–{to}
            </span>{' '}
            <span className="hidden sm:inline">{String(t('admin.common.of'))} </span>
            <span className="sm:hidden">/ </span>
            <span className="font-medium tabular-nums text-slate-700">{totalItems}</span>
            <span className="hidden sm:inline"> {String(t('admin.common.bookings'))}</span>
          </>
        ) : (
          <>
            <span className="sm:hidden">{String(t('admin.common.pageShort'))} </span>
            <span className="hidden sm:inline">{String(t('admin.common.page'))} </span>
            <span className="font-medium tabular-nums text-slate-700">{safePage}</span>{' '}
            <span className="sm:hidden">/ </span>
            <span className="hidden sm:inline">{String(t('admin.common.of'))} </span>
            <span className="font-medium tabular-nums text-slate-700">{safeTotalPages}</span>
          </>
        )}
      </p>

      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <button
          type="button"
          onClick={() => onPageChange(safePage - 1)}
          disabled={!canPrev}
          aria-label={String(t('admin.common.prevPage'))}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white text-slate-600 ring-1 ring-slate-200 transition-[color,background-color,transform,box-shadow] duration-150 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100 sm:h-10 sm:w-10"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        <span className="min-w-[3rem] text-center text-[length:var(--text-11)] font-medium tabular-nums text-slate-600 sm:min-w-[4rem] sm:text-[length:var(--text-13)]">
          {safePage} / {safeTotalPages}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(safePage + 1)}
          disabled={!canNext}
          aria-label={String(t('admin.common.nextPage'))}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white text-slate-600 ring-1 ring-slate-200 transition-[color,background-color,transform,box-shadow] duration-150 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100 sm:h-10 sm:w-10"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
};
