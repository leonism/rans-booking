import React from 'react';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';
import { Filter, RotateCcw, Search } from 'lucide-react';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { AdminField } from '@/src/components/admin/shared/AdminField';
import { CONFIG_INPUT_CLASS, CONFIG_SELECT_ALIGN_CLASS } from '@/src/components/admin/config/shared/fieldStyles';
import { ACTION_OPTIONS, OUTCOME_OPTIONS, TARGET_TYPE_OPTIONS, actionLabel, statusLabel, type Filters } from '@/src/components/admin/logs/activityLogUtils';

interface ActivityLogFiltersProps {
  filters: Filters;
  setFilters: React.Dispatch<React.SetStateAction<Filters>>;
  isLoading: boolean;
  total: number;
  onApply: (event: React.FormEvent) => void;
  onReset: () => void;
}

export const ActivityLogFilters: React.FC<ActivityLogFiltersProps> = ({ filters, setFilters, isLoading, total, onApply, onReset }) => {
  const tr = useAdminGlossary();
  return (
  <form onSubmit={onApply} className="space-y-3 rounded-xl bg-slate-50/70 p-3 ring-1 ring-slate-200/70 sm:p-4">
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <AdminField label="Cari" htmlFor="log-filter-search">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            id="log-filter-search"
            type="text"
            value={filters.search}
            onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
            placeholder={tr('Detail, aktor, target…')}
            className={`${CONFIG_INPUT_CLASS} pl-9 placeholder:text-slate-500`}
          />
        </div>
      </AdminField>
      <AdminField label="Aksi" htmlFor="log-filter-action">
        <NativeSelect id="log-filter-action" value={filters.action} onChange={(e) => setFilters((prev) => ({ ...prev, action: e.target.value }))} className={CONFIG_SELECT_ALIGN_CLASS}>
          <NativeSelectOption value="">{tr('Semua aksi')}</NativeSelectOption>
          {ACTION_OPTIONS.map((action) => (
            <NativeSelectOption key={action} value={action}>{actionLabel(action)}</NativeSelectOption>
          ))}
        </NativeSelect>
      </AdminField>
      <AdminField label="Aktor" htmlFor="log-filter-actor">
        <input
          id="log-filter-actor"
          type="text"
          value={filters.actor}
          onChange={(e) => setFilters((prev) => ({ ...prev, actor: e.target.value }))}
          placeholder={tr('Nama, email, Admin…')}
          className={`${CONFIG_INPUT_CLASS} placeholder:text-slate-500`}
        />
      </AdminField>
      <div className="grid grid-cols-2 gap-2">
        <AdminField label="Dari" htmlFor="log-filter-from">
          <input id="log-filter-from" type="date" value={filters.from} onChange={(e) => setFilters((prev) => ({ ...prev, from: e.target.value }))} className={CONFIG_INPUT_CLASS} />
        </AdminField>
        <AdminField label="Sampai" htmlFor="log-filter-to">
          <input id="log-filter-to" type="date" value={filters.to} onChange={(e) => setFilters((prev) => ({ ...prev, to: e.target.value }))} className={CONFIG_INPUT_CLASS} />
        </AdminField>
      </div>
      <AdminField label="Outcome" htmlFor="log-filter-outcome">
        <NativeSelect id="log-filter-outcome" value={filters.outcome} onChange={(e) => setFilters((prev) => ({ ...prev, outcome: e.target.value }))} className={CONFIG_SELECT_ALIGN_CLASS}>
          <NativeSelectOption value="">{tr('Semua outcome')}</NativeSelectOption>
          {OUTCOME_OPTIONS.filter(Boolean).map((o) => (
            <NativeSelectOption key={o} value={o}>{statusLabel(o)}</NativeSelectOption>
          ))}
        </NativeSelect>
      </AdminField>
      <AdminField label="Target type" htmlFor="log-filter-target">
        <NativeSelect id="log-filter-target" value={filters.targetType} onChange={(e) => setFilters((prev) => ({ ...prev, targetType: e.target.value }))} className={CONFIG_SELECT_ALIGN_CLASS}>
          <NativeSelectOption value="">{tr('Semua target')}</NativeSelectOption>
          {TARGET_TYPE_OPTIONS.filter(Boolean).map((t) => (
            <NativeSelectOption key={t} value={t}>{t}</NativeSelectOption>
          ))}
        </NativeSelect>
      </AdminField>
    </div>
    <div className="flex items-center gap-2">
      <span className="mr-auto shrink-0 whitespace-nowrap text-xs text-slate-500" aria-live="polite">
        {isLoading ? (
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-300 border-t-brand-primary" aria-hidden="true" />
            <span className="animate-pulse">{tr('Memuat…')}</span>
          </span>
        ) : `${total} ${tr('entri')}`}
      </span>
      <button type="submit" className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-primary px-3 text-xs font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary sm:px-3.5 sm:text-[length:var(--text-13)]">
        <Filter className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="whitespace-nowrap">{tr('Terapkan filter')}</span>
      </button>
      <button type="button" onClick={onReset} className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary sm:px-3.5 sm:text-[length:var(--text-13)]">
        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="whitespace-nowrap">{tr('Reset')}</span>
      </button>
    </div>
  </form>
  );
};
