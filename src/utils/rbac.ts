import type { AdminSession } from '@/src/types/booking';
import type { AdminUser, PermissionId, RoleDefinition } from '@/src/types/rbac';
import {
  hasPermission,
  isSuperAdminRole,
  LOCAL_DEMO_ROLE_ID,
  SUPER_ADMIN_ROLE_ID
} from '@/src/data/rbac';

/** Permissions that grant a write action (anything that is not view/export only). */
export function isWritePermission(permission: string): boolean {
  if (!permission) return false;
  if (permission === 'audit.export' || permission === 'bookings.export') return false;
  return !permission.endsWith('.view');
}

/** True when the permission set can change data (used for the legacy read-only banner). */
export function isReadOnlyPermissions(permissions: readonly string[] | undefined): boolean {
  if (!permissions || permissions.length === 0) return true;
  return !permissions.some(isWritePermission);
}

/** Resolve the effective permission list for a session (legacy sessions map to coarse rules). */
export function sessionPermissions(session: AdminSession | null | undefined): string[] {
  if (!session) return [];
  if (session.user?.permissions?.length) return [...session.user.permissions];
  if (session.role === 'viewer') {
    return ['dashboard.view', 'bookings.view', 'calendar.view', 'emails.view', 'config.view', 'audit.view', 'users.view', 'roles.view', 'system.view'];
  }
  // Legacy owner session: full access.
  return ['*'];
}

/** Permission check used only for presentation; the backend re-checks every request. */
export function sessionCan(
  session: AdminSession | null | undefined,
  permission: PermissionId | string
): boolean {
  const permissions = sessionPermissions(session);
  if (permissions.includes('*')) return true;
  return permissions.includes(permission);
}

export function sessionIsSuperAdmin(session: AdminSession | null | undefined): boolean {
  return isSuperAdminRole(session?.user?.roleId);
}

/** True when the session is the explicit browser-local demo, never a real admin. */
export function isDemoSession(session: AdminSession | null | undefined): boolean {
  return session?.demo === true || session?.user?.roleId === LOCAL_DEMO_ROLE_ID;
}

export interface SuperAdminGuardInput {
  users: Pick<AdminUser, 'id' | 'roleId' | 'status'>[];
  targetId: string;
  nextRoleId?: string;
  nextStatus?: AdminUser['status'];
}

/**
 * Prevents the last active Super Admin from being demoted, suspended or deleted.
 * Mirrors the server-side guard in both Apps Script and Express.
 */
export function canMutateSuperAdmin({
  users,
  targetId,
  nextRoleId,
  nextStatus
}: SuperAdminGuardInput): { ok: true } | { ok: false; reason: string } {
  const target = users.find((u) => u.id === targetId);
  if (!target) return { ok: false, reason: 'Akun admin tidak ditemukan.' };

  const removesTarget =
    (nextRoleId !== undefined && nextRoleId !== SUPER_ADMIN_ROLE_ID) ||
    (nextStatus !== undefined && nextStatus !== 'active');
  if (target.roleId !== SUPER_ADMIN_ROLE_ID || !removesTarget) return { ok: true };

  const remainingActive = users.filter((u) => {
    if (u.id === targetId) {
      return nextRoleId === SUPER_ADMIN_ROLE_ID && (nextStatus ?? u.status) === 'active';
    }
    return u.roleId === SUPER_ADMIN_ROLE_ID && u.status === 'active';
  }).length;

  if (remainingActive < 1) {
    return {
      ok: false,
      reason: 'Tidak dapat menurunkan atau menonaktifkan Super Admin aktif terakhir.'
    };
  }
  return { ok: true };
}

/** True when a role may be deleted (not protected/system-owned and unused). */
export function canDeleteRole(
  role: RoleDefinition | undefined,
  users: Pick<AdminUser, 'roleId'>[]
): { ok: true } | { ok: false; reason: string } {
  if (!role) return { ok: false, reason: 'Role tidak ditemukan.' };
  if (role.protected || role.id === SUPER_ADMIN_ROLE_ID) {
    return { ok: false, reason: 'Role terlindungi tidak dapat dihapus.' };
  }
  if (users.some((u) => u.roleId === role.id)) {
    return { ok: false, reason: 'Role masih digunakan oleh akun admin.' };
  }
  return { ok: true };
}

export { hasPermission, isSuperAdminRole, SUPER_ADMIN_ROLE_ID };
