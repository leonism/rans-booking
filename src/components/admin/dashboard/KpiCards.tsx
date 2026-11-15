import React from 'react';
import { AlertCircle, ArrowRight, CalendarCheck, Settings, Users } from 'lucide-react';
import type { SystemConfig } from '../../../types/booking';
import type { AdminTabId } from '../types';

interface KpiCardsProps {
  config: SystemConfig;
  pendingCount: number;
  approvedCount: number;
  todayVisitors: number;
  todayBookingsCount: number;
  todayStr: string;
  activeTab: AdminTabId;
  searchQuery: string;
  statusFilter: string;
  onShowPending: () => void;
  onShowApproved: () => void;
  onShowToday: () => void;
  onOpenConfig: () => void;
}

export const KpiCards: React.FC<KpiCardsProps> = ({
  config,
  pendingCount,
  approvedCount,
  todayVisitors,
  todayBookingsCount,
  todayStr,
  activeTab,
  searchQuery,
  statusFilter,
  onShowPending,
  onShowApproved,
  onShowToday,
  onOpenConfig
}) => {
  return (
    <div className="my-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-6">
      <div
        onClick={onShowPending}
        className={`rounded-xl border bg-white p-3.5 sm:p-5 shadow-2xs transition-all hover:border-slate-300 cursor-pointer ${
          statusFilter === 'pending' && activeTab === 'bookings'
            ? 'ring-2 ring-brand-primary/30 border-brand-primary'
            : 'border-slate-200'
        }`}
      >
        <div className="flex flex-row items-start justify-between gap-2 pb-2">
          <h3 className="text-2xs sm:text-xs font-semibold uppercase tracking-wider text-slate-500 leading-snug">Perlu Persetujuan</h3>
          <AlertCircle className="h-4 w-4 shrink-0 text-brand-primary" />
        </div>
        <div>
          <div className="text-2xl font-bold font-mono tabular-nums text-brand-primary">
            {pendingCount}
          </div>
          <p className="text-xs text-slate-500 mt-1 flex items-center justify-between">
            <span>Menunggu verifikasi admin</span>
            <span className="hidden sm:flex text-xs text-brand-dark font-semibold items-center gap-0.5">
              Filter <ArrowRight className="w-2.5 h-2.5" />
            </span>
          </p>
        </div>
      </div>

      <div
        onClick={onShowApproved}
        className={`rounded-xl border bg-white p-3.5 sm:p-5 shadow-2xs transition-all hover:border-slate-300 cursor-pointer ${
          statusFilter === 'approved' && activeTab === 'bookings'
            ? 'ring-2 ring-emerald-500/30 border-emerald-500'
            : 'border-slate-200'
        }`}
      >
        <div className="flex flex-row items-start justify-between gap-2 pb-2">
          <h3 className="text-2xs sm:text-xs font-semibold uppercase tracking-wider text-slate-500 leading-snug">Kunjungan Terjadwal</h3>
          <CalendarCheck className="h-4 w-4 shrink-0 text-emerald-600" />
        </div>
        <div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
            {approvedCount}
          </div>
          <p className="text-xs text-slate-500 mt-1 flex items-center justify-between">
            <span>Telah diverifikasi & disetujui</span>
            <span className="hidden sm:flex text-xs text-emerald-700 font-semibold items-center gap-0.5">
              Filter <ArrowRight className="w-2.5 h-2.5" />
            </span>
          </p>
        </div>
      </div>

      <div
        onClick={onShowToday}
        className={`rounded-xl border bg-white p-3.5 sm:p-5 shadow-2xs transition-all hover:border-slate-300 cursor-pointer ${
          searchQuery === todayStr && activeTab === 'bookings'
            ? 'ring-2 ring-blue-500/30 border-blue-500'
            : 'border-slate-200'
        }`}
      >
        <div className="flex flex-row items-start justify-between gap-2 pb-2">
          <h3 className="text-2xs sm:text-xs font-semibold uppercase tracking-wider text-slate-500 leading-snug">Pengunjung Hari Ini</h3>
          <Users className="h-4 w-4 shrink-0 text-blue-600" />
        </div>
        <div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
            {todayVisitors} <span className="text-xs font-normal text-slate-500">/ {config.maxVisitorsPerDay}</span>
          </div>
          <p className="text-xs text-slate-500 mt-1 flex items-center justify-between">
            <span>{todayBookingsCount} rombongan hari ini</span>
            <span className="hidden sm:flex text-xs text-blue-700 font-semibold items-center gap-0.5">
              Lihat <ArrowRight className="w-2.5 h-2.5" />
            </span>
          </p>
        </div>
      </div>

      <div
        onClick={onOpenConfig}
        className="rounded-xl border border-slate-200 bg-white p-3.5 sm:p-5 shadow-2xs transition-all hover:border-slate-300 cursor-pointer"
      >
        <div className="flex flex-row items-start justify-between gap-2 pb-2">
          <h3 className="text-2xs sm:text-xs font-semibold uppercase tracking-wider text-slate-500 leading-snug">Mode Persetujuan</h3>
          <Settings className="h-4 w-4 shrink-0 text-slate-400" />
        </div>
        <div>
          <div className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
            {config.approvalMode === 'manual' ? 'Persetujuan Manual' : 'Konfirmasi Otomatis'}
          </div>
          <p className="text-xs text-slate-500 mt-1 flex items-center justify-between">
            <span>Sesi {config.slotIntervalMinutes}m · Max {config.maxVisitorsPerSlot}/slot</span>
            <span className="hidden sm:flex text-xs text-slate-700 font-semibold items-center gap-0.5">
              Ubah <ArrowRight className="w-2.5 h-2.5" />
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};
