import type { NextFunction, Request, Response } from 'express';
import type { AdminRole } from '@/src/types/booking.js';
import { addLog, sessions, type ServerSession } from '@/server/state.js';
import { findUserById, getRole, normalizeEmail } from '@/server/rbac.js';

export const ADMIN_SESSION_COOKIE = 'rans_admin_session';

function readCookie(req: Request, name: string): string {
  const cookieHeader = String(req.headers.cookie || '');
  for (const part of cookieHeader.split(';')) {
    const index = part.indexOf('=');
    if (index < 0 || part.slice(0, index).trim() !== name) continue;
    try { return decodeURIComponent(part.slice(index + 1).trim()); } catch { return ''; }
  }
  return '';
}

export function getBearerToken(req: Request): string {
  const header = req.headers.authorization || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (match?.[1]?.trim()) return match[1].trim();
  return readCookie(req, ADMIN_SESSION_COOKIE);
}

export function setAdminSessionCookie(res: Response, token: string, maxAgeSeconds: number): void {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  const maxAge = Math.max(1, Math.floor(maxAgeSeconds));
  res.setHeader('Set-Cookie', `${ADMIN_SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`);
}

export function clearAdminSessionCookie(res: Response): void {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader('Set-Cookie', `${ADMIN_SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT${secure}`);
}

function isCookieAuthenticatedRequest(req: Request): boolean {
  if (/^Bearer\s+\S+/i.test(String(req.headers.authorization || ''))) return false;
  return Boolean(readCookie(req, ADMIN_SESSION_COOKIE));
}

function isSameOriginRequest(req: Request): boolean {
  const origin = String(req.headers.origin || '').trim();
  if (!origin) return false;
  try {
    const actual = new URL(origin);
    const configured = String(process.env.APP_ORIGIN || '').trim();
    if (configured) return actual.origin === new URL(configured).origin;
    const requestHost = String(req.headers.host || '').trim().toLowerCase();
    return Boolean(requestHost) && actual.host.toLowerCase() === requestHost;
  } catch {
    return false;
  }
}

function enforceCookieCsrfProtection(req: Request, res: Response): boolean {
  if (!isCookieAuthenticatedRequest(req) || ['GET', 'HEAD', 'OPTIONS'].includes(req.method.toUpperCase())) return true;
  if (isSameOriginRequest(req)) return true;
  res.status(403).json({ success: false, code: 'CSRF_REJECTED', error: 'Permintaan lintas origin ditolak.' });
  return false;
}

function readSession(token: string): ServerSession | null {
  const session = token ? sessions.get(token) : undefined;
  const now = Date.now();

  for (const [key, entry] of sessions) {
    if (entry.expiresAt <= now) sessions.delete(key);
  }

  if (!token || !session || session.expiresAt <= now) return null;
  return session;
}

export interface RequestActor {
  userId: string;
  googleSubjectId: string;
  email: string;
  displayName: string;
  username: string;
  roleId: string;
  roleName: string;
  label: string;
  permissions: string[];
}

export function actorFromSession(session: ServerSession): RequestActor {
  if (session.type === 'user') {
    return {
      userId: session.userId || '',
      googleSubjectId: '',
      email: session.email || '',
      displayName: session.displayName || '',
      username: session.username || '',
      roleId: session.roleId || '',
      roleName: getRole(session.roleId)?.name || '',
      label: session.displayName || session.email || 'Admin',
      permissions: Array.isArray(session.permissions) ? [...session.permissions] : []
    };
  }
  const viewer = session.role === 'viewer';
  return {
    userId: '',
    googleSubjectId: '',
    email: '',
    displayName: viewer ? 'Admin (legacy viewer)' : 'Admin (legacy)',
    username: '',
    roleId: viewer ? 'legacy_viewer' : 'legacy_owner',
    roleName: viewer ? 'Legacy Viewer' : 'Legacy Owner',
    label: viewer ? 'Admin (legacy viewer)' : 'Admin (legacy)',
    permissions: viewer ? [] : ['*']
  };
}

function attachSession(res: Response, token: string, session: ServerSession): void {
  res.locals.adminToken = token;
  res.locals.adminSession = session;
  res.locals.adminRole = session.role as AdminRole;
  res.locals.actor = actorFromSession(session);
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!enforceCookieCsrfProtection(req, res)) return;
  const token = getBearerToken(req);
  const session = readSession(token);
  if (!session) {
    return res.status(401).json({
      success: false,
      code: 'AUTH_REQUIRED',
      error: 'Sesi admin tidak valid atau sudah kedaluwarsa. Silakan masuk kembali.'
    });
  }

  attachSession(res, token, session);
  next();
}

function sessionHasPermission(session: ServerSession, permission: string): boolean {
  if (session.type !== 'user') {
    if (session.role === 'owner') return true;
    return permission.endsWith('.view') || permission.endsWith('.export');
  }
  const user = findUserById(session.userId);
  if (!user || user.status !== 'active') return false;
  const role = getRole(user.roleId);
  if (!role) return false;
  if (role.id === 'role_super_admin') return true;
  return role.permissions.includes(permission as any);
}

/**
 * Central authorization middleware. Every protected operation declares the
 * permission it needs; the acting identity always comes from the session, never
 * from the request body.
 */
export function requirePermission(permission: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!enforceCookieCsrfProtection(req, res)) return;
    const token = getBearerToken(req);
    const session = readSession(token);
    if (!session) {
      return res.status(401).json({
        success: false,
        code: 'AUTH_REQUIRED',
        error: 'Sesi admin tidak valid atau sudah kedaluwarsa. Silakan masuk kembali.'
      });
    }

    const actor = actorFromSession(session);
    const user = session.type === 'user' ? findUserById(session.userId) : null;
    if (session.type === 'user' && (!user || user.status !== 'active')) {
      sessions.delete(token);
      addLog('AUTH_ACCESS_DENIED', actor.label, `Access denied for ${permission}: account inactive`, '', 'failed', {
        actorUserId: actor.userId,
        actorEmail: normalizeEmail(actor.email),
        actorDisplayName: actor.displayName,
        actorRole: actor.roleId,
        outcome: 'failure'
      });
      return res.status(403).json({
        success: false,
        code: 'FORBIDDEN',
        error: 'Akun admin dinonaktifkan.'
      });
    }

    if (!sessionHasPermission(session, permission)) {
      addLog('AUTH_ACCESS_DENIED', actor.label, `Access denied for permission ${permission}`, '', 'failed', {
        actorUserId: actor.userId,
        actorEmail: normalizeEmail(actor.email),
        actorDisplayName: actor.displayName,
        actorRole: actor.roleId,
        outcome: 'failure',
        targetType: 'permission',
        targetId: permission
      });
      return res.status(403).json({
        success: false,
        code: 'FORBIDDEN',
        error: 'Anda tidak memiliki izin untuk tindakan ini.'
      });
    }

    // Keep the resolved permission snapshot fresh for downstream handlers.
    if (user) {
      const role = getRole(user.roleId);
      session.roleId = user.roleId;
      session.permissions = role ? [...role.permissions] : [];
      session.role = role?.id === 'role_super_admin' || session.permissions.some((p) => !p.endsWith('.view'))
        ? 'owner'
        : 'viewer';
    }

    attachSession(res, token, session);
    next();
  };
}

/** Legacy owner-only middleware retained for compatibility with older routes. */
export function requireOwner(req: Request, res: Response, next: NextFunction) {
  if (!enforceCookieCsrfProtection(req, res)) return;
  const token = getBearerToken(req);
  const session = readSession(token);
  if (!session) {
    return res.status(401).json({
      success: false,
      code: 'AUTH_REQUIRED',
      error: 'Sesi admin tidak valid atau sudah kedaluwarsa. Silakan masuk kembali.'
    });
  }
  if (session.role !== 'owner') {
    return res.status(403).json({
      success: false,
      code: 'FORBIDDEN',
      error: 'Akun ini hanya memiliki akses baca.'
    });
  }

  attachSession(res, token, session);
  next();
}

/** True when the authenticated request session currently holds a permission. */
export function requestHasPermission(res: Response, permission: string): boolean {
  const session = res.locals.adminSession as ServerSession | undefined;
  if (!session) return false;
  return sessionHasPermission(session, permission);
}

/** Sends a consistent 403 and writes the denied-access audit event. */
export function denyPermission(res: Response, permission: string): Response {
  const actor = (res.locals.actor as RequestActor | undefined) || null;
  addLog(
    'AUTH_ACCESS_DENIED',
    actor?.label || 'System',
    `Access denied for permission ${permission}`,
    '',
    'failed',
    {
      actorUserId: actor?.userId || '',
      actorEmail: actor?.email || '',
      actorDisplayName: actor?.displayName || '',
      actorRole: actor?.roleId || '',
      outcome: 'failure',
      targetType: 'permission',
      targetId: permission
    }
  );
  return res.status(403).json({
    success: false,
    code: 'FORBIDDEN',
    error: 'Anda tidak memiliki izin untuk tindakan ini.'
  });
}

/** Writes an audit row attributed to the authenticated request actor. */
export function logFromRequest(
  res: Response,
  action: string,
  details: string,
  bookingId?: string,
  status?: string,
  meta: Record<string, unknown> = {}
): void {
  const actor = (res.locals.actor as RequestActor | undefined) || {
    userId: '',
    googleSubjectId: '',
    email: '',
    displayName: 'System',
    username: '',
    roleId: '',
    roleName: '',
    label: 'System',
    permissions: []
  };
  const outcome =
    status === 'failed'
      ? 'failure'
      : status === 'skipped'
        ? 'skipped'
        : String(meta.outcome || 'success');
  addLog(action, actor.label, details, bookingId, status, {
    actorUserId: actor.userId,
    actorGoogleSubjectId: actor.googleSubjectId,
    actorEmail: actor.email,
    actorDisplayName: actor.displayName,
    actorUsername: actor.username,
    actorRole: actor.roleId,
    targetType: String(meta.targetType || (bookingId ? 'booking' : '')),
    targetId: String(meta.targetId || bookingId || ''),
    previousValue: meta.previousValue === undefined ? '' : JSON.stringify(meta.previousValue),
    newValue: meta.newValue === undefined ? '' : JSON.stringify(meta.newValue),
    requestId: `req-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    outcome,
    ipAddress: String(meta.ipAddress || ''),
    userAgent: String(meta.userAgent || '')
  });
}
