import React from 'react';
import { RefreshCw, LogOut } from 'lucide-react';
import type { DataMode } from '../../../types/booking';
import { DATA_MODE_LABELS } from '../constants';

interface AdminHeaderProps {
  dataMode: DataMode | null;
  contactEmail: string;
  isRefreshing: boolean;
  onRefresh: () => void;
  onLogout: () => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  dataMode,
  contactEmail,
  isRefreshing,
  onRefresh,
  onLogout
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
      <div className="min-w-0">
        <div className="flex items-start gap-2">
          <span className="w-2 h-2 mt-2 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" />
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Dashboard Pengurus · Rumah Anak Surga
          </h1>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          Kelola jadwal kunjungan balita, waktu istirahat, dan integrasi Google Sheets secara fleksibel.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="text-right hidden sm:block">
          <span className="text-xs font-semibold text-slate-800 block">Pengurus Bertugas</span>
          <span className="text-xs text-slate-500 mt-0.1">{contactEmail}</span>
        </div>
        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          title="Muat ulang data dari server"
          className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-[color,background-color,transform] duration-150 flex items-center gap-1.5 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-slate-500 active:scale-[0.98] disabled:active:scale-100"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Segarkan</span>
        </button>
        <button
          onClick={onLogout}
          className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-[color,background-color,transform] duration-150 flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-slate-500 active:scale-[0.98]"
        >
          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );
};
