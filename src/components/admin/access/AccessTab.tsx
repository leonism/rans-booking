import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Clock, Info, Plus, RefreshCw, Shield, Trash2, UserX, Users } from 'lucide-react';
import type { AccessApi, AdminUserPublic, PermissionId, RoleDefinition } from '@/src/types/rbac';
import { PERMISSION_CATALOG } from '@/src/data/rbac';
import { canDeleteRole, canMutateSuperAdmin, sessionCan } from '@/src/utils/rbac';
import type { AdminSession, AdminSessionUser, DataMode } from '@/src/types/booking';
import { Button } from '@/src/components/ui/button';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { ConfirmDialog } from '@/src/components/admin/shared/ConfirmDialog';
import { Skeleton } from '@/src/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';

interface AccessTabProps {
  session: AdminSession | null;
  accessApi: AccessApi;
  isDemo: boolean;
  onProfileUpdated?: (user: AdminSessionUser) => void;
  dataMode?: DataMode | null;
  lastSyncedAt?: number | null;
  syncError?: string;
}

function formatDate(value?: string): string {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
}

function getInitials(name?: string, email?: string): string {
  const source = String(name || '').trim() || String(email || '').trim();
  if (!source) return '?';
  const parts = source.split(/[\s._@-]+/).filter(Boolean);
  const initials = parts.slice(0, 2).map((p) => p[0]?.toUpperCase() || '').join('');
  return initials || source.slice(0, 2).toUpperCase();
}

function groupPermissions(): Array<{ group: string; items: typeof PERMISSION_CATALOG }> {
  const map = new Map<string, typeof PERMISSION_CATALOG>();
  for (const p of PERMISSION_CATALOG) {
    const list = map.get(p.group) || [];
    list.push(p);
    map.set(p.group, list);
  }
  return Array.from(map.entries()).map(([group, items]) => ({ group, items }));
}

const PERMISSION_GROUPS = groupPermissions();

type Notice = { tone: 'success' | 'error'; message: string; undoLabel?: string; onUndo?: () => void | Promise<void> } | null;

const DATA_MODE_LABEL: Record<DataMode, string> = {
  webhook: 'Google Sheets / Apps Script',
  api: 'Server lokal',
  local: 'Mode lokal (browser)'
};

function getConnectionHealth(dataMode: DataMode | null | undefined, lastSyncedAt: number | null | undefined, syncError?: string): 'good' | 'warning' | 'bad' | null {
  if (dataMode !== 'webhook') return null;
  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
  const message = String(syncError || '').toLowerCase();
  const disconnectedPattern = /\b(timeout|timed out|melebihi batas waktu|gagal terhubung|tidak dapat terhubung|tidak dapat memuat data terbaru|tidak dapat dihubungi|network|offline|failed to fetch|load failed|fetch failed|econn|enotfound|etimedout|cors)\b/i;
  if (isOffline || disconnectedPattern.test(message)) return 'bad';
  if (message.trim()) return 'warning';
  if (!lastSyncedAt) return 'warning';
  return 'good';
}

const HEALTH_CLASS = {
  good: { outer: 'bg-emerald-500/30', inner: 'bg-emerald-500', label: 'Koneksi stabil' },
  warning: { outer: 'bg-amber-500/30', inner: 'bg-amber-500', label: 'Ada kendala koneksi' },
  bad: { outer: 'bg-red-500/30', inner: 'bg-red-500', label: 'Koneksi terputus' }
} as const;

export const AccessTab: React.FC<AccessTabProps> = ({ session, accessApi, isDemo, onProfileUpdated, dataMode = null, lastSyncedAt = null, syncError }) => {
  const [users, setUsers] = useState<AdminUserPublic[]>([]);
  const [roles, setRoles] = useState<RoleDefinition[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<Notice>(null);

  const canViewUsers = sessionCan(session, 'users.view');
  const canCreateUsers = sessionCan(session, 'users.create');
  const canEditUsers = sessionCan(session, 'users.edit');
  const canSuspendUsers = sessionCan(session, 'users.suspend');
  const canDeleteUsers = sessionCan(session, 'users.delete');
  const canAssignRoles = sessionCan(session, 'users.assign_roles');
  const canViewRoles = sessionCan(session, 'roles.view');
  const canCreateRoles = sessionCan(session, 'roles.create');
  const canEditRoles = sessionCan(session, 'roles.edit');
  const canDeleteRoles = sessionCan(session, 'roles.delete');
  const canAssignPermissions = sessionCan(session, 'roles.assign_permissions');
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
  const [roleDeleteTarget, setRoleDeleteTarget] = useState<RoleDefinition | null>(null);

  const [roleForm, setRoleForm] = useState<{ id?: string; name: string; description: string; permissions: PermissionId[] }>({
    name: '',
    description: '',
    permissions: []
  });
  const [savingRole, setSavingRole] = useState(false);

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
      setUserForm((prev) => ({ ...prev, roleId: prev.roleId || nextRoles[0]?.id || '' }));
    } catch (error) {
      setNotice({ tone: 'error', message: error instanceof Error ? error.message : 'Gagal memuat data akses.' });
    } finally {
      setLoading(false);
    }
  }, [accessApi, canViewRoles, canViewUsers, isDemo]);

  useEffect(() => {
    void load();
  }, [load]);

  const roleOptions = useMemo(() => roles.map((r) => ({ id: r.id, name: r.name })), [roles]);

  const handleCreateUser = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!canCreateUsers) return;
    setSavingUser(true);
    setNotice(null);
    try {
      const created = await accessApi.createUser(userForm);
      setUsers((prev) => [...prev, created]);
      setUserForm({ email: '', displayName: '', username: '', roleId: roles[0]?.id || '', status: 'active' });
      setNotice({ tone: 'success', message: `Akun ${created.email} berhasil ditambahkan.` });
    } catch (error) {
      setNotice({ tone: 'error', message: error instanceof Error ? error.message : 'Gagal menambah akun.' });
    } finally {
      setSavingUser(false);
    }
  };

  const handleUpdateUser = async (user: AdminUserPublic, patch: Partial<AdminUserPublic>) => {
    const guard = canMutateSuperAdmin({
      users,
      targetId: user.id,
      nextRoleId: patch.roleId,
      nextStatus: patch.status
    });
    if (!guard.ok) {
      setNotice({ tone: 'error', message: guard.reason });
      return;
    }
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
    setProfileDraft({
      displayName: user.displayName || '',
      username: user.username || ''
    });
  };

  const cancelEditOwnProfile = () => {
    setEditingProfileId(null);
    setProfileDraft({ displayName: '', username: '' });
  };

  const handleSaveOwnProfile = async (user: AdminUserPublic) => {
    const displayName = profileDraft.displayName.trim();
    const username = profileDraft.username.trim();
    if (!displayName) {
      setNotice({ tone: 'error', message: 'Nama tampilan wajib diisi.' });
      return;
    }
    if (!username) {
      setNotice({ tone: 'error', message: 'Username wajib diisi.' });
      return;
    }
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
          id: updated.id,
          email: updated.email,
          displayName: updated.displayName,
          username: updated.username,
          roleId: updated.roleId,
          roleName: updated.roleName || session.user?.roleName || '',
          status: updated.status,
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
    if (!guard.ok) {
      setNotice({ tone: 'error', message: guard.reason });
      setDeleteTarget(null);
      return;
    }
    try {
      await accessApi.deleteUser(target.id);
      setUsers((prev) => prev.filter((u) => u.id !== target.id));
      setNotice({
        tone: 'success',
        message: `Akun ${target.email} dihapus.`,
        undoLabel: 'Urungkan',
        onUndo: async () => {
          try {
            const recreated = await accessApi.createUser({
              email: target.email,
              displayName: target.displayName || target.email,
              username: target.username,
              roleId: target.roleId,
              status: target.status
            });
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
    if (!guard.ok) {
      setNotice({ tone: 'error', message: guard.reason });
      setSuspendTarget(null);
      return;
    }
    try {
      const updated = await accessApi.updateUser(target.id, {
        displayName: target.displayName,
        username: target.username,
        roleId: target.roleId,
        status: 'suspended'
      });
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      setNotice({
        tone: 'success',
        message: `Akun ${updated.email} dinonaktifkan.`,
        undoLabel: 'Urungkan',
        onUndo: async () => {
          try {
            const restored = await accessApi.updateUser(target.id, {
              displayName: target.displayName,
              username: target.username,
              roleId: target.roleId,
              status: 'active'
            });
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

  const startEditRole = (role: RoleDefinition) => {
    setRoleForm({
      id: role.id,
      name: role.name,
      description: role.description || '',
      permissions: [...role.permissions]
    });
  };

  const resetRoleForm = () => setRoleForm({ name: '', description: '', permissions: [] });

  const toggleRolePermission = (permission: PermissionId) => {
    setRoleForm((prev) => {
      const has = prev.permissions.includes(permission);
      return {
        ...prev,
        permissions: has ? prev.permissions.filter((p) => p !== permission) : [...prev.permissions, permission]
      };
    });
  };

  const handleSaveRole = async (event: React.FormEvent) => {
    event.preventDefault();
    if (roleForm.id ? !canEditRoles : !canCreateRoles) return;
    setSavingRole(true);
    setNotice(null);
    try {
      const saved = await accessApi.upsertRole({
        id: roleForm.id,
        name: roleForm.name,
        description: roleForm.description,
        permissions: roleForm.permissions
      });
      setRoles((prev) => {
        const idx = prev.findIndex((r) => r.id === saved.id);
        if (idx === -1) return [...prev, saved];
        const next = [...prev];
        next[idx] = saved;
        return next;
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
    if (!guard.ok) {
      setNotice({ tone: 'error', message: guard.reason });
      setRoleDeleteTarget(null);
      return;
    }
    try {
      await accessApi.deleteRole(target.id);
      setRoles((prev) => prev.filter((r) => r.id !== target.id));
      if (roleForm.id === target.id) resetRoleForm();
      setNotice({
        tone: 'success',
        message: `Role ${target.name} dihapus.`,
        undoLabel: 'Urungkan',
        onUndo: async () => {
          try {
            const recreated = await accessApi.upsertRole({
              name: target.name,
              description: target.description,
              permissions: target.permissions
            });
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

  if (isDemo) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
        <h2 className="text-base font-semibold">Manajemen akses tidak tersedia di mode demo lokal</h2>
        <p className="mt-2 leading-relaxed">
          Mode ini hanya menyimpan data di browser perangkat Anda dan <strong>bukan akun Super Admin</strong>.
          Gunakan Google Sign-In melalui backend webhook/API untuk mengelola akun admin, peran, dan sesi.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {notice ? (
        <div
          role={notice.tone === 'error' ? 'alert' : 'status'}
          className={`flex flex-wrap items-center justify-between gap-2 rounded-xl p-3 text-sm ring-1 ${
            notice.tone === 'error'
              ? 'bg-red-50 text-red-800 ring-red-200/70'
              : 'bg-emerald-50 text-emerald-800 ring-emerald-200/70'
          }`}
        >
          <span>{notice.message}</span>
          {notice.onUndo && notice.undoLabel ? (
            <button
              type="button"
              className="inline-flex items-center rounded-md px-2 py-1 text-xs font-semibold underline underline-offset-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-current"
              onClick={() => void notice.onUndo?.()}
            >
              {notice.undoLabel}
            </button>
          ) : null}
        </div>
      ) : null}

      {canViewUsers && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 font-jakarta shadow-sm sm:p-5">
          <div className="mb-4 hidden md:block">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="hidden items-center gap-2 font-jakarta text-[20px] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900 md:flex">
                <Shield className="h-4 w-4 shrink-0 text-brand-dark" aria-hidden="true" />
                <span>Akses &amp; Peran</span>
              </h2>
              <span className="hidden md:inline-flex">
                <Tooltip>
                  <TooltipTrigger>
                    <button type="button" className="inline-flex h-5 w-5 items-center justify-center rounded-full text-slate-500 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary" aria-label="Info Akses &amp; Peran">
                      <Info className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-[20rem] text-left">Kelola siapa yang bisa masuk ke portal admin, peran apa yang mereka miliki, dan izin apa saja yang boleh dilakukan. Perubahan sensitif dicatat di Log Aktivitas.</TooltipContent>
                </Tooltip>
              </span>
              <div className="ml-auto">
                <Tooltip>
                  <TooltipTrigger>
                    <span className="inline-flex">
                      <Button variant="outline" size="sm" onClick={() => void load()} disabled={loading}>
                        <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
                        Segarkan
                      </Button>
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>Muat ulang daftar akun dan peran terbaru.</TooltipContent>
                </Tooltip>
              </div>
            </div>
            <p className="mt-0.5 hidden text-xs leading-snug text-slate-500 sm:text-[13px] md:block">
              Kelola akun admin Google, peran, dan izin. Perubahan peran/suspensi mencabut sesi aktif.
            </p>
          </div>

          {canCreateUsers && (
            <form onSubmit={handleCreateUser} className="mb-5 grid gap-3 rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/70 sm:grid-cols-2 lg:grid-cols-5">
              <label className="text-xs font-medium text-slate-700">
                <span className="inline-flex items-center gap-1">
                  Email Google
                  <Tooltip>
                    <TooltipTrigger>
                      <button type="button" className="inline-flex text-slate-500 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary rounded-sm" aria-label="Info Email Google"><Info className="h-3.5 w-3.5" aria-hidden="true" /></button>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-[18rem] text-left">Gunakan email Google yang akan dipakai untuk login. Akun hanya bisa masuk jika email ini terdaftar dan aktif.</TooltipContent>
                  </Tooltip>
                </span>
                <input required type="email" value={userForm.email} onChange={(e) => setUserForm((p) => ({ ...p, email: e.target.value }))} className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" />
              </label>
              <label className="text-xs font-medium text-slate-700">
                <span className="inline-flex items-center gap-1">
                  Nama tampilan
                  <Tooltip>
                    <TooltipTrigger>
                      <button type="button" className="inline-flex text-slate-500 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary rounded-sm" aria-label="Info Nama tampilan"><Info className="h-3.5 w-3.5" aria-hidden="true" /></button>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-[18rem] text-left">Nama yang ditampilkan di dashboard dan log aktivitas.</TooltipContent>
                  </Tooltip>
                </span>
                <input required value={userForm.displayName} onChange={(e) => setUserForm((p) => ({ ...p, displayName: e.target.value }))} className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" />
              </label>
              <label className="text-xs font-medium text-slate-700">
                <span className="inline-flex items-center gap-1">
                  Username
                  <Tooltip>
                    <TooltipTrigger>
                      <button type="button" className="inline-flex text-slate-500 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary rounded-sm" aria-label="Info Username"><Info className="h-3.5 w-3.5" aria-hidden="true" /></button>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-[18rem] text-left">Username unik (3-32 karakter). Boleh huruf, angka, titik, underscore, atau strip.</TooltipContent>
                  </Tooltip>
                </span>
                <input required value={userForm.username} onChange={(e) => setUserForm((p) => ({ ...p, username: e.target.value }))} className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" autoComplete="off" spellCheck={false} />
              </label>
              <label className="text-xs font-medium text-slate-700">
                <span className="inline-flex items-center gap-1">
                  Role
                  <Tooltip>
                    <TooltipTrigger>
                      <button type="button" className="inline-flex text-slate-500 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary rounded-sm" aria-label="Info Role"><Info className="h-3.5 w-3.5" aria-hidden="true" /></button>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-[18rem] text-left">Role menentukan paket izin. Pilih role sesuai tanggung jawab; izin detail bisa dilihat di bagian Peran & Izin.</TooltipContent>
                  </Tooltip>
                </span>
                <NativeSelect value={userForm.roleId} onChange={(e) => setUserForm((p) => ({ ...p, roleId: e.target.value }))} className="mt-1" size="sm">
                  {roleOptions.map((r) => (
                    <NativeSelectOption key={r.id} value={r.id}>{r.name}</NativeSelectOption>
                  ))}
                </NativeSelect>
              </label>
              <div className="flex items-end">
                <Tooltip>
                  <TooltipTrigger>
                    <span className="inline-flex w-full">
                      <Button type="submit" loading={savingUser} className="w-full">
                        <Plus className="h-4 w-4" aria-hidden="true" /> Tambah akun
                      </Button>
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>Tambahkan akun admin baru dengan email Google dan peran awal.</TooltipContent>
                </Tooltip>
              </div>
            </form>
          )}

          <div className="space-y-3 md:hidden">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={`user-card-skeleton-${i}`} className="rounded-card border border-slate-200/80 bg-white p-4 shadow-surface" aria-hidden="true">
                  <div className="flex items-start gap-3">
                    <Skeleton className="h-11 w-11 shrink-0 rounded-full" />
                    <div className="min-w-0 flex-1 space-y-2">
                      <Skeleton className="h-4 w-36" />
                      <Skeleton className="h-3 w-48 max-w-full" />
                      <div className="flex gap-2">
                        <Skeleton className="h-5 w-16 rounded-full" />
                        <Skeleton className="h-5 w-20 rounded-full" />
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 space-y-3">
                    <Skeleton className="h-9 w-full rounded-xl" />
                    <Skeleton className="h-3 w-32" />
                    <div className="flex gap-2">
                      <Skeleton className="h-8 w-24 rounded-lg" />
                      <Skeleton className="h-8 w-24 rounded-lg" />
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div key="users-mobile-ready" className="animate-enter motion-reduce:animate-none space-y-3">
                {users.length === 0 ? (
                  <div className="rounded-card border border-dashed border-slate-200 bg-slate-50/60 px-4 py-8 text-center">
                    <Users className="mx-auto mb-2 h-8 w-8 text-slate-300" aria-hidden="true" />
                    <p className="text-sm text-slate-500">Belum ada akun admin.</p>
                  </div>
                ) : (
                  users.map((user) => {
                const isSelf = session?.user?.id === user.id;
                const guard = canMutateSuperAdmin({ users, targetId: user.id, nextStatus: 'suspended' });
                const roleSelectOptions = roleOptions.some((r) => r.id === user.roleId)
                  ? roleOptions
                  : [{ id: user.roleId, name: user.roleName || user.roleId }, ...roleOptions];
                const initials = getInitials(user.displayName, user.email);
                const isActive = user.status === 'active';
                return (
                  <article
                    key={user.id}
                    className="group rounded-card border border-slate-200/80 bg-white p-4 shadow-surface transition-[box-shadow,border-color,transform] duration-150 hover:border-slate-300/70 hover:shadow-surface-hover"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-semibold text-brand-dark ring-1 ring-brand-primary/10" aria-hidden="true">
                        {initials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <div className="truncate font-semibold text-slate-900">{user.displayName || user.email}</div>
                          {isSelf ? (
                            <span className="inline-flex rounded-full bg-brand-light/70 px-2 py-0.5 text-2xs font-medium text-brand-dark ring-1 ring-brand-primary/15">
                              Akun Anda
                            </span>
                          ) : null}
                        </div>
                        <div className="truncate text-xs text-slate-500">{user.email}</div>
                        {isSelf && editingProfileId === user.id ? (
                          <div className="mt-2 grid gap-2">
                            <label className="text-2xs font-medium text-slate-600">
                              <span className="inline-flex items-center gap-1">
                                Nama tampilan
                                <Tooltip>
                                  <TooltipTrigger>
                                    <button type="button" className="inline-flex text-slate-400 hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary rounded-sm" aria-label="Info Nama tampilan"><Info className="h-3.5 w-3.5" aria-hidden="true" /></button>
                                  </TooltipTrigger>
                                  <TooltipContent className="max-w-[18rem] text-left">Nama yang ditampilkan di dashboard dan log aktivitas.</TooltipContent>
                                </Tooltip>
                              </span>
                              <input
                                value={profileDraft.displayName}
                                onChange={(e) => setProfileDraft((p) => ({ ...p, displayName: e.target.value }))}
                                className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm"
                                autoComplete="name"
                              />
                            </label>
                            <label className="text-2xs font-medium text-slate-600">
                              <span className="inline-flex items-center gap-1">
                                Username
                                <Tooltip>
                                  <TooltipTrigger>
                                    <button type="button" className="inline-flex text-slate-400 hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary rounded-sm" aria-label="Info Username"><Info className="h-3.5 w-3.5" aria-hidden="true" /></button>
                                  </TooltipTrigger>
                                  <TooltipContent className="max-w-[18rem] text-left">Username unik (3-32 karakter). Boleh huruf, angka, titik, underscore, atau strip.</TooltipContent>
                                </Tooltip>
                              </span>
                              <input
                                value={profileDraft.username}
                                onChange={(e) => setProfileDraft((p) => ({ ...p, username: e.target.value }))}
                                className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm"
                                autoComplete="username"
                                spellCheck={false}
                              />
                            </label>
                            <p className="text-2xs text-slate-500">3-32 karakter, huruf/angka/titik/underscore/strip, tanpa spasi.</p>
                          </div>
                        ) : user.username ? (
                          <div className="text-2xs text-slate-500">@{user.username}</div>
                        ) : null}
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-2xs font-semibold ring-1 ring-inset ${
                              isActive
                                ? 'bg-emerald-50 text-emerald-700 ring-emerald-200/80'
                                : 'bg-slate-100 text-slate-600 ring-slate-200/80'
                            }`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-slate-400'}`} aria-hidden="true" />
                            {isActive ? 'Aktif' : 'Suspended'}
                          </span>
                          <span className="inline-flex items-center gap-1 text-2xs text-slate-500">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            <span>Login: {formatDate(user.lastLoginAt)}</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 rounded-panel bg-slate-50/70 p-3 ring-1 ring-inset ring-slate-200/60">
                      <label className="block text-2xs font-semibold uppercase tracking-[0.05em] text-slate-500">
                        Role
                        <NativeSelect
                          size="sm"
                          className="mt-1.5 normal-case tracking-normal"
                          value={user.roleId}
                          disabled={!canAssignRoles || isSelf}
                          onChange={(e) => void handleUpdateUser(user, { roleId: e.target.value })}
                        >
                          {roleSelectOptions.map((r) => (
                            <NativeSelectOption key={r.id} value={r.id}>{r.name}</NativeSelectOption>
                          ))}
                        </NativeSelect>
                      </label>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {isSelf && editingProfileId !== user.id && (
                        <Button size="sm" variant="outline" onClick={() => startEditOwnProfile(user)}>
                          Edit profil
                        </Button>
                      )}
                      {isSelf && editingProfileId === user.id && (
                        <>
                          <Button size="sm" loading={savingProfile} onClick={() => void handleSaveOwnProfile(user)}>
                            Simpan
                          </Button>
                          <Button size="sm" variant="outline" disabled={savingProfile} onClick={cancelEditOwnProfile}>
                            Batal
                          </Button>
                        </>
                      )}
                      {canSuspendUsers && (
                        <Tooltip>
                          <TooltipTrigger>
                            <span className="inline-flex">
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={isSelf || !guard.ok}
                                onClick={() => user.status === 'active' ? setSuspendTarget(user) : void handleUpdateUser(user, { status: 'active' })}
                              >
                                <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                                {user.status === 'active' ? 'Suspend' : 'Aktifkan'}
                              </Button>
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>{user.status === 'active' ? 'Nonaktifkan akun ini agar tidak bisa login. Bisa diurungkan.' : 'Aktifkan kembali akun ini.'}</TooltipContent>
                        </Tooltip>
                      )}
                      {canManageSessions && !isSelf && (
                        <Tooltip>
                          <TooltipTrigger>
                            <span className="inline-flex">
                              <Button size="sm" variant="ghost" onClick={() => setRevokeTarget(user)}>
                                Cabut sesi
                              </Button>
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>Paksa logout semua sesi aktif akun ini.</TooltipContent>
                        </Tooltip>
                      )}
                      {canDeleteUsers && !isSelf && (
                        <Tooltip>
                          <TooltipTrigger>
                            <span className="inline-flex">
                              <Button size="sm" variant="danger-soft" disabled={!guard.ok} onClick={() => setDeleteTarget(user)}>
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Hapus
                              </Button>
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>Hapus akun admin ini secara permanen. Akan ada konfirmasi dan opsi urungkan.</TooltipContent>
                        </Tooltip>
                      )}
                    </div>
                  </article>
                );
              })
                )}
              </div>
            )}
          </div>

          <div className="hidden overflow-x-auto font-jakarta md:block">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.04em]">Akun</th>
                  <th className="px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-[0.04em]">
                    <Tooltip>
                      <TooltipTrigger>
                        <span tabIndex={0} className="inline-flex items-center gap-1 cursor-help rounded-sm focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary">Role <Info className="h-3 w-3 text-slate-500" aria-hidden="true" /></span>
                      </TooltipTrigger>
                      <TooltipContent>Peran menentukan izin yang dimiliki akun.</TooltipContent>
                    </Tooltip>
                  </th>
                  <th className="px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-[0.04em]">
                    <Tooltip>
                      <TooltipTrigger>
                        <span tabIndex={0} className="inline-flex items-center gap-1 cursor-help rounded-sm focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary">Status <Info className="h-3 w-3 text-slate-500" aria-hidden="true" /></span>
                      </TooltipTrigger>
                      <TooltipContent>Aktif bisa login; Suspended diblokir sampai diaktifkan kembali.</TooltipContent>
                    </Tooltip>
                  </th>
                  <th className="px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-[0.04em]">
                    <Tooltip>
                      <TooltipTrigger>
                        <span tabIndex={0} className="inline-flex items-center gap-1 cursor-help rounded-sm focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary">Login terakhir <Info className="h-3 w-3 text-slate-500" aria-hidden="true" /></span>
                      </TooltipTrigger>
                      <TooltipContent>Waktu terakhir akun berhasil login dengan Google.</TooltipContent>
                    </Tooltip>
                  </th>
                  <th className="px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-[0.04em]">Aksi</th>
                </tr>
              </thead>
              <tbody key={loading ? 'users-loading' : 'users-ready'} className="divide-y divide-slate-200 text-slate-700 animate-enter motion-reduce:animate-none">
                {loading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <tr key={`user-skeleton-${i}`} aria-hidden="true">
                      <td className="px-3 py-4">
                        <div className="flex items-center gap-3">
                          <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
                          <div className="space-y-2">
                            <Skeleton className="h-4 w-36" />
                            <Skeleton className="h-3 w-48 max-w-full" />
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-4"><div className="flex justify-center"><Skeleton className="h-9 w-36 rounded-lg" /></div></td>
                      <td className="px-3 py-4"><div className="flex justify-center"><Skeleton className="h-6 w-20 rounded-full" /></div></td>
                      <td className="px-3 py-4"><div className="flex justify-center"><Skeleton className="h-4 w-28" /></div></td>
                      <td className="px-3 py-4">
                        <div className="flex justify-center gap-2">
                          <Skeleton className="h-8 w-20 rounded-lg" />
                          <Skeleton className="h-8 w-20 rounded-lg" />
                        </div>
                      </td>
                    </tr>
                  ))
                ) : users.length === 0 ? (
                  <tr><td className="px-3 py-8 text-center text-slate-500" colSpan={5}>Belum ada akun admin.</td></tr>
                ) : (
                  users.map((user) => {
                    const isSelf = session?.user?.id === user.id;
                    const guard = canMutateSuperAdmin({ users, targetId: user.id, nextStatus: 'suspended' });
                    const isActive = user.status === 'active';
                    const initials = getInitials(user.displayName, user.email);
                    const options = roleOptions.some((r) => r.id === user.roleId)
                      ? roleOptions
                      : [{ id: user.roleId, name: user.roleName || user.roleId }, ...roleOptions];
                    return (
                      <tr key={user.id} className="group align-middle transition-colors hover:bg-slate-50/60">
                        <td className="px-3 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-semibold text-brand-dark ring-1 ring-brand-primary/10" aria-hidden="true">
                              {initials}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <div className="font-semibold text-slate-900">{user.displayName || user.email}</div>
                                {isSelf ? (
                                  <span className="inline-flex rounded-full bg-brand-light/70 px-2 py-0.5 text-2xs font-medium text-brand-dark ring-1 ring-brand-primary/15">
                                    Akun Anda
                                  </span>
                                ) : null}
                              </div>
                              <div className="text-xs text-slate-500">{user.email}</div>
                              {isSelf && editingProfileId === user.id ? (
                                <div className="mt-2 grid gap-2 sm:max-w-sm">
                                  <label className="text-2xs font-medium text-slate-600">
                                    <span className="inline-flex items-center gap-1">
                                      Nama tampilan
                                      <Tooltip>
                                        <TooltipTrigger>
                                          <button type="button" className="inline-flex text-slate-400 hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary rounded-sm" aria-label="Info Nama tampilan"><Info className="h-3.5 w-3.5" aria-hidden="true" /></button>
                                        </TooltipTrigger>
                                        <TooltipContent className="max-w-[18rem] text-left">Nama yang ditampilkan di dashboard dan log aktivitas.</TooltipContent>
                                      </Tooltip>
                                    </span>
                                    <input
                                      value={profileDraft.displayName}
                                      onChange={(e) => setProfileDraft((p) => ({ ...p, displayName: e.target.value }))}
                                      className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm"
                                      autoComplete="name"
                                    />
                                  </label>
                                  <label className="text-2xs font-medium text-slate-600">
                                    <span className="inline-flex items-center gap-1">
                                      Username
                                      <Tooltip>
                                        <TooltipTrigger>
                                          <button type="button" className="inline-flex text-slate-400 hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary rounded-sm" aria-label="Info Username"><Info className="h-3.5 w-3.5" aria-hidden="true" /></button>
                                        </TooltipTrigger>
                                        <TooltipContent className="max-w-[18rem] text-left">Username unik (3-32 karakter). Boleh huruf, angka, titik, underscore, atau strip.</TooltipContent>
                                      </Tooltip>
                                    </span>
                                    <input
                                      value={profileDraft.username}
                                      onChange={(e) => setProfileDraft((p) => ({ ...p, username: e.target.value }))}
                                      className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm"
                                      autoComplete="username"
                                      spellCheck={false}
                                    />
                                  </label>
                                  <p className="text-2xs text-slate-500">3-32 karakter, huruf/angka/titik/underscore/strip, tanpa spasi.</p>
                                </div>
                              ) : user.username ? (
                                <div className="text-2xs text-slate-500">@{user.username}</div>
                              ) : null}
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-4 text-center">
                          <div className="flex justify-center">
                            <NativeSelect
                              size="sm"
                              value={user.roleId}
                              disabled={!canAssignRoles || isSelf}
                              onChange={(e) => void handleUpdateUser(user, { roleId: e.target.value })}
                              className="min-w-[10rem]"
                            >
                            {options.map((r) => (
                              <NativeSelectOption key={r.id} value={r.id}>{r.name}</NativeSelectOption>
                            ))}
                          </NativeSelect>
                          </div>
                        </td>
                        <td className="px-3 py-4 text-center">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-2xs font-semibold ring-1 ring-inset ${
                              isActive
                                ? 'bg-emerald-50 text-emerald-700 ring-emerald-200/80'
                                : 'bg-slate-100 text-slate-600 ring-slate-200/80'
                            }`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-slate-400'}`} aria-hidden="true" />
                            {isActive ? 'Aktif' : 'Suspended'}
                          </span>
                        </td>
                        <td className="px-3 py-4 text-center text-xs text-slate-600">
                          <span className="mt-0.5 inline-flex items-center justify-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                            {formatDate(user.lastLoginAt)}
                          </span>
                        </td>
                        <td className="px-3 py-4 text-center">
                          <div className="flex flex-wrap justify-center gap-2">
                            {isSelf && editingProfileId !== user.id && (
                              <Button size="sm" variant="outline" onClick={() => startEditOwnProfile(user)}>
                                Edit profil
                              </Button>
                            )}
                            {isSelf && editingProfileId === user.id && (
                              <>
                                <Button size="sm" loading={savingProfile} onClick={() => void handleSaveOwnProfile(user)}>
                                  Simpan
                                </Button>
                                <Button size="sm" variant="outline" disabled={savingProfile} onClick={cancelEditOwnProfile}>
                                  Batal
                                </Button>
                              </>
                            )}
                            {canSuspendUsers && (
                              <Tooltip>
                                <TooltipTrigger>
                                  <span className="inline-flex">
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      disabled={isSelf || !guard.ok}
                                      onClick={() => user.status === 'active' ? setSuspendTarget(user) : void handleUpdateUser(user, { status: 'active' })}
                                    >
                                      <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                                      {user.status === 'active' ? 'Suspend' : 'Aktifkan'}
                                    </Button>
                                  </span>
                                </TooltipTrigger>
                                <TooltipContent>{user.status === 'active' ? 'Nonaktifkan akun ini agar tidak bisa login. Bisa diurungkan.' : 'Aktifkan kembali akun ini.'}</TooltipContent>
                              </Tooltip>
                            )}
                            {canManageSessions && !isSelf && (
                              <Tooltip>
                                <TooltipTrigger>
                                  <span className="inline-flex">
                                    <Button size="sm" variant="ghost" onClick={() => setRevokeTarget(user)}>
                                      Cabut sesi
                                    </Button>
                                  </span>
                                </TooltipTrigger>
                                <TooltipContent>Paksa logout semua sesi aktif akun ini.</TooltipContent>
                              </Tooltip>
                            )}
                            {canDeleteUsers && !isSelf && (
                              <Tooltip>
                                <TooltipTrigger>
                                  <span className="inline-flex">
                                    <Button size="sm" variant="danger-soft" disabled={!guard.ok} onClick={() => setDeleteTarget(user)}>
                                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Hapus
                                    </Button>
                                  </span>
                                </TooltipTrigger>
                                <TooltipContent>Hapus akun admin ini secara permanen. Akan ada konfirmasi dan opsi urungkan.</TooltipContent>
                              </Tooltip>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {canViewRoles && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 font-jakarta shadow-sm sm:p-5">
          <div className="mb-4">
            <div className="flex flex-wrap items-center gap-2">
              <Shield className="h-4 w-4 shrink-0 text-brand-dark" aria-hidden="true" />
              <h3 className="font-jakarta font-bold leading-[1.2] tracking-[-0.015em] text-slate-900">Peran & Izin</h3>
              <Tooltip>
                <TooltipTrigger>
                  <button type="button" className="inline-flex h-5 w-5 items-center justify-center rounded-full text-slate-500 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary" aria-label="Info Peran & Izin">
                    <Info className="h-4 w-4" aria-hidden="true" />
                  </button>
                </TooltipTrigger>
                <TooltipContent className="max-w-[20rem] text-left">Role adalah kumpulan izin. Izin menentukan aksi apa yang boleh dilakukan, seperti melihat booking, mengubah konfigurasi, atau mengelola user.</TooltipContent>
              </Tooltip>
              {!canEditRoles && !canCreateRoles && !canDeleteRoles && !canAssignPermissions && (
                <Tooltip>
                  <TooltipTrigger>
                    <span tabIndex={0} className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 ring-1 ring-slate-200/70 cursor-help focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary">Hanya lihat</span>
                  </TooltipTrigger>
                  <TooltipContent>Anda dapat melihat peran dan izin, tetapi tidak dapat mengubahnya.</TooltipContent>
                </Tooltip>
              )}
            </div>
            <p className="mt-0.5 text-[12px] leading-[1.4] text-slate-500">
              Atur paket izin untuk setiap peran dan kendalikan akses fitur admin.
            </p>
          </div>

          {loading ? (
            <div className="grid gap-5 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]" aria-busy="true" aria-label="Memuat peran dan izin">
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={`role-skeleton-${i}`} className="rounded-xl border border-slate-200 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-28" />
                        <Skeleton className="h-3 w-16" />
                      </div>
                      <Skeleton className="h-8 w-16 rounded-lg" />
                    </div>
                  </div>
                ))}
              </div>
              <div className="space-y-4 rounded-xl border border-slate-200 p-4">
                <div className="space-y-2">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-10 w-full rounded-lg" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-16 w-full rounded-lg" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-3 w-16" />
                  <div className="grid gap-2 sm:grid-cols-2">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <Skeleton key={`perm-skeleton-${i}`} className="h-12 w-full rounded-lg" />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
          <div className="grid gap-5 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
            <div className="space-y-2">
              {roles.map((role) => {
                const deleteGuard = canDeleteRole(role, users);
                const canDeleteThis = canDeleteRoles && deleteGuard.ok;
                const active = roleForm.id === role.id;
                return (
                  <div key={role.id} className={`rounded-xl border p-3.5 transition-[border-color,background-color,box-shadow] duration-150 ${active ? 'border-brand-primary/40 bg-brand-primary/5 shadow-surface' : 'border-slate-200/80 bg-white hover:border-slate-300/70'}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-jakarta font-semibold text-slate-900">{role.name}</div>
                        <div className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.04em] text-slate-500">{role.permissions.length} izin</div>
                      </div>
                      <div className="flex gap-1">
                        {(canEditRoles || canViewRoles) && (
                          <Tooltip>
                            <TooltipTrigger>
                              <span className="inline-flex">
                                <Button size="sm" variant="ghost" onClick={() => startEditRole(role)}>
                                  {canEditRoles ? 'Edit' : 'Lihat'}
                                </Button>
                              </span>
                            </TooltipTrigger>
                            <TooltipContent>{canEditRoles ? 'Ubah nama, deskripsi, dan izin role ini.' : 'Lihat detail izin role ini (read-only).'}</TooltipContent>
                          </Tooltip>
                        )}
                        {canDeleteRoles && (
                          <Tooltip>
                            <TooltipTrigger>
                              <span className="inline-flex">
                                <Button size="sm" variant="ghost" disabled={!canDeleteThis} onClick={() => setRoleDeleteTarget(role)}>
                                  Hapus
                                </Button>
                              </span>
                            </TooltipTrigger>
                            <TooltipContent>{canDeleteThis ? 'Hapus role ini. Role yang masih dipakai tidak bisa dihapus.' : (!deleteGuard.ok ? deleteGuard.reason : 'Role ini tidak dapat dihapus.')}</TooltipContent>
                          </Tooltip>
                        )}
                      </div>
                    </div>
                    {role.description ? <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{role.description}</p> : null}
                  </div>
                );
              })}
              {(canCreateRoles || canEditRoles) && (
                <Tooltip>
                  <TooltipTrigger>
                    <span className="inline-flex">
                      <Button variant="outline" size="sm" onClick={resetRoleForm}>Role baru</Button>
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>Buat role baru dengan izin khusus. Isi nama, deskripsi, lalu pilih izin.</TooltipContent>
                </Tooltip>
              )}
            </div>

            <form onSubmit={handleSaveRole} className={`space-y-4 rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/70 ${!canEditRoles && !canCreateRoles && !canAssignPermissions ? 'opacity-75' : ''}`}>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-medium text-slate-700">
                  Nama role
                  <input
                    required
                    value={roleForm.name}
                    disabled={roleForm.id === 'role_super_admin' || (!roleForm.id && !canCreateRoles) || (!!roleForm.id && !canEditRoles)}
                    onChange={(e) => setRoleForm((p) => ({ ...p, name: e.target.value }))}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm disabled:bg-slate-100"
                  />
                </label>
                <label className="text-xs font-medium text-slate-700">
                  Deskripsi
                  <input
                    value={roleForm.description}
                    disabled={(!roleForm.id && !canCreateRoles) || (!!roleForm.id && !canEditRoles)}
                    onChange={(e) => setRoleForm((p) => ({ ...p, description: e.target.value }))}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm disabled:bg-slate-100"
                  />
                </label>
              </div>

              <div className="max-h-[420px] space-y-4 overflow-auto pr-1">
                {PERMISSION_GROUPS.map((group) => (
                  <fieldset key={group.group} className="rounded-lg border border-slate-200 bg-white p-3">
                    <legend className="px-1 text-[11px] font-semibold uppercase tracking-[0.04em] text-slate-600">{group.group}</legend>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {group.items.map((permission) => {
                        const checked = roleForm.id === 'role_super_admin' ? true : roleForm.permissions.includes(permission.id);
                        const disabled =
                          roleForm.id === 'role_super_admin' ||
                          !canAssignPermissions ||
                          (!roleForm.id && !canCreateRoles) ||
                          (!!roleForm.id && !canEditRoles);
                        return (
                          <label key={permission.id} className="flex items-start gap-2 text-xs text-slate-700">
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={disabled}
                              onChange={() => toggleRolePermission(permission.id)}
                              className="mt-0.5"
                            />
                            <span>
                              <span className="block font-medium text-slate-800">{permission.label}</span>
                              <span className="block text-2xs leading-snug text-slate-500">{permission.description}</span>
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                ))}
              </div>

              {(canCreateRoles || canEditRoles) && (
                <div className="flex gap-2">
                  <Tooltip>
                    <TooltipTrigger>
                      <span className="inline-flex">
                        <Button type="submit" loading={savingRole}>
                          Simpan role
                        </Button>
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>{roleForm.id ? 'Simpan perubahan pada role ini.' : 'Buat role baru dengan izin yang dipilih.'}</TooltipContent>
                  </Tooltip>
                  {roleForm.id && (
                    <Tooltip>
                      <TooltipTrigger>
                        <span className="inline-flex">
                          <Button type="button" variant="outline" onClick={resetRoleForm}>
                            Batal edit
                          </Button>
                        </span>
                      </TooltipTrigger>
                      <TooltipContent>Batalkan perubahan dan kosongkan form role.</TooltipContent>
                    </Tooltip>
                  )}
                </div>
              )}
              {roleForm.id === 'role_super_admin' && (
                <p className="text-xs text-slate-500">Super Admin selalu memiliki semua izin dan tidak dapat dikurangi.</p>
              )}
            </form>
          </div>
          )}
        </section>
      )}

      {suspendTarget && (
        <ConfirmDialog
          title="Nonaktifkan akun admin"
          description={`Akun ${suspendTarget.email} akan dinonaktifkan dan sesi aktifnya dapat dicabut oleh sistem. Anda dapat mengaktifkannya kembali.`}
          confirmLabel="Nonaktifkan"
          onCancel={() => setSuspendTarget(null)}
          onConfirm={() => void handleConfirmSuspend()}
        />
      )}

      {revokeTarget && (
        <ConfirmDialog
          title="Cabut sesi admin"
          description={`Semua sesi aktif untuk ${revokeTarget.email} akan dicabut. Pengguna harus login kembali.`}
          confirmLabel="Cabut sesi"
          onCancel={() => setRevokeTarget(null)}
          onConfirm={() => void handleConfirmRevokeSessions()}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Hapus akun admin"
          description={`Akun ${deleteTarget.email} akan dihapus dan sesi aktifnya dicabut. Tindakan ini tidak dapat sepenuhnya diurungkan seperti sebelumnya.`}
          confirmLabel="Hapus akun"
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => void handleDeleteUser()}
        />
      )}

      {roleDeleteTarget && (
        <ConfirmDialog
          title="Hapus role"
          description={`Role ${roleDeleteTarget.name} akan dihapus. Role yang masih dipakai akun tidak dapat dihapus.`}
          confirmLabel="Hapus role"
          onCancel={() => setRoleDeleteTarget(null)}
          onConfirm={() => void handleDeleteRole()}
        />
      )}
    </div>
  );
};
