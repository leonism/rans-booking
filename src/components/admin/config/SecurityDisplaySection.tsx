import React from 'react';
import type { SystemConfig } from '@/src/types/booking';
import { FormatSection } from '@/src/components/admin/config/FormatSection';
import { ProfileContactSection } from '@/src/components/admin/config/ProfileContactSection';
import { SecuritySettingsSection } from '@/src/components/admin/config/SecuritySettingsSection';
import { useI18n } from '@/src/i18n/LanguageContext';

interface SecurityDisplaySectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

export const SecurityDisplaySection: React.FC<SecurityDisplaySectionProps> = ({
  localConfig,
  setLocalConfig
}) => {
  const { t } = useI18n();
  return (
  <div className="space-y-4 sm:space-y-5">
    <SecuritySettingsSection localConfig={localConfig} setLocalConfig={setLocalConfig} />
    <ProfileContactSection localConfig={localConfig} setLocalConfig={setLocalConfig} defaultOpen={false} />
    <FormatSection localConfig={localConfig} setLocalConfig={setLocalConfig} />
  </div>
  );
};
