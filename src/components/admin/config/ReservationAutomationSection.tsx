import React from 'react';
import type { SystemConfig } from '@/src/types/booking';
import { AutoApproveConditionsCard } from '@/src/components/admin/config/quota/AutoApproveConditionsCard';
import { PublicSelfServiceCard } from '@/src/components/admin/config/quota/PublicSelfServiceCard';
import { StatusTransitionRulesCard } from '@/src/components/admin/config/quota/StatusTransitionRulesCard';

interface ReservationAutomationSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

export const ReservationAutomationSection: React.FC<ReservationAutomationSectionProps> = ({
  localConfig,
  setLocalConfig,
}) => {
  return (
    <div className="space-y-4 sm:space-y-5">
      <PublicSelfServiceCard localConfig={localConfig} setLocalConfig={setLocalConfig} />
      <StatusTransitionRulesCard localConfig={localConfig} setLocalConfig={setLocalConfig} />
      <AutoApproveConditionsCard localConfig={localConfig} setLocalConfig={setLocalConfig} />
    </div>
  );
};
