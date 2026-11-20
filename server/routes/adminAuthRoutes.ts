import type { Express } from 'express';
import { randomUUID } from 'node:crypto';
import { getBearerToken, requireAuth } from '../auth.js';
import { ADMIN_KEY, SESSION_TTL_MS, addLog, loginAttempts, sessions } from '../state.js';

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
    if (!key || key !== ADMIN_KEY) {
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
    sessions.set(token, now + SESSION_TTL_MS);
    addLog('ADMIN_LOGIN', 'Admin', 'Admin logged in to the local API', '');

    res.json({ success: true, token, expiresInSeconds: Math.floor(SESSION_TTL_MS / 1000) });
  });

  app.post('/api/admin/logout', requireAuth, (req, res) => {
    sessions.delete(getBearerToken(req));
    res.json({ success: true });
  });
}
