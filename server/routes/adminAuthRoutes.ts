import type { Express } from 'express';
import { randomUUID } from 'node:crypto';
import type { AdminRole } from '../../src/types/booking.js';
import { getBearerToken, requireAuth } from '../auth.js';
import {
  ADMIN_KEY,
  ADMIN_VIEWER_KEY,
  addLog,
  getSessionTtlMs,
  loginAttempts,
  sessions
} from '../state.js';

export function registerAdminAuthRoutes(app: Express) {
  app.post('/api/admin/login', (req, res) => {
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
    const token = randomUUID().replace(/-/g, '');
    const ttlMs = getSessionTtlMs();
    sessions.set(token, { expiresAt: now + ttlMs, role });
    addLog('ADMIN_LOGIN', role === 'owner' ? 'Admin' : 'Admin (viewer)', 'Admin logged in to the local API', '');

    res.json({ success: true, token, role, expiresInSeconds: Math.floor(ttlMs / 1000) });
  });

  app.post('/api/admin/logout', requireAuth, (req, res) => {
    sessions.delete(getBearerToken(req));
    res.json({ success: true });
  });
}
