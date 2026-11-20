import React, { useState } from 'react';
import { LayoutGrid, Rows2 } from 'lucide-react';
import type { SystemConfig } from '../../../types/booking';
import type { AdminTabId } from '../types';
import { KpiCardsSkeleton } from './kpi/KpiCardsSkeleton';
import { PurposeCard } from './kpi/PurposeCard';
import { StatusCard } from './kpi/StatusCard';
import { TrendCard } from './kpi/TrendCard';
import { UpcomingCard } from './kpi/UpcomingCard';
import { useKpiCardOrder } from './kpi/useKpiCardOrder';
import type {
  KpiCardId,
  PurposeBreakdownPoint,
  RegistrationTrendPoint,
  StatusBreakdown,
  UpcomingLoadPoint
} from './kpi/types';

export type {
  PurposeBreakdownPoint,
  RegistrationTrendPoint,
  StatusBreakdown,
  UpcomingLoadPoint
} from './kpi/types';

interface KpiCardsProps {
  config: SystemConfig;
  pendingCount: number;
  statusBreakdown: StatusBreakdown;
  purposeBreakdown: PurposeBreakdownPoint[];
  activeTab: AdminTabId;
  statusFilter: string;
  registrationTrend: RegistrationTrendPoint[];
  upcomingLoad: UpcomingLoadPoint[];
  onShowPending: () => void;
  isLoading?: boolean;
}

export const KpiCards: React.FC<KpiCardsProps> = ({
  config,
  pendingCount,
  statusBreakdown,
  purposeBreakdown,
  activeTab,
  statusFilter,
  registrationTrend,
  upcomingLoad,
  onShowPending,
  isLoading = false
}) => {
  const [mobileColumns, setMobileColumns] = useState<1 | 2>(2);
  const { order, draggingId, overId, dragHandle, handlePendingCardClick } = useKpiCardOrder(onShowPending);

  const gridClassName = `grid gap-3 sm:gap-3 lg:grid-cols-4 lg:gap-4 ${
    mobileColumns === 1 ? 'grid-cols-1' : 'grid-cols-2'
  }`;

  const layoutToggle = (
    <div className="flex items-center justify-end lg:hidden">
      <div
        role="group"
        aria-label="Tampilan kartu ringkasan"
        className="inline-flex items-center rounded-lg bg-slate-100 p-0.5 ring-1 ring-inset ring-slate-200/70"
      >
        <button
          type="button"
          aria-pressed={mobileColumns === 2}
          aria-label="Tampilkan 2 kolom"
          title="2 kolom"
          onClick={() => setMobileColumns(2)}
          className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary ${
            mobileColumns === 2
              ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/70'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <LayoutGrid className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-pressed={mobileColumns === 1}
          aria-label="Tampilkan 1 kolom"
          title="1 kolom"
          onClick={() => setMobileColumns(1)}
          className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary ${
            mobileColumns === 1
              ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/70'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <Rows2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="space-y-2">
        {layoutToggle}
        <KpiCardsSkeleton mobileColumns={mobileColumns} />
      </div>
    );
  }

  const renderCard = (id: KpiCardId) => {
    const dragging = draggingId === id;
    const over = overId === id && !!draggingId && draggingId !== id;

    switch (id) {
      case 'status':
        return (
          <StatusCard
            key={id}
            pendingCount={pendingCount}
            statusBreakdown={statusBreakdown}
            activeTab={activeTab}
            statusFilter={statusFilter}
            dragging={dragging}
            over={over}
            dragHandle={dragHandle(id)}
            onClick={handlePendingCardClick}
          />
        );
      case 'upcoming':
        return (
          <UpcomingCard
            key={id}
            upcomingLoad={upcomingLoad}
            maxVisitorsPerDay={config.maxVisitorsPerDay}
            dragging={dragging}
            over={over}
            dragHandle={dragHandle(id)}
          />
        );
      case 'purpose':
        return (
          <PurposeCard
            key={id}
            purposeBreakdown={purposeBreakdown}
            dragging={dragging}
            over={over}
            dragHandle={dragHandle(id)}
          />
        );
      case 'trend':
        return (
          <TrendCard
            key={id}
            registrationTrend={registrationTrend}
            dragging={dragging}
            over={over}
            dragHandle={dragHandle(id)}
          />
        );
    }
  };

  return (
    <div className="space-y-2">
      {layoutToggle}
      <div className={gridClassName}>
        {order.map(renderCard)}
      </div>
    </div>
  );
};
