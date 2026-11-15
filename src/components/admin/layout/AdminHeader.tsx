import React from 'react';
import type { DataMode } from '../../../types/booking';

interface AdminHeaderProps {
  contactEmail: string;
}

/**
 * Dashboard masthead. Session actions (refresh / logout) live in the top-right
 * of the sticky navbar, so this stays informational.
 */
export const AdminHeader: React.FC<AdminHeaderProps> = ({ contactEmail }) => {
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

      <div className="hidden text-right shrink-0 sm:block">
        <span className="text-xs font-semibold text-slate-800 block">Pengurus Bertugas</span>
        <span className="text-xs text-slate-500 mt-0.1">{contactEmail}</span>
      </div>
    </div>
  );
};
