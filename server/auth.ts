import type { NextFunction, Request, Response } from 'express';
import { sessions } from './state.js';

export function getBearerToken(req: Request): string {
  const header = req.headers.authorization || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : '';
}

function readSession(token: string) {
  const session = token ? sessions.get(token) : undefined;
  const now = Date.now();

  for (const [key, entry] of sessions) {
    if (entry.expiresAt <= now) sessions.delete(key);
  }

  if (!token || !session || session.expiresAt <= now) return null;
  return session;
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const session = readSession(getBearerToken(req));
  if (!session) {
    return res.status(401).json({
      success: false,
      code: 'AUTH_REQUIRED',
      error: 'Sesi admin tidak valid atau sudah kedaluwarsa. Silakan masuk kembali.'
    });
  }

  res.locals.adminRole = session.role;
  next();
}

/** Rejects read-only viewer sessions on mutating endpoints. */
export function requireOwner(req: Request, res: Response, next: NextFunction) {
  const session = readSession(getBearerToken(req));
  if (!session) {
    return res.status(401).json({
      success: false,
      code: 'AUTH_REQUIRED',
      error: 'Sesi admin tidak valid atau sudah kedaluwarsa. Silakan masuk kembali.'
    });
  }
  res.locals.adminRole = session.role;
  if (session.role !== 'owner') {
    return res.status(403).json({
      success: false,
      code: 'FORBIDDEN',
      error: 'Akun ini hanya memiliki akses baca. Hubungi pemilik sistem untuk melakukan perubahan.'
    });
  }
  next();
}
