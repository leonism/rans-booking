import React from 'react';
import { Search } from 'lucide-react';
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

        <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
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
          <label className="flex items-center gap-2 text-xs text-slate-600 sm:shrink-0">
            <span className="whitespace-nowrap font-medium">Urutkan</span>
            <select
              value={sortBy}
              onChange={e => onSortByChange(e.target.value as BookingSortId)}
              className="min-w-0 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-700 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
              aria-label="Urutkan reservasi"
            >
              {SORT_OPTIONS.map(option => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <Tabs selectedKey={statusFilter} onSelectionChange={onStatusFilterChange}>
        <Tabs.ListContainer className="-mx-1 overflow-x-auto px-1 pb-0.5 scrollbar-none">
          <Tabs.List
            aria-label="Filter status reservasi"
            className="flex min-w-max items-center gap-1.5"
            indicatorClassName="rounded-lg bg-slate-900"
          >
            {STATUS_FILTER_OPTIONS.map(st => {
              const isActive = statusFilter === st.id;
              const count = statusCounts[st.id] ?? 0;
              return (
                <Tabs.Tab
                  key={st.id}
                  id={st.id}
                  className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary ${
                    isActive ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{st.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-2xs font-semibold tabular-nums ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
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
