import type { NextFunction, Request, Response } from 'express';
import { sessions } from './state.js';

export function getBearerToken(req: Request): string {
  const header = req.headers.authorization || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : '';
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = getBearerToken(req);
  const expiresAt = token ? sessions.get(token) : undefined;
  const now = Date.now();

  for (const [key, expiry] of sessions) {
    if (expiry <= now) sessions.delete(key);
  }

  if (!token || !expiresAt || expiresAt <= now) {
    return res.status(401).json({
      success: false,
      code: 'AUTH_REQUIRED',
      error: 'Sesi admin tidak valid atau sudah kedaluwarsa. Silakan masuk kembali.'
    });
  }

  next();
}
