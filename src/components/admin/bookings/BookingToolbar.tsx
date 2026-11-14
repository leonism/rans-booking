import React from 'react';
import { Search } from 'lucide-react';
import { STATUS_FILTER_OPTIONS } from '../constants';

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
    <div className="p-5 border-b border-slate-100 flex flex-col gap-3">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-slate-900 tracking-tight">
            Reservasi Kunjungan
          </h2>
          <p className="text-xs text-slate-500 mt-1 max-w-prose">
            Daftar permohonan kunjungan masyarakat dan status persetujuan.
          </p>
        </div>

        <div className="relative w-full sm:w-56 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => onSearchQueryChange(e.target.value)}
            placeholder="Cari nama, email, WA..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60]"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1">
        {STATUS_FILTER_OPTIONS.map(st => (
          <button
            key={st.id}
            onClick={() => onStatusFilterChange(st.id)}
            aria-pressed={statusFilter === st.id}
            className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-[color,background-color,transform] duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#D81B60] active:scale-[0.98] ${
              statusFilter === st.id
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {st.label}
          </button>
        ))}
      </div>
    </div>
  );
};
