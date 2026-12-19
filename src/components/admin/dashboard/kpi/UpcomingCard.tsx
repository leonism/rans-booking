import React, { useMemo } from 'react';
import { CalendarRange } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/src/components/ui/chart';
import { KpiCardShell } from '@/src/components/admin/dashboard/kpi/KpiCardShell';
import { upcomingChartConfig } from '@/src/components/admin/dashboard/kpi/chartConfigs';
import { KPI_CARD_LABEL, KPI_CARD_META, KPI_CHART_CLASS, KPI_ICON_WRAPPER_CLASS, KPI_VALUE_CLASS } from '@/src/components/admin/dashboard/kpi/styles';
import type { UpcomingLoadPoint } from '@/src/components/admin/dashboard/kpi/types';
import { useI18n } from '@/src/i18n/LanguageContext';

interface UpcomingCardProps {
  upcomingLoad: UpcomingLoadPoint[];
  maxVisitorsPerDay: number;
  dragging: boolean;
  over: boolean;
  dragHandle: React.ReactNode;
}

export const UpcomingCard: React.FC<UpcomingCardProps> = ({
  upcomingLoad,
  maxVisitorsPerDay,
  dragging,
  over,
  dragHandle
}) => {
  const { t } = useI18n();
  const upcomingTotal = useMemo(
    () => upcomingLoad.reduce((sum, point) => sum + point.approved + point.pending, 0),
    [upcomingLoad]
  );

  return (
    <KpiCardShell id="upcoming" dragging={dragging} over={over}>
      {dragHandle}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className={KPI_CARD_LABEL}>{String(t('admin.kpi.upcomingTitle'))}</h3>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className={`${KPI_VALUE_CLASS} text-slate-900`}>{upcomingTotal}</span>
            <span className="text-[length:var(--text-11)] font-medium text-slate-500 sm:text-xs">{String(t('admin.kpi.upcomingMeta'))}</span>
          </div>
        </div>
        <span className={`${KPI_ICON_WRAPPER_CLASS} bg-emerald-50 text-emerald-600 ring-emerald-100`}>
          <CalendarRange className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
        </span>
      </div>
      <ChartContainer config={upcomingChartConfig} className={KPI_CHART_CLASS}>
        <BarChart accessibilityLayer data={upcomingLoad} margin={{ left: -2, right: 0, top: 4, bottom: 0 }}>
          <CartesianGrid vertical={false} strokeDasharray="3 3" />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tickMargin={4}
            minTickGap={12}
            interval="preserveStartEnd"
            tick={{ fontSize: 9 }}
          />
          <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
          <Bar dataKey="approved" stackId="load" fill="var(--color-approved)" radius={[0, 0, 0, 0]} />
          <Bar dataKey="pending" stackId="load" fill="var(--color-pending)" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ChartContainer>
      <p className={KPI_CARD_META}>{String(t('admin.kpi.approvedPending', { max: maxVisitorsPerDay }))}</p>
    </KpiCardShell>
  );
};
