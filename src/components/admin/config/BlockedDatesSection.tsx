import React from 'react';
import type { SystemConfig } from '@/src/types/booking';
import { DateBlocksSection } from '@/src/components/admin/config/DateBlocksSection';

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

  return (
    <div className="space-y-4 sm:space-y-5">
      <DateBlocksSection
        localConfig={localConfig}
        setLocalConfig={setLocalConfig}
        onUpdateConfig={onUpdateConfig}
        defaultOpen
      />
    </div>
  );
};
