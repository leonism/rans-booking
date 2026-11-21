import React from 'react';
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
  const { order, draggingId, overId, dragHandle, handlePendingCardClick } = useKpiCardOrder(onShowPending);

  if (isLoading) return <KpiCardsSkeleton />;
=======
  const gridClassName = 'grid grid-cols-1 gap-3 sm:gap-3 lg:grid-cols-4 lg:gap-4';

  if (isLoading) {
    return <KpiCardsSkeleton />;
  }
>>>>>>> dev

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
<<<<<<< HEAD
    <div className="grid grid-cols-2 gap-3 sm:gap-3 lg:grid-cols-4 lg:gap-4">
=======
    <div className={gridClassName}>
>>>>>>> dev
      {order.map(renderCard)}
    </div>
  );
};
