import { useState } from 'react';
import type { AccessApi, AdminUserPublic, PermissionId, RoleDefinition } from '@/src/types/rbac';
import { canDeleteRole, sessionCan } from '@/src/utils/rbac';
import type { AdminSession } from '@/src/types/booking';
import type { Notice } from '@/src/components/admin/access/accessTabUtils';

interface Args {
  session: AdminSession | null;
  accessApi: AccessApi;
  users: AdminUserPublic[];
  roles: RoleDefinition[];
  setRoles: React.Dispatch<React.SetStateAction<RoleDefinition[]>>;
  setNotice: React.Dispatch<React.SetStateAction<Notice>>;
}

export function useAccessRoles({ session, accessApi, users, roles, setRoles, setNotice }: Args) {
  const canViewRoles = sessionCan(session, 'roles.view');
  const canCreateRoles = sessionCan(session, 'roles.create');
  const canEditRoles = sessionCan(session, 'roles.edit');
  const canDeleteRoles = sessionCan(session, 'roles.delete');
  const canAssignPermissions = sessionCan(session, 'roles.assign_permissions');

  const [roleDeleteTarget, setRoleDeleteTarget] = useState<RoleDefinition | null>(null);
  const [roleForm, setRoleForm] = useState<{ id?: string; name: string; description: string; permissions: PermissionId[] }>({
    name: '', description: '', permissions: []
  });
  const [savingRole, setSavingRole] = useState(false);
  const [roleError, setRoleError] = useState('');
  const [roleFormActive, setRoleFormActive] = useState(false);

  const startEditRole = (role: RoleDefinition) => {
    setRoleError('');
    setRoleFormActive(true);
    setRoleForm({ id: role.id, name: role.name, description: role.description || '', permissions: [...role.permissions] });
  };

  const startNewRole = () => {
    setRoleError('');
    setRoleFormActive(true);
    setRoleForm({ name: '', description: '', permissions: [] });
  };

  const resetRoleForm = () => {
    setRoleError('');
    setRoleFormActive(false);
    setRoleForm({ name: '', description: '', permissions: [] });
  };

  const toggleRolePermission = (permission: PermissionId) => {
    setRoleForm((prev) => {
      const has = prev.permissions.includes(permission);
      return { ...prev, permissions: has ? prev.permissions.filter((p) => p !== permission) : [...prev.permissions, permission] };
    });
  };

  const handleSaveRole = async (event: React.FormEvent) => {
    event.preventDefault();
    if (roleForm.id ? !canEditRoles : !canCreateRoles) return;
    const name = roleForm.name.trim();
    if (!name) {
      setRoleError('Nama role wajib diisi.');
      return;
    }
    if (roles.some((r) => r.id !== roleForm.id && r.name.trim().toLowerCase() === name.toLowerCase())) {
      setRoleError('Nama role sudah dipakai.');
      return;
    }
    setRoleError('');
    setSavingRole(true);
    setNotice(null);
    try {
      const saved = await accessApi.upsertRole({ id: roleForm.id, name, description: roleForm.description.trim(), permissions: roleForm.permissions });
      setRoles((prev) => {
        const idx = prev.findIndex((r) => r.id === saved.id);
        if (idx === -1) return [...prev, saved];
        const next = [...prev]; next[idx] = saved; return next;
      });
      resetRoleForm();
      setNotice({ tone: 'success', message: `Role ${saved.name} disimpan.` });
    } catch (error) {
      setNotice({ tone: 'error', message: error instanceof Error ? error.message : 'Gagal menyimpan role.' });
    } finally {
      setSavingRole(false);
    }
  };

  const handleDeleteRole = async () => {
    if (!roleDeleteTarget) return;
    const target = roleDeleteTarget;
    const guard = canDeleteRole(target, users);
    if (!guard.ok) { setNotice({ tone: 'error', message: guard.reason }); setRoleDeleteTarget(null); return; }
    try {
      await accessApi.deleteRole(target.id);
      setRoles((prev) => prev.filter((r) => r.id !== target.id));
      if (roleForm.id === target.id) resetRoleForm();
      setNotice({
        tone: 'success', message: `Role ${target.name} dihapus.`, undoLabel: 'Urungkan',
        onUndo: async () => {
          try {
            const recreated = await accessApi.upsertRole({ name: target.name, description: target.description, permissions: target.permissions });
            setRoles((prev) => [...prev, recreated]);
            setNotice({ tone: 'success', message: `Role ${recreated.name} dipulihkan.` });
          } catch (error) {
            setNotice({ tone: 'error', message: error instanceof Error ? error.message : 'Gagal mengurungkan penghapusan role.' });
          }
        }
      });
    } catch (error) {
      setNotice({ tone: 'error', message: error instanceof Error ? error.message : 'Gagal menghapus role.' });
    } finally {
      setRoleDeleteTarget(null);
    }
  };

  return {
    canViewRoles, canCreateRoles, canEditRoles, canDeleteRoles, canAssignPermissions,
    roleDeleteTarget, setRoleDeleteTarget, roleForm, setRoleForm, savingRole, roleError, setRoleError, roleFormActive,
    startEditRole, startNewRole, resetRoleForm, toggleRolePermission, handleSaveRole, handleDeleteRole
  };
}
