# Integration Architecture (REST API + Remote MCP)

Date: 2026-12-24
Branch: `codex/feature/rest-api-mcp-integration`
Baseline: `dev` @ `065795eeb7bc3562eb47bab17278b747fb7d1d1a`

## Overview

The public integration surface is implemented in the Cloudflare Worker at
`workers/booking-mcp` (the "gateway"). The Worker exposes:

- REST endpoints under `/api/*`
- Remote MCP over Streamable HTTP at `/mcp`
- MCP server card discovery at `/server-card`, `/mcp/server-card`, and
  `/.well-known/mcp-server-card`

Both interfaces call the same gateway service layer in
`workers/booking-mcp/src/service.ts`. There is no second booking store.
Production mutations go to the existing Google Apps Script `/exec` webhook
actions configured by `RANS_BOOKING_WEBHOOK_URL`; Apps Script holds the script
lock and writes Google Sheets. For local/self-hosted use, the same service can
call a REST base (`RANS_BOOKING_API_BASE`) such as the Express server.

The existing Express routes remain available for local/self-hosted mode. They
were aligned with the gateway contract where compatible: request IDs, JSON
error handling, date/time validation, anti-bot `_hp`/`_formTs` checks, and
`RATE_LIMITED` error codes.

## Runtime topology

```
Browser (React/Vite)
  ├─ production: existing direct Apps Script webhook mode (unchanged)
  ├─ local/self-hosted: /api/* -> Express (server.ts, in-memory store)
  └─ future approved route: /api/* -> Worker gateway -> Apps Script webhook

Remote agents / ChatGPT / clients
  ├─ REST /api/* -> Worker gateway -> BookingService
  └─ MCP /mcp    -> Worker gateway -> BookingService

BookingService
  ├─ RANS_BOOKING_WEBHOOK_URL set -> Apps Script actions (production source of truth)
  └─ otherwise                  -> RANS_BOOKING_API_BASE REST routes (local/test)
```

The production Pages deployment remains static. Same-origin
`rans-booking.pages.dev/api/*` or `/mcp` requires an approved Worker route,
custom domain, or Pages Function proxy; this branch does not change DNS,
routes, or production infrastructure.

## Gateway service layer

`createBookingService(env)` exposes:

| Method | Purpose |
| --- | --- |
| `getConfig` | Sanitized public config |
| `getSlots(date)` | Validated slot list for a business date |
| `createBooking(input)` | Validate, rate-limit, optionally dry-run, create |
| `lookupBooking(input)` | Capability lookup, returns sanitized booking and permissions |
| `rescheduleBooking(input)` | Validate new date/slot, dry-run preview, or reschedule |
| `cancelBooking(input)` | Validate capability, dry-run preview, or cancel |

Shared behavior:

- Server-side input validation independent of HTTP or MCP schema validation.
- Strict real-calendar date validation (`YYYY-MM-DD`) and 24-hour time
  validation (`HH:mm`); business timezone is Asia/Jakarta.
- Payload size limit: 32 KB; JSON object required; `Content-Type:
  application/json` required.
- `_hp` must be empty and `_formTs` must not be implausible (too fast/future
  or stale) when supplied.
- Control characters and HTML angle brackets are stripped or rejected in
  public text fields.
- Public responses are allowlist-sanitized: no admin notes, internal IDs,
  webhook URLs, email templates, notification/automation settings, calendar
  IDs, or secret keys.
- `confirmationCode` is returned only on successful create/replay; it is never
  returned by lookup or mutation responses, and never logged.
- Upstream Apps Script HTTP 200 envelopes are inspected for `success`/`code`
  and mapped to meaningful HTTP statuses. Raw upstream HTML or exception text
  is never forwarded.
- Per-client and per-email/per-booking rate limits run inside the Worker
  instance; `Retry-After` and `retryAfter` are returned on 429.

### Upstream mapping

| Gateway env | Apps Script action / Express route |
| --- | --- |
| `getConfig` | `GET RANS_BOOKING_WEBHOOK_URL` or `GET /api/config` |
| `getSlots` | `{ action: "get_slots", date }` or `GET /api/slots?date=` |
| `createBooking` | `{ action: "create_booking", booking, ... }` or `POST /api/bookings` |
| `lookupBooking` | `{ action: "lookup_public_booking", bookingId, confirmationCode }` or `POST /api/public/bookings/lookup` |
| `rescheduleBooking` | `{ action: "public_reschedule_booking", ... }` or `POST /api/public/bookings/reschedule` |
| `cancelBooking` | `{ action: "public_cancel_booking", ... }` or `POST /api/public/bookings/cancel` |

## Concurrency and state integrity

- Production: Apps Script `LockService.getScriptLock().tryLock(15000)`
  serializes mutating actions for one deployment. Capacity validation and sheet
  append happen under the lock, so concurrent creates cannot oversubscribe a
  slot through the normal path. Lock timeout returns a busy/503-class error
  without a partial write.
- Gateway in-memory idempotency: deduplicates concurrent retries with the same
  key and payload in one Worker isolate, rejects the same key with a different
  payload (`IDEMPOTENCY_CONFLICT`), releases failed attempts, and caps entries
  with a TTL. This protects against in-isolate races but is not durable across
  isolates/restarts.
- Apps Script idempotency writes a sheet-backed `IdempotencyLedger` (cache
  key, idempotency key, action, scope, canonical payload fingerprint, response
  snapshot, created/expiry timestamps) under the same script lock as the
  booking write, with `CacheService` as a 6-hour fast path. Fingerprints are
  key-order independent and ignore transport fields (`clientId`,
  `idempotencyKey`), so retries across clients replay the original response;
  same key with a different payload conflicts. Expired rows are ignored and
  reused/pruned on later writes. Responses over 45,000 chars stay cache-only.
- Express local mode: check-and-insert is atomic inside Node's event loop, but
  state and idempotency are in memory and lost on restart; multi-instance
  Express is not consistent.
- Google Sheets itself offers no transactions or unique constraints. Direct
  sheet edits bypass the Apps Script lock.

### Durable idempotency ledger

The Apps Script ledger is implemented in `src/utils/gas` and generated
`google-apps-script/Code.gs`. `initialSetup` creates the `IdempotencyLedger`
sheet; existing deployments create it lazily on first use. Rollout requires
updating/redeploying the Apps Script deployment and is deferred pending
approval. Sheets still cannot make the booking append and ledger write atomic
as one transaction; both happen under the script lock and the existing
duplicate-ID guard remains a second line of defense.

## MCP design

- Transport: Streamable HTTP (`@modelcontextprotocol/sdk`
  `WebStandardStreamableHTTPServerTransport`), stateless JSON responses.
- Exactly six tools: `get_booking_config`, `get_available_slots`,
  `create_booking`, `lookup_booking`, `reschedule_booking`, `cancel_booking`.
- Argument schemas are strict (`additionalProperties: false`) and tool handlers
  call the shared service, which validates again independently.
- Mutating tools require explicit confirmation:
  1. First call (without `confirm: true`) performs validation/dry-run and
     returns a preview plus an HMAC-signed, short-lived confirmation token
     (5 minutes) bound to tool name and exact canonical arguments.
  2. Call again with identical arguments, `confirm: true`, and the token. The
     token is one-time use within the Worker isolate and payload mismatch or
     expiry is rejected.
  3. Annotations (`readOnlyHint`, `destructiveHint`, `idempotentHint`) describe
     behavior but are not security enforcement.
- `lookup_booking`, `reschedule_booking`, and `cancel_booking` require
  `bookingId` + `confirmationCode` capability auth.
- Set `MCP_CONFIRMATION_SECRET` in production. Without it, the Worker generates
  a random per-isolate secret, so confirmation tokens are invalid across
  isolate restarts. One-time token usage tracking is in-memory per isolate.

## Configuration

| Variable / secret | Purpose |
| --- | --- |
| `RANS_BOOKING_WEBHOOK_URL` (secret recommended) | Production Apps Script `/exec` URL; preferred backend |
| `RANS_BOOKING_API_BASE` (var) | REST backend fallback for local/self-hosted mode |
| `MCP_CONFIRMATION_SECRET` (secret) | HS256/HMAC signing key for confirmation tokens |
| `RANS_BOOKING_ALLOWED_ORIGINS` (var, optional) | Comma-separated CORS allowlist; unset/`*` allows any origin |

## Known limitations / follow-ups

- Durable idempotency ledger in Apps Script needs approval + redeploy.
- Route/DNS wiring for same-origin `/api` and `/mcp` on the Pages host needs
  approval.
- Worker rate limits and confirmation token replay tracking are per-isolate;
  use Cloudflare WAF/rate-limiting or Durable Objects for global enforcement.
- Express remains in-memory local mode, not a production store.
