import React from 'react';
import type { OperationPolicies, SystemConfig } from '../../../types/booking';
import { normalizeOperationPolicies } from '../../../data/mockDatabase';
import { BlockedDatesSection } from './BlockedDatesSection';
import { RecurringBlockedDatesSection } from './RecurringBlockedDatesSection';
import { TimeSlotBlockersSection } from './TimeSlotBlockersSection';
import { BlockedSlotPolicyCard } from './availability/BlockedSlotPolicyCard';
import { OperatingDaysCard } from './availability/OperatingDaysCard';
import { OperatingHoursCard } from './availability/OperatingHoursCard';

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
      <RecurringBlockedDatesSection localConfig={localConfig} setLocalConfig={setLocalConfig} defaultOpen={false} />
      <BlockedDatesSection
        localConfig={localConfig}
        setLocalConfig={setLocalConfig}
        onUpdateConfig={onUpdateConfig}
        defaultOpen={false}
      />
    </div>
  );
};
