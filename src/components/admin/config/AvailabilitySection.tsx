import React from 'react';
import type { SystemConfig } from '@/src/types/booking';
import { TimeSlotBlockersSection } from '@/src/components/admin/config/TimeSlotBlockersSection';
import { OperatingDaysCard } from '@/src/components/admin/config/availability/OperatingDaysCard';
import { OperatingHoursCard } from '@/src/components/admin/config/availability/OperatingHoursCard';

interface AvailabilitySectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<SystemConfig | null>;
}

/**
 * Availability subtab. Composes schedule cards (hours, days, slot blockers).
 */
export const AvailabilitySection: React.FC<AvailabilitySectionProps> = ({
  localConfig,
  setLocalConfig,
  onUpdateConfig: _onUpdateConfig
}) => {

  return (
    <div className="space-y-4 sm:space-y-5">
      <OperatingHoursCard localConfig={localConfig} setLocalConfig={setLocalConfig} />
      <OperatingDaysCard localConfig={localConfig} setLocalConfig={setLocalConfig} />
      <TimeSlotBlockersSection localConfig={localConfig} setLocalConfig={setLocalConfig} defaultOpen={false} />
    </div>
  );
};
