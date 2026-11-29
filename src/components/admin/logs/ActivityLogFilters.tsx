import React from 'react';
import { Filter, RotateCcw, Search } from 'lucide-react';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { ACTION_OPTIONS, OUTCOME_OPTIONS, TARGET_TYPE_OPTIONS, actionLabel, statusLabel, type Filters } from '@/src/components/admin/logs/activityLogUtils';

interface ActivityLogFiltersProps {
  filters: Filters;
  setFilters: React.Dispatch<React.SetStateAction<Filters>>;
  isLoading: boolean;
  total: number;
  onApply: (event: React.FormEvent) => void;
  onReset: () => void;
}

export const ActivityLogFilters: React.FC<ActivityLogFiltersProps> = ({ filters, setFilters, isLoading, total, onApply, onReset }) => (
  <form onSubmit={onApply} className="space-y-3 rounded-xl bg-slate-50/70 p-3 ring-1 ring-slate-200/70 sm:p-4">
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <label className="block">
        <span className="mb-1 block text-xs font-medium text-slate-700">Cari</span>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
            placeholder="Detail, aktor, target…"
            className="h-10 w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[length:var(--text-13)]"
          />
        </div>
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-medium text-slate-700">Aksi</span>
        <NativeSelect value={filters.action} onChange={(e) => setFilters((prev) => ({ ...prev, action: e.target.value }))} className="sm:text-[length:var(--text-13)]">
          <NativeSelectOption value="">Semua aksi</NativeSelectOption>
          {ACTION_OPTIONS.map((action) => (
            <NativeSelectOption key={action} value={action}>{actionLabel(action)}</NativeSelectOption>
          ))}
        </NativeSelect>
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-medium text-slate-700">Aktor</span>
        <input
          type="text"
          value={filters.actor}
          onChange={(e) => setFilters((prev) => ({ ...prev, actor: e.target.value }))}
          placeholder="Nama, email, Admin…"
          className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[length:var(--text-13)]"
        />
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-slate-700">Dari</span>
          <input type="date" value={filters.from} onChange={(e) => setFilters((prev) => ({ ...prev, from: e.target.value }))} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-2 text-xs text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[length:var(--text-13)]" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-slate-700">Sampai</span>
          <input type="date" value={filters.to} onChange={(e) => setFilters((prev) => ({ ...prev, to: e.target.value }))} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-2 text-xs text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[length:var(--text-13)]" />
        </label>
      </div>
      <label className="block">
        <span className="mb-1 block text-xs font-medium text-slate-700">Outcome</span>
        <NativeSelect value={filters.outcome} onChange={(e) => setFilters((prev) => ({ ...prev, outcome: e.target.value }))} className="sm:text-[length:var(--text-13)]">
          <NativeSelectOption value="">Semua outcome</NativeSelectOption>
          {OUTCOME_OPTIONS.filter(Boolean).map((o) => (
            <NativeSelectOption key={o} value={o}>{statusLabel(o)}</NativeSelectOption>
          ))}
        </NativeSelect>
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-medium text-slate-700">Target type</span>
        <NativeSelect value={filters.targetType} onChange={(e) => setFilters((prev) => ({ ...prev, targetType: e.target.value }))} className="sm:text-[length:var(--text-13)]">
          <NativeSelectOption value="">Semua target</NativeSelectOption>
          {TARGET_TYPE_OPTIONS.filter(Boolean).map((t) => (
            <NativeSelectOption key={t} value={t}>{t}</NativeSelectOption>
          ))}
        </NativeSelect>
      </label>
    </div>
    <div className="flex items-center gap-2">
      <button type="submit" className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-primary px-3 text-xs font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary sm:px-3.5 sm:text-[length:var(--text-13)]">
        <Filter className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="whitespace-nowrap">Terapkan filter</span>
      </button>
      <button type="button" onClick={onReset} className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary sm:px-3.5 sm:text-[length:var(--text-13)]">
        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="whitespace-nowrap">Reset</span>
      </button>
      <span className="ml-auto shrink-0 whitespace-nowrap text-xs text-slate-500" aria-live="polite">
        {isLoading ? (
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-300 border-t-brand-primary" aria-hidden="true" />
            <span className="animate-pulse">Memuat…</span>
          </span>
        ) : `${total} entri`}
      </span>
    </div>
  </form>
);
