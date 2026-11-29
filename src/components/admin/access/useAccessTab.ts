import { useCallback, useEffect, useMemo, useState } from 'react';
import type { AccessApi, AdminUserPublic, RoleDefinition } from '@/src/types/rbac';
import { sessionCan } from '@/src/utils/rbac';
import type { AdminSession, AdminSessionUser, DataMode } from '@/src/types/booking';
import type { Notice } from '@/src/components/admin/access/accessTabUtils';
import { useAccessUsers } from '@/src/components/admin/access/useAccessUsers';
import { useAccessRoles } from '@/src/components/admin/access/useAccessRoles';

export interface UseAccessTabArgs {
  session: AdminSession | null;
  accessApi: AccessApi;
  isDemo: boolean;
  onProfileUpdated?: (user: AdminSessionUser) => void;
  dataMode?: DataMode | null;
  lastSyncedAt?: number | null;
  syncError?: string;
}

export function useAccessTab({ session, accessApi, isDemo, onProfileUpdated }: UseAccessTabArgs) {
  const [users, setUsers] = useState<AdminUserPublic[]>([]);
  const [roles, setRoles] = useState<RoleDefinition[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<Notice>(null);

  const canViewUsers = sessionCan(session, 'users.view');
  const canViewRoles = sessionCan(session, 'roles.view');

  const usersModel = useAccessUsers({ session, accessApi, users, setUsers, roles, setNotice, onProfileUpdated });
  const rolesModel = useAccessRoles({ session, accessApi, users, roles, setRoles, setNotice });

  const load = useCallback(async () => {
    if (isDemo) {
      setUsers([]);
      setRoles([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setNotice(null);
    try {
      const [nextUsers, nextRoles] = await Promise.all([
        canViewUsers ? accessApi.listUsers() : Promise.resolve([]),
        canViewRoles ? accessApi.listRoles() : Promise.resolve([])
      ]);
      setUsers(nextUsers);
      setRoles(nextRoles);
      usersModel.setUserForm((prev) => ({ ...prev, roleId: prev.roleId || nextRoles[0]?.id || '' }));
    } catch (error) {
      setNotice({ tone: 'error', message: error instanceof Error ? error.message : 'Gagal memuat data akses.' });
    } finally {
      setLoading(false);
    }
  }, [accessApi, canViewRoles, canViewUsers, isDemo, usersModel.setUserForm]);

  useEffect(() => {
    void load();
  }, [load]);

  const roleOptions = useMemo(() => roles.map((r) => ({ id: r.id, name: r.name })), [roles]);

  return {
    users, roles, loading, notice, setNotice,
    ...usersModel,
    ...rolesModel,
    // ensure shared/computed values use composer sources where appropriate
    canViewUsers,
    canViewRoles,
    load, roleOptions
  };
}

export type AccessTabModel = ReturnType<typeof useAccessTab>;
