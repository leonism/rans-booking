import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { createMcpHandler } from 'agents/mcp';
import { z } from 'zod';

interface Env {
  RANS_BOOKING_API_BASE?: string;
  RANS_BOOKING_WEBHOOK_URL?: string;
}

type Json = Record<string, unknown>;

async function postJson(url: string, body: unknown) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body)
  });
  const text = await res.text();
  let json: any;
  try { json = JSON.parse(text); } catch { json = { success: false, error: text.slice(0, 500) || `HTTP ${res.status}` }; }
  if (!res.ok && json && typeof json === 'object' && !('status' in json)) json.status = res.status;
  return json;
}

async function getJson(url: string) {
  const res = await fetch(url);
  const text = await res.text();
  try { return JSON.parse(text); } catch { return { success: false, error: text.slice(0, 500) || `HTTP ${res.status}` }; }
}

async function callApi(env: Env, name: string, args: Json) {
  const apiBase = String(env.RANS_BOOKING_API_BASE || 'https://rans-booking.pages.dev').replace(/\/$/, '');
  const webhookUrl = String(env.RANS_BOOKING_WEBHOOK_URL || '').trim();

  if (webhookUrl) {
    if (name === 'booking_get_rules') return getJson(webhookUrl);
    if (name === 'booking_list_slots') return postJson(webhookUrl, { action: 'get_slots', date: args.date });
    if (name === 'booking_create') return postJson(webhookUrl, { action: 'create_booking', idempotencyKey: args.idempotencyKey, booking: args });
    if (name === 'booking_get') return postJson(webhookUrl, { action: 'lookup_public_booking', bookingId: args.bookingId, confirmationCode: args.confirmationCode });
    if (name === 'booking_reschedule') return postJson(webhookUrl, { action: 'public_reschedule_booking', bookingId: args.bookingId, confirmationCode: args.confirmationCode, visitDate: args.visitDate, timeSlotStart: args.timeSlotStart, idempotencyKey: args.idempotencyKey });
    if (name === 'booking_cancel') return postJson(webhookUrl, { action: 'public_cancel_booking', bookingId: args.bookingId, confirmationCode: args.confirmationCode, reason: args.reason || '', idempotencyKey: args.idempotencyKey });
  }

  if (name === 'booking_get_rules') return getJson(`${apiBase}/api/config`);
  if (name === 'booking_list_slots') return getJson(`${apiBase}/api/slots?date=${encodeURIComponent(String(args.date || ''))}`);
  if (name === 'booking_create') return postJson(`${apiBase}/api/bookings`, args);
  if (name === 'booking_get') return postJson(`${apiBase}/api/public/bookings/lookup`, args);
  if (name === 'booking_reschedule') return postJson(`${apiBase}/api/public/bookings/reschedule`, args);
  if (name === 'booking_cancel') return postJson(`${apiBase}/api/public/bookings/cancel`, args);
  throw new Error(`Unknown tool: ${name}`);
}

function asTextResult(data: any) {
  return {
    content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
    structuredContent: data,
    isError: !data?.success
  };
}

function createServer(env: Env) {
  const server = new McpServer({ name: 'rans-booking-mcp', version: '0.1.0' });

  server.registerTool('booking_get_rules', {
    description: 'Read public booking rules/config (no account). Use before creating a booking.',
    inputSchema: {}
  }, async () => asTextResult(await callApi(env, 'booking_get_rules', {})));

  server.registerTool('booking_list_slots', {
    description: 'List available slots for a date (YYYY-MM-DD, Asia/Jakarta). Read-only.',
    inputSchema: { date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }
  }, async ({ date }) => asTextResult(await callApi(env, 'booking_list_slots', { date })));

  server.registerTool('booking_create', {
    description: 'Create visitor booking on behalf of a human. Confirm details with human first. No user account. Returns booking id and confirmationCode (secret capability token). Use idempotencyKey for safe retries.',
    inputSchema: {
      visitorName: z.string(),
      whatsapp: z.string(),
      email: z.string().optional(),
      organization: z.string(),
      visitorCount: z.number().int().min(1),
      visitDate: z.string(),
      timeSlotStart: z.string(),
      timeSlotEnd: z.string(),
      purpose: z.string(),
      donationNotes: z.string().optional(),
      source: z.string().optional(),
      idempotencyKey: z.string().optional().describe('Optional idempotency key for safe retries.'),
      dryRun: z.boolean().optional().describe('If true, validate only; no booking is created.')
    }
  }, async (args) => asTextResult(await callApi(env, 'booking_create', args as Json)));

  server.registerTool('booking_get', {
    description: 'Lookup existing booking. Capability auth: requires bookingId + confirmationCode.',
    inputSchema: { bookingId: z.string(), confirmationCode: z.string() }
  }, async (args) => asTextResult(await callApi(env, 'booking_get', args as Json)));

  server.registerTool('booking_reschedule', {
    description: 'Reschedule existing booking. Confirm with human first. Capability auth: bookingId + confirmationCode. Use idempotencyKey for safe retries.',
    inputSchema: {
      bookingId: z.string(),
      confirmationCode: z.string(),
      visitDate: z.string(),
      timeSlotStart: z.string(),
      idempotencyKey: z.string().optional(),
      dryRun: z.boolean().optional()
    }
  }, async (args) => asTextResult(await callApi(env, 'booking_reschedule', args as Json)));

  server.registerTool('booking_cancel', {
    description: 'Cancel existing booking. Confirm with human first. Capability auth: bookingId + confirmationCode. Use idempotencyKey for safe retries.',
    inputSchema: {
      bookingId: z.string(),
      confirmationCode: z.string(),
      reason: z.string().optional(),
      idempotencyKey: z.string().optional(),
      dryRun: z.boolean().optional()
    }
  }, async (args) => asTextResult(await callApi(env, 'booking_cancel', args as Json)));

  return server;
}

const SERVER_CARD = {
  $schema: 'https://modelcontextprotocol.io/schemas/2026-01-26/mcp-server-card.schema.json',
  name: 'id.pages.rans-booking.mcp',
  version: '0.1.0',
  description: 'MCP tools for RAnS visit booking (rules, slots, create/get/reschedule/cancel).',
  remotes: [
    { type: 'streamable-http', url: 'https://rans-booking-mcp.gerryleonugroho.workers.dev/mcp' }
  ]
} as const;

function json(data: unknown, contentType = 'application/json; charset=utf-8') {
  return new Response(JSON.stringify(data), {
    headers: {
      'content-type': contentType,
      'access-control-allow-origin': '*',
      'cache-control': 'public, max-age=300'
    }
  });
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        headers: {
          'access-control-allow-origin': '*',
          'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS',
          'access-control-allow-headers': 'Content-Type, Accept, mcp-session-id, mcp-protocol-version',
          'access-control-max-age': '86400'
        }
      });
    }
    if (url.pathname === '/server-card' || url.pathname === '/mcp/server-card' || url.pathname === '/.well-known/mcp-server-card') {
      return json(SERVER_CARD, 'application/mcp-server-card+json; charset=utf-8');
    }
    if (url.pathname === '/' || url.pathname === '') {
      return json({ name: SERVER_CARD.name, mcp: SERVER_CARD.remotes[0].url, serverCard: `${url.origin}/server-card` });
    }

    const server = createServer(env);
    return createMcpHandler(server, {
      route: '/mcp',
      corsOptions: { origin: '*', methods: 'GET, POST, DELETE, OPTIONS', headers: 'Content-Type, Accept, mcp-session-id, mcp-protocol-version' }
    })(request, env, ctx);
  }
} satisfies ExportedHandler<Env>;
