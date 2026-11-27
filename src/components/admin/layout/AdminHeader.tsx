import React from 'react';
import { LayoutDashboard } from 'lucide-react';
import type { DataMode } from '@/src/types/booking';
import { Skeleton } from '@/src/components/ui/skeleton';

interface AdminHeaderProps {
  contactEmail: string;
  loggedInEmail?: string;
  loggedInName?: string;
  loggedInRole?: string;
  dataMode?: DataMode | null;
  lastSyncedAt?: number | null;
  isLoading?: boolean;
  syncError?: string;
  mobileTitle?: string;
  mobileSubtitle?: string;
  mobileIcon?: React.ReactNode;
}

type ConnectionHealth = 'good' | 'warning' | 'bad';

const CONNECTION_HEALTH_CLASS: Record<
  ConnectionHealth,
  { outer: string; inner: string; label: string }
> = {
  good: {
    outer: 'bg-emerald-500/30',
    inner: 'bg-emerald-500',
    label: 'Koneksi stabil'
  },
  warning: {
    outer: 'bg-amber-500/30',
    inner: 'bg-amber-500',
    label: 'Ada kendala koneksi'
  },
  bad: {
    outer: 'bg-red-500/30',
    inner: 'bg-red-500',
    label: 'Koneksi terputus'
  }
};

function getWebhookConnectionHealth(
  dataMode: DataMode | null | undefined,
  lastSyncedAt: number | null | undefined,
  syncError?: string
): ConnectionHealth | null {
  if (dataMode !== 'webhook') return null;

  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
  const message = String(syncError || '').toLowerCase();
  const disconnectedPattern =
    /\b(timeout|timed out|melebihi batas waktu|gagal terhubung|tidak dapat terhubung|tidak dapat memuat data terbaru|tidak dapat dihubungi|network|offline|failed to fetch|load failed|fetch failed|econn|enotfound|etimedout|cors)\b/i;

  if (isOffline || disconnectedPattern.test(message)) return 'bad';
  if (message.trim()) return 'warning';
  if (!lastSyncedAt) return 'warning';
  return 'good';
}

const DATA_MODE_LABEL: Record<DataMode, string> = {
  webhook: 'Google Sheets / Apps Script',
  api: 'Server lokal',
  local: 'Mode lokal (browser)'
};

/**
 * Dashboard masthead. Session actions live in the sticky navbar.
 */
export const AdminHeader: React.FC<AdminHeaderProps> = ({
  contactEmail,
  loggedInEmail,
  loggedInName,
  loggedInRole,
  dataMode = null,
  lastSyncedAt = null,
  isLoading = false,
  syncError,
  mobileTitle,
  mobileSubtitle,
  mobileIcon
}) => {
  const syncedLabel = lastSyncedAt
    ? new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short'
      }).format(new Date(lastSyncedAt))
    : null;

  const connectionHealth = getWebhookConnectionHealth(dataMode, lastSyncedAt, syncError);

  return (
    <div className="flex flex-col gap-2 pb-0.5 sm:pb-1 md:flex-row md:items-start md:justify-between md:gap-6">
      <div className="min-w-0">
        {isLoading ? (
          <div className="space-y-2" aria-busy="true" aria-label="Memuat header dashboard">
            <Skeleton className="h-6 w-44 sm:h-7 sm:w-52" />
            <Skeleton className="hidden h-4 w-80 max-w-full md:block" />
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <Skeleton className="h-6 w-44 rounded-full" />
              <Skeleton className="h-4 w-32 rounded" />
            </div>
          </div>
        ) : (
          <>
            <h1 className="flex items-center gap-2 font-jakarta text-[20px] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900">
              {mobileTitle ? (
                <>
                  <span className="md:hidden inline-flex items-center gap-2">
                    {mobileIcon ?? <LayoutDashboard className="h-5 w-5 shrink-0 text-brand-dark" aria-hidden="true" />}
                    <span>{mobileTitle}</span>
                  </span>
                  <span className="hidden md:inline-flex items-center gap-2">
                    <LayoutDashboard className="h-5 w-5 shrink-0 text-brand-dark md:h-[1.2rem] md:w-[1.2rem]" aria-hidden="true" />
                    <span>Dashboard Pengurus</span>
                  </span>
                </>
              ) : (
                <>
                  <LayoutDashboard className="h-5 w-5 shrink-0 text-brand-dark md:h-[1.2rem] md:w-[1.2rem]" aria-hidden="true" />
                  <span>Dashboard Pengurus</span>
                </>
              )}
            </h1>
            {mobileSubtitle ? (
              <>
                <p className="mt-1.5 max-w-xl text-xs leading-snug text-slate-500 sm:text-[13px] md:hidden">
                  {mobileSubtitle}
                </p>
                <p className="mt-1.5 hidden max-w-xl text-sm leading-snug text-slate-500 md:block">
                  Kelola jadwal kunjungan, kapasitas, template notifikasi, dan integrasi operasional.
                </p>
              </>
            ) : (
              <p className="mt-1.5 hidden max-w-xl text-sm leading-snug text-slate-500 md:block">
                Kelola jadwal kunjungan, kapasitas, template notifikasi, dan integrasi operasional.
              </p>
            )}
            {(dataMode || syncedLabel) && (
              <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] leading-snug text-slate-500 sm:text-xs">
                {dataMode ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 font-medium text-slate-700 ring-1 ring-slate-200/80 shadow-sm">
                    <span
                      className="relative flex h-2 w-2 shrink-0"
                      aria-hidden={connectionHealth ? undefined : true}
                      role={connectionHealth ? 'img' : undefined}
                      aria-label={connectionHealth ? CONNECTION_HEALTH_CLASS[connectionHealth].label : undefined}
                      title={connectionHealth ? CONNECTION_HEALTH_CLASS[connectionHealth].label : undefined}
                    >
                      <span
                        className={`absolute inline-flex h-full w-full rounded-full ${
                          connectionHealth ? CONNECTION_HEALTH_CLASS[connectionHealth].outer : 'bg-brand-primary/30'
                        }`}
                      />
                      <span
                        className={`relative inline-flex h-2 w-2 rounded-full ${
                          connectionHealth ? CONNECTION_HEALTH_CLASS[connectionHealth].inner : 'bg-brand-primary'
                        }`}
                      />
                    </span>
                    {DATA_MODE_LABEL[dataMode]}
                  </span>
                ) : null}
                {syncedLabel ? <span className="text-slate-500">Sinkron {syncedLabel}</span> : null}
              </div>
            )}
          </>
        )}
      </div>

      <div className="hidden shrink-0 rounded-2xl bg-white/70 px-4 py-2.5 text-right ring-1 ring-slate-200/70 md:block">
        {isLoading ? (
          <div className="space-y-1.5" aria-hidden="true">
            <Skeleton className="ml-auto h-3 w-28" />
            <Skeleton className="ml-auto h-4 w-40" />
          </div>
        ) : (
          <>
            <span className="block text-[11px] font-medium uppercase tracking-[0.04em] text-slate-500">Pengurus bertugas</span>
            <span className="mt-0.5 block max-w-[16rem] truncate text-sm font-semibold text-slate-800">
              {loggedInName || loggedInEmail || contactEmail}
              {loggedInRole ? <span className="font-medium text-slate-500"> - {loggedInRole}</span> : null}
            </span>
            {loggedInName && loggedInEmail ? (
              <span className="block max-w-[16rem] truncate text-[11px] text-slate-500">{loggedInEmail}</span>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
};
