import { randomUUID } from 'node:crypto';
import {
  BOOTSTRAP_SUPERADMIN_EMAIL,
  buildDefaultRoles,
  PERMISSION_CATALOG,
  SUPER_ADMIN_ROLE_ID
} from '@/src/data/rbac.js';
import type { AdminAccountStatus, AdminUser, PermissionId, RoleDefinition } from '@/src/types/rbac.js';
import { getSessionTtlMs, sessions } from '@/server/state.js';

/**
 * In-memory RBAC store for the optional Express backend.
 *
 * This mode is intentionally not presented as durable storage: Google Sheets +
 * Apps Script remains the production source of truth. The same identity and
 * permission model is implemented here so self-hosted/API deployments behave
 * consistently.
 */
export const roles = new Map<string, RoleDefinition>();
for (const role of buildDefaultRoles()) roles.set(role.id, role);

export const adminUsers = new Map<string, AdminUser>();

function nowIso(): string {
  return new Date().toISOString();
}

export function normalizeEmail(value: unknown): string {
  return String(value || '').trim().toLowerCase();
}

export function getBootstrapEmail(): string {
  return normalizeEmail(process.env.BOOTSTRAP_SUPERADMIN_EMAIL || BOOTSTRAP_SUPERADMIN_EMAIL);
}

function bootstrapSuperAdmin(): void {
  const email = getBootstrapEmail();
  if (!email) return;
  const existing = [...adminUsers.values()].find((u) => normalizeEmail(u.email) === email);
  if (existing) {
    // Never silently downgrade an existing Super Admin.
    if (existing.roleId !== SUPER_ADMIN_ROLE_ID || existing.status !== 'active') {
      existing.roleId = SUPER_ADMIN_ROLE_ID;
      existing.status = 'active';
      existing.updatedAt = nowIso();
      existing.updatedBy = 'system:bootstrap';
    }
    return;
  }
  const ts = nowIso();
  adminUsers.set('usr-bootstrap', {
    id: 'usr-bootstrap',
    googleSubjectId: '',
    email,
    displayName: 'Super Admin',
    username: 'superadmin',
    roleId: SUPER_ADMIN_ROLE_ID,
    status: 'active',
    createdAt: ts,
    createdBy: 'system:bootstrap',
    updatedAt: ts,
    updatedBy: 'system:bootstrap',
    notes: 'Initial bootstrap Super Admin (Express mode)'
  });
}
bootstrapSuperAdmin();

export function getRole(roleId: string | undefined): RoleDefinition | undefined {
  if (!roleId) return undefined;
  return roles.get(roleId);
}

export function rolePermissions(roleId: string | undefined): PermissionId[] {
  const role = getRole(roleId);
  return role ? [...role.permissions] : [];
}

export function findUserByEmail(email: unknown): AdminUser | undefined {
  const target = normalizeEmail(email);
  if (!target) return undefined;
  return [...adminUsers.values()].find((u) => normalizeEmail(u.email) === target);
}

export function findUserBySubject(sub: unknown): AdminUser | undefined {
  const target = String(sub || '').trim();
  if (!target) return undefined;
  return [...adminUsers.values()].find((u) => String(u.googleSubjectId || '').trim() === target);
}

export function findUserById(id: unknown): AdminUser | undefined {
  return adminUsers.get(String(id || '').trim());
}

export function publicUser(user: AdminUser) {
  const role = getRole(user.roleId);
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    username: user.username || '',
    roleId: user.roleId,
    roleName: role?.name || '',
    status: user.status,
    createdAt: user.createdAt,
    createdBy: user.createdBy,
    updatedAt: user.updatedAt,
    updatedBy: user.updatedBy,
    lastLoginAt: user.lastLoginAt || '',
    notes: user.notes || '',
    avatarUrl: user.avatarUrl || '',
    preferences: user.preferences || {},
    permissions: role?.permissions || []
  };
}

export interface GoogleIdentity {
  sub: string;
  email: string;
  emailVerified: boolean;
  name: string;
  picture: string;
  hd: string;
}

/** Verifies a Google ID token against Google's tokeninfo endpoint and claims. */
export async function verifyGoogleIdToken(credential: string): Promise<GoogleIdentity> {
  const idToken = String(credential || '').trim();
  if (!idToken) throw new Error('Google credential is required.');

  const response = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`
  );
  const text = await response.text();
  let payload: any;
  try {
    payload = JSON.parse(text);
  } catch {
    payload = null;
  }
  if (!response.ok || !payload || payload.error || payload.error_description) {
    throw new Error('Invalid Google token.');
  }

  const allowedAudience = String(process.env.GOOGLE_OAUTH_CLIENT_ID || '').trim();
  if (!allowedAudience) throw new Error('GOOGLE_OAUTH_CLIENT_ID is not configured.');

  const aud = String(payload.aud || '').trim();
  const iss = String(payload.iss || '').trim();
  const exp = Number(payload.exp || 0);
  const email = normalizeEmail(payload.email);
  const emailVerified = String(payload.email_verified || '').toLowerCase() === 'true';
  const sub = String(payload.sub || '').trim();

  if (aud !== allowedAudience) throw new Error('Invalid Google token audience.');
  if (iss !== 'accounts.google.com' && iss !== 'https://accounts.google.com') {
    throw new Error('Invalid Google token issuer.');
  }
  if (!exp || exp * 1000 <= Date.now()) throw new Error('Google token expired.');
  if (!emailVerified) throw new Error('Google email is not verified.');
  if (!email) throw new Error('Google email missing.');
  if (!sub) throw new Error('Google subject missing.');

  return {
    sub,
    email,
    emailVerified,
    name: String(payload.name || '').trim(),
    picture: String(payload.picture || '').trim(),
    hd: String(payload.hd || '').trim()
  };
}

export function createUserSession(user: AdminUser, meta: { ip?: string; userAgent?: string } = {}) {
  const token = randomUUID().replace(/-/g, '');
  const permissions = rolePermissions(user.roleId);
  const expiresAt = Date.now() + getSessionTtlMs();
  sessions.set(token, {
    expiresAt,
    role: user.roleId === SUPER_ADMIN_ROLE_ID || permissions.some((p) => !p.endsWith('.view')) ? 'owner' : 'viewer',
    type: 'user',
    userId: user.id,
    roleId: user.roleId,
    permissions,
    email: user.email,
    displayName: user.displayName,
    username: user.username || '',
    ip: meta.ip || '',
    userAgent: meta.userAgent || ''
  });
  return { token, expiresAt, permissions };
}

export function revokeUserSessions(userId: string): number {
  let removed = 0;
  for (const [token, session] of sessions) {
    if (session.userId === userId) {
      sessions.delete(token);
      removed++;
    }
  }
  return removed;
}

export function canRemoveOrDemoteLastSuperAdmin(
  users: Pick<AdminUser, 'id' | 'roleId' | 'status'>[],
  targetId: string,
  nextRoleId?: string,
  nextStatus?: AdminAccountStatus
): boolean {
  const target = users.find((u) => u.id === targetId);
  if (!target || target.roleId !== SUPER_ADMIN_ROLE_ID) return true;
  const removes =
    (nextRoleId !== undefined && nextRoleId !== SUPER_ADMIN_ROLE_ID) ||
    (nextStatus !== undefined && nextStatus !== 'active');
  if (!removes) return true;
  return users.some((u) => {
    if (u.id === targetId) {
      return nextRoleId === SUPER_ADMIN_ROLE_ID && (nextStatus ?? u.status) === 'active';
    }
    return u.roleId === SUPER_ADMIN_ROLE_ID && u.status === 'active';
  });
}

export function isKnownPermission(permission: string): permission is PermissionId {
  return PERMISSION_CATALOG.some((p) => p.id === permission);
}

export { SUPER_ADMIN_ROLE_ID };
