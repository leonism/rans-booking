import React from 'react';
import type { AdminSession } from '@/src/types/booking';
import type { AccessTabModel } from '@/src/components/admin/access/useAccessTab';
import { AccessUserCreateForm } from '@/src/components/admin/access/AccessUserCreateForm';
import { AccessUsersMobileCards } from '@/src/components/admin/access/AccessUsersMobileCards';
import { AccessUsersDesktopTable } from '@/src/components/admin/access/AccessUsersDesktopTable';

interface AccessUsersSectionProps {
  session: AdminSession | null;
  model: AccessTabModel;
}

export const AccessUsersSection: React.FC<AccessUsersSectionProps> = ({ session, model }) => {

  return (
    <div className="space-y-4">
      <AccessUserCreateForm session={session} model={model} />
      <AccessUsersMobileCards session={session} model={model} />
      <AccessUsersDesktopTable session={session} model={model} />
    </div>
  );
};
