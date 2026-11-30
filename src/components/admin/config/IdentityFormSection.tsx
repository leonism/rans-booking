import React from 'react';
import type { SystemConfig } from '@/src/types/booking';
import { VisitPurposesSection } from '@/src/components/admin/config/VisitPurposesSection';
import { VisitorFormPolicySection } from '@/src/components/admin/config/VisitorFormPolicySection';

interface IdentityFormSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

export const IdentityFormSection: React.FC<IdentityFormSectionProps> = ({
  localConfig,
  setLocalConfig
}) => {
  return (
    <div className="space-y-4 sm:space-y-5">
      <VisitPurposesSection localConfig={localConfig} setLocalConfig={setLocalConfig} defaultOpen />
      <VisitorFormPolicySection localConfig={localConfig} setLocalConfig={setLocalConfig} defaultOpen={false} />
    </div>
  );
};
