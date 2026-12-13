import React from 'react';
import type { OperationPolicies, SystemConfig } from '@/src/types/booking';
import { normalizeOperationPolicies } from '@/src/data/mockDatabase';
import { DateBlocksSection } from '@/src/components/admin/config/DateBlocksSection';
import { RecurringBlockedDatesSection } from '@/src/components/admin/config/RecurringBlockedDatesSection';
import { BlockedSlotPolicyCard } from '@/src/components/admin/config/availability/BlockedSlotPolicyCard';

interface BlockedDatesSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<SystemConfig | null>;
}

export const BlockedDatesSection: React.FC<BlockedDatesSectionProps> = ({
  localConfig,
  setLocalConfig,
  onUpdateConfig,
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
          blockedSlotOverride: { ...current.blockedSlotOverride, ...(patch.blockedSlotOverride || {}) },
          leadTimeOverride: { ...current.leadTimeOverride, ...(patch.leadTimeOverride || {}) },
          slotCapacityOverride: { ...current.slotCapacityOverride, ...(patch.slotCapacityOverride || {}) },
          dailyCapacityOverride: { ...current.dailyCapacityOverride, ...(patch.dailyCapacityOverride || {}) },
        },
      };
    });
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <DateBlocksSection
        localConfig={localConfig}
        setLocalConfig={setLocalConfig}
        onUpdateConfig={onUpdateConfig}
        defaultOpen
      />
      <RecurringBlockedDatesSection localConfig={localConfig} setLocalConfig={setLocalConfig} defaultOpen={false} />
      <BlockedSlotPolicyCard policies={policies} updatePolicies={updatePolicies} />
    </div>
  );
};
