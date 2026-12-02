import React from 'react';
import { ChevronLeft, ChevronRight, Download, History, RefreshCw } from 'lucide-react';
import type { ActivityLogQuery, ActivityLogResult } from '@/src/types/booking';
import { Skeleton } from '@/src/components/ui/skeleton';
import { PAGE_SIZE } from '@/src/components/admin/logs/activityLogUtils';
import { useActivityLogs } from '@/src/components/admin/logs/useActivityLogs';
import { ActivityLogFilters } from '@/src/components/admin/logs/ActivityLogFilters';
import { ActivityLogTable } from '@/src/components/admin/logs/ActivityLogTable';
import { ActivityLogDetailModal } from '@/src/components/admin/logs/ActivityLogDetailModal';

interface ActivityLogsTabProps {
  onFetchLogs: (query: ActivityLogQuery) => Promise<ActivityLogResult>;
  /** Presentation-only permission hint; backend remains authoritative. */
  canExport?: boolean;
}

export const ActivityLogsTab: React.FC<ActivityLogsTabProps> = ({ onFetchLogs, canExport = true }) => {
  const model = useActivityLogs({ onFetchLogs });
  const {
    filters, setFilters, logs, total, offset, setOffset,
    isLoading, isExporting, error, unsupported, notice,
    expandedId, setExpandedId, detailLog, setDetailLog,
    load, applyFilters, resetFilters, exportLogs,
    pageStart, pageEnd, canPrev, canNext
  } = model;

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-surface sm:p-5 md:p-6">
      <div className="hidden flex-col gap-3 pb-3 md:flex sm:flex-row sm:items-start sm:justify-between sm:pb-4">
        <div className="hidden min-w-0 md:block">
          <h2 className="flex items-center gap-2 font-jakarta text-[length:var(--text-20)] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900">
            <History className="h-4 w-4 text-brand-dark" aria-hidden="true" />
            <span>Log Aktivitas</span>
          </h2>
          <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">
            Jejak audit autentikasi, perubahan akses, reservasi, konfigurasi, dan otomasi.
          </p>
        </div>
        <div className="hidden shrink-0 items-center gap-2 md:flex">
          <button
            type="button"
            onClick={() => void load()}
            disabled={isLoading || unsupported}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary disabled:cursor-not-allowed disabled:opacity-50 sm:text-[length:var(--text-13)]"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Segarkan</span>
          </button>
          {canExport ? (
            <button
              type="button"
              onClick={() => void exportLogs()}
              disabled={isLoading || isExporting || unsupported || total === 0}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary disabled:cursor-not-allowed disabled:opacity-50 sm:text-[length:var(--text-13)]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{isExporting ? 'Mengekspor…' : 'Ekspor CSV'}</span>
            </button>
          ) : null}
        </div>
      </div>

      {unsupported ? (
        <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200/70">
          <p className="font-semibold">Log aktivitas tidak tersedia pada mode lokal browser.</p>
          <p className="mt-1 text-xs leading-relaxed text-amber-800">
            Mode ini menyimpan data hanya di perangkat Anda dan tidak memiliki jejak audit server.
            Gunakan mode webhook (Google Apps Script) atau API untuk melihat dan mengekspor log.
          </p>
        </div>
      ) : (
        <ActivityLogFilters filters={filters} setFilters={setFilters} isLoading={isLoading} total={total} onApply={applyFilters} onReset={resetFilters} />
      )}

      {error ? <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-800 ring-1 ring-red-200/70">{error}</div> : null}
      {notice ? <div role="status" className="rounded-xl bg-sky-50 p-3 text-xs font-medium text-sky-900 ring-1 ring-sky-200/70">{notice}</div> : null}

      {!unsupported && isLoading ? (
        <div className="space-y-2" aria-busy="true" aria-label="Memuat log aktivitas">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)}
        </div>
      ) : null}

      {!unsupported && !isLoading && !error && logs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-8 text-center">
          <History className="mx-auto h-6 w-6 text-slate-400" aria-hidden="true" />
          <p className="mt-2 text-sm font-medium text-slate-800">Belum ada log yang cocok.</p>
          <p className="mt-1 text-xs text-slate-500">Coba ubah filter atau lakukan aktivitas admin terlebih dahulu.</p>
        </div>
      ) : null}

      {!unsupported && !isLoading && logs.length > 0 ? (
        <ActivityLogTable logs={logs} expandedId={expandedId} setExpandedId={setExpandedId} onOpenDetail={setDetailLog} />
      ) : null}

      {!unsupported && !isLoading && total > 0 ? (
        <div className="flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">Menampilkan {pageStart}–{pageEnd} dari {total}</p>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))} disabled={!canPrev} className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-brand-primary px-3 text-xs font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary disabled:cursor-not-allowed disabled:opacity-50">
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" /> Sebelumnya
            </button>
            <button type="button" onClick={() => setOffset(offset + PAGE_SIZE)} disabled={!canNext} className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-brand-primary px-3 text-xs font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary disabled:cursor-not-allowed disabled:opacity-50">
              Berikutnya <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}

      {detailLog ? <ActivityLogDetailModal log={detailLog} onClose={() => setDetailLog(null)} /> : null}
    </div>
  );
};
