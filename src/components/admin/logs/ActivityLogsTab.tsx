import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  History,
  RefreshCw,
  RotateCcw,
  Search
} from 'lucide-react';
import type {
  ActivityLogEntry,
  ActivityLogQuery,
  ActivityLogResult
} from '../../../types/booking';
import { Skeleton } from '../../ui/skeleton';

interface ActivityLogsTabProps {
  onFetchLogs: (query: ActivityLogQuery) => Promise<ActivityLogResult>;
}

const PAGE_SIZE = 50;
const EXPORT_LIMIT = 200;

const ACTION_OPTIONS = [
  'ADMIN_LOGIN',
  'CONFIG_UPDATE',
  'BOOKING_CREATE',
  'STATUS_CHANGE',
  'SCHEDULE_CHANGE',
  'EMAIL_TEST',
  'SLA_REMINDER',
  'DAILY_DIGEST',
  'AUDIT_PRUNE',
  'AUTH_FAILED',
  'AUTH_LOCKOUT',
  'INIT',
  'KEY_ROTATION'
];

const ACTION_LABELS: Record<string, string> = {
  ADMIN_LOGIN: 'Login admin',
  CONFIG_UPDATE: 'Ubah konfigurasi',
  BOOKING_CREATE: 'Reservasi dibuat',
  STATUS_CHANGE: 'Perubahan status',
  SCHEDULE_CHANGE: 'Perubahan jadwal',
  EMAIL_TEST: 'Uji email',
  SLA_REMINDER: 'Pengingat SLA',
  DAILY_DIGEST: 'Ringkasan harian',
  AUDIT_PRUNE: 'Pembersihan log',
  AUTH_FAILED: 'Login gagal',
  AUTH_LOCKOUT: 'Login terkunci',
  INIT: 'Inisialisasi',
  KEY_ROTATION: 'Rotasi kunci'
};

function actionLabel(action: string): string {
  return ACTION_LABELS[action] || action || '-';
}

function formatTimestamp(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value || '-';
  return date.toLocaleString('id-ID', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function escapeCsvCell(value: unknown): string {
  const text = String(value ?? '');
  if (/[",\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

function downloadLogsCsv(logs: ActivityLogEntry[]) {
  const headers = ['ID', 'Waktu', 'Aksi', 'Aktor', 'Booking ID', 'Detail'];
  const rows = logs.map((log) => [
    log.id,
    log.timestamp,
    log.action,
    log.actor,
    log.bookingId || '',
    log.details
  ]);
  const csv = '\ufeff' + [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
  a.href = url;
  a.download = `log-aktivitas-rans-${stamp}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

interface Filters {
  search: string;
  action: string;
  actor: string;
  from: string;
  to: string;
}

const EMPTY_FILTERS: Filters = { search: '', action: '', actor: '', from: '', to: '' };

export const ActivityLogsTab: React.FC<ActivityLogsTabProps> = ({ onFetchLogs }) => {
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState<Filters>(EMPTY_FILTERS);
  const [logs, setLogs] = useState<ActivityLogEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState('');
  const [unsupported, setUnsupported] = useState(false);
  const [notice, setNotice] = useState('');

  const query = useMemo<ActivityLogQuery>(
    () => ({
      limit: PAGE_SIZE,
      offset,
      action: appliedFilters.action,
      actor: appliedFilters.actor,
      search: appliedFilters.search,
      from: appliedFilters.from,
      to: appliedFilters.to
    }),
    [offset, appliedFilters]
  );

  const load = useCallback(async () => {
    setIsLoading(true);
    setError('');
    setNotice('');
    try {
      const result = await onFetchLogs(query);
      setLogs(result.logs);
      setTotal(result.total);
      setUnsupported(result.unsupported === true);
    } catch (err) {
      setLogs([]);
      setTotal(0);
      setError(err instanceof Error ? err.message : 'Gagal memuat log aktivitas.');
    } finally {
      setIsLoading(false);
    }
  }, [onFetchLogs, query]);

  useEffect(() => {
    void load();
  }, [load]);

  const applyFilters = (event: React.FormEvent) => {
    event.preventDefault();
    setOffset(0);
    setAppliedFilters({ ...filters });
  };

  const resetFilters = () => {
    setFilters(EMPTY_FILTERS);
    setAppliedFilters(EMPTY_FILTERS);
    setOffset(0);
  };

  const refresh = () => {
    void load();
  };

  const exportLogs = async () => {
    setIsExporting(true);
    setNotice('');
    try {
      const result = await onFetchLogs({
        ...query,
        limit: EXPORT_LIMIT,
        offset: 0
      });
      if (!result.logs.length) {
        setNotice('Tidak ada log yang cocok untuk diekspor.');
        return;
      }
      downloadLogsCsv(result.logs);
      if (result.total > result.logs.length) {
        setNotice(`Ekspor dibatasi ${result.logs.length} baris terbaru dari ${result.total} hasil filter.`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengekspor log aktivitas.');
    } finally {
      setIsExporting(false);
    }
  };

  const pageStart = total === 0 ? 0 : offset + 1;
  const pageEnd = Math.min(offset + PAGE_SIZE, total);
  const canPrev = offset > 0;
  const canNext = offset + PAGE_SIZE < total;

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-surface sm:p-5 md:p-6">
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-3 sm:flex-row sm:items-start sm:justify-between sm:pb-4">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 font-jakarta text-[20px] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900 md:text-base md:font-semibold md:leading-tight md:tracking-tight">
            <History className="h-4 w-4 text-brand-dark" aria-hidden="true" />
            <span>Log Aktivitas</span>
          </h2>
          <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[13px]">
            Jejak audit perubahan konfigurasi, status reservasi, email, dan otomasi.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={refresh}
            disabled={isLoading || unsupported}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:text-[13px]"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Segarkan</span>
          </button>
          <button
            type="button"
            onClick={exportLogs}
            disabled={isLoading || isExporting || unsupported || total === 0}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:text-[13px]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{isExporting ? 'Mengekspor…' : 'Ekspor CSV'}</span>
          </button>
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
        <form onSubmit={applyFilters} className="space-y-3 rounded-xl bg-slate-50/70 p-3 ring-1 ring-slate-200/70 sm:p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-700">Cari</span>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  type="text"
                  value={filters.search}
                  onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
                  placeholder="Detail, aktor, booking…"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
                />
              </div>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-700">Aksi</span>
              <select
                value={filters.action}
                onChange={(e) => setFilters((prev) => ({ ...prev, action: e.target.value }))}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
              >
                <option value="">Semua aksi</option>
                {ACTION_OPTIONS.map((action) => (
                  <option key={action} value={action}>
                    {actionLabel(action)}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-700">Aktor</span>
              <input
                type="text"
                value={filters.actor}
                onChange={(e) => setFilters((prev) => ({ ...prev, actor: e.target.value }))}
                placeholder="Admin, Automation, Public…"
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-700">Dari</span>
                <input
                  type="date"
                  value={filters.from}
                  onChange={(e) => setFilters((prev) => ({ ...prev, from: e.target.value }))}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-2 text-xs text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-700">Sampai</span>
                <input
                  type="date"
                  value={filters.to}
                  onChange={(e) => setFilters((prev) => ({ ...prev, to: e.target.value }))}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-2 text-xs text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
                />
              </label>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              className="inline-flex h-9 items-center justify-center gap-2 rounded-xl bg-brand-primary px-3.5 text-xs font-semibold text-white transition-colors hover:bg-brand-dark sm:text-[13px]"
            >
              <Filter className="h-3.5 w-3.5" aria-hidden="true" />
              Terapkan filter
            </button>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:text-[13px]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
            <span className="ml-auto text-xs text-slate-500" aria-live="polite">
              {isLoading ? 'Memuat…' : `${total} entri`}
            </span>
          </div>
        </form>
      )}

      {error ? (
        <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-800 ring-1 ring-red-200/70">
          {error}
        </div>
      ) : null}
      {notice ? (
        <div role="status" className="rounded-xl bg-sky-50 p-3 text-xs font-medium text-sky-900 ring-1 ring-sky-200/70">
          {notice}
        </div>
      ) : null}

      {!unsupported && isLoading ? (
        <div className="space-y-2" aria-busy="true" aria-label="Memuat log aktivitas">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-16 rounded-xl" />
          ))}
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
        <div className="overflow-hidden rounded-xl border border-slate-200">
          <table className="hidden w-full border-collapse text-left md:table">
            <thead className="bg-slate-50 text-2xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th scope="col" className="px-3 py-2.5">Waktu</th>
                <th scope="col" className="px-3 py-2.5">Aksi</th>
                <th scope="col" className="px-3 py-2.5">Aktor</th>
                <th scope="col" className="px-3 py-2.5">Booking</th>
                <th scope="col" className="px-3 py-2.5">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {logs.map((log) => (
                <tr key={`${log.id}-${log.timestamp}`} className="align-top hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-3 py-3 text-slate-500">{formatTimestamp(log.timestamp)}</td>
                  <td className="px-3 py-3">
                    <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                      {actionLabel(log.action)}
                    </span>
                  </td>
                  <td className="px-3 py-3 font-medium text-slate-700">{log.actor || '-'}</td>
                  <td className="px-3 py-3 font-mono text-[11px] text-slate-600">{log.bookingId || '-'}</td>
                  <td className="px-3 py-3 leading-relaxed text-slate-600">{log.details || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <ul className="divide-y divide-slate-100 md:hidden">
            {logs.map((log) => (
              <li key={`${log.id}-${log.timestamp}`} className="p-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                    {actionLabel(log.action)}
                  </span>
                  <span className="shrink-0 text-[11px] text-slate-500">{formatTimestamp(log.timestamp)}</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700">{log.details || '-'}</p>
                <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-500">
                  <span>Aktor: <span className="font-medium text-slate-700">{log.actor || '-'}</span></span>
                  {log.bookingId ? <span className="font-mono">Booking: {log.bookingId}</span> : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {!unsupported && !isLoading && total > 0 ? (
        <div className="flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            Menampilkan {pageStart}–{pageEnd} dari {total}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
              disabled={!canPrev}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Sebelumnya
            </button>
            <button
              type="button"
              onClick={() => setOffset(offset + PAGE_SIZE)}
              disabled={!canNext}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Berikutnya
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
};
