import type { Request, Response } from 'express';

interface Bucket {
  count: number;
  resetAt: number;
}

/**
 * Minimal in-memory fixed-window rate limiter for the Express deployment.
 *
 * It is intentionally dependency-free: the public API surface is small and
 * this avoids adding a runtime dependency. In a multi-instance deployment the
 * limits are per process, so the durable ceiling remains the platform/proxy
 * edge (see docs/ARCHITECTURE.md). Apps Script has its own CacheService-based
 * limiter mirroring the same policy.
 */
const buckets = new Map<string, Bucket>();
const MAX_ENTRIES = 5000;

export function clientIp(req: Request): string {
  // `req.ip` already honours `trust proxy` when configured in server.ts.
  return String(req.ip || req.socket?.remoteAddress || 'unknown');
}

export function consumeRateLimit(
  key: string,
  limit: number,
  windowMs: number
): { ok: boolean; retryAfter: number } {
  const now = Date.now();

  let current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    // Prune expired entries before admitting a new key. Never clear active
    // buckets: a high-cardinality flood must not reset existing limits.
    if (buckets.size >= MAX_ENTRIES) {
      for (const [entryKey, entry] of buckets) {
        if (entry.resetAt <= now) buckets.delete(entryKey);
      }
      if (buckets.size >= MAX_ENTRIES) {
        return { ok: false, retryAfter: Math.max(1, Math.ceil(windowMs / 1000)) };
      }
    }
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfter: 0 };
  }

  current.count += 1;
  if (current.count > limit) {
    return { ok: false, retryAfter: Math.max(1, Math.ceil((current.resetAt - now) / 1000)) };
  }
  return { ok: true, retryAfter: 0 };
}

/** Applies a limit and writes a 429 response when exceeded. */
export function enforceRateLimit(
  req: Request,
  res: Response,
  scope: string,
  limit: number,
  windowMs: number
): boolean {
  const result = consumeRateLimit(`${scope}:${clientIp(req)}`, limit, windowMs);
  if (result.ok) return true;
  res.setHeader('Retry-After', String(result.retryAfter));
  res.status(429).json({
    success: false,
    code: 'RATE_LIMITED',
    error: 'Terlalu banyak permintaan. Silakan tunggu sebentar lalu coba lagi.',
    retryAfter: result.retryAfter
  });
  return false;
}
