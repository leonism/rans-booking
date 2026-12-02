import React from 'react';
import { Download, Home, Search } from 'lucide-react';
import { STATUS_FILTER_OPTIONS } from '@/src/components/admin/constants';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { Skeleton } from '@/src/components/ui/skeleton';
import { Tabs } from '@/src/components/ui/Tabs';

export type BookingSortId = 'created_desc' | 'visit_asc' | 'visit_desc';

interface BookingToolbarProps {
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  sortBy: BookingSortId;
  onSortByChange: (value: BookingSortId) => void;
  statusCounts: Record<string, number>;
  isLoading?: boolean;
  onExportCsv?: () => void;
  exportDisabled?: boolean;
  exportCount?: number;
  className?: string;
  onOpenGlobalSearch?: () => void;
  /** Mobile-only content rendered inside the toolbar card (e.g. booking cards). */
  mobileList?: React.ReactNode;
}

const SORT_OPTIONS: Array<{ id: BookingSortId; label: string }> = [
  { id: 'created_desc', label: 'Kunjungan Terbaru' },
  { id: 'visit_asc', label: 'Kunjungan Sebelumnya' },
  { id: 'visit_desc', label: 'Kunjungan Mendatang' }
];

export const BookingToolbar: React.FC<BookingToolbarProps> = ({
  searchQuery,
  onSearchQueryChange,
  statusFilter,
  onStatusFilterChange,
  sortBy,
  onSortByChange,
  statusCounts,
  isLoading = false,
  onExportCsv,
  exportDisabled = false,
  exportCount = 0,
  className = '',
  onOpenGlobalSearch,
  mobileList
}) => {
  if (isLoading) {
    return (
      <div
        className={`flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 sm:gap-4 sm:p-5 md:portrait:max-h-[var(--size-bookings-panel-h)] md:portrait:overflow-y-auto ipad-mini-portrait:max-h-[var(--size-bookings-panel-h)] ipad-mini-portrait:overflow-y-auto md:landscape:max-h-none md:landscape:overflow-visible lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:pb-4 lg:max-h-none lg:overflow-visible ${className}`.trim()}
        aria-busy="true"
        aria-label="Memuat filter reservasi"
      >
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end sm:gap-4">
          <div className="min-w-0 space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-3.5 w-64 max-w-full" />
          </div>
          <div className="flex w-full shrink-0 flex-row items-center gap-2 sm:w-auto">
            <Skeleton className="h-11 min-w-0 flex-1 rounded-xl sm:w-64 sm:flex-none" />
            <Skeleton className="h-11 min-w-0 flex-1 rounded-xl sm:w-36 sm:flex-none" />
          </div>
        </div>
        <div className="overflow-x-auto scrollbar-none rounded-xl bg-slate-100/80 p-1">
          <div className="flex min-w-max flex-nowrap items-center gap-1">
            {STATUS_FILTER_OPTIONS.map(st => (
              <Skeleton key={st.id} className="h-9 w-24 rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 sm:gap-4 sm:p-5 md:portrait:max-h-[var(--size-bookings-panel-h)] md:portrait:overflow-y-auto ipad-mini-portrait:max-h-[var(--size-bookings-panel-h)] ipad-mini-portrait:overflow-y-auto md:landscape:max-h-none md:landscape:overflow-visible lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:pb-4 lg:max-h-none lg:overflow-visible ${className}`.trim()}>
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end sm:gap-4 md:portrait:flex-col md:portrait:items-stretch ipad-mini-portrait:flex-col ipad-mini-portrait:items-stretch md:landscape:flex-row md:landscape:items-end">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 font-jakarta font-bold leading-[1.2] tracking-[-0.015em] text-slate-900">
            <Home className="h-4 w-4 shrink-0 text-brand-dark" aria-hidden="true" />
            <span>Daftar Reservasi</span>
          </h2>
          <p className="mt-0.5 max-w-prose text-[length:var(--text-12)] leading-[1.4] text-slate-500 sm:text-[length:var(--text-13)]">
            Kelola permohonan, status, dan jadwal kunjungan.
          </p>
        </div>

        <div className="flex w-full shrink-0 flex-row flex-wrap items-center gap-2 sm:w-auto md:portrait:w-full ipad-mini-portrait:w-full md:landscape:w-auto lg:w-auto">
          <div className="relative hidden min-w-0 md:block md:w-72 md:flex-none md:portrait:w-full md:portrait:basis-full ipad-mini-portrait:w-full ipad-mini-portrait:basis-full md:landscape:w-72 md:landscape:basis-auto">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            {onOpenGlobalSearch ? (
              <button
                type="button"
                onClick={onOpenGlobalSearch}
                aria-label="Buka pencarian global"
                aria-keyshortcuts="Control+K Meta+K"
                className={`flex h-11 w-full items-center gap-2 rounded-xl border border-slate-200 bg-white py-2 pl-9 text-left text-sm text-slate-500 shadow-2xs transition-colors hover:bg-slate-50 hover:border-slate-300 focus:border-brand-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[length:var(--text-13)] ${searchQuery ? 'pr-20 sm:pr-24' : 'pr-3'}`}
              >
                <span className="min-w-0 flex-1 truncate">
                  {searchQuery ? (
                    <span className="text-slate-900">{searchQuery}</span>
                  ) : (
                    'Cari reservasi, halaman, atau aksi...'
                  )}
                </span>
                <kbd className="hidden shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[length:var(--text-10)] text-slate-500 ring-1 ring-slate-200 sm:inline-flex">Ctrl/⌘ K</kbd>
              </button>
            ) : (
              <input
                type="text"
                value={searchQuery}
                onChange={e => onSearchQueryChange(e.target.value)}
                placeholder="Cari nama, email, WA..."
                aria-label="Cari reservasi"
                aria-keyshortcuts="/ F"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 shadow-2xs placeholder:text-slate-400 focus:border-brand-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[length:var(--text-13)]"
              />
            )}
            {onOpenGlobalSearch && searchQuery ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSearchQueryChange('');
                }}
                aria-label="Hapus filter pencarian"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md px-1.5 py-0.5 text-[length:var(--text-11)] font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700 sm:right-[4.75rem]"
              >
                Hapus
              </button>
            ) : null}
          </div>
          <label className="flex min-w-0 flex-1 items-center sm:flex-none md:portrait:w-full md:portrait:basis-full ipad-mini-portrait:w-full ipad-mini-portrait:basis-full md:landscape:w-auto md:landscape:basis-auto">
            <span className="sr-only">Urutkan</span>
            <NativeSelect
              value={sortBy}
              onChange={e => onSortByChange(e.target.value as BookingSortId)}
              wrapperClassName="min-w-0 flex-1 sm:flex-none md:portrait:w-full ipad-mini-portrait:w-full md:landscape:w-auto"
              className="bg-white text-slate-700 focus:bg-white sm:w-auto md:portrait:w-full ipad-mini-portrait:w-full md:landscape:w-auto"
              aria-label="Urutkan reservasi"
            >
              {SORT_OPTIONS.map(option => (
                <NativeSelectOption key={option.id} value={option.id}>
                  {option.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </label>
          {onExportCsv ? (
            <button
              type="button"
              onClick={onExportCsv}
              disabled={exportDisabled}
              title={exportDisabled ? 'Tidak ada data untuk diekspor' : `Ekspor ${exportCount} reservasi (hasil filter) ke CSV`}
              className="hidden h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary disabled:cursor-not-allowed disabled:opacity-50 sm:inline-flex sm:text-[length:var(--text-13)]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Ekspor CSV</span>
            </button>
          ) : null}
        </div>
      </div>

      <Tabs selectedKey={statusFilter} onSelectionChange={onStatusFilterChange}>
        <Tabs.ListContainer className="overflow-x-auto scrollbar-none rounded-xl bg-slate-100/80 p-1">
          <Tabs.List
            aria-label="Filter status reservasi"
            className="flex min-w-max flex-nowrap items-center gap-1"
            indicatorClassName="rounded-lg bg-white shadow-sm ring-2 ring-brand-primary"
          >
            {STATUS_FILTER_OPTIONS.map(st => {
              const isActive = statusFilter === st.id;
              const count = statusCounts[st.id] ?? 0;
              return (
                <Tabs.Tab
                  key={st.id}
                  id={st.id}
                  className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-[length:var(--text-13)] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary ${
                    isActive ? 'text-slate-900' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{st.label}</span>
                  <span
                    className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[length:var(--text-10)] font-semibold leading-none tabular-nums ${
                      isActive ? 'bg-brand-light text-brand-dark' : 'bg-white/80 text-slate-600'
                    }`}
                  >
                    {count}
                  </span>
                </Tabs.Tab>
              );
            })}
          </Tabs.List>
        </Tabs.ListContainer>
      </Tabs>
      {mobileList ? <div className="md:hidden -mx-4 -mb-4 sm:-mx-5 sm:-mb-5">{mobileList}</div> : null}
    </div>
  );
};
