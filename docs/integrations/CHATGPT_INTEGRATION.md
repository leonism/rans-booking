# ChatGPT / Custom GPT Integration

This guide describes connecting ChatGPT (or another MCP-capable or OpenAPI-based
assistant) to RAnS Booking.

## Prerequisites

- Deployed `workers/booking-mcp` Worker reachable over HTTPS.
- Worker secrets configured:
  - `RANS_BOOKING_WEBHOOK_URL`: production Apps Script `/exec` URL
  - `MCP_CONFIRMATION_SECRET`: stable high-entropy signing secret
- Optional `RANS_BOOKING_ALLOWED_ORIGINS` if browser-origin restrictions are
  needed.
- Production deployment, routes, and DNS changes require owner approval.

## Option A: Remote MCP (recommended for MCP-capable clients)

Endpoint: `https://<worker-host>/mcp` (Streamable HTTP).

Server card discovery:
`https://<worker-host>/.well-known/mcp-server-card` (also `/server-card` and
`/mcp/server-card`). The card name is `dev.rans-booking/booking-mcp`.

For ChatGPT developer mode / connectors that support remote MCP:

1. Add a custom connector/MCP server pointing at the `/mcp` URL.
2. Ensure the client sends JSON-RPC `initialize` then `tools/list`.
3. Available tools:
   - `get_booking_config`
   - `get_available_slots`
   - `create_booking`
   - `lookup_booking`
   - `reschedule_booking`
   - `cancel_booking`
4. For state-changing tools, expect the preview/confirm flow. The model should
   present the preview to the human and only call again with `confirm: true`
   and the `confirmationToken` after explicit user approval.

## Option B: OpenAPI Actions / REST

ChatGPT Custom GPT Actions can import `docs/public/openapi.yaml` and call the
deployed REST base URL. Use the same six operations under `/api/*`.

Note that raw OpenAPI Actions do not use the MCP preview/confirmation token
flow. System instructions must tell the model to:

1. Read config and slots first.
2. Show the exact booking details to the human and obtain explicit approval
   before calling `POST /api/bookings`, `/reschedule`, or `/cancel`.
3. Never invent `bookingId` or `confirmationCode`; only use values supplied by
   the user.
4. Never repeat confirmation codes back unnecessarily and never log them.

## Example instructions for the assistant

```text
You help a human book a visit to RAnS using the RAnS Booking API/MCP tools.

Before creating, rescheduling, or cancelling:
- Read the public config and available slots.
- Check the booking against the rules and allowed purposes.
- Show the human a concise summary of all details (name, contact, date, time,
  visitor count, purpose, notes).
- Ask for explicit confirmation. Do not act before the human confirms.

For MCP: call the mutating tool without confirm to obtain a preview and
confirmationToken, show the preview, then after approval call again with
identical arguments plus confirm: true and the token.
For REST: only call the mutating endpoint after explicit human approval.

Credentials: bookingId + confirmationCode are required for lookup, reschedule,
and cancel. Treat confirmationCode as a secret. If both are wrong, report that
the booking was not found without guessing.
```

## Expected behavior and limits

- Dates are `YYYY-MM-DD` in Asia/Jakarta; times are 24-hour `HH:mm`.
- Discovery and create need no account; manage needs capability auth.
- Preview calls never mutate state.
- Repeated create/reschedule/cancel with the same `idempotencyKey` is safe.
- Missing/invalid confirmation tokens are rejected by the MCP server even if a
  model or client skips UI confirmation.
- The MCP server is stateless for MCP sessions; confirmation tokens expire in
  5 minutes and are single-use within a Worker isolate.

## Verification checklist

- `GET /api/health` returns JSON with `status: "ok"`.
- `tools/list` returns exactly the six required tool names.
- A preview call returns `requiresConfirmation: true` and no state change.
- Confirm with a changed payload returns `CONFIRMATION_MISMATCH`.
- Lookup with wrong code returns generic `NOT_FOUND`.
- No response contains admin notes, webhook URLs, or secret configuration.
