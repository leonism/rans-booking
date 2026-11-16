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
    'group min-w-[10.75rem] snap-start cursor-pointer rounded-2xl bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-200/70 transition-[box-shadow,transform,background-color,ring-color] duration-200 hover:shadow-[0_8px_24px_-16px_rgba(15,23,42,0.18)] active:scale-[0.99] sm:min-w-0 sm:p-4 md:hover:-translate-y-px';
  const labelClass = 'text-[11px] font-semibold uppercase tracking-[0.05em] text-slate-500 leading-snug';
  const metaClass = 'mt-1.5 text-xs leading-snug text-slate-500';

  return (
    <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 scrollbar-none sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-3 sm:overflow-visible sm:px-0 lg:grid-cols-4 lg:gap-4">
      <div
        onClick={onShowPending}
        className={`${cardBase} ${
          statusFilter === 'pending' && activeTab === 'bookings'
            ? 'bg-rose-50/40 ring-brand-primary/30'
            : 'hover:ring-slate-300/80'
        }`}
      >
        <div className="flex items-start justify-between gap-2 pb-2">
          <h3 className={labelClass}>Perlu Persetujuan</h3>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-rose-50 text-brand-primary ring-1 ring-rose-100">
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <div className="text-[1.875rem] font-semibold leading-none tracking-tight text-brand-primary tabular-nums sm:text-[2rem]">
          {pendingCount}
        </div>
        <p className={`${metaClass} flex items-center justify-between gap-2`}>
          <span>Menunggu verifikasi</span>
          <span className="hidden items-center gap-0.5 text-[11px] font-semibold text-brand-dark/90 opacity-0 transition-opacity sm:inline-flex sm:group-hover:opacity-100">
            Filter <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </span>
        </p>
      </div>

      <div
        onClick={onShowApproved}
        className={`${cardBase} ${
          statusFilter === 'approved' && activeTab === 'bookings'
            ? 'bg-emerald-50/40 ring-emerald-500/25'
            : 'hover:ring-slate-300/80'
        }`}
      >
        <div className="flex items-start justify-between gap-2 pb-2">
          <h3 className={labelClass}>Terjadwal</h3>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
            <CalendarCheck className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <div className="text-[1.875rem] font-semibold leading-none tracking-tight text-slate-900 tabular-nums sm:text-[2rem]">
          {approvedCount}
        </div>
        <p className={`${metaClass} flex items-center justify-between gap-2`}>
          <span>Terverifikasi & disetujui</span>
          <span className="hidden items-center gap-0.5 text-[11px] font-semibold text-emerald-700 opacity-0 transition-opacity sm:inline-flex sm:group-hover:opacity-100">
            Filter <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </span>
        </p>
      </div>

      <div
        onClick={onShowToday}
        className={`${cardBase} ${
          searchQuery === todayStr && activeTab === 'bookings'
            ? 'bg-blue-50/40 ring-blue-500/25'
            : 'hover:ring-slate-300/80'
        }`}
      >
        <div className="flex items-start justify-between gap-2 pb-2">
          <h3 className={labelClass}>Hari Ini</h3>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
            <Users className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <div className="text-[1.875rem] font-semibold leading-none tracking-tight text-slate-900 tabular-nums sm:text-[2rem]">
          {todayVisitors}{' '}
          <span className="text-sm font-medium tracking-normal text-slate-400">/ {config.maxVisitorsPerDay}</span>
        </div>
        <p className={`${metaClass} flex items-center justify-between gap-2`}>
          <span>{todayBookingsCount} rombongan</span>
          <span className="hidden items-center gap-0.5 text-[11px] font-semibold text-blue-700 opacity-0 transition-opacity sm:inline-flex sm:group-hover:opacity-100">
            Lihat <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </span>
        </p>
      </div>

      <div
        onClick={onOpenConfig}
        className={`${cardBase} hover:ring-slate-300/80`}
      >
        <div className="flex items-start justify-between gap-2 pb-2">
          <h3 className={labelClass}>Persetujuan</h3>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-slate-500 ring-1 ring-slate-200/70">
            <Settings className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <div className="text-base font-semibold leading-snug tracking-tight text-slate-900 sm:text-[1.0625rem]">
          {config.approvalMode === 'manual' ? 'Manual' : 'Otomatis'}
        </div>
        <p className={`${metaClass} flex items-center justify-between gap-2`}>
          <span>Sesi {config.slotIntervalMinutes}m · maks {config.maxVisitorsPerSlot}/slot</span>
          <span className="hidden items-center gap-0.5 text-[11px] font-semibold text-slate-700 opacity-0 transition-opacity sm:inline-flex sm:group-hover:opacity-100">
            Ubah <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </span>
        </p>
      </div>
    </div>
  );
};
