import React from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { STATUS_FILTER_OPTIONS } from '../constants';
import { Tabs } from '../../ui/Tabs';

export type BookingSortId = 'created_desc' | 'visit_asc' | 'visit_desc';

interface BookingToolbarProps {
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  sortBy: BookingSortId;
  onSortByChange: (value: BookingSortId) => void;
  statusCounts: Record<string, number>;
}

const SORT_OPTIONS: Array<{ id: BookingSortId; label: string }> = [
  { id: 'created_desc', label: 'Terbaru dibuat' },
  { id: 'visit_asc', label: 'Kunjungan terdekat' },
  { id: 'visit_desc', label: 'Kunjungan terjauh' }
];

export const BookingToolbar: React.FC<BookingToolbarProps> = ({
  searchQuery,
  onSearchQueryChange,
  statusFilter,
  onStatusFilterChange,
  sortBy,
  onSortByChange,
  statusCounts
}) => {
  return (
    <div className="flex flex-col gap-4 border-b border-slate-200 pb-4">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Search className="h-4 w-4 text-brand-dark" aria-hidden="true" />
            <span>Daftar Reservasi</span>
          </h2>
          <p className="mt-0.5 max-w-prose text-xs text-slate-500">
            Daftar permohonan kunjungan masyarakat, status persetujuan, dan jadwal terdekat. Admin dapat
            menambahkan reservasi manual.
          </p>
        </div>

        <div className="flex w-full shrink-0 flex-row items-center gap-2 sm:w-auto">
          <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
            <Search
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={e => onSearchQueryChange(e.target.value)}
              placeholder="Cari nama, email, WA..."
              aria-label="Cari reservasi"
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
            />
          </div>
          <label className="flex min-w-0 flex-1 items-center gap-1.5 text-xs text-slate-600 sm:flex-none sm:gap-2">
            <span className="hidden whitespace-nowrap font-medium sm:inline">Urutkan</span>
            <div className="relative min-w-0 flex-1 sm:flex-none">
              <select
                value={sortBy}
                onChange={e => onSortByChange(e.target.value as BookingSortId)}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2 pl-2.5 pr-8 text-xs text-slate-700 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20 sm:w-auto"
                aria-label="Urutkan reservasi"
              >
                {SORT_OPTIONS.map(option => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
                aria-hidden="true"
              />
            </div>
          </label>
        </div>
      </div>

      <Tabs selectedKey={statusFilter} onSelectionChange={onStatusFilterChange}>
        <Tabs.ListContainer className="overflow-x-auto scrollbar-none p-1 bg-slate-100 rounded-xl">
          <Tabs.List
            aria-label="Filter status reservasi"
            className="flex min-w-max flex-nowrap items-center gap-1.5"
            indicatorClassName="rounded-lg bg-white shadow-2xs"
          >
            {STATUS_FILTER_OPTIONS.map(st => {
              const isActive = statusFilter === st.id;
              const count = statusCounts[st.id] ?? 0;
              return (
                <Tabs.Tab
                  key={st.id}
                  id={st.id}
                  className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary ${
                    isActive
                      ? 'text-brand-dark'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{st.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-2xs font-semibold tabular-nums ${
                      isActive ? 'bg-brand-light text-brand-dark' : 'bg-white text-slate-600 shadow-2xs'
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
    </div>
  );
};
