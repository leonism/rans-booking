#!/usr/bin/env node
/**
 * Minimal MCP stdio server for RAnS Booking public agent flow (no user account).
 * - Read tools: config, slots
 * - Mutating tools: create/lookup/reschedule/cancel (capability auth for existing booking)
 *
 * Env:
 *   RANS_BOOKING_API_BASE=https://your-host   (default http://localhost:3000)
 *   RANS_BOOKING_WEBHOOK_URL=https://script.google.com/.../exec  (optional; uses webhook actions when set)
 */
import process from 'node:process';

const API_BASE = String(process.env.RANS_BOOKING_API_BASE || 'http://localhost:3000').replace(/\/$/, '');
const WEBHOOK_URL = String(process.env.RANS_BOOKING_WEBHOOK_URL || '').trim();

function ok(id, result) { return { jsonrpc: '2.0', id, result }; }
function err(id, code, message, data) { return { jsonrpc: '2.0', id, error: { code, message, ...(data !== undefined ? { data } : {}) } }; }

async function postJson(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body)
  });
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { json = { success: false, error: text.slice(0, 500) || `HTTP ${res.status}` }; }
  if (!res.ok && json && typeof json === 'object' && !('status' in json)) json.status = res.status;
  return json;
}
async function getJson(url) {
  const res = await fetch(url);
  const text = await res.text();
  try { return JSON.parse(text); } catch { return { success: false, error: text.slice(0, 500) || `HTTP ${res.status}` }; }
}

async function callApi(name, args) {
  if (WEBHOOK_URL) {
    // Webhook action mapping
    if (name === 'booking_get_rules') return getJson(WEBHOOK_URL);
    if (name === 'booking_list_slots') {
      // Webhook public feed includes slots for today by default; for specific date use local REST contract if available.
      // Fallback: query REST base if provided, else return instructive error.
      if (API_BASE && API_BASE !== 'http://localhost:3000') return getJson(`${API_BASE}/api/slots?date=${encodeURIComponent(String(args.date || ''))}`);
      return { success: false, error: 'Set RANS_BOOKING_API_BASE for date-specific slots, or use local REST /api/slots?date=YYYY-MM-DD.' };
    }
    if (name === 'booking_create') return postJson(WEBHOOK_URL, { action: 'create_booking', idempotencyKey: args.idempotencyKey, booking: args });
    if (name === 'booking_get') return postJson(WEBHOOK_URL, { action: 'lookup_public_booking', bookingId: args.bookingId, confirmationCode: args.confirmationCode });
    if (name === 'booking_reschedule') return postJson(WEBHOOK_URL, { action: 'public_reschedule_booking', bookingId: args.bookingId, confirmationCode: args.confirmationCode, visitDate: args.visitDate, timeSlotStart: args.timeSlotStart, idempotencyKey: args.idempotencyKey });
    if (name === 'booking_cancel') return postJson(WEBHOOK_URL, { action: 'public_cancel_booking', bookingId: args.bookingId, confirmationCode: args.confirmationCode, reason: args.reason || '', idempotencyKey: args.idempotencyKey });
  }
  // Local REST
  if (name === 'booking_get_rules') return getJson(`${API_BASE}/api/config`);
  if (name === 'booking_list_slots') return getJson(`${API_BASE}/api/slots?date=${encodeURIComponent(String(args.date || ''))}`);
  if (name === 'booking_create') return postJson(`${API_BASE}/api/bookings`, args);
  if (name === 'booking_get') return postJson(`${API_BASE}/api/public/bookings/lookup`, args);
  if (name === 'booking_reschedule') return postJson(`${API_BASE}/api/public/bookings/reschedule`, args);
  if (name === 'booking_cancel') return postJson(`${API_BASE}/api/public/bookings/cancel`, args);
  throw new Error(`Unknown tool: ${name}`);
}

const TOOLS = [
  {
    name: 'booking_get_rules',
    description: 'Read public booking rules/config (no account). Use before creating a booking.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false }
  },
  {
    name: 'booking_list_slots',
    description: 'List available slots for a date (YYYY-MM-DD, Asia/Jakarta). Read-only.',
    inputSchema: { type: 'object', properties: { date: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' } }, required: ['date'], additionalProperties: false }
  },
  {
    name: 'booking_create',
    description: 'Create visitor booking on behalf of a human. Confirm details with human first. No user account. Returns booking id and confirmationCode (secret capability token). Use idempotencyKey for safe retries.',
    inputSchema: {
      type: 'object',
      required: ['visitorName','whatsapp','organization','visitorCount','visitDate','timeSlotStart','timeSlotEnd','purpose'],
      properties: {
        visitorName: { type: 'string' }, whatsapp: { type: 'string' }, email: { type: 'string' },
        organization: { type: 'string' }, visitorCount: { type: 'integer', minimum: 1 },
        visitDate: { type: 'string' }, timeSlotStart: { type: 'string' }, timeSlotEnd: { type: 'string' },
        purpose: { type: 'string' }, donationNotes: { type: 'string' }, source: { type: 'string' },
        idempotencyKey: { type: 'string', description: 'Optional idempotency key for safe retries.' }
      },
      additionalProperties: true
    }
  },
  {
    name: 'booking_get',
    description: 'Lookup existing booking. Capability auth: requires bookingId + confirmationCode.',
    inputSchema: { type: 'object', required: ['bookingId','confirmationCode'], properties: { bookingId: { type: 'string' }, confirmationCode: { type: 'string' } }, additionalProperties: false }
  },
  {
    name: 'booking_reschedule',
    description: 'Reschedule existing booking. Confirm with human first. Capability auth: bookingId + confirmationCode. Use idempotencyKey for safe retries.',
    inputSchema: { type: 'object', required: ['bookingId','confirmationCode','visitDate','timeSlotStart'], properties: { bookingId:{type:'string'}, confirmationCode:{type:'string'}, visitDate:{type:'string'}, timeSlotStart:{type:'string'}, idempotencyKey:{type:'string'} }, additionalProperties: false }
  },
  {
    name: 'booking_cancel',
    description: 'Cancel existing booking. Confirm with human first. Capability auth: bookingId + confirmationCode. Use idempotencyKey for safe retries.',
    inputSchema: { type: 'object', required: ['bookingId','confirmationCode'], properties: { bookingId:{type:'string'}, confirmationCode:{type:'string'}, reason:{type:'string'}, idempotencyKey:{type:'string'} }, additionalProperties: false }
  }
];

async function handle(msg) {
  const { id, method, params } = msg || {};
  if (method === 'initialize') {
    return ok(id, {
      protocolVersion: '2024-11-05',
      capabilities: { tools: {} },
      serverInfo: { name: 'rans-booking-mcp', version: '0.1.0' }
    });
  }
  if (method === 'notifications/initialized' || method === 'ping') return id === undefined ? null : ok(id, {});
  if (method === 'tools/list') return ok(id, { tools: TOOLS });
  if (method === 'tools/call') {
    const name = params?.name;
    const args = params?.arguments || {};
    try {
      const data = await callApi(name, args);
      return ok(id, { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }], structuredContent: data, isError: !data?.success });
    } catch (e) {
      return ok(id, { content: [{ type: 'text', text: String(e?.message || e) }], isError: true });
    }
  }
  if (id === undefined) return null; // notification
  return err(id, -32601, `Method not found: ${method}`);
}

// stdio framing: support Content-Length and newline-delimited JSON
let buffer = Buffer.alloc(0);
process.stdin.on('data', async (chunk) => {
  buffer = Buffer.concat([buffer, chunk]);
  while (true) {
    const str = buffer.toString('utf8');
    const headerEnd = str.indexOf('\r\n\r\n');
    if (headerEnd !== -1) {
      const header = str.slice(0, headerEnd);
      const m = header.match(/Content-Length:\s*(\d+)/i);
      if (m) {
        const len = Number(m[1]);
        const total = headerEnd + 4 + len;
        if (buffer.length < total) return;
        const body = buffer.slice(headerEnd + 4, total).toString('utf8');
        buffer = buffer.slice(total);
        await respond(body);
        continue;
      }
    }
    const nl = str.indexOf('\n');
    if (nl === -1) return;
    const line = str.slice(0, nl).replace(/\r$/, '').trim();
    buffer = buffer.slice(Buffer.byteLength(str.slice(0, nl + 1), 'utf8'));
    if (line) await respond(line);
  }
});

async function respond(body) {
  let msg;
  try { msg = JSON.parse(body); } catch { return; }
  const out = await handle(msg);
  if (!out) return;
  const payload = JSON.stringify(out);
  process.stdout.write(`Content-Length: ${Buffer.byteLength(payload, 'utf8')}\r\n\r\n${payload}`);
}
