import { McpServer } from '@modelcontextprotocol/server';
import { createMcpHandler } from 'agents/mcp/server';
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

  server.registerTool(
    'booking_get_rules',
    {
      description: 'Read public booking rules/config (no account). Use before creating a booking.',
      inputSchema: z.object({}).strict()
    },
    async () => asTextResult(await callApi(env, 'booking_get_rules', {}))
  );

  server.registerTool(
    'booking_list_slots',
    {
      description: 'List available slots for a date (YYYY-MM-DD, Asia/Jakarta). Read-only.',
      inputSchema: z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }).strict()
    },
    async ({ date }) => asTextResult(await callApi(env, 'booking_list_slots', { date }))
  );

  server.registerTool(
    'booking_create',
    {
      description: 'Create visitor booking on behalf of a human. Confirm details with human first. No user account. Returns booking id and confirmationCode (secret capability token). Use idempotencyKey for safe retries.',
      inputSchema: z.object({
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
      }).passthrough()
    },
    async (args) => asTextResult(await callApi(env, 'booking_create', args as Json))
  );

  server.registerTool(
    'booking_get',
    {
      description: 'Lookup existing booking. Capability auth: requires bookingId + confirmationCode.',
      inputSchema: z.object({ bookingId: z.string(), confirmationCode: z.string() }).strict()
    },
    async (args) => asTextResult(await callApi(env, 'booking_get', args as Json))
  );

  server.registerTool(
    'booking_reschedule',
    {
      description: 'Reschedule existing booking. Confirm with human first. Capability auth: bookingId + confirmationCode. Use idempotencyKey for safe retries.',
      inputSchema: z.object({
        bookingId: z.string(),
        confirmationCode: z.string(),
        visitDate: z.string(),
        timeSlotStart: z.string(),
        idempotencyKey: z.string().optional(),
        dryRun: z.boolean().optional()
      }).strict()
    },
    async (args) => asTextResult(await callApi(env, 'booking_reschedule', args as Json))
  );

  server.registerTool(
    'booking_cancel',
    {
      description: 'Cancel existing booking. Confirm with human first. Capability auth: bookingId + confirmationCode. Use idempotencyKey for safe retries.',
      inputSchema: z.object({
        bookingId: z.string(),
        confirmationCode: z.string(),
        reason: z.string().optional(),
        idempotencyKey: z.string().optional(),
        dryRun: z.boolean().optional()
      }).strict()
    },
    async (args) => asTextResult(await callApi(env, 'booking_cancel', args as Json))
  );

  return server;
}

export default {
  fetch(request: Request, env: Env, ctx: ExecutionContext) {
    const handler = createMcpHandler(() => createServer(env), {
      route: '/mcp',
      corsOptions: { origin: '*' }
    });
    return handler(request, env, ctx);
  }
} satisfies ExportedHandler<Env>;
