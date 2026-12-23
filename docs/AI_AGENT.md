# AI Agent Integration — RAnS Booking

Use this when an AI assistant acts on behalf of a human visitor (no user account, no browser UI).

## Safety model (read this)

- **No admin actions** via public/agent API.
- **No user account** required for visitor booking.
- **Not "no auth" for mutations on existing booking**: lookup/reschedule/cancel require capability auth: `bookingId` + `confirmationCode`.
- Treat `confirmationCode` as a secret. Do not log it, do not expose it, do not guess IDs/codes.
- Agent should confirm with the human before create/reschedule/cancel.

## Machine contract

- OpenAPI (local REST): [`/openapi.yaml`](/openapi.yaml) (also in `docs/public/openapi.yaml`)
- MCP stdio server (Phase 2, no deps): `scripts/mcp-booking-server.mjs`
- Dates: `YYYY-MM-DD` (Asia/Jakarta)
- Times: `HH:mm` 24h

## Local REST API (same origin)

Base: `https://<host>`

### 1) Get rules/config
```bash
curl -s https://<host>/api/config
```

### 2) List slots
```bash
curl -s "https://<host>/api/slots?date=2026-12-21"
```

### 3) Create booking
```bash
curl -s -X POST https://<host>/api/bookings \
  -H 'content-type: application/json' \
  -d '{
    "visitorName":"Budi Santoso",
    "whatsapp":"081234567890",
    "email":"budi@example.com",
    "organization":"Komunitas A",
    "visitorCount":2,
    "visitDate":"2026-12-21",
    "timeSlotStart":"10:00",
    "timeSlotEnd":"11:00",
    "purpose":"donation",
    "donationNotes":"Buku anak"
  }'
```
Response includes `booking.id` and `booking.confirmationCode` (when available). Store both.

### 4) Lookup booking (capability auth)
```bash
curl -s -X POST https://<host>/api/public/bookings/lookup \
  -H 'content-type: application/json' \
  -d '{"bookingId":"RANS-...","confirmationCode":"KNF-..."}'
```

### 5) Reschedule
```bash
curl -s -X POST https://<host>/api/public/bookings/reschedule \
  -H 'content-type: application/json' \
  -d '{"bookingId":"RANS-...","confirmationCode":"KNF-...","visitDate":"2026-12-22","timeSlotStart":"11:00"}'
```

### 6) Cancel
```bash
curl -s -X POST https://<host>/api/public/bookings/cancel \
  -H 'content-type: application/json' \
  -d '{"bookingId":"RANS-...","confirmationCode":"KNF-...","reason":"Perubahan rencana"}'
```

## Webhook / Google Apps Script mode

When frontend uses `googleSheetWebhookUrl`, same domain behavior is available via Apps Script `POST /exec` actions:

- `create_booking` body `{ "action":"create_booking", "booking": { ... } }`
- `lookup_public_booking` body `{ "action":"lookup_public_booking", "bookingId":"...", "confirmationCode":"..." }`
- `public_reschedule_booking` body `{ "action":"public_reschedule_booking", "bookingId":"...", "confirmationCode":"...", "visitDate":"YYYY-MM-DD", "timeSlotStart":"HH:mm" }`
- `public_cancel_booking` body `{ "action":"public_cancel_booking", "bookingId":"...", "confirmationCode":"...", "reason":"..." }`

Public read: `GET <WEB_APP_EXEC_URL>` returns sanitized config/slots context (see API docs).

## MCP server (Phase 2)

### Stdio (local)

Minimal stdio MCP server (no extra dependency). Exposes tools: `booking_get_rules`, `booking_list_slots`, `booking_create`, `booking_get`, `booking_reschedule`, `booking_cancel`.

```bash
# Local REST backend
RANS_BOOKING_API_BASE=http://localhost:3000 node scripts/mcp-booking-server.mjs

# Or GAS webhook backend
RANS_BOOKING_WEBHOOK_URL="https://script.google.com/macros/s/.../exec" node scripts/mcp-booking-server.mjs
```

Example MCP client config (stdio):

```json
{
  "mcpServers": {
    "rans-booking": {
      "command": "node",
      "args": ["/absolute/path/to/scripts/mcp-booking-server.mjs"],
      "env": { "RANS_BOOKING_API_BASE": "https://your-host" }
    }
  }
}
```

### Remote (Streamable HTTP, deployed)

Cloudflare Worker: `workers/booking-mcp/` (same 6 tool names/schemas).

- MCP endpoint: `https://rans-booking-mcp.gerryleonugroho.workers.dev/mcp`
- Server card (SEP-2127): `https://rans-booking-mcp.gerryleonugroho.workers.dev/mcp/server-card`
- Discovery: listed in `/.well-known/ai-catalog.json` (`application/mcp-server-card+json`)

```bash
claude mcp add --transport http rans-booking https://rans-booking-mcp.gerryleonugroho.workers.dev/mcp
```

Worker config: set `RANS_BOOKING_WEBHOOK_URL` (preferred, GAS durable backend) or `RANS_BOOKING_API_BASE` for the upstream booking API.

Safety: mutating tools require human confirmation in agent behavior; existing-booking mutations require `confirmationCode`.

## Recommended agent flow

1. Read config/rules.
2. Ask human for missing fields (name, WhatsApp, date/slot, purpose).
3. List slots for chosen date; pick an available slot.
4. Confirm summary with human.
5. Create booking; report booking ID/status.
6. For change/cancel: ask human for booking ID + confirmation code, then lookup first, confirm, then mutate.

## Agent discovery

- MCP server card: `https://rans-booking-mcp.gerryleonugroho.workers.dev/mcp/server-card` (`application/mcp-server-card+json`)
- AI catalog: `/.well-known/ai-catalog.json`
- API catalog: `/.well-known/api-catalog` (RFC 9727, links to OpenAPI)
- Agent skills: `/.well-known/agent-skills/index.json` (booking skill: `/.well-known/agent-skills/booking-api/SKILL.md`)
- Search for agents: `GET /.well-known/search?q={query}` (`text/markdown`, `Accept-Query: q`)
- HTML/Markdown agent endpoint meta: `agent:endpoint` / `agent:instructions` / `agent:method` / `agent:documentation`

## Limits / notes

- `idempotencyKey` supported for safe retries (local REST + GAS webhook + MCP tools); same key + different payload returns 409.
- `dryRun:true` supported on create/cancel/reschedule (local REST + GAS create/cancel; local reschedule) to validate/preview without mutation.
- Rate limits apply; handle 429 with retry.
- Local Express mode is in-memory (not durable). Production stateful mode is GAS + Google Sheets.
- Do not automate admin endpoints.
- MCP server is a thin wrapper; backend remains source of truth.
