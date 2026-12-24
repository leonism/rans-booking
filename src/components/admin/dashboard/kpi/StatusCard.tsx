import React, { useMemo } from 'react';
import { ArrowRight, PieChart as PieChartIcon } from 'lucide-react';
import { Cell, Pie, PieChart } from 'recharts';
import type { AdminTabId } from '@/src/components/admin/types';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/src/components/ui/chart';
import { KpiCardShell } from '@/src/components/admin/dashboard/kpi/KpiCardShell';
import { statusChartConfig } from '@/src/components/admin/dashboard/kpi/chartConfigs';
import { KPI_CARD_LABEL, KPI_CARD_META, KPI_CHART_CLASS, KPI_ICON_WRAPPER_CLASS, KPI_VALUE_CLASS } from '@/src/components/admin/dashboard/kpi/styles';
import type { StatusBreakdown, StatusChartPoint } from '@/src/components/admin/dashboard/kpi/types';
import { useI18n } from '@/src/i18n/LanguageContext';

interface StatusCardProps {
  pendingCount: number;
  statusBreakdown: StatusBreakdown;
  activeTab: AdminTabId;
  statusFilter: string;
  dragging: boolean;
  over: boolean;
  dragHandle: React.ReactNode;
  onClick: () => void;
}

export const StatusCard: React.FC<StatusCardProps> = ({
  pendingCount,
  statusBreakdown,
  activeTab,
  statusFilter,
  dragging,
  over,
  dragHandle,
  onClick
}) => {
  const { t } = useI18n();
  const statusTotal = useMemo(
    () =>
      statusBreakdown.pending +
      statusBreakdown.approved +
      statusBreakdown.completed +
      statusBreakdown.declined +
      statusBreakdown.cancelled,
    [statusBreakdown]
  );

  const statusData = useMemo<StatusChartPoint[]>(
    () =>
      [
        { key: 'pending', label: String(t('admin.status.pending')), value: statusBreakdown.pending, color: 'var(--color-chart-primary)' },
        { key: 'approved', label: String(t('admin.status.approved')), value: statusBreakdown.approved, color: 'var(--color-chart-approved)' },
        { key: 'completed', label: String(t('admin.status.completed')), value: statusBreakdown.completed, color: 'var(--color-chart-completed)' },
        { key: 'declined', label: String(t('admin.status.declined')), value: statusBreakdown.declined, color: 'var(--color-chart-declined)' },
        { key: 'cancelled', label: String(t('admin.status.cancelled')), value: statusBreakdown.cancelled, color: 'var(--color-chart-cancelled)' }
      ].filter((item) => item.value > 0),
    [statusBreakdown]
  );

  return (
    <KpiCardShell
      id="status"
      dragging={dragging}
      over={over}
      interactive
      highlighted={statusFilter === 'pending' && activeTab === 'bookings'}
      onClick={onClick}
    >
      {dragHandle}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className={KPI_CARD_LABEL}>{String(t('admin.kpi.statusTitle'))}</h3>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className={`${KPI_VALUE_CLASS} text-brand-primary`}>{pendingCount}</span>
            <span className="text-[length:var(--text-11)] font-medium text-slate-500 sm:text-xs">{String(t('admin.kpi.pendingLower'))}</span>
          </div>
        </div>
        <span className={`${KPI_ICON_WRAPPER_CLASS} bg-rose-50 text-brand-primary ring-rose-100`}>
          <PieChartIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
        </span>
      </div>
      {statusData.length ? (
        <ChartContainer config={statusChartConfig} className={KPI_CHART_CLASS}>
          <PieChart margin={{ left: 0, right: 0, top: 0, bottom: 0 }}>
            <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
            <Pie
              data={statusData}
              dataKey="value"
              nameKey="label"
              innerRadius="55%"
              outerRadius="95%"
              paddingAngle={statusData.length > 1 ? 2 : 0}
              strokeWidth={0}
            >
              {statusData.map((entry) => (
                <Cell key={entry.key} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>
      ) : (
        <div className={`${KPI_CHART_CLASS} flex items-center justify-center rounded-xl bg-slate-50/80 ring-1 ring-slate-200/60`}>
          <p className="px-3 text-center text-[length:var(--text-11)] font-medium text-slate-500">{String(t('admin.kpi.noData'))}</p>
        </div>
      )}
      <p className={`${KPI_CARD_META} flex items-center justify-between gap-2`}>
        <span>{String(t('admin.kpi.totalBookings', { count: statusTotal }))}</span>
        <span className="hidden items-center gap-0.5 text-[length:var(--text-11)] font-semibold text-brand-dark/90 opacity-0 transition-opacity sm:inline-flex sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100 sm:group-focus-within:opacity-100">
          {String(t('admin.kpi.filter'))} <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </span>
      </p>
    </KpiCardShell>
  );
};
