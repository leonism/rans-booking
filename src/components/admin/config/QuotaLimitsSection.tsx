import React from 'react';
import type { OperationPolicies, SystemConfig } from '@/src/types/booking';
import { normalizeOperationPolicies } from '@/src/data/mockDatabase';
import { BookingCodeCard } from '@/src/components/admin/config/quota/BookingCodeCard';
import { QuotaLimitsCard } from '@/src/components/admin/config/quota/QuotaLimitsCard';

interface QuotaLimitsSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

export const QuotaLimitsSection: React.FC<QuotaLimitsSectionProps> = ({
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
