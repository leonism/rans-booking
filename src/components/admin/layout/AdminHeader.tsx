import React from 'react';
import type { DataMode } from '../../../types/booking';

interface AdminHeaderProps {
  contactEmail: string;
  dataMode?: DataMode | null;
  lastSyncedAt?: number | null;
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
  lastSyncedAt = null
}) => {
  const syncedLabel = lastSyncedAt
    ? new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short'
      }).format(new Date(lastSyncedAt))
    : null;

  return (
    <div className="flex flex-col gap-3 border-b border-slate-200/70 pb-4 sm:pb-5 md:flex-row md:items-end md:justify-between md:gap-6">
      <div className="min-w-0">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full rounded-full bg-brand-primary/30" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-brand-primary" />
          </span>
          <h1 className="text-lg font-semibold leading-tight tracking-tight text-slate-900 sm:text-xl md:text-[1.35rem]">
            Dashboard Pengurus
          </h1>
        </div>
        <p className="mt-1.5 hidden max-w-xl text-sm leading-snug text-slate-500 md:block">
          Kelola jadwal kunjungan, kapasitas, template notifikasi, dan integrasi operasional.
        </p>
        {(dataMode || syncedLabel) && (
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] leading-snug text-slate-500 sm:text-xs">
            {dataMode ? (
              <span className="inline-flex items-center rounded-full bg-white px-2.5 py-1 font-medium text-slate-700 ring-1 ring-slate-200/80 shadow-sm">
                {DATA_MODE_LABEL[dataMode]}
              </span>
            ) : null}
            {syncedLabel ? <span className="text-slate-500">Sinkron {syncedLabel}</span> : null}
          </div>
        )}
      </div>

      <div className="hidden shrink-0 rounded-2xl bg-white/70 px-4 py-2.5 text-right ring-1 ring-slate-200/70 md:block">
        <span className="block text-[11px] font-medium uppercase tracking-[0.04em] text-slate-500">Pengurus bertugas</span>
        <span className="mt-0.5 block max-w-[16rem] truncate text-sm font-semibold text-slate-800">{contactEmail}</span>
      </div>
    </div>
  );
};
