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
    <div className="flex flex-col gap-3 border-b border-slate-200/80 pb-4 md:flex-row md:items-start md:justify-between md:pb-5">
      <div className="min-w-0">
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 shrink-0 rounded-full bg-brand-primary" aria-hidden="true" />
          <h1 className="text-[1.0625rem] font-semibold leading-tight tracking-tight text-slate-900 sm:text-lg md:text-xl">
            Dashboard Pengurus
          </h1>
        </div>
        <p className="mt-1 hidden text-sm leading-snug text-slate-500 md:block">
          Kelola jadwal kunjungan, kapasitas, dan integrasi operasional.
        </p>
        {(dataMode || syncedLabel) && (
          <p className="mt-1 text-[11px] leading-snug text-slate-500 sm:text-xs">
            {dataMode ? <span className="font-medium text-slate-600">{DATA_MODE_LABEL[dataMode]}</span> : null}
            {dataMode && syncedLabel ? <span className="mx-1 text-slate-300">•</span> : null}
            {syncedLabel ? <span>Sinkron {syncedLabel}</span> : null}
          </p>
        )}
      </div>

      <div className="hidden shrink-0 text-right md:block">
        <span className="block text-xs font-medium text-slate-500">Pengurus bertugas</span>
        <span className="mt-0.5 block text-sm font-medium text-slate-800">{contactEmail}</span>
      </div>
    </div>
  );
};
