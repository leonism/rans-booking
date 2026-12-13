import React, { useMemo } from 'react';
import { Target } from 'lucide-react';
import { KpiCardShell } from '@/src/components/admin/dashboard/kpi/KpiCardShell';
import { KPI_CARD_LABEL, KPI_CARD_META, KPI_ICON_WRAPPER_CLASS, KPI_VALUE_CLASS } from '@/src/components/admin/dashboard/kpi/styles';
import type { PurposeBreakdownPoint } from '@/src/components/admin/dashboard/kpi/types';
import { useI18n } from '@/src/i18n/LanguageContext';

interface PurposeCardProps {
  purposeBreakdown: PurposeBreakdownPoint[];
  dragging: boolean;
  over: boolean;
  dragHandle: React.ReactNode;
}

export const PurposeCard: React.FC<PurposeCardProps> = ({
  purposeBreakdown,
  dragging,
  over,
  dragHandle
}) => {
  const { t } = useI18n();
  const purposeTotal = useMemo(
    () => purposeBreakdown.reduce((sum, point) => sum + point.count, 0),
    [purposeBreakdown]
  );
  const purposeMax = Math.max(1, ...purposeBreakdown.map((p) => p.count));

  return (
    <KpiCardShell id="purpose" dragging={dragging} over={over}>
      {dragHandle}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className={KPI_CARD_LABEL}>{String(t('admin.kpi.purposeTitle'))}</h3>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className={`${KPI_VALUE_CLASS} text-slate-900`}>{purposeTotal}</span>
            <span className="text-[length:var(--text-11)] font-medium text-slate-500 sm:text-xs">{String(t('admin.kpi.last30Days'))}</span>
          </div>
        </div>
        <span className={`${KPI_ICON_WRAPPER_CLASS} bg-violet-50 text-violet-600 ring-violet-100`}>
          <Target className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
        </span>
      </div>
      <div
        className="mt-2 space-y-1 sm:space-y-1.5"
        role="list"
        aria-label={String(t('admin.a11y.purpose30d'))}
      >
        {purposeBreakdown.map((item) => (
          <div key={item.purpose} role="listitem" className="flex items-center gap-2">
            <span className="w-[4.5rem] shrink-0 truncate text-[length:var(--text-10)] font-medium leading-none text-slate-600 sm:w-[5rem] sm:text-[length:var(--text-11)]" title={item.label}>
              {item.label}
            </span>
            <div className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-slate-100 sm:h-2" aria-hidden="true">
              <div
                className="h-full rounded-full bg-[var(--color-chart-accent)]"
                style={{ width: `${Math.max(item.count > 0 ? 8 : 0, (item.count / purposeMax) * 100)}%` }}
              />
            </div>
            <span className="w-5 shrink-0 text-right text-[length:var(--text-10)] font-semibold tabular-nums text-slate-700 sm:text-[length:var(--text-11)]">
              {item.count}
            </span>
          </div>
        ))}
      </div>
      <p className={KPI_CARD_META}>{String(t('admin.kpi.last30DaysMeta'))}</p>
    </KpiCardShell>
  );
};
