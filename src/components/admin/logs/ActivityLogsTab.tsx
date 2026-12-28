import React from 'react';
import { useI18n } from '@/src/i18n/LanguageContext';
import { ChevronLeft, ChevronRight, Download, History, RefreshCw } from 'lucide-react';
import type { ActivityLogQuery, ActivityLogResult } from '@/src/types/booking';
import { Skeleton } from '@/src/components/ui/skeleton';
import { PAGE_SIZE } from '@/src/components/admin/logs/activityLogUtils';
import { useActivityLogs } from '@/src/components/admin/logs/useActivityLogs';
import { ActivityLogFilters } from '@/src/components/admin/logs/ActivityLogFilters';
import { ActivityLogTable } from '@/src/components/admin/logs/ActivityLogTable';
import { ActivityLogDetailModal } from '@/src/components/admin/logs/ActivityLogDetailModal';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface ActivityLogsTabProps {
  onFetchLogs: (query: ActivityLogQuery) => Promise<ActivityLogResult>;
  /** Presentation-only permission hint; backend remains authoritative. */
  canExport?: boolean;
}

export const ActivityLogsTab: React.FC<ActivityLogsTabProps> = ({ onFetchLogs, canExport = true }) => {
  const { t } = useI18n();
  const tr = useAdminGlossary();
  const model = useActivityLogs({ onFetchLogs });
  const {
    filters, setFilters, logs, total, offset, setOffset,
    isLoading, isExporting, error, unsupported, notice,
    expandedId, setExpandedId, detailLog, setDetailLog,
    load, applyFilters, resetFilters, exportLogs,
    pageStart, pageEnd, canPrev, canNext
  } = model;

  const toolbarBtnClass =
    'inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary disabled:cursor-not-allowed disabled:opacity-50 sm:text-[length:var(--text-13)]';
  const pagerBtnClass =
    'inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-brand-primary px-3 text-xs font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary disabled:cursor-not-allowed disabled:opacity-50';

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-surface sm:p-5 md:p-6">
      <div className="flex flex-col gap-3 pb-1 sm:flex-row sm:items-start sm:justify-between sm:pb-2">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 font-jakarta text-[length:var(--text-20)] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900">
            <History className="h-4 w-4 text-brand-dark" aria-hidden="true" />
            <span>{String(t('admin.nav.logs'))}</span>
          </h2>
          <p className="mt-0.5 hidden text-xs leading-snug text-slate-500 sm:block sm:text-[length:var(--text-13)]">{tr('Jejak audit autentikasi, perubahan akses, reservasi, konfigurasi, dan otomasi.')}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => void load()}
            disabled={isLoading || unsupported}
            className={toolbarBtnClass}
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span className="hidden sm:inline">{String(t('admin.common.refresh'))}</span>
            <span className="sm:hidden">{String(t('admin.common.refresh'))}</span>
          </button>
          {canExport ? (
            <button
              type="button"
              onClick={() => void exportLogs()}
              disabled={isLoading || isExporting || unsupported || total === 0}
              className={toolbarBtnClass}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{isExporting ? String(t('admin.common.loading')) : String(t('admin.logs.export'))}</span>
            </button>
          ) : null}
        </div>
      </div>

      {unsupported ? (
        <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200/70">
          <p className="font-semibold">{String(t('admin.logs.localUnavailableTitle'))}</p>
          <p className="mt-1 text-xs leading-relaxed text-amber-800">
            {String(t('admin.logs.localUnavailableBody'))}
          </p>
        </div>
      ) : (
        <ActivityLogFilters filters={filters} setFilters={setFilters} isLoading={isLoading} total={total} onApply={applyFilters} onReset={resetFilters} />
      )}

      {error ? <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-800 ring-1 ring-red-200/70">{error}</div> : null}
      {notice ? <div role="status" className="rounded-xl bg-sky-50 p-3 text-xs font-medium text-sky-900 ring-1 ring-sky-200/70">{notice}</div> : null}

      {!unsupported && isLoading ? (
        <div className="space-y-2" aria-busy="true" aria-label={String(t('admin.a11y.loadingActivityLog'))}>
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)}
        </div>
      ) : null}

      {!unsupported && !isLoading && !error && logs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-8 text-center">
          <History className="mx-auto h-6 w-6 text-slate-400" aria-hidden="true" />
          <p className="mt-2 text-sm font-medium text-slate-800">{String(t('admin.logs.emptyMatchTitle'))}</p>
          <p className="mt-1 text-xs text-slate-500">{String(t('admin.logs.emptyMatchHint'))}</p>
        </div>
      ) : null}

      {!unsupported && !isLoading && logs.length > 0 ? (
        <ActivityLogTable logs={logs} expandedId={expandedId} setExpandedId={setExpandedId} onOpenDetail={setDetailLog} />
      ) : null}

      {!unsupported && !isLoading && total > 0 ? (
        <div className="flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">{String(t('admin.logs.showingRange', { start: pageStart, end: pageEnd, total }))}</p>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))} disabled={!canPrev} className={pagerBtnClass}>
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" /> {String(t('admin.common.prev'))}
            </button>
            <button type="button" onClick={() => setOffset(offset + PAGE_SIZE)} disabled={!canNext} className={pagerBtnClass}>
              {String(t('admin.common.next'))} <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}

      {detailLog ? <ActivityLogDetailModal log={detailLog} onClose={() => setDetailLog(null)} /> : null}
    </div>
  );
};
