import React, { useMemo } from 'react';
import { Activity, AlertCircle, ArrowRight, CalendarCheck, Users } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts';
import type { SystemConfig } from '../../../types/booking';
import type { AdminTabId } from '../types';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '../../ui/chart';

export interface RegistrationTrendPoint {
  day: string;
  label: string;
  registrations: number;
}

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
  registrationTrend: RegistrationTrendPoint[];
  onShowPending: () => void;
  onShowApproved: () => void;
  onShowToday: () => void;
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
  registrationTrend,
  onShowPending,
  onShowApproved,
  onShowToday
}) => {
  const cardBase =
    'group cursor-pointer rounded-2xl bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-200/70 transition-[box-shadow,transform,background-color,ring-color] duration-200 hover:shadow-[0_8px_24px_-16px_rgba(15,23,42,0.18)] active:scale-[0.99] sm:p-4 md:hover:-translate-y-px';
  const labelClass = 'text-[11px] font-semibold uppercase tracking-[0.05em] text-slate-500 leading-snug';
  const metaClass = 'mt-1.5 text-xs leading-snug text-slate-500';

  const trendTotal = useMemo(
    () => registrationTrend.reduce((sum, point) => sum + point.registrations, 0),
    [registrationTrend]
  );

  const trendChartConfig = {
    registrations: {
      label: 'Registrasi diterima',
      color: 'var(--color-brand-primary)'
    }
  } satisfies ChartConfig;

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-3 lg:grid-cols-4 lg:gap-4">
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
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-brand-primary ring-1 ring-rose-100">
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <div className="text-[1.75rem] font-semibold leading-none tracking-tight text-brand-primary tabular-nums sm:text-[2rem]">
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
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
            <CalendarCheck className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <div className="text-[1.75rem] font-semibold leading-none tracking-tight text-slate-900 tabular-nums sm:text-[2rem]">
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
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
            <Users className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <div className="text-[1.75rem] font-semibold leading-none tracking-tight text-slate-900 tabular-nums sm:text-[2rem]">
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

      <div className="rounded-2xl bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-200/70 sm:p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className={labelClass}>Tren Registrasi</h3>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-[1.75rem] font-semibold leading-none tracking-tight text-slate-900 tabular-nums sm:text-[2rem]">
                {trendTotal}
              </span>
              <span className="text-xs font-medium text-slate-400">7 hari</span>
            </div>
          </div>
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-brand-primary ring-1 ring-rose-100">
            <Activity className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <ChartContainer
          config={trendChartConfig}
          className="mt-2 aspect-auto h-[72px] w-full sm:h-[80px]"
        >
          <AreaChart
            accessibilityLayer
            data={registrationTrend}
            margin={{ left: 0, right: 0, top: 6, bottom: 0 }}
          >
            <defs>
              <linearGradient id="fillRegistrations" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-registrations)" stopOpacity={0.35} />
                <stop offset="95%" stopColor="var(--color-registrations)" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tickMargin={6}
              interval="preserveStartEnd"
              tick={{ fontSize: 10 }}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  hideLabel
                  indicator="line"
                  formatter={(value) => (
                    <div className="flex w-full items-center justify-between gap-3">
                      <span className="text-slate-500">Registrasi diterima</span>
                      <span className="font-mono font-medium tabular-nums text-slate-900">{value}</span>
                    </div>
                  )}
                />
              }
            />
            <Area
              dataKey="registrations"
              type="monotone"
              fill="url(#fillRegistrations)"
              stroke="var(--color-registrations)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 3, strokeWidth: 0, fill: 'var(--color-registrations)' }}
            />
          </AreaChart>
        </ChartContainer>
        <p className={`${metaClass}`}>Registrasi diterima per hari</p>
      </div>
    </div>
  );
};
