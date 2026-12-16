import React, { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/src/components/ui/chart';
import { KpiCardShell } from '@/src/components/admin/dashboard/kpi/KpiCardShell';
import { trendChartConfig } from '@/src/components/admin/dashboard/kpi/chartConfigs';
import { KPI_CARD_LABEL, KPI_CARD_META, KPI_CHART_CLASS, KPI_ICON_WRAPPER_CLASS, KPI_VALUE_CLASS } from '@/src/components/admin/dashboard/kpi/styles';
import type { RegistrationTrendPoint } from '@/src/components/admin/dashboard/kpi/types';
import { useI18n } from '@/src/i18n/LanguageContext';

interface TrendCardProps {
  registrationTrend: RegistrationTrendPoint[];
  dragging: boolean;
  over: boolean;
  dragHandle: React.ReactNode;
}

export const TrendCard: React.FC<TrendCardProps> = ({
  registrationTrend,
  dragging,
  over,
  dragHandle
}) => {
  const { t } = useI18n();
  const trendTotal = useMemo(
    () => registrationTrend.reduce((sum, point) => sum + point.registrations, 0),
    [registrationTrend]
  );

  return (
    <KpiCardShell id="trend" dragging={dragging} over={over}>
      {dragHandle}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className={KPI_CARD_LABEL}>{String(t('admin.kpi.trendTitle'))}</h3>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className={`${KPI_VALUE_CLASS} text-slate-900`}>{trendTotal}</span>
            <span className="text-[length:var(--text-11)] font-medium text-slate-500 sm:text-xs">{String(t('admin.kpi.trend7'))}</span>
          </div>
        </div>
        <span className={`${KPI_ICON_WRAPPER_CLASS} bg-rose-50 text-brand-primary ring-rose-100`}>
          <Activity className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
        </span>
      </div>
      <ChartContainer config={trendChartConfig} className={KPI_CHART_CLASS}>
        <AreaChart accessibilityLayer data={registrationTrend} margin={{ left: -2, right: 2, top: 4, bottom: 0 }}>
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
            tickMargin={4}
            minTickGap={12}
            interval="preserveStartEnd"
            tick={{ fontSize: 9 }}
          />
          <ChartTooltip
            cursor={false}
            content={
              <ChartTooltipContent
                hideLabel
                indicator="line"
                formatter={(value) => (
                  <div className="flex w-full items-center justify-between gap-3">
                    <span className="text-slate-500">{String(t('admin.kpi.trendReceived'))}</span>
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
      <p className={KPI_CARD_META}>{String(t('admin.kpi.trendDaily'))}</p>
    </KpiCardShell>
  );
};
