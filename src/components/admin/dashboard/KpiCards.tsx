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
  const cardBase =
    'group min-w-[10.5rem] snap-start rounded-2xl border bg-white p-3.5 shadow-2xs transition-[border-color,box-shadow,transform,background-color] duration-150 active:scale-[0.99] sm:min-w-0 sm:p-4 cursor-pointer';
  const labelClass = 'text-[11px] font-semibold uppercase tracking-[0.04em] text-slate-500 leading-snug';
  const metaClass = 'mt-1 text-xs leading-snug text-slate-500';

  return (
    <div className="-mx-4 my-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 scrollbar-none sm:mx-0 sm:my-5 sm:grid sm:grid-cols-2 sm:gap-3 sm:overflow-visible sm:px-0 lg:grid-cols-4 lg:gap-4">
      <div
        onClick={onShowPending}
        className={`${cardBase} ${
          statusFilter === 'pending' && activeTab === 'bookings'
            ? 'border-brand-primary/40 bg-rose-50/30 ring-1 ring-brand-primary/20'
            : 'border-slate-200/90 hover:border-slate-300'
        }`}
      >
        <div className="flex items-start justify-between gap-2 pb-1.5">
          <h3 className={labelClass}>Perlu Persetujuan</h3>
          <AlertCircle className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
        </div>
        <div className="text-[1.75rem] font-semibold leading-none tracking-tight text-brand-primary tabular-nums">
          {pendingCount}
        </div>
        <p className={`${metaClass} flex items-center justify-between gap-2`}>
          <span>Menunggu verifikasi</span>
          <span className="hidden items-center gap-0.5 text-[11px] font-semibold text-brand-dark sm:inline-flex">
            Filter <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </span>
        </p>
      </div>

      <div
        onClick={onShowApproved}
        className={`${cardBase} ${
          statusFilter === 'approved' && activeTab === 'bookings'
            ? 'border-emerald-300 bg-emerald-50/30 ring-1 ring-emerald-500/20'
            : 'border-slate-200/90 hover:border-slate-300'
        }`}
      >
        <div className="flex items-start justify-between gap-2 pb-1.5">
          <h3 className={labelClass}>Terjadwal</h3>
          <CalendarCheck className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
        </div>
        <div className="text-[1.75rem] font-semibold leading-none tracking-tight text-slate-900 tabular-nums">
          {approvedCount}
        </div>
        <p className={`${metaClass} flex items-center justify-between gap-2`}>
          <span>Terverifikasi & disetujui</span>
          <span className="hidden items-center gap-0.5 text-[11px] font-semibold text-emerald-700 sm:inline-flex">
            Filter <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </span>
        </p>
      </div>

      <div
        onClick={onShowToday}
        className={`${cardBase} ${
          searchQuery === todayStr && activeTab === 'bookings'
            ? 'border-blue-300 bg-blue-50/30 ring-1 ring-blue-500/20'
            : 'border-slate-200/90 hover:border-slate-300'
        }`}
      >
        <div className="flex items-start justify-between gap-2 pb-1.5">
          <h3 className={labelClass}>Hari Ini</h3>
          <Users className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
        </div>
        <div className="text-[1.75rem] font-semibold leading-none tracking-tight text-slate-900 tabular-nums">
          {todayVisitors}{' '}
          <span className="text-sm font-medium text-slate-400">/ {config.maxVisitorsPerDay}</span>
        </div>
        <p className={`${metaClass} flex items-center justify-between gap-2`}>
          <span>{todayBookingsCount} rombongan</span>
          <span className="hidden items-center gap-0.5 text-[11px] font-semibold text-blue-700 sm:inline-flex">
            Lihat <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </span>
        </p>
      </div>

      <div
        onClick={onOpenConfig}
        className={`${cardBase} border-slate-200/90 hover:border-slate-300`}
      >
        <div className="flex items-start justify-between gap-2 pb-1.5">
          <h3 className={labelClass}>Persetujuan</h3>
          <Settings className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
        </div>
        <div className="text-[15px] font-semibold leading-snug tracking-tight text-slate-900">
          {config.approvalMode === 'manual' ? 'Manual' : 'Otomatis'}
        </div>
        <p className={`${metaClass} flex items-center justify-between gap-2`}>
          <span>Sesi {config.slotIntervalMinutes}m · maks {config.maxVisitorsPerSlot}/slot</span>
          <span className="hidden items-center gap-0.5 text-[11px] font-semibold text-slate-700 sm:inline-flex">
            Ubah <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </span>
        </p>
      </div>
    </div>
  );
};
