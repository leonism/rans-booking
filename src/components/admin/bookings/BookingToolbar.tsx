import React from 'react';
import { Search } from 'lucide-react';
import { STATUS_FILTER_OPTIONS } from '../constants';
import { Tabs } from '../../ui/Tabs';

interface BookingToolbarProps {
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
}

export const BookingToolbar: React.FC<BookingToolbarProps> = ({
  searchQuery,
  onSearchQueryChange,
  statusFilter,
  onStatusFilterChange
}) => {
  return (
    <div className="flex flex-col gap-4 pb-4 border-b border-slate-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Search className="w-4 h-4 text-[#C2185B]" aria-hidden="true" />
            <span>Daftar Reservasi</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 max-w-prose">
            Daftar permohonan kunjungan masyarakat, status persetujuan, dan jadwal terdekat. Admin dapat menambahkan reservasi manual.
          </p>
        </div>

        <div className="relative w-full sm:w-64 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => onSearchQueryChange(e.target.value)}
            placeholder="Cari nama, email, WA..."
            aria-label="Cari reservasi"
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60]"
          />
        </div>
      </div>

      <Tabs
        selectedKey={statusFilter}
        onSelectionChange={onStatusFilterChange}
      >
        <Tabs.ListContainer className="-mx-1 overflow-x-auto scrollbar-none px-1 pb-0.5">
          <Tabs.List
            aria-label="Filter status reservasi"
            className="flex min-w-max items-center gap-1.5"
            indicatorClassName="rounded-lg bg-slate-900"
          >
            {STATUS_FILTER_OPTIONS.map(st => {
              const isActive = statusFilter === st.id;
              return (
                <Tabs.Tab
                  key={st.id}
                  id={st.id}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#D81B60] ${
                    isActive ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {st.label}
                </Tabs.Tab>
              );
            })}
          </Tabs.List>
        </Tabs.ListContainer>
      </Tabs>
    </div>
  );
};
