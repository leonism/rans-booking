import type { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'node:crypto';

/**
 * Attaches a request id to every response (`X-Request-Id` header and JSON
 * body). Idempotent so server.ts and route groups can both install it.
 */
export function attachRequestContext(req: Request, res: Response, next: NextFunction): void {
  if ((res.locals as Record<string, unknown>).requestId) {
    next();
    return;
  }
  const supplied = String(req.headers['x-request-id'] || '').trim();
  const requestId = /^[A-Za-z0-9._-]{1,64}$/.test(supplied) ? supplied : randomUUID();
  (res.locals as Record<string, unknown>).requestId = requestId;
  res.setHeader('X-Request-Id', requestId);

  const originalJson = res.json.bind(res);
  res.json = ((body: unknown) => {
    let payload = body;
    if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
      const record = payload as Record<string, unknown>;
      if (record.requestId === undefined) payload = { ...record, requestId };
    }
    return originalJson(payload);
  }) as Response['json'];

  next();
}
