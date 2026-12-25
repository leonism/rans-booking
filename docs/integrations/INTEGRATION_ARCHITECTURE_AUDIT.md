# Integration Architecture Audit

> **Historical engineering record:** this audit captures earlier findings. It is not a current installation procedure. For current service ownership and request flow, use [Integration Architecture](./INTEGRATION_ARCHITECTURE.md).

> [!NOTE]
> **Historical design snapshot:** this audit records an earlier integration phase. Its findings about missing Worker configuration, legacy tool names, and absent deployment automation are not the current implementation. The deployed architecture is documented in [Integration Architecture](./INTEGRATION_ARCHITECTURE.md), [Remote MCP Server](./MCP_SERVER.md), and [Fresh Installation](../FRESH_INSTALL.md). Retained below for historical decision traceability.

# Integration Architecture Audit (REST API + Remote MCP)

Date: 2026-12-23
Branch: `codex/feature/rest-api-mcp-integration`
Baseline: `origin/dev` @ `065795eeb7bc3562eb47bab17278b747fb7d1d1a`
Worktree: `/Volumes/DATA/GoogleScripts/Rans-Booking-codex` (clean at start)

This audit was completed before integration code changes. It records the
current runtime topology, contracts, and integrity limits so the REST/MCP
work extends the existing system instead of creating a second booking store.

## 1. Current architecture and request flow

```
Visitor browser (React/Vite SPA)
  └─ runtime data mode:
      1. webhook mode (production): VITE_WEBHOOK_URL / stored googleSheetWebhookUrl
           POST text/plain JSON { action: ... } -> Google Apps Script /exec
           Apps Script LockService -> Google Sheets + Gmail + Calendar
      2. api mode (local/self-hosted): same-origin /api/* -> Express 5 (server.ts)
           in-memory state only (bookings[], config, sessions); wiped on restart
      3. local mode (browser demo): localStorage; not remote auth

Docs/extensions:
  - Cloudflare Pages static deploy: dist/ only (deploy-cloudflare.yml)
  - Workers/booking-mcp: standalone Cloudflare Worker MCP (Streamable HTTP)
  - scripts/mcp-booking-server.mjs: stdio MCP wrapper over same REST/webhook
  - functions/_middleware.ts + functions/.well-known/search.ts: Pages Functions
```

### Verified production deployment state (read-only checks)

- `GET https://rans-booking.pages.dev/api/config` returns `200 text/html`
  (the SPA `index.html`), not JSON. Pages deployment is static-only; Express is
  not running there and `/api/*` is not routed to a backend.
- `https://rans-booking-mcp.gerryleonugroho.workers.dev/mcp` answers MCP
  `initialize` and `tools/list` over Streamable HTTP.
- `tools/call` for `booking_get_rules` and `booking_list_slots` currently
  returns `isError: true` with HTML scraped from the Pages SPA. The Worker's
  `RANS_BOOKING_API_BASE` points at `https://rans-booking.pages.dev`, whose
  `/api/*` paths do not serve JSON.
- The Worker has no `RANS_BOOKING_WEBHOOK_URL` configured, so it never reaches
  the production Apps Script backend that the website actually uses.

## 2. Existing API and tool inventory

### Express public routes (`server/routes/publicRoutes.ts`)

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/api/health` | none | `{ success, mode, uptime }` |
| GET | `/api/config` | none | Sanitized config; rate limit 120/min |
| GET | `/api/public/bookings` | none | PII-free occupancy rows (no IDs/codes) |
| GET | `/api/slots?date=YYYY-MM-DD` | none | Slots + daily capacity; rate limit 120/min |
| GET | `/api/calendar-summary` | none | Per-day capacity map |
| POST | `/api/bookings` | none | Validate, idempotency, dry-run, in-memory append; 201 |
| POST | `/api/public/bookings/lookup` | `bookingId` + `confirmationCode` | Sanitized booking + permissions; policy-gated |
| POST | `/api/public/bookings/cancel` | `bookingId` + `confirmationCode` | Policy-gated cancel; dry-run/idempotency |
| POST | `/api/public/bookings/reschedule` | `bookingId` + `confirmationCode` | Slot revalidation, capacity, dry-run/idempotency |

Admin routes exist under `/api/admin/*`, `/api/bookings`, `/api/config`,
`/api/logs`; they are out of scope for the public REST/MCP contract.

### Apps Script webhook actions (`src/utils/gas/20-http-routes.gs`)

- `doGet`: public `{ success, version, buildId, config, bookings, availability }`.
- `get_slots` (`{ action, date }`): slot list for one date.
- `create_booking` (`{ action, booking, idempotencyKey, clientId }`): validation,
  sheet append, notifications, returns `booking` including `confirmationCode`.
- `lookup_public_booking`, `public_cancel_booking`,
  `public_reschedule_booking`: capability auth + policy gating + dry-run +
  idempotency.

### MCP surfaces

- Worker (`workers/booking-mcp/src/index.ts`): `@modelcontextprotocol/sdk`
  `1.26.0` + `agents` `^0.7.9`; Streamable HTTP via `createMcpHandler`; exposes
  legacy names `booking_get_rules`, `booking_list_slots`, `booking_create`,
  `booking_get`, `booking_reschedule`, `booking_cancel`; `RANS_BOOKING_API_BASE`
  default `https://rans-booking.pages.dev`, optional
  `RANS_BOOKING_WEBHOOK_URL`.
- Stdio server (`scripts/mcp-booking-server.mjs`): same legacy tools, custom
  JSON-RPC framing.
- Server card at Worker `/server-card`, `/mcp/server-card`,
  `/.well-known/mcp-server-card`; CORS `*`.

### OpenAPI

- `docs/public/openapi.yaml` documents the public REST endpoints and schemas.
  It omits `/api/health`, request IDs, error codes beyond `success`/`error`,
  `dryRun` on some responses, and MCP. It is not currently served by the
  deployed static site (the `docs:build` output is separate from `/openapi.yaml`).

## 3. Deployment and routing problems

1. **No production REST runtime.** Static Pages cannot execute Express.
   Production website works only because the browser calls Apps Script
   directly with a configured `VITE_WEBHOOK_URL`.
2. **MCP Worker targets the wrong backend.** Its default API base is the static
   site; tool calls receive HTML and fail. It needs the Apps Script webhook (the
   production source of truth) or a deployed REST facade.
3. **Two different backend contracts.** Express returns real HTTP status codes,
   `code`, and in-memory idempotency; Apps Script always returns HTTP 200 with
   `success` flags and sometimes omits `code`. Error texts and rate-limit
   responses differ.
4. **Express is not durable.** All bookings/config/sessions live in memory and
   are lost on restart. It cannot serve production data without a Sheets
   adapter and durable hosting.
5. **Pages Functions may not be deployed by the current workflow.** The deploy
   workflow runs `wrangler pages deploy dist`, which serves static assets;
   `functions/` is not part of that artifact unless deploy configuration
   changes. Do not assume `.well-known/search` or markdown negotiation are live.
6. **No Worker deployment in CI.** The Worker has its own `package-lock.json`
   and no validate/deploy workflow step.

## 4. Authentication and authorization assessment

- Public visitor booking requires no account. Create/config/slots are
  unauthenticated by design.
- Managing an existing booking uses a capability: `bookingId` +
  `confirmationCode`. `confirmationCode` is high-entropy (CSPRNG/`Utilities.getUuid`
  based) and must be treated as a secret. Existing routes return generic
  not-found errors for wrong IDs/codes, which limits enumeration.
- Admin endpoints require session + RBAC permission; admin is out of scope for
  REST/MCP. The MCP server must never expose admin actions.
- Capability lookup is vulnerable to online guessing only as far as rate limits
  allow. Apps Script rate limits use CacheService; the client identifier is
  spoofable, so per-booking and per-email buckets are the meaningful controls;
  edge rate limiting is recommended.
- MCP currently has no ownership/capability distinction beyond forwarding the
  same arguments. It does not require explicit confirmation for mutations.
- CORS is `*` on the Worker and all browser-capable public responses. Public
  read/manage endpoints are capability-scoped, so wildcard CORS is acceptable
  for agent access only if responses never expose PII for unauthenticated
  callers. A configurable allowlist is preferable for browser-origin routes.

## 5. Persistence, concurrency, and integrity risks

### Google Apps Script + Sheets (production)

- `doPost` takes `LockService.getScriptLock().tryLock(15000)` for every
  mutating action and holds it through validation, sheet read/write, and side
  effects. Under this lock, capacity validation and row append are serialized
  across concurrent executions, giving practical atomicity for a single
  deployment.
- **Limit:** LockService is a best-effort lock with a 15 s wait and Apps Script
  execution quotas. A timeout returns "server busy"; no partial write occurs
  before validation. Side effects (email/calendar) run while holding the lock,
  lengthening contention.
- **Idempotency is cache-only** (`CacheService`, 6 h TTL). Cache eviction can
  cause a retry to miss the stored response. Duplicate booking rules still
  apply when configured, but exact request replay is not durable. Cache writes
  are not transactional with the sheet append.
- Booking IDs use a random 3-digit suffix per month (`RANS-YYYYMM-NNN`) with a
  collision re-check inside the lock; the duplicate-row path resolves same-ID
  collisions only by email match and otherwise generates a fresh ID.
- Direct Sheets edits or multiple Apps Script deployments bypass the lock.
  Google Sheets cannot provide database-level uniqueness/transactions.

### Express (local/self-hosted)

- Validation and `bookings.unshift` are synchronous in one Node event loop, so
  check-and-insert is atomic within one process. There is no cross-process or
  restart durability, no persistence layer, and no cross-instance lock.
- Idempotency store is an in-memory `Map` with 24 h TTL and IP scope; lost on
  restart; multi-instance inconsistent.
- Express anti-bot validation accepts `botCheck` only; the OpenAPI/website
  fields `_hp`/`_formTs` are ignored by `validateNewBooking`.
- Rate limits are per-process memory buckets; `trust proxy` is off unless
  `TRUST_PROXY` is explicitly configured.

### Smallest safe improvement for production integrity

1. Route all production mutations through the existing Apps Script write
   actions (single code path with script lock + validation), not a new store.
2. Add a durable sheet-backed idempotency ledger under the same script lock as
   the booking write (or at minimum document cache-only idempotency and require
   callers to retry safely). Prefer the ledger for exact replay and conflict
   detection; keep CacheService as a fast path.
3. Keep capability codes server-generated and never return admin/PII fields
   on public managed responses.
4. Add edge rate limits on the Worker/gateway and per-booking attempt limits.

## 6. Recommended REST + MCP architecture

Given the deployed reality, the smallest architecture that shares production
persistence and logic is a **Cloudflare Worker gateway** (extend
`workers/booking-mcp`, or a sibling worker) that:

- Exposes the required REST `/api/*` endpoints and remote MCP `/mcp` on the
  same origin, plus health/config/slots.
- Calls the existing Google Apps Script webhook actions (`doGet`, `get_slots`,
  `create_booking`, `lookup_public_booking`, `public_reschedule_booking`,
  `public_cancel_booking`) configured through a Worker secret/var
  `RANS_BOOKING_WEBHOOK_URL`. This is the same store and lock used by the
  website.
- Implements one shared gateway service layer used by both REST handlers and
  MCP tool handlers. REST and MCP call the same normalized functions; MCP
  tools use the required six names: `get_booking_config`, `get_available_slots`,
  `create_booking`, `lookup_booking`, `reschedule_booking`, `cancel_booking`.
- Normalizes responses to JSON with consistent error shape, HTTP status
  mapping, request IDs, safe errors (no stack traces or upstream HTML), server-
  side input validation, timezone-safe date validation (`Asia/Jakarta`), CORS
  policy, and rate limiting.
- Requires server-enforced confirmation for MCP mutations: the tool returns a
  dry-run preview plus a short-lived confirmation token bound to the exact
  payload unless `confirm` + token match. Annotations (`readOnlyHint`,
  `destructiveHint`) are advisory only and are not the enforcement mechanism.
- Keeps Express routes working for local/self-hosted use; align its response
  envelope/request IDs and anti-bot/validation where practical without breaking
  existing website callers.
- Exposes discovery metadata (server card, `/.well-known/...`) from the Worker;
  Pages static deploy does not need to change.

If the team instead requires the REST API on the exact `rans-booking.pages.dev`
origin, either deploy the Worker on a custom domain route for `/api/*` and
`/mcp`, or modify the Pages deploy to ship a Pages Function that proxies to the
Worker/Apps Script. That is an infrastructure/DNS/deploy change and must be
approved separately; no production deploy is part of this branch.

### Why not deploy the Express server as-is

Express has no durable store and no Google Sheets adapter. Deploying it would
create a second, empty booking database disconnected from the live website
data. Adding a Sheets adapter and hosting would be a larger, riskier change
than the Worker gateway and would still need the same lock/idempotency review.

## 7. Security risks and required controls

- Never leak `confirmationCode` in logs, public feeds, error messages, or to
  other visitors. Do not return `googleSheetId`, webhook URL, email templates,
  notification/automation settings, calendar ID, or admin data on public routes.
- Capability brute force: per-booking and per-client rate limits, generic
  not-found responses, no distinction between wrong ID and wrong code.
- Input validation at trust boundaries: reject malformed dates (including
  impossible dates and timezone drift), times, visitor counts, overlong strings,
  control characters/HTML angle brackets; validate `purpose` against config;
  enforce capacity and advance-booking rules server-side.
- MCP prompt/tool safety: tools must not accept arbitrary URLs/actions, must
  never expose admin ops, must validate arguments independent of MCP schema,
  and must gate mutations on explicit confirmation. Treat tool annotations as
  UX hints only.
- Upstream Apps Script always returns HTTP 200; gateway must inspect
  `success`/`code`, map to correct HTTP statuses, and never pass raw HTML.
- Add request IDs and avoid returning internal exception text; log without
  capability codes.
- Rate limits at gateway should be per-IP (trust only platform headers),
  per-email for create, per-booking for manage, and global.
- CORS: restrict to configured origins where possible; if open agent access is
  required, return only public/capability-scoped data and no credentials.

## 8. Implementation sequence

1. **Gateway core (Worker):** shared upstream client + REST handlers for
   `GET /api/health`, `GET /api/config`, `GET /api/slots?date=`, `POST
   /api/bookings`, `POST /api/public/bookings/lookup`, `/reschedule`, `/cancel`.
   Request IDs, error normalization, validation, rate limiting, CORS, safe
   logging. Preserve Express API and add matching request-ID/anti-bot fixes.
2. **MCP server:** required six tools using the same gateway service functions;
   validate arguments independently; capability auth for managed tools;
   explicit confirmation flow for mutating tools; tool annotations as hints;
   server card and discovery metadata; keep Streamable HTTP.
3. **Integrity hardening:** verify/concurrency/idempotency behavior in tests for
   both paths; add durable idempotency ledger in Apps Script under the script
   lock or document cache-only limit with safe fallback; ensure no duplicate
   creation under concurrent requests.
4. **Docs/contract:** `INTEGRATION_ARCHITECTURE.md`, `REST_API.md`,
   `MCP_SERVER.md`, `SECURITY.md`, `CHATGPT_INTEGRATION.md`, updated
   `docs/public/openapi.yaml`.
5. **Tests/CI:** unit/integration tests for gateway REST + MCP, concurrency,
   validation, capability/PII boundaries, confirmation enforcement; Worker
   typecheck/test steps; run existing validate workflow checks; Playwright
   only if a browser-visible change warrants it.
6. **Report:** PR against `dev` with architecture decisions, endpoints,
   security, test results, deployment requirements (`RANS_BOOKING_WEBHOOK_URL`
   secret/vars and Worker deploy), and follow-ups.

## 9. Open decisions / infrastructure needs

- Confirm the production Apps Script `/exec` URL will be provided as a Worker
  secret (`RANS_BOOKING_WEBHOOK_URL`) rather than committed to the repository.
- Confirm deployment host/route for the REST facade if same-origin
  `rans-booking.pages.dev/api/*` is required (custom domain/Worker route or
  Pages Function deployment). This branch will not deploy or change DNS.
- Confirm whether durable idempotency ledger should be added to the Apps Script
  sheet schema in this PR (requires redeploying the generated `Code.gs`) or
  handled as a follow-up with documented cache-only limits.
