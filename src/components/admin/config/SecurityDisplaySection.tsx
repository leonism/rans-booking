import React from 'react';
import type { SystemConfig } from '@/src/types/booking';
import { FormatSection } from '@/src/components/admin/config/FormatSection';
import { SecuritySettingsSection } from '@/src/components/admin/config/SecuritySettingsSection';

interface SecurityDisplaySectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

export const SecurityDisplaySection: React.FC<SecurityDisplaySectionProps> = ({
  localConfig,
  setLocalConfig
}) => (
  <div className="space-y-4 sm:space-y-5">
    <SecuritySettingsSection localConfig={localConfig} setLocalConfig={setLocalConfig} />
    <FormatSection localConfig={localConfig} setLocalConfig={setLocalConfig} />
  </div>
);
