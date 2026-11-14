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
      <div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Dashboard Pengurus · Rumah Anak Surga
          </h1>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          Kelola jadwal kunjungan balita, waktu istirahat, dan integrasi Google Sheets secara fleksibel.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <span className="px-2.5 py-1 text-[11px] font-semibold rounded-full border bg-slate-50 text-slate-600 border-slate-200">
          {dataMode ? DATA_MODE_LABELS[dataMode] : 'Menghubungkan...'}
        </span>
        <div className="text-right hidden sm:block">
          <span className="text-xs font-semibold text-slate-800 block">Pengurus Bertugas</span>
          <span className="text-[11px] text-slate-400">{contactEmail}</span>
        </div>
        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          title="Muat ulang data dari server"
          className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5 disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>Segarkan</span>
        </button>
        <button
          onClick={onLogout}
          className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );
};
