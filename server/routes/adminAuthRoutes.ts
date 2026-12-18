import type { Express } from 'express';
import { randomUUID } from 'node:crypto';
import type { AdminRole } from '@/src/types/booking.js';
import { clearAdminSessionCookie, getBearerToken, logFromRequest, requireAuth, setAdminSessionCookie } from '@/server/auth.js';
import { consumeRateLimit, enforceRateLimit } from '@/server/rateLimit.js';
import {
  adminUsers,
  createUserSession,
  findUserByEmail,
  findUserById,
  findUserBySubject,
  getRole,
  publicUser,
  verifyGoogleIdToken
} from '@/server/rbac.js';
import {
  ADMIN_KEY,
  ADMIN_VIEWER_KEY,
  getSessionTtlMs,
  loginAttempts,
  sessions
} from '@/server/state.js';

/** Legacy key login is a development-only bridge, never a production fallback. */
function legacyAuthEnabled(): boolean {
  if (process.env.NODE_ENV === 'production') return false;
  return Boolean(ADMIN_KEY) && process.env.RANS_DEV_AUTH === 'true';
}

export function registerAdminAuthRoutes(app: Express) {
  app.post('/api/admin/google-login', async (req, res) => {
    if (!enforceRateLimit(req, res, 'admin-google-login-ip', 20, 15 * 60_000)) return;
    const credential = String(req.body?.credential || '').trim();
    if (!credential) {
      return res.status(400).json({ success: false, code: 'AUTH_FAILED', error: 'Google credential is required.' });
    }

    try {
      const identity = await verifyGoogleIdToken(credential);
      const accountLimit = consumeRateLimit(`admin-google-login-email:${identity.email}`, 8, 15 * 60_000);
      if (!accountLimit.ok) {
        res.setHeader('Retry-After', String(accountLimit.retryAfter));
        return res.status(429).json({
          success: false,
          code: 'RATE_LIMITED',
          error: 'Terlalu banyak percobaan masuk untuk akun ini. Silakan coba lagi nanti.'
        });
      }
      const user = findUserBySubject(identity.sub) || findUserByEmail(identity.email);
      if (!user) {
        return res.status(403).json({
          success: false,
          code: 'FORBIDDEN',
          error: 'Akun ini tidak memiliki akses'
        });
      }
      if (user.status !== 'active') {
        return res.status(403).json({
          success: false,
          code: 'ACCOUNT_SUSPENDED',
          error: 'Akun admin dinonaktifkan.'
        });
      }

      const now = new Date().toISOString();
      if (!user.googleSubjectId) user.googleSubjectId = identity.sub;
      if (identity.name && !user.displayName) user.displayName = identity.name;
      user.lastLoginAt = now;
      user.updatedAt = now;
      user.updatedBy = 'system:google-login';

      const role = getRole(user.roleId);
      if (!role) {
        return res.status(403).json({ success: false, code: 'FORBIDDEN', error: 'Role akun admin tidak valid.' });
      }

      const { token, expiresAt, permissions } = createUserSession(user, {
        ip: req.ip,
        userAgent: String(req.headers['user-agent'] || '')
      });

      res.locals.actor = {
        userId: user.id,
        googleSubjectId: user.googleSubjectId,
        email: user.email,
        displayName: user.displayName,
        username: user.username || '',
        roleId: role.id,
        roleName: role.name,
        label: user.displayName || user.email
      };
      logFromRequest(res, 'AUTH_LOGIN_SUCCESS', `Google login successful for ${user.email}`, '', 'success', {
        targetType: 'user',
        targetId: user.id,
        outcome: 'success',
        newValue: { roleId: role.id, email: user.email }
      });

      const expiresInSeconds = Math.max(1, Math.floor((expiresAt - Date.now()) / 1000));
      setAdminSessionCookie(res, token, expiresInSeconds);
      return res.json({
        success: true,
        expiresInSeconds,
        user: {
          id: user.id,
          email: user.email,
          displayName: user.displayName,
          username: user.username || '',
          roleId: role.id,
          roleName: role.name,
          status: user.status,
          avatarUrl: user.avatarUrl || '',
          permissions
        }
      });
    } catch (error: any) {
      return res.status(401).json({
        success: false,
        code: 'AUTH_FAILED',
        error: `Login Google gagal: ${error?.message || String(error)}`
      });
    }
  });

  app.get('/api/admin/me', requireAuth, (req, res) => {
    const session = res.locals.adminSession;
    if (session?.type === 'user') {
      const user = findUserByEmail(session.email);
      if (!user || user.status !== 'active') {
        return res.status(401).json({ success: false, code: 'AUTH_REQUIRED', error: 'Sesi tidak valid.' });
      }
      return res.json({ success: true, authenticated: true, user: publicUser(user) });
    }
    return res.json({
      success: true,
      authenticated: true,
      legacy: true,
      user: {
        id: 'legacy',
        email: '',
        displayName: session?.role === 'viewer' ? 'Admin (legacy viewer)' : 'Admin (legacy)',
        username: '',
        roleId: session?.role === 'viewer' ? 'legacy_viewer' : 'legacy_owner',
        roleName: session?.role === 'viewer' ? 'Legacy Viewer' : 'Legacy Owner',
        status: 'active',
        permissions: session?.role === 'owner' ? ['*'] : []
      }
    });
  });

  app.post('/api/admin/login', (req, res) => {
    if (!legacyAuthEnabled()) {
      return res.status(403).json({
        success: false,
        code: 'LEGACY_AUTH_DISABLED',
        error: 'Login kunci legacy dinonaktifkan. Gunakan Masuk dengan Google.'
      });
    }

    const ip = req.ip || 'unknown';
    const now = Date.now();
    const attempt = loginAttempts.get(ip);

    if (attempt && attempt.resetAt > now && attempt.count >= 8) {
      return res.status(429).json({
        success: false,
        code: 'RATE_LIMITED',
        error: 'Terlalu banyak percobaan. Coba lagi dalam 10 menit.'
      });
    }

    const key = String(req.body?.key || '').trim();
    let role: AdminRole | null = null;
    if (key && key === ADMIN_KEY) role = 'owner';
    else if (ADMIN_VIEWER_KEY && key === ADMIN_VIEWER_KEY) role = 'viewer';

    if (!role) {
      const next = attempt && attempt.resetAt > now
        ? { count: attempt.count + 1, resetAt: attempt.resetAt }
        : { count: 1, resetAt: now + 10 * 60 * 1000 };
      loginAttempts.set(ip, next);
      return res.status(401).json({
        success: false,
        code: 'AUTH_FAILED',
        error: 'Kunci akses admin salah.'
      });
    }

    loginAttempts.delete(ip);
    const token = randomUUID();
    const expiresAt = now + getSessionTtlMs();
    sessions.set(token, { expiresAt, role, type: 'legacy' });

    res.locals.actor = {
      userId: '',
      googleSubjectId: '',
      email: '',
      displayName: role === 'viewer' ? 'Admin (legacy viewer)' : 'Admin (legacy)',
      username: '',
      roleId: role === 'viewer' ? 'legacy_viewer' : 'legacy_owner',
      roleName: role === 'viewer' ? 'Legacy Viewer' : 'Legacy Owner',
      label: role === 'viewer' ? 'Admin (legacy viewer)' : 'Admin (legacy)'
    };
    logFromRequest(res, 'AUTH_LOGIN_SUCCESS', `Legacy key login successful (${role})`, '', 'success', {
      targetType: 'session',
      outcome: 'success'
    });

    const expiresInSeconds = Math.max(1, Math.floor((expiresAt - now) / 1000));
    setAdminSessionCookie(res, token, expiresInSeconds);
    return res.json({
      success: true,
      role,
      expiresInSeconds,
      devOnly: true
    });
  });

  app.post('/api/admin/logout', requireAuth, (req, res) => {
    const token = getBearerToken(req);
    if (token) sessions.delete(token);
    clearAdminSessionCookie(res);
    logFromRequest(res, 'AUTH_LOGOUT', 'Admin logged out', '', 'success', {
      targetType: 'session',
      outcome: 'success'
    });
    res.json({ success: true });
  });
}
