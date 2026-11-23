import React from 'react';
import type { OperationPolicies, SystemConfig } from '@/src/types/booking';
import { normalizeOperationPolicies } from '@/src/data/mockDatabase';
import { ApprovalFlowCard } from '@/src/components/admin/config/quota/ApprovalFlowCard';
import { ApprovalWorkflowCard } from '@/src/components/admin/config/quota/ApprovalWorkflowCard';
import { BookingCodeCard } from '@/src/components/admin/config/quota/BookingCodeCard';
import { CompletionModeCard } from '@/src/components/admin/config/quota/CompletionModeCard';
import { QuotaLimitsCard } from '@/src/components/admin/config/quota/QuotaLimitsCard';

interface ReservationQuotaSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

/**
 * Reservation & quota subtab. Each collapsible card owns its own controls;
 * this shell only keeps the normalized operation-policy helper in sync.
 */
export const ReservationQuotaSection: React.FC<ReservationQuotaSectionProps> = ({
  localConfig,
  setLocalConfig
}) => {
  const policies = normalizeOperationPolicies(localConfig.operationPolicies);

  const updatePolicies = (patch: Partial<OperationPolicies>) => {
    setLocalConfig((prev) => {
      const current = normalizeOperationPolicies(prev.operationPolicies);
      return {
        ...prev,
        operationPolicies: {
          ...current,
          ...patch,
          blockedSlotOverride: {
            ...current.blockedSlotOverride,
            ...(patch.blockedSlotOverride || {})
          },
          leadTimeOverride: {
            ...current.leadTimeOverride,
            ...(patch.leadTimeOverride || {})
          },
          slotCapacityOverride: {
            ...current.slotCapacityOverride,
            ...(patch.slotCapacityOverride || {})
          },
          dailyCapacityOverride: {
            ...current.dailyCapacityOverride,
            ...(patch.dailyCapacityOverride || {})
          }
        }
      };
    });
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <ApprovalFlowCard localConfig={localConfig} setLocalConfig={setLocalConfig} />
      <ApprovalWorkflowCard localConfig={localConfig} setLocalConfig={setLocalConfig} />
      <CompletionModeCard localConfig={localConfig} setLocalConfig={setLocalConfig} />
      <QuotaLimitsCard
        localConfig={localConfig}
        setLocalConfig={setLocalConfig}
        policies={policies}
        updatePolicies={updatePolicies}
      />
      <BookingCodeCard localConfig={localConfig} setLocalConfig={setLocalConfig} />
    </div>
  );
};
