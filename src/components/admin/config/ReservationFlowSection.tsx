import React from 'react';
import type { SystemConfig } from '@/src/types/booking';
import { ApprovalFlowCard } from '@/src/components/admin/config/quota/ApprovalFlowCard';
import { CompletionModeCard } from '@/src/components/admin/config/quota/CompletionModeCard';
import { useI18n } from '@/src/i18n/LanguageContext';

interface ReservationFlowSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

export const ReservationFlowSection: React.FC<ReservationFlowSectionProps> = ({
  localConfig,
  setLocalConfig
}) => {
  const { t } = useI18n();
  return (
  <div className="space-y-4 sm:space-y-5">
    <ApprovalFlowCard localConfig={localConfig} setLocalConfig={setLocalConfig} />
    <CompletionModeCard localConfig={localConfig} setLocalConfig={setLocalConfig} />
  </div>
  );
};
