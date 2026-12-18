import type { Express } from 'express';
import { randomUUID } from 'node:crypto';
import { PERMISSION_CATALOG, SUPER_ADMIN_ROLE_ID } from '@/src/data/rbac.js';
import type { AdminAccountStatus, AdminUser, PermissionId, UserNotificationPrefs, UserPreferences } from '@/src/types/rbac.js';
import { denyPermission, logFromRequest, requestHasPermission, requireAuth, requirePermission, type RequestActor } from '@/server/auth.js';
import { consumeRateLimit } from '@/server/rateLimit.js';
import {
  adminUsers,
  canRemoveOrDemoteLastSuperAdmin,
  findUserByEmail,
  findUserById,
  getRole,
  normalizeEmail,
  publicUser,
  revokeUserSessions,
  roles
} from '@/server/rbac.js';
import { sessions } from '@/server/state.js';

const ALL_PERMISSIONS: PermissionId[] = PERMISSION_CATALOG.map((p) => p.id);
const USERNAME_RE = /^[A-Za-z0-9._-]{3,32}$/;

function actorOf(res: any): RequestActor {
  return res.locals.actor as RequestActor;
}

function normalizeUsername(value: unknown): string {
  return String(value || '').trim();
}

function validateUsername(username: string): string | null {
  if (!username) return 'Username wajib diisi.';
  if (username.length < 3 || username.length > 32) return 'Username harus 3-32 karakter.';
  if (!USERNAME_RE.test(username)) return 'Username hanya boleh berisi huruf, angka, titik (.), underscore (_), atau strip (-), tanpa spasi.';
  return null;
}

function isUsernameTaken(username: string, excludeUserId?: string): boolean {
  const target = username.toLowerCase();
  for (const user of adminUsers.values()) {
    if (excludeUserId && user.id === excludeUserId) continue;
    if (String(user.username || '').trim().toLowerCase() === target) return true;
  }
  return false;
}

function patchUserSessions(user: AdminUser): void {
  for (const session of sessions.values()) {
    if (session.userId !== user.id) continue;
    session.email = user.email;
    session.displayName = user.displayName;
    session.username = user.username || '';
  }
}

const NOTIFICATION_KEYS = [
  'emailNewBooking',
  'emailBookingApproved',
  'emailBookingCancelled',
  'emailBookingReminder',
  'emailDailyDigest'
] as const;

/** Keep only the known preference fields so the payload can't inject anything. */
function sanitizePreferences(value: unknown): UserPreferences {
  const raw = value && typeof value === 'object' ? (value as Record<string, any>) : {};
  const prefs: UserPreferences = {};
  if (raw.language === 'id' || raw.language === 'en') prefs.language = raw.language;
  if (raw.theme === 'light' || raw.theme === 'dark' || raw.theme === 'system') prefs.theme = raw.theme;
  if (raw.notifications && typeof raw.notifications === 'object') {
    const notifications: UserNotificationPrefs = {};
    for (const key of NOTIFICATION_KEYS) {
      if (typeof raw.notifications[key] === 'boolean') notifications[key] = raw.notifications[key];
    }
    prefs.notifications = notifications;
  }
  return prefs;
}

const AVATAR_TYPES: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/webp': '.webp'
};

/** Magic-byte check: the declared MIME type must match the actual file content. */
function hasValidAvatarSignature(mimeType: string, bytes: Buffer): boolean {
  if (bytes.length < 12) return false;
  if (mimeType === 'image/png') {
    return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  }
  if (mimeType === 'image/jpeg' || mimeType === 'image/jpg') {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mimeType === 'image/webp') {
    return bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP';
  }
  return false;
}

export function registerAdminUserRoutes(app: Express) {
  app.get('/api/admin/users', requirePermission('users.view'), (_req, res) => {
    const users = [...adminUsers.values()].map(publicUser);
    res.json({ success: true, users });
  });

  app.post('/api/admin/users', requirePermission('users.create'), (req, res) => {
    const email = normalizeEmail(req.body?.email);
    const displayName = String(req.body?.displayName || '').trim();
    const username = normalizeUsername(req.body?.username);
    const roleId = String(req.body?.roleId || '').trim();
    const status: AdminAccountStatus = String(req.body?.status || 'active').toLowerCase() === 'suspended' ? 'suspended' : 'active';

    if (!email || !email.includes('@')) {
      return res.status(400).json({ success: false, error: 'Email Google wajib diisi.' });
    }
    if (!displayName) {
      return res.status(400).json({ success: false, error: 'Nama tampilan wajib diisi.' });
    }
    const usernameError = validateUsername(username);
    if (usernameError) {
      return res.status(400).json({ success: false, error: usernameError });
    }
    const role = getRole(roleId);
    if (!role) {
      return res.status(400).json({ success: false, error: 'Role tidak valid.' });
    }
    if (findUserByEmail(email)) {
      return res.status(409).json({ success: false, error: 'Email sudah terdaftar sebagai akun admin.' });
    }
    if (isUsernameTaken(username)) {
      return res.status(409).json({ success: false, error: 'Username sudah digunakan. Pilih username lain.' });
    }
    if (roleId === SUPER_ADMIN_ROLE_ID && !requestHasPermission(res, 'users.assign_roles')) {
      return res.status(403).json({ success: false, error: 'Tidak memiliki izin menetapkan Super Admin.' });
    }

    const actor = actorOf(res);
    const now = new Date().toISOString();
    const user: AdminUser = {
      id: `usr-${randomUUID()}`,
      googleSubjectId: '',
      email,
      displayName,
      username,
      roleId,
      status,
      createdAt: now,
      createdBy: actor.email || actor.displayName,
      updatedAt: now,
      updatedBy: actor.email || actor.displayName,
      lastLoginAt: '',
      notes: String(req.body?.notes || '').trim()
    };
    adminUsers.set(user.id, user);

    logFromRequest(
      res,
      roleId === SUPER_ADMIN_ROLE_ID ? 'SUPERADMIN_CREATED' : 'USER_CREATED',
      `Created admin user ${email} role=${roleId}`,
      '',
      'success',
      { targetType: 'user', targetId: user.id, newValue: { email, roleId, status } }
    );
    res.status(201).json({ success: true, user: publicUser(user) });
  });

  app.patch('/api/admin/users/:id', requireAuth, (req, res) => {
    const user = findUserById(req.params.id);
    if (!user) return res.status(404).json({ success: false, error: 'User admin tidak ditemukan.' });

    const actor = actorOf(res);
    const isSelf = Boolean(actor.userId && actor.userId === user.id);
    const wantsRole = req.body?.roleId !== undefined;
    const wantsStatus = req.body?.status !== undefined;
    const wantsNotes = req.body?.notes !== undefined;
    const wantsDisplayName = req.body?.displayName !== undefined;
    const wantsUsername = req.body?.username !== undefined;
    const wantsPreferences = req.body?.preferences !== undefined;

    if (!isSelf && !requestHasPermission(res, 'users.edit')) {
      return denyPermission(res, 'users.edit');
    }
    if (wantsPreferences && !isSelf) {
      return res.status(403).json({ success: false, error: 'Preferensi hanya dapat diubah oleh pemilik akun.' });
    }
    if (isSelf && !requestHasPermission(res, 'users.edit')) {
      // Self-edit is allowed for profile fields only.
      if (wantsRole || wantsStatus || wantsNotes) {
        return denyPermission(res, 'users.edit');
      }
    }

    const before = { ...user };
    const nextDisplayName = wantsDisplayName ? String(req.body.displayName || '').trim() : user.displayName;
    const nextUsername = wantsUsername ? normalizeUsername(req.body.username) : String(user.username || '').trim();
    const nextNotes = wantsNotes ? String(req.body.notes || '').trim() : user.notes;

    if (wantsDisplayName && !nextDisplayName) {
      return res.status(400).json({ success: false, error: 'Nama tampilan wajib diisi.' });
    }
    if (wantsUsername || !String(user.username || '').trim()) {
      const usernameError = validateUsername(nextUsername);
      if (usernameError) {
        return res.status(400).json({ success: false, error: usernameError });
      }
      if (isUsernameTaken(nextUsername, user.id)) {
        return res.status(409).json({ success: false, error: 'Username sudah digunakan. Pilih username lain.' });
      }
    }

    let nextRoleId = user.roleId;
    if (wantsRole) {
      if (!requestHasPermission(res, 'users.assign_roles')) {
        return denyPermission(res, 'users.assign_roles');
      }
      const nextRole = getRole(String(req.body.roleId || '').trim());
      if (!nextRole) return res.status(400).json({ success: false, error: 'Role tidak valid.' });
      nextRoleId = nextRole.id;
    }

    let nextStatus = user.status;
    if (wantsStatus) {
      if (!requestHasPermission(res, 'users.suspend')) {
        return denyPermission(res, 'users.suspend');
      }
      nextStatus = String(req.body.status).toLowerCase() === 'suspended' ? 'suspended' : 'active';
    }

    const users = [...adminUsers.values()];
    if (!canRemoveOrDemoteLastSuperAdmin(users, user.id, nextRoleId, nextStatus)) {
      return res.status(409).json({
        success: false,
        error: 'Tidak dapat menurunkan atau menonaktifkan Super Admin aktif terakhir.'
      });
    }

    user.displayName = nextDisplayName;
    user.username = nextUsername;
    user.notes = nextNotes;
    user.roleId = nextRoleId;
    user.status = nextStatus;
    if (wantsPreferences) user.preferences = sanitizePreferences(req.body.preferences);

    user.updatedAt = new Date().toISOString();
    user.updatedBy = actor.email || actor.displayName;
    adminUsers.set(user.id, user);

    const roleOrStatusChanged = before.roleId !== user.roleId || before.status !== user.status;
    if (roleOrStatusChanged) {
      revokeUserSessions(user.id);
    } else if (before.displayName !== user.displayName || String(before.username || '') !== String(user.username || '')) {
      patchUserSessions(user);
    }

    let action = 'USER_UPDATED';
    if (before.status !== user.status) action = user.status === 'suspended' ? 'USER_SUSPENDED' : 'USER_ACTIVATED';
    if (before.roleId !== user.roleId) action = 'USER_ROLE_CHANGED';

    logFromRequest(res, action, `Updated admin user ${user.email} (${user.id})`, '', 'success', {
      targetType: 'user',
      targetId: user.id,
      previousValue: {
        roleId: before.roleId,
        status: before.status,
        displayName: before.displayName,
        username: before.username || ''
      },
      newValue: {
        roleId: user.roleId,
        status: user.status,
        displayName: user.displayName,
        username: user.username || ''
      }
    });
    res.json({ success: true, user: publicUser(user) });
  });

  // Mirrors the Apps Script upload route: the image is stored as a data URL on
  // the in-memory user record (this backend is not durable storage).
  app.post('/api/admin/profile/avatar', requireAuth, (req, res) => {
    const actor = actorOf(res);
    const user = actor.userId ? findUserById(actor.userId) : undefined;
    if (!user || user.status !== 'active') {
      return res.status(403).json({ success: false, error: 'Sesi ini tidak dapat mengunggah avatar.' });
    }

    const limit = consumeRateLimit(`avatar-user:${user.id}`, 5, 60 * 60 * 1000);
    if (!limit.ok) {
      res.setHeader('Retry-After', String(limit.retryAfter));
      return res.status(429).json({ success: false, code: 'RATE_LIMITED', error: 'Terlalu banyak unggahan avatar. Silakan coba lagi nanti.' });
    }

    const mimeType = String(req.body?.mimeType || '').trim().toLowerCase();
    const dataBase64 = String(req.body?.dataBase64 || '').trim();
    if (!AVATAR_TYPES[mimeType]) {
      return res.status(400).json({ success: false, error: 'Format avatar tidak didukung.' });
    }
    if (!dataBase64) {
      return res.status(400).json({ success: false, error: 'Data avatar kosong.' });
    }
    if (dataBase64.length > 2 * 1024 * 1024) {
      return res.status(400).json({ success: false, error: 'Ukuran avatar maksimal 1,5 MB.' });
    }

    const bytes = Buffer.from(dataBase64, 'base64');
    if (!bytes.length) {
      return res.status(400).json({ success: false, error: 'Data avatar tidak valid.' });
    }
    if (bytes.length > 1.5 * 1024 * 1024) {
      return res.status(400).json({ success: false, error: 'Ukuran avatar maksimal 1,5 MB.' });
    }
    if (!hasValidAvatarSignature(mimeType, bytes)) {
      return res.status(400).json({ success: false, error: 'Isi file tidak cocok dengan format gambar yang dipilih.' });
    }

    const url = `data:${mimeType};base64,${dataBase64}`;
    user.avatarUrl = url;
    user.updatedAt = new Date().toISOString();
    user.updatedBy = actor.email || actor.displayName;
    adminUsers.set(user.id, user);

    logFromRequest(res, 'USER_AVATAR_UPDATED', `Updated avatar for ${user.email}`, '', 'success', {
      targetType: 'user',
      targetId: user.id,
      outcome: 'success'
    });
    res.json({ success: true, url, user: publicUser(user) });
  });

  app.delete('/api/admin/users/:id', requirePermission('users.delete'), (req, res) => {
    const user = findUserById(req.params.id);
    if (!user) return res.status(404).json({ success: false, error: 'User admin tidak ditemukan.' });

    const actor = actorOf(res);
    if (actor.userId && actor.userId === user.id) {
      return res.status(409).json({ success: false, error: 'Tidak dapat menghapus akun Anda sendiri.' });
    }

    const remaining = [...adminUsers.values()].filter((u) => u.id !== user.id);
    if (user.roleId === SUPER_ADMIN_ROLE_ID && remaining.every((u) => u.roleId !== SUPER_ADMIN_ROLE_ID || u.status !== 'active')) {
      return res.status(409).json({ success: false, error: 'Tidak dapat menghapus Super Admin aktif terakhir.' });
    }

    revokeUserSessions(user.id);
    adminUsers.delete(user.id);
    logFromRequest(res, 'USER_DELETED', `Deleted admin user ${user.email} (${user.id})`, '', 'success', {
      targetType: 'user',
      targetId: user.id,
      previousValue: { email: user.email, roleId: user.roleId, status: user.status }
    });
    res.json({ success: true });
  });

  app.post('/api/admin/users/:id/revoke-sessions', requirePermission('system.manage_sessions'), (req, res) => {
    const user = findUserById(req.params.id);
    if (!user) return res.status(404).json({ success: false, error: 'User admin tidak ditemukan.' });
    const actor = actorOf(res);
    if (actor.userId === user.id) {
      return res.status(409).json({ success: false, error: 'Tidak dapat mencabut sesi akun Anda sendiri dari sini.' });
    }
    const removed = revokeUserSessions(user.id);
    logFromRequest(res, 'AUTH_SESSION_REVOKED', `Revoked sessions for ${user.email}`, '', 'success', {
      targetType: 'user',
      targetId: user.id,
      newValue: { revokedSessions: removed }
    });
    res.json({ success: true, revoked: removed });
  });

  app.get('/api/admin/sessions', requirePermission('system.manage_sessions'), (req, res) => {
    const userId = String(req.query.userId || '').trim();
    const now = Date.now();
    const list = [...sessions.entries()]
      .filter(([, s]) => s.expiresAt > now && (!userId || s.userId === userId))
      .map(([token, s]) => ({
        tokenPreview: `${token.slice(0, 8)}…`,
        userId: s.userId || '',
        email: s.email || '',
        displayName: s.displayName || '',
        expiresAt: new Date(s.expiresAt).toISOString(),
        roleId: s.roleId || s.role
      }));
    res.json({ success: true, sessions: list });
  });

  app.get('/api/admin/roles', requirePermission('roles.view'), (_req, res) => {
    res.json({ success: true, roles: [...roles.values()] });
  });

  app.post('/api/admin/roles', requirePermission('roles.create'), (req, res) => {
    const actor = actorOf(res);
    if (!actor.permissions?.includes('*') && !actor.permissions?.includes('roles.assign_permissions') && actor.roleId !== SUPER_ADMIN_ROLE_ID) {
      return res.status(403).json({ success: false, error: 'Tidak memiliki izin menetapkan izin role.' });
    }
    const name = String(req.body?.name || '').trim();
    if (!name) return res.status(400).json({ success: false, error: 'Nama role wajib diisi.' });
    const id = `role_${randomUUID().slice(0, 8)}`;
    const permissions = normalizePermissions(req.body?.permissions);
    const now = new Date().toISOString();
    const role = {
      id,
      name,
      description: String(req.body?.description || '').trim(),
      permissions,
      isSystem: false,
      protected: false,
      createdAt: now,
      createdBy: actor.email || actor.displayName,
      updatedAt: now,
      updatedBy: actor.email || actor.displayName
    };
    roles.set(id, role);
    logFromRequest(res, 'ROLE_CREATED', `Created role ${name} (${id})`, '', 'success', {
      targetType: 'role',
      targetId: id,
      newValue: { name, permissions }
    });
    res.status(201).json({ success: true, role });
  });

  app.patch('/api/admin/roles/:id', requirePermission('roles.edit'), (req, res) => {
    const role = roles.get(String(req.params.id));
    if (!role) return res.status(404).json({ success: false, error: 'Role tidak ditemukan.' });
    const actor = actorOf(res);
    if (!actor.permissions?.includes('*') && !actor.permissions?.includes('roles.assign_permissions') && actor.roleId !== SUPER_ADMIN_ROLE_ID) {
      return res.status(403).json({ success: false, error: 'Tidak memiliki izin menetapkan izin role.' });
    }

    const before = { name: role.name, permissions: [...role.permissions] };
    if (req.body?.name !== undefined) role.name = String(req.body.name || '').trim() || role.name;
    if (req.body?.description !== undefined) role.description = String(req.body.description || '').trim();
    if (role.id === SUPER_ADMIN_ROLE_ID) {
      role.permissions = [...ALL_PERMISSIONS];
      role.protected = true;
    } else if (req.body?.permissions !== undefined) {
      role.permissions = normalizePermissions(req.body.permissions);
    }
    role.updatedAt = new Date().toISOString();
    role.updatedBy = actor.email || actor.displayName;

    // Permission changes take effect immediately for every user on this role.
    for (const user of adminUsers.values()) {
      if (user.roleId === role.id) revokeUserSessions(user.id);
    }

    logFromRequest(res, 'ROLE_UPDATED', `Updated role ${role.name} (${role.id})`, '', 'success', {
      targetType: 'role',
      targetId: role.id,
      previousValue: before,
      newValue: { name: role.name, permissions: role.permissions }
    });
    res.json({ success: true, role });
  });

  app.delete('/api/admin/roles/:id', requirePermission('roles.delete'), (req, res) => {
    const role = roles.get(String(req.params.id));
    if (!role) return res.status(404).json({ success: false, error: 'Role tidak ditemukan.' });
    if (role.protected || role.id === SUPER_ADMIN_ROLE_ID) {
      return res.status(409).json({ success: false, error: 'Role terlindungi tidak dapat dihapus.' });
    }
    if ([...adminUsers.values()].some((u) => u.roleId === role.id)) {
      return res.status(409).json({ success: false, error: 'Role masih digunakan oleh akun admin.' });
    }
    roles.delete(role.id);
    logFromRequest(res, 'ROLE_DELETED', `Deleted role ${role.name} (${role.id})`, '', 'success', {
      targetType: 'role',
      targetId: role.id,
      previousValue: { name: role.name, permissions: role.permissions }
    });
    res.json({ success: true });
  });
}

function normalizePermissions(raw: unknown): PermissionId[] {
  if (!Array.isArray(raw)) return [];
  const allowed = new Set(ALL_PERMISSIONS);
  return raw.map((p) => String(p)).filter((p): p is PermissionId => allowed.has(p as PermissionId));
}
