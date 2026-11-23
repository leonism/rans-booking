import React from 'react';
import type { SystemConfig } from '@/src/types/booking';
import type { AdminTabId } from '@/src/components/admin/types';
import { KpiCardsSkeleton } from '@/src/components/admin/dashboard/kpi/KpiCardsSkeleton';
import { PurposeCard } from '@/src/components/admin/dashboard/kpi/PurposeCard';
import { StatusCard } from '@/src/components/admin/dashboard/kpi/StatusCard';
import { TrendCard } from '@/src/components/admin/dashboard/kpi/TrendCard';
import { UpcomingCard } from '@/src/components/admin/dashboard/kpi/UpcomingCard';
import { useKpiCardOrder } from '@/src/components/admin/dashboard/kpi/useKpiCardOrder';
import type {
  KpiCardId,
  PurposeBreakdownPoint,
  RegistrationTrendPoint,
  StatusBreakdown,
  UpcomingLoadPoint
} from '@/src/components/admin/dashboard/kpi/types';

export type {
  PurposeBreakdownPoint,
  RegistrationTrendPoint,
  StatusBreakdown,
  UpcomingLoadPoint
} from '@/src/components/admin/dashboard/kpi/types';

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
  const { order, draggingId, overId, dragHandle, handlePendingCardClick } = useKpiCardOrder(onShowPending);

  const gridClassName = 'grid grid-cols-2 gap-3 sm:gap-3 xl:grid-cols-4 xl:gap-4';

  if (isLoading) {
    return <KpiCardsSkeleton />;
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
    <div className={gridClassName}>
      {order.map(renderCard)}
    </div>
  );
};
