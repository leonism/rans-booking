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
    <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-start md:justify-between">
      <div className="min-w-0">
        <div className="flex items-start gap-2">
          <span
            className="mt-[calc(0.6875em-0.25rem)] h-2 w-2 shrink-0 rounded-full bg-brand-primary text-lg leading-snug sm:text-xl md:text-2xl"
            aria-hidden="true"
          />
          <h1 className="text-lg font-bold leading-snug tracking-tight text-slate-900 sm:text-xl md:text-2xl">
            Dashboard Pengurus Rumah Anak Surga
          </h1>
        </div>
        <p className="hidden md:block mt-0.5 text-xs text-slate-500">
          Kelola jadwal kunjungan balita, waktu istirahat, dan integrasi Google Sheets secara fleksibel.
        </p>
        {(dataMode || syncedLabel) && (
          <p className="mt-0.5 text-2xs text-slate-500">
            {dataMode ? <span>Sumber data: {DATA_MODE_LABEL[dataMode]}</span> : null}
            {dataMode && syncedLabel ? <span> · </span> : null}
            {syncedLabel ? <span>Terakhir diperbarui: {syncedLabel}</span> : null}
          </p>
        )}
      </div>

      <div className="hidden shrink-0 text-right md:block">
        <span className="block mt-1 text-xs font-semibold text-slate-800">Pengurus Bertugas</span>
        <span className="mt-0.1 block text-xs text-slate-500">{contactEmail}</span>
      </div>
    </div>
  );
};
