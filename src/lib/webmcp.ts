/**
 * WebMCP tool registration (progressive enhancement).
 * Exposes key booking actions to browser-based AI agents when supported.
 */
type JsonSchema = Record<string, unknown>;

interface ToolDef {
  name: string;
  title: string;
  description: string;
  inputSchema: JsonSchema;
  outputSchema?: JsonSchema;
  annotations?: Record<string, unknown>;
  execute: (input: Record<string, unknown>) => Promise<unknown>;
}

const json = (data: unknown) => ({
  content: [{ type: 'text', text: JSON.stringify(data) }],
  structuredContent: data
});

async function api(path: string, init?: RequestInit) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
    ...init
  });
  const text = await res.text();
  let data: unknown = text;
  try { data = JSON.parse(text); } catch { /* keep text */ }
  if (!res.ok) return { ok: false, status: res.status, data };
  return { ok: true, status: res.status, data };
}

const TOOLS: ToolDef[] = [
  {
    name: 'rans_get_booking_config',
    title: 'Get booking config',
    description: 'Get public RAnS Booking configuration: rules, hours, purposes, and constraints.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true },
    execute: async () => json(await api('/api/config'))
  },
  {
    name: 'rans_get_available_slots',
    title: 'Get available slots',
    description: 'List visit slot availability for a date (YYYY-MM-DD, Asia/Jakarta).',
    inputSchema: {
      type: 'object',
      properties: { date: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$', description: 'Visit date YYYY-MM-DD' } },
      required: ['date'],
      additionalProperties: false
    },
    annotations: { readOnlyHint: true },
    execute: async (input) => json(await api(`/api/slots?date=${encodeURIComponent(String(input.date || ''))}`))
  },
  {
    name: 'rans_create_booking',
    title: 'Create booking',
    description: 'Create a visit booking. Confirm human intent first. Returns booking and confirmationCode (secret capability; store securely).',
    inputSchema: {
      type: 'object',
      properties: {
        visitorName: { type: 'string' },
        whatsapp: { type: 'string' },
        email: { type: 'string' },
        organization: { type: 'string' },
        visitorCount: { type: 'number' },
        visitDate: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
        timeSlotStart: { type: 'string', pattern: '^\\d{2}:\\d{2}$' },
        timeSlotEnd: { type: 'string', pattern: '^\\d{2}:\\d{2}$' },
        purpose: { type: 'string' },
        notes: { type: 'string' },
        donationNotes: { type: 'string' }
      },
      required: ['visitorName', 'whatsapp', 'email', 'visitorCount', 'visitDate', 'timeSlotStart', 'timeSlotEnd', 'purpose'],
      additionalProperties: false
    },
    annotations: { readOnlyHint: false },
    execute: async (input) => json(await api('/api/bookings', { method: 'POST', body: JSON.stringify(input) }))
  },
  {
    name: 'rans_lookup_booking',
    title: 'Lookup booking',
    description: 'Look up a booking using bookingId + confirmationCode (secret capability).',
    inputSchema: {
      type: 'object',
      properties: {
        bookingId: { type: 'string' },
        confirmationCode: { type: 'string' }
      },
      required: ['bookingId', 'confirmationCode'],
      additionalProperties: false
    },
    annotations: { readOnlyHint: true },
    execute: async (input) => json(await api('/api/public/bookings/lookup', { method: 'POST', body: JSON.stringify(input) }))
  },
  {
    name: 'rans_reschedule_booking',
    title: 'Reschedule booking',
    description: 'Reschedule a booking. Confirm human intent first. Requires bookingId + confirmationCode.',
    inputSchema: {
      type: 'object',
      properties: {
        bookingId: { type: 'string' },
        confirmationCode: { type: 'string' },
        visitDate: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
        timeSlotStart: { type: 'string', pattern: '^\\d{2}:\\d{2}$' },
        timeSlotEnd: { type: 'string', pattern: '^\\d{2}:\\d{2}$' }
      },
      required: ['bookingId', 'confirmationCode', 'visitDate', 'timeSlotStart', 'timeSlotEnd'],
      additionalProperties: false
    },
    annotations: { readOnlyHint: false },
    execute: async (input) => json(await api('/api/public/bookings/reschedule', { method: 'POST', body: JSON.stringify(input) }))
  },
  {
    name: 'rans_cancel_booking',
    title: 'Cancel booking',
    description: 'Cancel a booking. Confirm human intent first. Requires bookingId + confirmationCode.',
    inputSchema: {
      type: 'object',
      properties: {
        bookingId: { type: 'string' },
        confirmationCode: { type: 'string' },
        reason: { type: 'string' }
      },
      required: ['bookingId', 'confirmationCode'],
      additionalProperties: false
    },
    annotations: { readOnlyHint: false },
    execute: async (input) => json(await api('/api/public/bookings/cancel', { method: 'POST', body: JSON.stringify(input) }))
  }
];

function registerWithManager(manager: any) {
  for (const tool of TOOLS) {
    void manager.registerTool({
      name: tool.name,
      naturalLanguageProperties: {
        title: tool.title,
        description: tool.description,
        inputSchema: tool.inputSchema,
        ...(tool.outputSchema ? { outputSchema: tool.outputSchema } : {}),
        ...(tool.annotations ? { annotations: tool.annotations } : {})
      },
      execute: tool.execute
    });
  }
}

function registerWithModelContext(ctx: any) {
  for (const tool of TOOLS) {
    void ctx.registerTool({
      name: tool.name,
      title: tool.title,
      description: tool.description,
      inputSchema: tool.inputSchema,
      ...(tool.annotations ? { annotations: tool.annotations } : {}),
      execute: tool.execute
    });
  }
}

export function registerWebMcpTools(): void {
  if (typeof window === 'undefined') return;
  const w = window as any;
  if (w.toolManager?.registerTool) {
    registerWithManager(w.toolManager);
    return;
  }
  if (document && (document as any).modelContext?.registerTool) {
    registerWithModelContext((document as any).modelContext);
  }
}
