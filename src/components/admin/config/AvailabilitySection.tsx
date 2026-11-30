import React from 'react';
import type { OperationPolicies, SystemConfig } from '@/src/types/booking';
import { normalizeOperationPolicies } from '@/src/data/mockDatabase';
import { DateBlocksSection } from '@/src/components/admin/config/DateBlocksSection';
import { RecurringBlockedDatesSection } from '@/src/components/admin/config/RecurringBlockedDatesSection';
import { SpecialEventDaysSection } from '@/src/components/admin/config/SpecialEventDaysSection';
import { TimeSlotBlockersSection } from '@/src/components/admin/config/TimeSlotBlockersSection';
import { BlockedSlotPolicyCard } from '@/src/components/admin/config/availability/BlockedSlotPolicyCard';
import { OperatingDaysCard } from '@/src/components/admin/config/availability/OperatingDaysCard';
import { OperatingHoursCard } from '@/src/components/admin/config/availability/OperatingHoursCard';

interface AvailabilitySectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<SystemConfig | null>;
}

/**
 * Availability subtab. Composes the focused cards and keeps the normalized
 * operation-policy helper shared by the blocked-slot policy card.
 */
export const AvailabilitySection: React.FC<AvailabilitySectionProps> = ({
  localConfig,
  setLocalConfig,
  onUpdateConfig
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
      <OperatingHoursCard localConfig={localConfig} setLocalConfig={setLocalConfig} />
      <OperatingDaysCard localConfig={localConfig} setLocalConfig={setLocalConfig} />
      <TimeSlotBlockersSection localConfig={localConfig} setLocalConfig={setLocalConfig} defaultOpen={false} />
      <BlockedSlotPolicyCard policies={policies} updatePolicies={updatePolicies} />
      <DateBlocksSection
        localConfig={localConfig}
        setLocalConfig={setLocalConfig}
        onUpdateConfig={onUpdateConfig}
        defaultOpen={false}
      />
      <SpecialEventDaysSection localConfig={localConfig} setLocalConfig={setLocalConfig} defaultOpen={false} />
      <RecurringBlockedDatesSection localConfig={localConfig} setLocalConfig={setLocalConfig} defaultOpen={false} />
    </div>
  );
};
