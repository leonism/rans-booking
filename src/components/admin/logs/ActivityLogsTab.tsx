import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Download,
  Filter,
  History,
  MoreHorizontal,
  RefreshCw,
  RotateCcw,
  Search,
  X
} from 'lucide-react';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import type {
  ActivityLogEntry,
  ActivityLogQuery,
  ActivityLogResult
} from '@/src/types/booking';
import { Skeleton } from '@/src/components/ui/skeleton';

interface ActivityLogsTabProps {
  onFetchLogs: (query: ActivityLogQuery) => Promise<ActivityLogResult>;
}

const PAGE_SIZE = 50;
const EXPORT_LIMIT = 200;

const ACTION_OPTIONS = [
  'AUTH_LOGIN_SUCCESS',
  'AUTH_LOGIN_FAILED',
  'AUTH_LOGOUT',
  'AUTH_ACCESS_DENIED',
  'AUTH_SESSION_REVOKED',
  'USER_CREATED',
  'USER_UPDATED',
  'USER_SUSPENDED',
  'USER_ACTIVATED',
  'USER_ROLE_CHANGED',
  'USER_DELETED',
  'ROLE_CREATED',
  'ROLE_UPDATED',
  'ROLE_DELETED',
  'SUPERADMIN_CREATED',
  'CONFIG_UPDATE',
  'BOOKING_CREATE',
  'STATUS_CHANGE',
  'SCHEDULE_CHANGE',
  'EMAIL_PENDING_REGISTRATION',
  'EMAIL_APPROVAL',
  'EMAIL_SCHEDULE_CHANGE',
  'EMAIL_REJECTION',
  'EMAIL_REMINDER',
  'EMAIL_THANK_YOU',
  'EMAIL_TEST',
  'SLA_REMINDER',
  'DAILY_DIGEST',
  'AUDIT_PRUNE',
  'WEBHOOK_TEST',
  'INIT',
  'KEY_ROTATION'
];

const ACTION_LABELS: Record<string, string> = {
  AUTH_LOGIN_SUCCESS: 'Login berhasil',
  AUTH_LOGIN_FAILED: 'Login gagal',
  AUTH_LOGOUT: 'Logout',
  AUTH_ACCESS_DENIED: 'Akses ditolak',
  AUTH_SESSION_REVOKED: 'Sesi dicabut',
  USER_CREATED: 'Akun dibuat',
  USER_UPDATED: 'Akun diperbarui',
  USER_SUSPENDED: 'Akun dinonaktifkan',
  USER_ACTIVATED: 'Akun diaktifkan',
  USER_ROLE_CHANGED: 'Role akun diubah',
  USER_DELETED: 'Akun dihapus',
  ROLE_CREATED: 'Role dibuat',
  ROLE_UPDATED: 'Role diperbarui',
  ROLE_DELETED: 'Role dihapus',
  SUPERADMIN_CREATED: 'Super Admin dibuat',
  ADMIN_LOGIN: 'Login admin (legacy)',
  CONFIG_UPDATE: 'Ubah konfigurasi',
  BOOKING_CREATE: 'Reservasi dibuat',
  STATUS_CHANGE: 'Perubahan status',
  SCHEDULE_CHANGE: 'Perubahan jadwal',
  EMAIL_PENDING_REGISTRATION: 'Email registrasi masuk',
  EMAIL_APPROVAL: 'Email jadwal disetujui',
  EMAIL_SCHEDULE_CHANGE: 'Email perubahan jadwal',
  EMAIL_REJECTION: 'Email jadwal ditolak',
  EMAIL_REMINDER: 'Email pengingat (reminder)',
  EMAIL_THANK_YOU: 'Email terima kasih (post-visit)',
  EMAIL_TEST: 'Uji email',
  SLA_REMINDER: 'Pengingat SLA',
  DAILY_DIGEST: 'Ringkasan harian',
  AUDIT_PRUNE: 'Pembersihan log',
  AUTH_FAILED: 'Login gagal',
  AUTH_LOCKOUT: 'Login terkunci',
  WEBHOOK_TEST: 'Uji webhook',
  INIT: 'Inisialisasi',
  KEY_ROTATION: 'Rotasi kunci'
};

const STATUS_LABELS: Record<string, string> = {
  sent: 'Terkirim',
  skipped: 'Dilewati',
  failed: 'Gagal',
  success: 'Sukses',
  failure: 'Gagal'
};

const OUTCOME_OPTIONS = ['', 'success', 'failure', 'skipped'];
const TARGET_TYPE_OPTIONS = ['', 'booking', 'user', 'role', 'config', 'session', 'permission', 'integration', 'system'];

function actionLabel(action: string): string {
  return ACTION_LABELS[action] || action || '-';
}

function statusLabel(status?: string): string {
  const key = String(status || '').trim().toLowerCase();
  return STATUS_LABELS[key] || (status ? String(status) : '-');
}

function outcomeBadgeClass(outcome?: string): string {
  const key = String(outcome || '').trim().toLowerCase();
  if (key === 'success' || key === 'sent') return 'bg-emerald-50 text-emerald-700 ring-emerald-200/70';
  if (key === 'failure' || key === 'failed') return 'bg-red-50 text-red-700 ring-red-200/70';
  if (key === 'skipped') return 'bg-amber-50 text-amber-700 ring-amber-200/70';
  return 'bg-slate-100 text-slate-600 ring-slate-200/70';
}

function formatTimestamp(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value || '-';
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy}-${hh}.${min}`;
}

function escapeCsvCell(value: unknown): string {
  const text = String(value ?? '');
  if (/[",\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

function downloadLogsCsv(logs: ActivityLogEntry[]) {
  const headers = [
    'ID', 'Waktu', 'Aksi', 'Aktor', 'Email Aktor', 'Role Aktor', 'User ID Aktor',
    'Booking ID', 'Target Type', 'Target ID', 'Status', 'Outcome',
    'Previous Value', 'New Value', 'Request ID', 'IP', 'User Agent', 'Detail'
  ];
  const rows = logs.map((log) => [
    log.id,
    log.timestamp,
    log.action,
    log.actor,
    log.actorEmail || '',
    log.actorRole || '',
    log.actorUserId || '',
    log.bookingId || '',
    log.targetType || '',
    log.targetId || '',
    log.status || '',
    log.outcome || '',
    log.previousValue || '',
    log.newValue || '',
    log.requestId || '',
    log.ipAddress || '',
    log.userAgent || '',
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
  outcome: string;
  targetType: string;
}

const EMPTY_FILTERS: Filters = { search: '', action: '', actor: '', from: '', to: '', outcome: '', targetType: '' };

function truncate(text: string, max = 80): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1)}…`;
}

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
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [detailLog, setDetailLog] = useState<ActivityLogEntry | null>(null);

  const query = useMemo<ActivityLogQuery>(
    () => ({
      limit: PAGE_SIZE,
      offset,
      action: appliedFilters.action,
      actor: appliedFilters.actor,
      search: appliedFilters.search,
      from: appliedFilters.from,
      to: appliedFilters.to,
      outcome: appliedFilters.outcome,
      targetType: appliedFilters.targetType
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

  useEffect(() => {
    if (!detailLog) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDetailLog(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [detailLog]);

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
      const result = await onFetchLogs({ ...query, limit: EXPORT_LIMIT, offset: 0 });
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
      <div className="hidden flex-col gap-3 pb-3 md:flex sm:flex-row sm:items-start sm:justify-between sm:pb-4">
        <div className="hidden min-w-0 md:block">
          <h2 className="flex items-center gap-2 font-jakarta text-[20px] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900">
            <History className="h-4 w-4 text-brand-dark" aria-hidden="true" />
            <span>Log Aktivitas</span>
          </h2>
          <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[13px]">
            Jejak audit autentikasi, perubahan akses, reservasi, konfigurasi, dan otomasi.
          </p>
        </div>
        <div className="hidden shrink-0 items-center gap-2 md:flex">
          <button
            type="button"
            onClick={refresh}
            disabled={isLoading || unsupported}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary disabled:cursor-not-allowed disabled:opacity-50 sm:text-[13px]"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Segarkan</span>
          </button>
          <button
            type="button"
            onClick={exportLogs}
            disabled={isLoading || isExporting || unsupported || total === 0}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary disabled:cursor-not-allowed disabled:opacity-50 sm:text-[13px]"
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
                  placeholder="Detail, aktor, target…"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
                />
              </div>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-700">Aksi</span>
              <NativeSelect value={filters.action} onChange={(e) => setFilters((prev) => ({ ...prev, action: e.target.value }))} className="sm:text-[13px]">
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
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-700">Dari</span>
                <input type="date" value={filters.from} onChange={(e) => setFilters((prev) => ({ ...prev, from: e.target.value }))} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-2 text-xs text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]" />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-700">Sampai</span>
                <input type="date" value={filters.to} onChange={(e) => setFilters((prev) => ({ ...prev, to: e.target.value }))} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-2 text-xs text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]" />
              </label>
            </div>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-700">Outcome</span>
              <NativeSelect value={filters.outcome} onChange={(e) => setFilters((prev) => ({ ...prev, outcome: e.target.value }))} className="sm:text-[13px]">
                <NativeSelectOption value="">Semua outcome</NativeSelectOption>
                {OUTCOME_OPTIONS.filter(Boolean).map((o) => (
                  <NativeSelectOption key={o} value={o}>{statusLabel(o)}</NativeSelectOption>
                ))}
              </NativeSelect>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-700">Target type</span>
              <NativeSelect value={filters.targetType} onChange={(e) => setFilters((prev) => ({ ...prev, targetType: e.target.value }))} className="sm:text-[13px]">
                <NativeSelectOption value="">Semua target</NativeSelectOption>
                {TARGET_TYPE_OPTIONS.filter(Boolean).map((t) => (
                  <NativeSelectOption key={t} value={t}>{t}</NativeSelectOption>
                ))}
              </NativeSelect>
            </label>
          </div>
          <div className="flex items-center gap-2">
            <button type="submit" className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-primary px-3 text-xs font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary sm:px-3.5 sm:text-[13px]">
              <Filter className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="whitespace-nowrap">Terapkan filter</span>
            </button>
            <button type="button" onClick={resetFilters} className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary sm:px-3.5 sm:text-[13px]">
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
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-full border-collapse text-left md:min-w-[1040px]">
            <thead className="bg-slate-50 text-[10px] font-semibold uppercase tracking-wider text-slate-500 sm:text-2xs">
              <tr>
                <th scope="col" className="whitespace-nowrap px-2.5 py-2 sm:px-3 sm:py-2.5">Waktu</th>
                <th scope="col" className="whitespace-nowrap px-2.5 py-2 sm:px-3 sm:py-2.5">Aksi</th>
                <th scope="col" className="whitespace-nowrap px-2.5 py-2 sm:px-3 sm:py-2.5">Aktor</th>
                <th scope="col" className="hidden whitespace-nowrap px-2.5 py-2 sm:px-3 sm:py-2.5 md:table-cell">Target</th>
                <th scope="col" className="hidden whitespace-nowrap px-2.5 py-2 sm:px-3 sm:py-2.5 md:table-cell">Outcome</th>
                <th scope="col" className="hidden px-2.5 py-2 sm:px-3 sm:py-2.5 md:table-cell">Detail</th>
                <th scope="col" className="whitespace-nowrap px-2.5 py-2 text-center sm:px-3 sm:py-2.5 md:hidden">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[11px] text-slate-700 sm:text-xs">
              {logs.map((log) => {
                const expanded = expandedId === log.id;
                const actorPrimary = log.actorDisplayName || log.actor || '-';
                const actorSecondary = log.actorEmail || log.actorRole || '';
                const target = [log.targetType, log.targetId || log.bookingId].filter(Boolean).join(': ') || '-';
                const outcome = log.outcome || (log.status ? (log.status === 'failed' ? 'failure' : log.status === 'sent' ? 'success' : log.status) : '');
                return (
                  <React.Fragment key={`${log.id}-${log.timestamp}`}>
                    <tr className="align-middle hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-2.5 py-2 text-slate-500 sm:px-3 sm:py-2.5">{formatTimestamp(log.timestamp)}</td>
                      <td className="whitespace-nowrap px-2.5 py-2 sm:px-3 sm:py-2.5">
                        <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">{actionLabel(log.action)}</span>
                      </td>
                      <td className="px-2.5 py-2 sm:px-3 sm:py-2.5">
                        <div className="font-medium text-slate-700">{actorPrimary}</div>
                        {actorSecondary ? <div className="text-[10px] text-slate-500">{actorSecondary}</div> : null}
                      </td>
                      <td className="hidden whitespace-nowrap px-2.5 py-2 font-mono text-[10px] text-slate-600 sm:px-3 sm:py-2.5 sm:text-[11px] md:table-cell">{target}</td>
                      <td className="hidden whitespace-nowrap px-2.5 py-2 sm:px-3 sm:py-2.5 md:table-cell">
                        {outcome ? (
                          <span className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-semibold ring-1 sm:text-[11px] ${outcomeBadgeClass(outcome)}`}>
                            {statusLabel(outcome)}
                          </span>
                        ) : <span className="text-slate-500">-</span>}
                      </td>
                      <td className="hidden min-w-[260px] px-2.5 py-2 leading-relaxed text-slate-600 sm:px-3 sm:py-2.5 md:table-cell">
                        <button
                          type="button"
                          onClick={() => setExpandedId(expanded ? null : log.id)}
                          className="flex w-full items-start gap-2 text-left"
                          aria-expanded={expanded}
                        >
                          <span className="block max-w-[420px] truncate xl:max-w-[560px]" title={log.details || '-'}>
                            {truncate(log.details || '-', 90)}
                          </span>
                          {expanded ? <ChevronUp className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" /> : <ChevronDown className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />}
                        </button>
                      </td>
                      <td className="px-2.5 py-2 text-center sm:px-3 sm:py-2.5 md:hidden">
                        <button
                          type="button"
                          onClick={() => setDetailLog(log)}
                          className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
                          aria-label={`Lihat detail log ${actionLabel(log.action)}`}
                        >
                          <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                    {expanded && (
                      <tr className="hidden bg-slate-50/60 md:table-row">
                        <td colSpan={6} className="px-3 py-3 text-[11px] text-slate-600 sm:text-xs">
                          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                            <div><span className="font-medium text-slate-700">Detail:</span> <span className="whitespace-pre-wrap break-words">{log.details || '-'}</span></div>
                            <div><span className="font-medium text-slate-700">Actor ID:</span> {log.actorUserId || '-'}</div>
                            <div><span className="font-medium text-slate-700">Role:</span> {log.actorRole || '-'}</div>
                            <div><span className="font-medium text-slate-700">Request ID:</span> {log.requestId || '-'}</div>
                            <div><span className="font-medium text-slate-700">IP:</span> {log.ipAddress || '-'}</div>
                            <div><span className="font-medium text-slate-700">UA:</span> <span className="break-all">{log.userAgent || '-'}</span></div>
                            <div className="sm:col-span-2 lg:col-span-3"><span className="font-medium text-slate-700">Previous:</span> <span className="whitespace-pre-wrap break-all">{log.previousValue || '-'}</span></div>
                            <div className="sm:col-span-2 lg:col-span-3"><span className="font-medium text-slate-700">New:</span> <span className="whitespace-pre-wrap break-all">{log.newValue || '-'}</span></div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}

      {!unsupported && !isLoading && total > 0 ? (
        <div className="flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">Menampilkan {pageStart}–{pageEnd} dari {total}</p>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))} disabled={!canPrev} className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary disabled:cursor-not-allowed disabled:opacity-50">
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" /> Sebelumnya
            </button>
            <button type="button" onClick={() => setOffset(offset + PAGE_SIZE)} disabled={!canNext} className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary disabled:cursor-not-allowed disabled:opacity-50">
              Berikutnya <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}

      {detailLog ? (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-900/40 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label="Detail log aktivitas"
          onClick={() => setDetailLog(null)}
        >
          <div
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-4 shadow-xl ring-1 ring-slate-200/80 sm:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-slate-900">Detail Log Aktivitas</h3>
                <p className="mt-0.5 text-xs text-slate-500">{formatTimestamp(detailLog.timestamp)}</p>
              </div>
              <button
                type="button"
                onClick={() => setDetailLog(null)}
                aria-label="Tutup detail log"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-50 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 grid gap-3 text-xs text-slate-600 sm:grid-cols-2 sm:text-[13px]">
              <div><span className="font-medium text-slate-700">Aksi:</span> <span className="break-words">{actionLabel(detailLog.action)}</span></div>
              <div><span className="font-medium text-slate-700">Outcome:</span> {(() => {
                const outcome = detailLog.outcome || (detailLog.status ? (detailLog.status === 'failed' ? 'failure' : detailLog.status === 'sent' ? 'success' : detailLog.status) : '');
                return outcome ? <span className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-semibold ring-1 sm:text-[11px] ${outcomeBadgeClass(outcome)}`}>{statusLabel(outcome)}</span> : '-';
              })()}</div>
              <div><span className="font-medium text-slate-700">Aktor:</span> <span className="break-words">{detailLog.actorDisplayName || detailLog.actor || '-'}</span></div>
              <div><span className="font-medium text-slate-700">Email aktor:</span> <span className="break-all">{detailLog.actorEmail || '-'}</span></div>
              <div><span className="font-medium text-slate-700">Role aktor:</span> {detailLog.actorRole || '-'}</div>
              <div><span className="font-medium text-slate-700">Actor ID:</span> <span className="break-all">{detailLog.actorUserId || '-'}</span></div>
              <div><span className="font-medium text-slate-700">Target:</span> <span className="break-all">{[detailLog.targetType, detailLog.targetId || detailLog.bookingId].filter(Boolean).join(': ') || '-'}</span></div>
              <div><span className="font-medium text-slate-700">Request ID:</span> <span className="break-all">{detailLog.requestId || '-'}</span></div>
              <div><span className="font-medium text-slate-700">IP:</span> <span className="break-all">{detailLog.ipAddress || 'Tidak tersedia (webhook)'}</span></div>
              <div className="sm:col-span-2"><span className="font-medium text-slate-700">User Agent:</span> <span className="break-all">{detailLog.userAgent || '-'}</span></div>
              <div className="sm:col-span-2"><span className="font-medium text-slate-700">Detail:</span> <span className="whitespace-pre-wrap break-words">{detailLog.details || '-'}</span></div>
              <div className="sm:col-span-2"><span className="font-medium text-slate-700">Previous:</span> <span className="whitespace-pre-wrap break-all">{detailLog.previousValue || '-'}</span></div>
              <div className="sm:col-span-2"><span className="font-medium text-slate-700">New:</span> <span className="whitespace-pre-wrap break-all">{detailLog.newValue || '-'}</span></div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
