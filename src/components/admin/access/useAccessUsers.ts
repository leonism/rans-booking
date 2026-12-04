import { useState } from 'react';
import type { AccessApi, AdminUserPublic, RoleDefinition } from '@/src/types/rbac';
import { canMutateSuperAdmin, sessionCan } from '@/src/utils/rbac';
import type { AdminSession, AdminSessionUser } from '@/src/types/booking';
import type { Notice } from '@/src/components/admin/access/accessTabUtils';

interface Args {
  session: AdminSession | null;
  accessApi: AccessApi;
  users: AdminUserPublic[];
  setUsers: React.Dispatch<React.SetStateAction<AdminUserPublic[]>>;
  roles: RoleDefinition[];
  setNotice: React.Dispatch<React.SetStateAction<Notice>>;
  onProfileUpdated?: (user: AdminSessionUser) => void;
}

export function useAccessUsers({ session, accessApi, users, setUsers, roles, setNotice, onProfileUpdated }: Args) {
  const canViewUsers = sessionCan(session, 'users.view');
  const canCreateUsers = sessionCan(session, 'users.create');
  const canEditUsers = sessionCan(session, 'users.edit');
  const canSuspendUsers = sessionCan(session, 'users.suspend');
  const canDeleteUsers = sessionCan(session, 'users.delete');
  const canAssignRoles = sessionCan(session, 'users.assign_roles');
  const canManageSessions = sessionCan(session, 'system.manage_sessions');

  const [userForm, setUserForm] = useState({
    email: '',
    displayName: '',
    username: '',
    roleId: '',
    status: 'active' as 'active' | 'suspended'
  });
  const [savingUser, setSavingUser] = useState(false);
  const [editingProfileId, setEditingProfileId] = useState<string | null>(null);
  const [profileDraft, setProfileDraft] = useState({ displayName: '', username: '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminUserPublic | null>(null);
  const [suspendTarget, setSuspendTarget] = useState<AdminUserPublic | null>(null);
  const [revokeTarget, setRevokeTarget] = useState<AdminUserPublic | null>(null);

  const resetUserForm = () => setUserForm({ email: '', displayName: '', username: '', roleId: roles[0]?.id || '', status: 'active' });

  const handleCreateUser = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!canCreateUsers) return;
    setSavingUser(true);
    setNotice(null);
    try {
      const created = await accessApi.createUser(userForm);
      setUsers((prev) => [...prev, created]);
      setUserForm({ email: '', displayName: '', username: '', roleId: roles[0]?.id || '', status: 'active' });
      setNotice({ tone: 'success', message: `Akun ${created.email} berhasil ditambahkan. Email notifikasi telah dikirim.` });
    } catch (error) {
      setNotice({ tone: 'error', message: error instanceof Error ? error.message : 'Gagal menambah akun.' });
    } finally {
      setSavingUser(false);
    }
  };

  const handleUpdateUser = async (user: AdminUserPublic, patch: Partial<AdminUserPublic>) => {
    const guard = canMutateSuperAdmin({ users, targetId: user.id, nextRoleId: patch.roleId, nextStatus: patch.status });
    if (!guard.ok) { setNotice({ tone: 'error', message: guard.reason }); return; }
    setNotice(null);
    try {
      const updated = await accessApi.updateUser(user.id, {
        displayName: patch.displayName ?? user.displayName,
        username: patch.username ?? user.username,
        roleId: patch.roleId ?? user.roleId,
        status: patch.status ?? user.status
      });
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      setNotice({ tone: 'success', message: `Akun ${updated.email} diperbarui.` });
    } catch (error) {
      setNotice({ tone: 'error', message: error instanceof Error ? error.message : 'Gagal memperbarui akun.' });
    }
  };

  const startEditOwnProfile = (user: AdminUserPublic) => {
    setNotice(null);
    setEditingProfileId(user.id);
    setProfileDraft({ displayName: user.displayName || '', username: user.username || '' });
  };

  const cancelEditOwnProfile = () => {
    setEditingProfileId(null);
    setProfileDraft({ displayName: '', username: '' });
  };

  const handleSaveOwnProfile = async (user: AdminUserPublic) => {
    const displayName = profileDraft.displayName.trim();
    const username = profileDraft.username.trim();
    if (!displayName) { setNotice({ tone: 'error', message: 'Nama tampilan wajib diisi.' }); return; }
    if (!username) { setNotice({ tone: 'error', message: 'Username wajib diisi.' }); return; }
    if (username.length < 3 || username.length > 32 || !/^[A-Za-z0-9._-]+$/.test(username)) {
      setNotice({ tone: 'error', message: 'Username harus 3-32 karakter dan hanya boleh berisi huruf, angka, titik (.), underscore (_), atau strip (-), tanpa spasi.' });
      return;
    }
    setSavingProfile(true);
    setNotice(null);
    try {
      const updated = await accessApi.updateUser(user.id, { displayName, username });
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? { ...u, ...updated } : u)));
      if (session?.user?.id === updated.id) {
        onProfileUpdated?.({
          id: updated.id, email: updated.email, displayName: updated.displayName, username: updated.username,
          roleId: updated.roleId, roleName: updated.roleName || session.user?.roleName || '', status: updated.status,
          permissions: Array.isArray(updated.permissions) ? updated.permissions : (session.user?.permissions || [])
        });
      }
      setEditingProfileId(null);
      setNotice({ tone: 'success', message: 'Profil Anda berhasil diperbarui.' });
    } catch (error) {
      setNotice({ tone: 'error', message: error instanceof Error ? error.message : 'Gagal memperbarui profil.' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    const guard = canMutateSuperAdmin({ users, targetId: target.id, nextStatus: 'suspended' });
    if (!guard.ok) { setNotice({ tone: 'error', message: guard.reason }); setDeleteTarget(null); return; }
    try {
      await accessApi.deleteUser(target.id);
      setUsers((prev) => prev.filter((u) => u.id !== target.id));
      setNotice({
        tone: 'success', message: `Akun ${target.email} dihapus.`, undoLabel: 'Urungkan',
        onUndo: async () => {
          try {
            const recreated = await accessApi.createUser({ email: target.email, displayName: target.displayName || target.email, username: target.username, roleId: target.roleId, status: target.status });
            setUsers((prev) => [...prev, recreated]);
            setNotice({ tone: 'success', message: `Akun ${recreated.email} dipulihkan (ID baru).` });
          } catch (error) {
            setNotice({ tone: 'error', message: error instanceof Error ? error.message : 'Gagal mengurungkan penghapusan akun.' });
          }
        }
      });
    } catch (error) {
      setNotice({ tone: 'error', message: error instanceof Error ? error.message : 'Gagal menghapus akun.' });
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleConfirmSuspend = async () => {
    if (!suspendTarget) return;
    const target = suspendTarget;
    const guard = canMutateSuperAdmin({ users, targetId: target.id, nextStatus: 'suspended' });
    if (!guard.ok) { setNotice({ tone: 'error', message: guard.reason }); setSuspendTarget(null); return; }
    try {
      const updated = await accessApi.updateUser(target.id, { displayName: target.displayName, username: target.username, roleId: target.roleId, status: 'suspended' });
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      setNotice({
        tone: 'success', message: `Akun ${updated.email} dinonaktifkan.`, undoLabel: 'Urungkan',
        onUndo: async () => {
          try {
            const restored = await accessApi.updateUser(target.id, { displayName: target.displayName, username: target.username, roleId: target.roleId, status: 'active' });
            setUsers((prev) => prev.map((u) => (u.id === restored.id ? restored : u)));
            setNotice({ tone: 'success', message: `Akun ${restored.email} diaktifkan kembali.` });
          } catch (error) {
            setNotice({ tone: 'error', message: error instanceof Error ? error.message : 'Gagal mengurungkan perubahan.' });
          }
        }
      });
    } catch (error) {
      setNotice({ tone: 'error', message: error instanceof Error ? error.message : 'Gagal menonaktifkan akun.' });
    } finally {
      setSuspendTarget(null);
    }
  };

  const handleConfirmRevokeSessions = async () => {
    if (!revokeTarget) return;
    const target = revokeTarget;
    try {
      const revoked = await accessApi.revokeSessions(target.id);
      setNotice({ tone: 'success', message: `${revoked} sesi dicabut untuk ${target.email}.` });
    } catch (error) {
      setNotice({ tone: 'error', message: error instanceof Error ? error.message : 'Gagal mencabut sesi.' });
    } finally {
      setRevokeTarget(null);
    }
  };

  return {
    canViewUsers, canCreateUsers, canEditUsers, canSuspendUsers, canDeleteUsers, canAssignRoles, canManageSessions,
    userForm, setUserForm, resetUserForm, savingUser, editingProfileId, profileDraft, setProfileDraft, savingProfile,
    deleteTarget, setDeleteTarget, suspendTarget, setSuspendTarget, revokeTarget, setRevokeTarget,
    handleCreateUser, handleUpdateUser, startEditOwnProfile, cancelEditOwnProfile, handleSaveOwnProfile,
    handleDeleteUser, handleConfirmSuspend, handleConfirmRevokeSessions
  };
}
