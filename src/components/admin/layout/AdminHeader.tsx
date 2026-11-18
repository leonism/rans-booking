import React from 'react';
import type { DataMode } from '../../../types/booking';
import { Skeleton } from '../../ui/skeleton';

interface AdminHeaderProps {
  contactEmail: string;
  dataMode?: DataMode | null;
  lastSyncedAt?: number | null;
  isLoading?: boolean;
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
  dataMode = null,
  lastSyncedAt = null,
  isLoading = false
}) => {
  const syncedLabel = lastSyncedAt
    ? new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short'
      }).format(new Date(lastSyncedAt))
    : null;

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
            <h1 className="font-jakarta text-[22px] font-bold leading-[1.15] tracking-[-0.015em] text-slate-900 md:font-sans md:text-[1.35rem] md:font-semibold md:leading-tight md:tracking-tight">
              Dashboard Pengurus
            </h1>
            <p className="mt-1.5 hidden max-w-xl text-sm leading-snug text-slate-500 md:block">
              Kelola jadwal kunjungan, kapasitas, template notifikasi, dan integrasi operasional.
            </p>
            {(dataMode || syncedLabel) && (
              <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] leading-snug text-slate-500 sm:text-xs">
                {dataMode ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 font-medium text-slate-700 ring-1 ring-slate-200/80 shadow-sm">
                    <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                      <span className="absolute inline-flex h-full w-full rounded-full bg-brand-primary/30" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-primary" />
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
            <span className="mt-0.5 block max-w-[16rem] truncate text-sm font-semibold text-slate-800">{contactEmail}</span>
          </>
        )}
      </div>
    </div>
  );
};
