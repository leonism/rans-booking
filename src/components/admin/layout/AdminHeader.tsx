import React, { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import type { DataMode } from '../../../types/booking';

interface AdminHeaderProps {
  contactEmail: string;
  dataMode?: DataMode | null;
  lastSyncedAt?: number | null;
  onRefresh?: () => Promise<void> | void;
}

const DATA_MODE_LABEL: Record<DataMode, string> = {
  webhook: 'Google Sheets / Apps Script',
  api: 'Server lokal',
  local: 'Mode lokal (browser)'
};

/**
 * Dashboard masthead. Refresh lives beside the on-duty contact; logout stays in the navbar.
 */
export const AdminHeader: React.FC<AdminHeaderProps> = ({
  contactEmail,
  dataMode = null,
  lastSyncedAt = null,
  onRefresh
}) => {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const syncedLabel = lastSyncedAt
    ? new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short'
      }).format(new Date(lastSyncedAt))
    : null;

  const handleRefresh = async () => {
    if (!onRefresh || isRefreshing) return;
    setIsRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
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

      <div className="flex shrink-0 items-center justify-end gap-3 sm:text-right">
        <div className="hidden min-w-0 sm:block">
          <span className="block text-xs font-semibold text-slate-800">Pengurus Bertugas</span>
          <span className="mt-0.1 block text-xs text-slate-500 break-all sm:break-normal">{contactEmail}</span>
        </div>
        {onRefresh && (
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            title="Muat ulang data dari server"
            aria-label="Muat ulang data dari server"
            className="inline-flex h-9 min-w-9 shrink-0 items-center justify-center gap-0 rounded-lg bg-brand-primary px-2.5 text-2xs font-semibold text-white shadow-sm transition-[color,background-color,transform] duration-150 hover:bg-brand-dark active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary disabled:opacity-60 disabled:active:scale-100 sm:w-auto sm:justify-start sm:gap-1.5 sm:px-3 sm:text-xs"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Segarkan</span>
          </button>
        )}
      </div>
    </div>
  );
};
