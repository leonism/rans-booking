import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { z } from 'zod';
import {
  createBookingService,
  isValidDate,
  isValidTime,
  sha256Hex,
  stableStringify,
  type BookingService,
  type Env,
  type ServiceFailure,
  type ServiceResult
} from './service';

const MAX_BODY_BYTES = 32 * 1024;
const CONFIRMATION_TTL_MS = 5 * 60 * 1000;
const MAX_USED_TOKENS = 5000;

const SERVER_CARD = {
  $schema: 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
  name: 'dev.rans-booking/booking-mcp',
  version: '1.0.0',
  description:
    'MCP tools for RAnS visit booking. Read config and slots, create bookings, and manage bookings with bookingId + confirmationCode capability auth. State-changing tools require preview confirmation.',
  remotes: [
    { type: 'streamable-http', url: 'https://rans-booking-mcp.gerryleonugroho.workers.dev/mcp' }
  ]
} as const;

const ALLOWED_METHODS: Record<string, string> = {
  '/api/health': 'GET',
  '/api/config': 'GET',
  '/api/public/bookings': 'GET',
  '/api/slots': 'GET',
  '/api/bookings': 'POST',
  '/api/public/bookings/lookup': 'POST',
  '/api/public/bookings/reschedule': 'POST',
  '/api/public/bookings/cancel': 'POST',
  '/api/webhook/proxy': 'POST'
};

type JsonRecord = Record<string, unknown>;

function asRecord(value: unknown): JsonRecord | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as JsonRecord) : null;
}

function requestIdFor(_request: Request): string {
  // The server-generated ID is the canonical audit/correlation key.
  return crypto.randomUUID();
}

function clientRequestIdFor(request: Request): string {
  const supplied = String(request.headers.get('x-request-id') || '').trim();
  return /^[A-Za-z0-9._-]{1,64}$/.test(supplied) ? supplied : '';
}

function clientIdFor(request: Request): string {
  const cf = String(request.headers.get('cf-connecting-ip') || '').trim();
  if (cf) return cf.slice(0, 100);
  const forwarded = String(request.headers.get('x-forwarded-for') || '').split(',')[0].trim();
  if (forwarded) return forwarded.slice(0, 100);
  return 'anonymous';
}

function originFor(request: Request, env: Env): string {
  const configured = String(env.RANS_BOOKING_ALLOWED_ORIGINS || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  const origin = String(request.headers.get('origin') || '').trim();
  if (!configured.length || configured.includes('*')) {
    return origin && configured.includes('*') ? origin : '*';
  }
  return origin && configured.includes(origin) ? origin : configured[0];
}

function baseHeaders(request: Request, env: Env, requestId: string): Record<string, string> {
  const headers: Record<string, string> = {
    'access-control-allow-origin': originFor(request, env),
    'access-control-expose-headers': 'x-request-id, retry-after, mcp-session-id',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'x-request-id': requestId,
    vary: 'Origin'
  };
  if (headers['access-control-allow-origin'] !== '*') {
    headers['access-control-allow-credentials'] = 'false';
  }
  return headers;
}

type LogLevel = 'info' | 'warn' | 'error';
function logEvent(level: LogLevel, event: Record<string, unknown>): void {
  const payload = { ts: new Date().toISOString(), level, service: 'rans-booking-mcp', ...event };
  const line = JSON.stringify(payload);
  if (level === 'error') console.error(line);
  else if (level === 'warn') console.warn(line);
  else console.log(line);
}

function jsonResponse(
  request: Request,
  env: Env,
  requestId: string,
  body: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...baseHeaders(request, env, requestId),
      'content-type': 'application/json; charset=utf-8',
      ...extraHeaders
    }
  });
}

function failureBody(failure: ServiceFailure, requestId: string): JsonRecord {
  return {
    success: false,
    code: failure.code,
    error: failure.message,
    requestId,
    ...(failure.retryAfter !== undefined ? { retryAfter: failure.retryAfter } : {})
  };
}

function serviceResponse(
  request: Request,
  env: Env,
  requestId: string,
  result: ServiceResult
): Response {
  if (!result.ok) {
    logEvent(result.status >= 500 ? 'error' : 'warn', {
      event: 'api_result',
      requestId,
      method: request.method,
      path: new URL(request.url).pathname,
      status: result.status,
      code: result.code
    });
    return jsonResponse(request, env, requestId, failureBody(result, requestId), result.status, {
      ...(result.retryAfter !== undefined ? { 'retry-after': String(result.retryAfter) } : {})
    });
  }
  const responseWarnings = Array.isArray(result.body.warnings)
    ? result.body.warnings.filter((item): item is string => item === 'NOTIFICATION_FAILED' || item === 'CALENDAR_SYNC_FAILED')
    : [];
  const rawSideEffects = asRecord(result.body.sideEffects);
  const safeSideEffects: JsonRecord = {};
  if (rawSideEffects?.committed === true) {
    safeSideEffects.committed = true;
    const rawNotification = asRecord(rawSideEffects.notification);
    if (rawNotification) {
      const notification: JsonRecord = {};
      for (const key of ['visitor', 'admin']) {
        const value = rawNotification[key];
        if (value === 'ok' || value === 'failed' || value === 'skipped') notification[key] = value;
      }
      if (Object.keys(notification).length) safeSideEffects.notification = notification;
    } else if (rawSideEffects.notification === 'ok' || rawSideEffects.notification === 'failed' || rawSideEffects.notification === 'skipped') {
      safeSideEffects.notification = rawSideEffects.notification;
    }
    if (rawSideEffects.calendar === 'ok' || rawSideEffects.calendar === 'failed' || rawSideEffects.calendar === 'skipped') {
      safeSideEffects.calendar = rawSideEffects.calendar;
    }
  }
  logEvent(responseWarnings.length ? 'warn' : 'info', {
    event: 'api_result',
    requestId,
    method: request.method,
    path: new URL(request.url).pathname,
    status: result.status,
    ok: true,
    ...(responseWarnings.length ? { warnings: Array.from(new Set(responseWarnings)) } : {}),
    ...(Object.keys(safeSideEffects).length ? { sideEffects: safeSideEffects } : {})
  });
  return jsonResponse(
    request,
    env,
    requestId,
    { ...result.body, requestId },
    result.status
  );
}

type ParsedBody =
  | { ok: true; body: JsonRecord }
  | { ok: false; code: string; error: string; status: number };

async function parseJsonBody(request: Request): Promise<ParsedBody> {
  const contentType = String(request.headers.get('content-type') || '').toLowerCase();
  if (!contentType.includes('application/json')) {
    return {
      ok: false,
      status: 415,
      code: 'UNSUPPORTED_MEDIA_TYPE',
      error: 'Content-Type harus application/json.'
    };
  }
  const declaredLength = Number(request.headers.get('content-length') || '0');
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    return { ok: false, status: 413, code: 'PAYLOAD_TOO_LARGE', error: 'Payload terlalu besar.' };
  }
  let text: string;
  try {
    text = await request.text();
  } catch {
    return { ok: false, status: 400, code: 'INVALID_JSON', error: 'Payload JSON tidak valid.' };
  }
  if (new TextEncoder().encode(text).byteLength > MAX_BODY_BYTES) {
    return { ok: false, status: 413, code: 'PAYLOAD_TOO_LARGE', error: 'Payload terlalu besar.' };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, status: 400, code: 'INVALID_JSON', error: 'Payload JSON tidak valid.' };
  }
  const record = asRecord(parsed);
  if (!record) {
    return { ok: false, status: 400, code: 'VALIDATION_ERROR', error: 'Payload JSON harus berupa objek.' };
  }
  return { ok: true, body: record };
}

type IdempotencyBodyResult =
  | { ok: true; body: JsonRecord }
  | { ok: false; failure: ServiceFailure };

function applyIdempotencyHeader(body: JsonRecord, request: Request): IdempotencyBodyResult {
  const headerKey = String(request.headers.get('idempotency-key') || '').trim();
  if (!headerKey) return { ok: true, body };
  const bodyKey = body.idempotencyKey;
  if (bodyKey !== undefined && bodyKey !== null && bodyKey !== '' && String(bodyKey).trim() !== headerKey) {
    return {
      ok: false,
      failure: {
        ok: false,
        status: 400,
        code: 'VALIDATION_ERROR',
        message: 'Idempotency-Key header tidak sesuai dengan idempotencyKey pada body.'
      }
    };
  }
  return { ok: true, body: { ...body, idempotencyKey: headerKey } };
}

export interface ConfirmationGrant {
  token: string;
  expiresAt: string;
}

function createConfirmationIssuer(secretInput: string) {
  const encoder = new TextEncoder();
  const secret = secretInput || crypto.randomUUID();
  const keyPromise = crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
  const used = new Map<string, number>();

  function toBase64Url(bytes: Uint8Array): string {
    let binary = '';
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function fromBase64Url(value: string): Uint8Array | null {
    if (!/^[A-Za-z0-9_-]+$/.test(value)) return null;
    try {
      const padded = value.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (value.length % 4)) % 4);
      const binary = atob(padded);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
      return bytes;
    } catch {
      return null;
    }
  }

  function pruneUsed(now: number): void {
    if (used.size < MAX_USED_TOKENS) return;
    for (const [jti, exp] of used) {
      if (exp <= now) used.delete(jti);
    }
  }

  async function payloadHash(action: string, args: JsonRecord): Promise<string> {
    return sha256Hex(stableStringify({ action, args }));
  }

  async function issue(action: string, args: JsonRecord): Promise<ConfirmationGrant> {
    const now = Date.now();
    const jti = crypto.randomUUID();
    const exp = now + CONFIRMATION_TTL_MS;
    const payload = {
      v: 1,
      action,
      hash: await payloadHash(action, args),
      iat: now,
      exp,
      jti
    };
    const payloadPart = toBase64Url(encoder.encode(JSON.stringify(payload)));
    const key = await keyPromise;
    const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(payloadPart));
    return {
      token: `${payloadPart}.${toBase64Url(new Uint8Array(signature))}`,
      expiresAt: new Date(exp).toISOString()
    };
  }

  async function verify(
    token: string,
    action: string,
    args: JsonRecord
  ): Promise<{ ok: true; jti: string } | { ok: false; code: string; message: string }> {
    const [payloadPart, signaturePart, extra] = String(token || '').split('.');
    if (!payloadPart || !signaturePart || extra !== undefined) {
      return { ok: false, code: 'CONFIRMATION_INVALID', message: 'Token konfirmasi tidak valid.' };
    }
    const signature = fromBase64Url(signaturePart);
    const payloadBytes = fromBase64Url(payloadPart);
    if (!signature || !payloadBytes) {
      return { ok: false, code: 'CONFIRMATION_INVALID', message: 'Token konfirmasi tidak valid.' };
    }
    const key = await keyPromise;
    const validSignature = await crypto.subtle.verify(
      'HMAC',
      key,
      signature,
      encoder.encode(payloadPart)
    );
    if (!validSignature) {
      return { ok: false, code: 'CONFIRMATION_INVALID', message: 'Token konfirmasi tidak valid.' };
    }
    let payload: JsonRecord; // JSON payload checked below
    try {
      const text = new TextDecoder().decode(payloadBytes);
      const parsed = JSON.parse(text);
      const record = asRecord(parsed);
      if (!record) throw new Error('not object');
      payload = record;
    } catch {
      return { ok: false, code: 'CONFIRMATION_INVALID', message: 'Token konfirmasi tidak valid.' };
    }
    const now = Date.now();
    if (
      payload.v !== 1 ||
      payload.action !== action ||
      typeof payload.hash !== 'string' ||
      typeof payload.exp !== 'number' ||
      typeof payload.jti !== 'string' ||
      payload.jti.length < 1 ||
      payload.jti.length > 128
    ) {
      return { ok: false, code: 'CONFIRMATION_INVALID', message: 'Token konfirmasi tidak valid.' };
    }
    if (payload.exp <= now) {
      return {
        ok: false,
        code: 'CONFIRMATION_EXPIRED',
        message: 'Token konfirmasi sudah kedaluwarsa. Minta pratinjau baru lalu konfirmasi lagi.'
      };
    }
    const expectedHash = await payloadHash(action, args);
    if (payload.hash !== expectedHash) {
      return {
        ok: false,
        code: 'CONFIRMATION_MISMATCH',
        message: 'Token konfirmasi tidak cocok dengan data permintaan. Minta pratinjau baru.'
      };
    }
    pruneUsed(now);
    if (used.has(payload.jti)) {
      return {
        ok: false,
        code: 'CONFIRMATION_INVALID',
        message: 'Token konfirmasi sudah dipakai. Minta pratinjau baru.'
      };
    }
    used.set(payload.jti, payload.exp);
    return { ok: true, jti: payload.jti };
  }

  return { issue, verify };
}

type ConfirmationIssuer = ReturnType<typeof createConfirmationIssuer>;

function mcpResult(
  result: ServiceResult,
  extra: JsonRecord = {},
  trace?: { requestId?: string; action: string }
) {
  const payload: JsonRecord = result.ok
    ? { ...result.body, ...extra }
    : { success: false, code: result.code, error: result.message, ...(result.retryAfter !== undefined ? { retryAfter: result.retryAfter } : {}) };
  if (trace?.requestId) {
    const warnings = result.ok && Array.isArray(result.body.warnings)
      ? result.body.warnings.filter((item): item is string => item === 'NOTIFICATION_FAILED' || item === 'CALENDAR_SYNC_FAILED')
      : [];
    const rawSideEffects = result.ok ? asRecord(result.body.sideEffects) : null;
    const sideEffects: JsonRecord = {};
    if (rawSideEffects?.committed === true) {
      sideEffects.committed = true;
      const notification = asRecord(rawSideEffects.notification);
      if (notification) {
        const safeNotification: JsonRecord = {};
        for (const key of ['visitor', 'admin']) {
          const value = notification[key];
          if (value === 'ok' || value === 'failed' || value === 'skipped') safeNotification[key] = value;
        }
        if (Object.keys(safeNotification).length) sideEffects.notification = safeNotification;
      } else if (rawSideEffects.notification === 'ok' || rawSideEffects.notification === 'failed' || rawSideEffects.notification === 'skipped') {
        sideEffects.notification = rawSideEffects.notification;
      }
      if (rawSideEffects.calendar === 'ok' || rawSideEffects.calendar === 'failed' || rawSideEffects.calendar === 'skipped') {
        sideEffects.calendar = rawSideEffects.calendar;
      }
    }
    logEvent(!result.ok ? (result.status >= 500 ? 'error' : 'warn') : warnings.length ? 'warn' : 'info', {
      event: 'mcp_tool_result',
      requestId: trace.requestId,
      action: trace.action,
      status: result.status,
      code: result.ok ? (warnings[0] || 'OK') : result.code,
      ...(warnings.length ? { warnings: Array.from(new Set(warnings)) } : {}),
      ...(Object.keys(sideEffects).length ? { sideEffects } : {})
    });
  }
  return {
    content: [{ type: 'text' as const, text: JSON.stringify(payload, null, 2) }],
    structuredContent: payload,
    isError: !result.ok
  };
}

function mcpFailure(code: string, message: string) {
  const payload = { success: false, code, error: message };
  return {
    content: [{ type: 'text' as const, text: JSON.stringify(payload, null, 2) }],
    structuredContent: payload,
    isError: true
  };
}

function withoutConfirmationFields(args: JsonRecord): JsonRecord {
  const { dryRun: _dryRun, confirm: _confirm, confirmationToken: _token, ...rest } = args;
  return rest;
}

const bookingDateSchema = z
  .string()
  .refine((value) => isValidDate(value), 'Tanggal harus berformat YYYY-MM-DD dan valid.');
const bookingTimeSchema = z
  .string()
  .refine((value) => isValidTime(value), 'Jam harus berformat HH:mm 24 jam.');
const idempotencyKeySchema = z
  .string()
  .min(1)
  .max(128)
  .regex(/^[\x21-\x7E]+$/, 'Idempotency key tidak valid.');
const confirmationCodeSchema = z.string().min(1).max(160);
const bookingIdSchema = z.string().min(1).max(160);

const createBookingArgsSchema = z
  .object({
    visitorName: z.string().min(3).max(120),
    whatsapp: z.string().min(9).max(32),
    email: z.string().email().max(254),
    organization: z.string().max(150).optional(),
    visitorCount: z.number().int().min(1).max(1000),
    visitDate: bookingDateSchema,
    timeSlotStart: bookingTimeSchema,
    timeSlotEnd: bookingTimeSchema,
    purpose: z.string().min(1).max(80),
    donationNotes: z.string().max(1000).optional(),
    source: z.string().max(64).optional(),
    idempotencyKey: idempotencyKeySchema.optional(),
    dryRun: z.boolean().optional(),
    confirm: z.boolean().optional(),
    confirmationToken: z.string().max(4096).optional()
  })
  .strict();

const rescheduleBookingArgsSchema = z
  .object({
    bookingId: bookingIdSchema,
    confirmationCode: confirmationCodeSchema,
    visitDate: bookingDateSchema,
    timeSlotStart: bookingTimeSchema,
    idempotencyKey: idempotencyKeySchema.optional(),
    dryRun: z.boolean().optional(),
    confirm: z.boolean().optional(),
    confirmationToken: z.string().max(4096).optional()
  })
  .strict();

const cancelBookingArgsSchema = z
  .object({
    bookingId: bookingIdSchema,
    confirmationCode: confirmationCodeSchema,
    reason: z.string().max(500).optional(),
    idempotencyKey: idempotencyKeySchema.optional(),
    dryRun: z.boolean().optional(),
    confirm: z.boolean().optional(),
    confirmationToken: z.string().max(4096).optional()
  })
  .strict();

function createServer(service: BookingService, confirmations: ConfirmationIssuer, clientId: string, requestId: string) {
  const context = { clientId, requestId };
  const server = new McpServer({ name: 'rans-booking-mcp', version: '1.0.0' });

  async function confirmedMutation(
    action: string,
    rawArgs: JsonRecord,
    preview: () => Promise<ServiceResult>,
    execute: (confirmedArgs: JsonRecord) => Promise<ServiceResult>
  ) {
    const cleanArgs = withoutConfirmationFields(rawArgs);
    if (rawArgs.confirm === true) {
      const token = typeof rawArgs.confirmationToken === 'string' ? rawArgs.confirmationToken : '';
      if (!token) {
        return mcpFailure(
          'CONFIRMATION_REQUIRED',
          'Konfirmasi eksplisit diperlukan. Jalankan tanpa confirm untuk pratinjau, lalu kirim ulang dengan confirm: true dan confirmationToken.'
        );
      }
      const verified = await confirmations.verify(token, action, cleanArgs);
      if (!verified.ok) return mcpFailure(verified.code, verified.message);
      // Cross-isolate token reuse is deduped by the durable backend ledger.
      const confirmedArgs =
        typeof cleanArgs.idempotencyKey === 'string' && cleanArgs.idempotencyKey
          ? cleanArgs
          : { ...cleanArgs, idempotencyKey: `mcp-${verified.jti}` };
      return mcpResult(await execute(confirmedArgs), {}, { requestId: context.requestId, action });
    }
    const previewResult = await preview();
    if (!previewResult.ok) return mcpResult(previewResult, {}, { requestId: context.requestId, action });
    const grant = await confirmations.issue(action, cleanArgs);
    return mcpResult(previewResult, {
      requiresConfirmation: true,
      confirmationToken: grant.token,
      confirmationExpiresAt: grant.expiresAt,
      nextStep:
        'Tunjukkan pratinjau ke manusia. Hanya setelah disetujui, panggil tool yang sama dengan argumen identik, confirm: true, dan confirmationToken.'
    }, { requestId: context.requestId, action });
  }

  server.registerTool(
    'get_booking_config',
    {
      title: 'Get booking configuration',
      description:
        'Read sanitized public booking rules/config (no account). Use before creating or changing a booking.',
      inputSchema: z.object({}).strict(),
      annotations: {
        title: 'Get booking configuration',
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false
      }
    },
    async () => mcpResult(await service.getConfig(context), {}, { requestId: context.requestId, action: 'get_booking_config' })
  );

  server.registerTool(
    'get_available_slots',
    {
      title: 'Get available visit slots',
      description:
        'List slot availability and daily capacity for a date (YYYY-MM-DD, Asia/Jakarta business date). Read-only.',
      inputSchema: z.object({ date: bookingDateSchema }).strict(),
      annotations: {
        title: 'Get available visit slots',
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false
      }
    },
    async ({ date }) => mcpResult(await service.getSlots(date, context), {}, { requestId: context.requestId, action: 'get_available_slots' })
  );

  server.registerTool(
    'create_booking',
    {
      title: 'Create visit booking',
      description:
        'Create a visitor booking on behalf of a human. No user account. First call without confirm returns a validation preview and short-lived confirmationToken bound to the payload. After the human explicitly approves the shown details, call again with identical arguments plus confirm: true and that token. Returns booking id and confirmationCode (secret bearer capability) only on real creation. Use idempotencyKey for safe retries.',
      inputSchema: createBookingArgsSchema,
      annotations: {
        title: 'Create visit booking',
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: true
      }
    },
    async (args) => {
      const rawArgs = args as JsonRecord;
      const cleanArgs = withoutConfirmationFields(rawArgs);
      return confirmedMutation(
        'create_booking',
        rawArgs,
        async () => service.createBooking({ ...cleanArgs, dryRun: true }, context),
        async (confirmedArgs) => service.createBooking(confirmedArgs, context)
      );
    }
  );

  server.registerTool(
    'lookup_booking',
    {
      title: 'Lookup booking',
      description:
        'Lookup an existing booking and self-service permissions. Capability auth: requires bookingId + confirmationCode (secret bearer capability). Read-only; never exposes verification codes for other bookings.',
      inputSchema: z
        .object({
          bookingId: bookingIdSchema,
          confirmationCode: confirmationCodeSchema
        })
        .strict(),
      annotations: {
        title: 'Lookup booking',
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false
      }
    },
    async ({ bookingId, confirmationCode }) =>
      mcpResult(await service.lookupBooking({ bookingId, confirmationCode }, context), {}, { requestId: context.requestId, action: 'lookup_booking' })
  );

  server.registerTool(
    'reschedule_booking',
    {
      title: 'Reschedule booking',
      description:
        'Reschedule an existing booking. Capability auth: bookingId + confirmationCode. First call without confirm returns a slot/capacity preview and short-lived confirmationToken bound to the payload. After human approval, call again with identical arguments plus confirm: true and that token. Use idempotencyKey for safe retries.',
      inputSchema: rescheduleBookingArgsSchema,
      annotations: {
        title: 'Reschedule booking',
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: false,
        openWorldHint: true
      }
    },
    async (args) => {
      const rawArgs = args as JsonRecord;
      const cleanArgs = withoutConfirmationFields(rawArgs);
      return confirmedMutation(
        'reschedule_booking',
        rawArgs,
        async () => service.rescheduleBooking({ ...cleanArgs, dryRun: true }, context),
        async (confirmedArgs) => service.rescheduleBooking(confirmedArgs, context)
      );
    }
  );

  server.registerTool(
    'cancel_booking',
    {
      title: 'Cancel booking',
      description:
        'Cancel an existing booking. Capability auth: bookingId + confirmationCode. First call without confirm returns a cancellation preview and short-lived confirmationToken bound to the payload. After human approval, call again with identical arguments plus confirm: true and that token. Use idempotencyKey for safe retries.',
      inputSchema: cancelBookingArgsSchema,
      annotations: {
        title: 'Cancel booking',
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: false,
        openWorldHint: true
      }
    },
    async (args) => {
      const rawArgs = args as JsonRecord;
      const cleanArgs = withoutConfirmationFields(rawArgs);
      return confirmedMutation(
        'cancel_booking',
        rawArgs,
        async () => service.cancelBooking({ ...cleanArgs, dryRun: true }, context),
        async (confirmedArgs) => service.cancelBooking(confirmedArgs, context)
      );
    }
  );

  return server;
}

interface GatewayState {
  service: BookingService;
  confirmations: ConfirmationIssuer;
}

const gateways = new Map<string, GatewayState>();

function gatewayFor(env: Env): GatewayState {
  const key = [
    String(env.RANS_BOOKING_WEBHOOK_URL || ''),
    String(env.RANS_BOOKING_API_BASE || ''),
    String(env.RANS_BOOKING_WEBHOOK_SECRET || ''),
    String(env.MCP_CONFIRMATION_SECRET || ''),
    String((env as any).__TEST_ISOLATE__ || '')
  ].join('|');
  let state = gateways.get(key);
  if (!state) {
    state = {
      service: createBookingService(env),
      confirmations: createConfirmationIssuer(String(env.MCP_CONFIRMATION_SECRET || ''))
    };
    gateways.set(key, state);
  }
  return state;
}

async function handleApi(
  request: Request,
  env: Env,
  url: URL,
  requestId: string,
  state: GatewayState
): Promise<Response> {
  const route = url.pathname;
  const expectedMethod = ALLOWED_METHODS[route];
  if (!expectedMethod) {
    return jsonResponse(
      request,
      env,
      requestId,
      { success: false, code: 'NOT_FOUND', error: 'Endpoint tidak ditemukan.', requestId },
      404
    );
  }
  if (request.method !== expectedMethod) {
    return jsonResponse(
      request,
      env,
      requestId,
      { success: false, code: 'METHOD_NOT_ALLOWED', error: 'Metode HTTP tidak diizinkan.', requestId },
      405,
      { allow: `${expectedMethod}, OPTIONS` }
    );
  }
  const clientId = clientIdFor(request);
  const context = { clientId, requestId };

  if (route === '/api/health') {
    return jsonResponse(
      request,
      env,
      requestId,
      {
        success: true,
        status: 'ok',
        service: 'rans-booking-gateway',
        mode: String(env.RANS_BOOKING_WEBHOOK_URL || '').trim() ? 'webhook' : 'api',
        time: new Date().toISOString(),
        requestId
      },
      200
    );
  }

  if (route === '/api/public/bookings') {
    return serviceResponse(request, env, requestId, await state.service.getPublicFeed(context));
  }

  if (route === '/api/config') {
    return serviceResponse(request, env, requestId, await state.service.getConfig(context));
  }

  if (route === '/api/slots') {
    const date = url.searchParams.get('date');
    return serviceResponse(request, env, requestId, await state.service.getSlots(date, context));
  }

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) {
    return jsonResponse(
      request,
      env,
      requestId,
      { success: false, code: parsed.code, error: parsed.error, requestId },
      parsed.status
    );
  }

  if (route === '/api/webhook/proxy') {
    const proxyResponse = (body: unknown, status = 200): Response => {
      const record = asRecord(body);
      const failed = status >= 400 || record?.success === false;
      logEvent(status >= 500 ? 'error' : failed ? 'warn' : 'info', {
        event: 'api_result',
        requestId,
        method: request.method,
        path: route,
        status,
        code: String(record?.code || (record?.success === false ? 'UPSTREAM_FAILURE' : 'OK'))
      });
      return jsonResponse(request, env, requestId, record ? { ...record, requestId } : body, status);
    };
    const payload = asRecord(parsed.body);
    const action = String(payload?.action || '').trim();
    const allowed = new Set([
      'ping_test','get_booking_config','get_slots','create_booking','admin_login','admin_google_login','get_auth_me','admin_logout','get_admin_data','get_logs','get_booking_status_history','list_admin_users','upload_profile_avatar','create_admin_user','update_admin_user','delete_admin_user','list_roles','upsert_role','delete_role','revoke_admin_sessions','list_admin_sessions','save_config','admin_create_booking','update_status','update_booking_schedule','send_test_email','test_calendar_connection','sync_booking_calendar','lookup_public_booking','public_cancel_booking','public_reschedule_booking'
    ]);
    if (!payload || !allowed.has(action)) {
      return proxyResponse({ success: false, code: 'INVALID_REQUEST', error: 'Action tidak didukung.', requestId }, 400);
    }
    // Lightweight boundary checks; GAS remains authoritative for auth/permissions.
    const token = String((payload as any).token || '').trim();
    const needsToken = new Set([
      'get_auth_me','admin_logout','get_admin_data','get_logs','get_booking_status_history','list_admin_users','upload_profile_avatar','create_admin_user','update_admin_user','delete_admin_user','list_roles','upsert_role','delete_role','revoke_admin_sessions','list_admin_sessions','save_config','admin_create_booking','update_status','update_booking_schedule','send_test_email','test_calendar_connection','sync_booking_calendar'
    ]);
    if (needsToken.has(action) && !token) {
      return proxyResponse({ success: false, code: 'AUTH_REQUIRED', error: 'Sesi admin diperlukan.', requestId }, 401);
    }
    if (action === 'admin_login' && !String((payload as any).key || '').trim()) {
      return proxyResponse({ success: false, code: 'INVALID_REQUEST', error: 'Kunci admin diperlukan.', requestId }, 400);
    }
    if (action === 'admin_google_login' && !String((payload as any).credential || '').trim()) {
      return proxyResponse({ success: false, code: 'INVALID_REQUEST', error: 'Kredensial Google diperlukan.', requestId }, 400);
    }
    if ((action === 'lookup_public_booking' || action === 'public_cancel_booking' || action === 'public_reschedule_booking')) {
      if (!String((payload as any).bookingId || '').trim() || !String((payload as any).confirmationCode || '').trim()) {
        return proxyResponse({ success: false, code: 'INVALID_REQUEST', error: 'ID reservasi dan kode konfirmasi diperlukan.', requestId }, 400);
      }
    }
    const webhookUrl = String(env.RANS_BOOKING_WEBHOOK_URL || '').trim();
    const webhookSecret = String(env.RANS_BOOKING_WEBHOOK_SECRET || '').trim();
    if (!webhookUrl) return proxyResponse({ success: false, code: 'SERVICE_UNAVAILABLE', error: 'Webhook Apps Script belum dikonfigurasi.', requestId }, 503);
    if (!webhookSecret) return proxyResponse({ success: false, code: 'SERVICE_UNAVAILABLE', error: 'Webhook secret server belum dikonfigurasi.', requestId }, 503);

    const forward = { ...payload, action, requestId };
    delete (forward as any).webhookSecret;

    const postToGas = async (bodyPayload: Record<string, unknown>) => {
      const upstream = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json', 'x-request-id': requestId },
        body: JSON.stringify({ ...bodyPayload, webhookSecret }),
        signal: AbortSignal.timeout(20000)
      });
      const text = await upstream.text();
      let data: unknown;
      try { data = JSON.parse(text); } catch { data = null; }
      return { upstream, data: asRecord(data) };
    };

    try {
      // Real admin session verification at proxy layer (GAS authoritative).
      if (needsToken.has(action) && action !== 'get_auth_me') {
        const authCheck = await postToGas({ action: 'get_auth_me', token });
        const authData = authCheck.data;
        if (!authData) {
          return proxyResponse({ success: false, code: 'UPSTREAM_ERROR', error: 'Verifikasi sesi admin gagal.', requestId }, 502);
        }
        if (authData.success !== true) {
          const code = String(authData.code || '');
          const authFail = code === 'AUTH_REQUIRED' || code === 'AUTH_INVALID' || code === 'INVALID_TOKEN' || code === 'UNAUTHORIZED';
          if (authFail) {
            return proxyResponse({
              success: false,
              code: 'AUTH_REQUIRED',
              error: String(authData.error || 'Sesi admin tidak valid atau kedaluwarsa.'),
              requestId
            }, 401);
          }
          return proxyResponse({ success: false, code: 'UPSTREAM_ERROR', error: 'Verifikasi sesi admin gagal.', requestId }, 502);
        }
      }

      const { upstream, data } = await postToGas(forward);
      if (!data) {
        return proxyResponse({ success: false, code: 'UPSTREAM_ERROR', error: 'Respons webhook tidak valid.', requestId }, 502);
      }
      return proxyResponse(data, upstream.ok ? 200 : 502);
    } catch {
      return proxyResponse({ success: false, code: 'SERVICE_UNAVAILABLE', error: 'Layanan webhook sedang tidak dapat dihubungi.', requestId }, 503);
    }
  }

  if (route === '/api/bookings') {
    const withIdem = applyIdempotencyHeader(parsed.body, request);
    if (!withIdem.ok) {
      return jsonResponse(
        request,
        env,
        requestId,
        failureBody(withIdem.failure, requestId),
        withIdem.failure.status
      );
    }
    return serviceResponse(
      request,
      env,
      requestId,
      await state.service.createBooking(withIdem.body, context)
    );
  }

  if (route === '/api/public/bookings/lookup') {
    return serviceResponse(
      request,
      env,
      requestId,
      await state.service.lookupBooking(parsed.body, context)
    );
  }

  const withIdem = applyIdempotencyHeader(parsed.body, request);
  if (!withIdem.ok) {
    return jsonResponse(
      request,
      env,
      requestId,
      failureBody(withIdem.failure, requestId),
      withIdem.failure.status
    );
  }
  if (route === '/api/public/bookings/reschedule') {
    return serviceResponse(
      request,
      env,
      requestId,
      await state.service.rescheduleBooking(withIdem.body, context)
    );
  }
  return serviceResponse(
    request,
    env,
    requestId,
    await state.service.cancelBooking(withIdem.body, context)
  );
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext) {
    const url = new URL(request.url);
    const requestId = requestIdFor(request);
    const clientRequestId = clientRequestIdFor(request);
    const clientRequestIdHash = clientRequestId ? (await sha256Hex(clientRequestId)).slice(0, 16) : '';
    const state = gatewayFor(env);
    logEvent('info', {
      event: 'request_received',
      requestId,
      ...(clientRequestIdHash ? { clientRequestIdHash } : {}),
      method: request.method,
      path: url.pathname
    });

    if (request.method === 'OPTIONS') {
      const headers = baseHeaders(request, env, requestId);
      return new Response(null, {
        status: 204,
        headers: {
          ...headers,
          'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS',
          'access-control-allow-headers':
            'Content-Type, Accept, Authorization, Idempotency-Key, X-Request-Id, mcp-session-id, mcp-protocol-version',
          'access-control-max-age': '86400'
        }
      });
    }

    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      try {
        return await handleApi(request, env, url, requestId, state);
      } catch (error) {
        logEvent('error', {
          event: 'api_error',
          requestId,
          method: request.method,
          path: url.pathname,
          status: 500,
          code: 'INTERNAL_ERROR',
          errorType: error instanceof Error ? error.name : 'UnknownError'
        });
        return jsonResponse(
          request,
          env,
          requestId,
          {
            success: false,
            code: 'INTERNAL_ERROR',
            error: 'Terjadi kesalahan pada layanan reservasi.',
            requestId
          },
          500
        );
      }
    }

    if (url.pathname === '/mcp') {
      let server: ReturnType<typeof createServer> | undefined;
      let transport: WebStandardStreamableHTTPServerTransport | undefined;
      try {
        transport = new WebStandardStreamableHTTPServerTransport({
          enableJsonResponse: true,
          sessionIdGenerator: undefined
        });
        server = createServer(state.service, state.confirmations, clientIdFor(request), requestId);
        await server.connect(transport);
        const mcpResponse = await transport.handleRequest(request);
        logEvent(mcpResponse.status >= 500 ? 'error' : mcpResponse.status >= 400 ? 'warn' : 'info', {
          event: 'mcp_result',
          requestId,
          method: request.method,
          path: url.pathname,
          status: mcpResponse.status,
          code: mcpResponse.status >= 400 ? 'MCP_HTTP_ERROR' : 'OK'
        });
        const headers = new Headers(mcpResponse.headers);
        const corsHeaders = baseHeaders(request, env, requestId);
        for (const [key, value] of Object.entries(corsHeaders)) {
          if (key === 'cache-control') continue;
          headers.set(key, value);
        }
        return new Response(mcpResponse.body, {
          status: mcpResponse.status,
          statusText: mcpResponse.statusText,
          headers
        });
      } catch (error) {
        logEvent('error', {
          event: 'mcp_error',
          requestId,
          method: request.method,
          path: url.pathname,
          status: 500,
          code: 'INTERNAL_ERROR',
          errorType: error instanceof Error ? error.name : 'UnknownError'
        });
        return jsonResponse(
          request,
          env,
          requestId,
          { success: false, code: 'INTERNAL_ERROR', error: 'Terjadi kesalahan pada MCP server.', requestId },
          500
        );
      } finally {
        try {
          await transport?.close();
          await server?.close();
        } catch {
          // Best-effort cleanup; request response is already produced.
        }
      }
    }

    if (
      url.pathname === '/server-card' ||
      url.pathname === '/mcp/server-card' ||
      url.pathname === '/.well-known/mcp-server-card'
    ) {
      return new Response(JSON.stringify(SERVER_CARD), {
        headers: {
          ...baseHeaders(request, env, requestId),
          'content-type': 'application/mcp-server-card+json; charset=utf-8',
          'cache-control': 'public, max-age=3600'
        }
      });
    }

    if (url.pathname === '/' || url.pathname === '') {
      return jsonResponse(
        request,
        env,
        requestId,
        {
          name: SERVER_CARD.name,
          mcp: SERVER_CARD.remotes[0].url,
          serverCard: `${url.origin}/server-card`,
          rest: `${url.origin}/api/health`,
          requestId
        }
      );
    }

    return jsonResponse(
      request,
      env,
      requestId,
      { success: false, code: 'NOT_FOUND', error: 'Endpoint tidak ditemukan.', requestId },
      404
    );
  }
} satisfies ExportedHandler<Env>;
