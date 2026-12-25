# Integration Security

> **For operators:** preserve the security boundaries when configuring integrations. Keep deployment credentials, Worker runtime secrets, Apps Script properties, and public browser configuration in their designated locations. Never expose secret values in source control, browser bundles, screenshots, or support messages.

Scope: public REST `/api/*` and remote MCP `/mcp` in `workers/booking-mcp`, plus
Express alignment for local/self-hosted mode.

## Table of Contents

<details>
<summary>Show / hide</summary>

- [Trust model](#trust-model)
- [Controls implemented](#controls-implemented)
  - [Input validation](#input-validation)
  - [Capability boundaries](#capability-boundaries)
  - [MCP safety](#mcp-safety)
  - [Error handling and logging](#error-handling-and-logging)
  - [Rate limiting](#rate-limiting)
  - [CORS and headers](#cors-and-headers)
- [Concurrency and idempotency](#concurrency-and-idempotency)
- [Deployment checklist (verified vs owner action)](#deployment-checklist-verified-vs-owner-action)
- [Open risks / operator actions](#open-risks-operator-actions)
- [Reporting](#reporting)

</details>

## Trust model

[**↑ Back to TOC**](#table-of-contents)



- Visitors/agents are unauthenticated for discovery and booking creation.
- Managing an existing booking uses a capability: `bookingId` +
  `confirmationCode`. Treat `confirmationCode` as a secret bearer credential.
- Admin APIs are out of scope and not exposed through MCP.
- Production data lives in Google Sheets behind Apps Script; the Worker is a
  stateless gateway that holds no durable secrets or booking store.

## Controls implemented

[**↑ Back to TOC**](#table-of-contents)



### Input validation

- Strict JSON object body, `application/json` content type, 32 KB max body.
- Real calendar date validation for `visitDate`/`date` (`YYYY-MM-DD`), not
  pattern-only; 24-hour `HH:mm` time validation.
- Bounded strings and counts; allowed `purpose` checked against public config
  where available.
- Reject/strip control characters and HTML angle brackets in public text.
- Anti-bot fields `_hp` must be empty and `_formTs` must be plausible when
  present; same rule added to Express public validation.
- MCP arguments validated by strict Zod schemas and again in the shared service.

### Capability boundaries

- `confirmationCode` only appears in the successful create response (and safe
  idempotent replay of create). It is never included in lookup, reschedule, or
  cancel responses, error bodies, or logs.
- Wrong booking ID and wrong code return the same generic `NOT_FOUND`.
- Manage responses are allowlist-sanitized public booking fields; admin notes,
  internal flags, sheet IDs, webhook URLs, email templates, notification and
  automation settings, calendar configuration, and secret keys are omitted.
- Public config is allowlist-sanitized.

### MCP safety

- Exactly six public tools; no admin or arbitrary-URL/action tool.
- State-changing tools require a server-verified preview/confirmation token
  (HMAC-SHA256, 5-minute TTL, bound to tool + exact payload). Same-isolate replay
  is rejected; the used-token cache is isolate-local, not a globally shared
  one-time-use registry.
- Tool annotations are advisory only; confirmation and auth are enforced in
  code.
- Tool errors are structured and safe; stack traces and upstream HTML are not
  exposed.

### Error handling and logging

- JSON errors use `{ success:false, code, error, requestId }`; no stack traces.
- Upstream HTML/invalid JSON/non-JSON responses map to `UPSTREAM_ERROR`, never
  passthrough.
- Upstream always-200 Apps Script responses are inspected and mapped to real
  HTTP statuses.
- Gateway logs only request ID, path, and error message; no capability codes
  or PII.
- Request IDs (`X-Request-Id`) support tracing; client IDs are length-capped.

### Rate limiting

- Read config/slots: 120/min per client.
- Create: 30/15 min per client, 5/hour per email, 300/hour global.
- Manage (lookup/reschedule/cancel): 60/15 min per client and 30/15 min per
  booking ID.
- 429 responses include `retryAfter` and `Retry-After`.
- Limits are per Worker isolate in-memory, not a global quota; configure
  Cloudflare edge/WAF rate limiting for production-wide enforcement.

### CORS and headers

- Default `Access-Control-Allow-Origin: *` for public agent access, with
  `Vary: Origin`. Set `RANS_BOOKING_ALLOWED_ORIGINS` to an allowlist to
  restrict.
- `Access-Control-Allow-Credentials` is only added (`false`) for non-wildcard
  origins; cookies/credentials are not used.
- `X-Content-Type-Options: nosniff`, `Cache-Control: no-store` on API responses.
- No authentication credentials are accepted in CORS from arbitrary origins.

## Concurrency and idempotency

[**↑ Back to TOC**](#table-of-contents)



- Apps Script holds the script lock during mutation validation/append, so
  concurrent normal-path creates cannot oversubscribe slot capacity in normal
  Apps Script execution.
- Gateway idempotency deduplicates concurrent in-flight and completed requests
  per Worker isolate (6 h TTL, bounded entries), rejects conflicting payloads
  with `409 IDEMPOTENCY_CONFLICT`, and releases failed attempts.
- Apps Script idempotency uses a sheet-backed `IdempotencyLedger` written
  under the same script lock as the booking row, with `CacheService` as a
  6-hour fast path. Canonical fingerprints ignore transport fields and key
  order. Production duplicate protection requires deploying the updated
  `Code.gs` to the Apps Script web app.
- MCP state-changing tools require a short-lived confirmation token bound to
  tool name + exact canonicalized arguments. Same-isolate replay is rejected by
  used-JTI cache. Cross-isolate replay may still verify cryptographically with a
  shared secret; Worker derives `idempotencyKey=mcp-<jti>` for confirmed calls
  without an explicit key, so Apps Script ledger is the duplicate guard (after redeploy).
  **Not globally one-time at edge.**
- **Known failure modes (no Sheets transaction):** booking row append can
  succeed while ledger write fails (cache may mask until eviction, then retry
  can duplicate with a new random booking ID); oversized responses (>45k chars)
  are cache-only so eviction loses dedupe; direct spreadsheet edits bypass
  ledger; cache eviction/race before sheet write can miss. Do not claim exactly-once.
- **Recovery:** retry with same `idempotencyKey`; for suspected duplicates search
  Bookings by email/date/slot/confirmation code, keep earliest valid row, cancel
  duplicates manually, and record in ActivityLogs. Keep ledger rows until expiry.
- Capacity race remains a Sheets-script-lock behavior, not a global database
  transaction.

## Deployment checklist (verified vs owner action)

[**↑ Back to TOC**](#table-of-contents)



Verified implementation baseline:
- The current production RAnS deployment has a deployed Worker and Apps Script webhook-auth/idempotency code. A fresh installation must still complete the owner actions below for its own accounts and environment.
- [x] Worker code builds/tests locally and in CI (`npm run lint`, unit/integration/component/worker tests, Vite build, Playwright smoke+wizard).
- [x] Playwright CI installs Chromium + OS deps via `npx playwright install --with-deps chromium` and caches `~/.cache/ms-playwright`.
- [x] Playwright webServer starts production build + local Express API (`npx vite build && PORT=4173 NODE_ENV=production npx tsx server.ts`), `reuseExistingServer: !process.env.CI`.
- [x] Worker MCP confirmation/idempotency/rate-limit tests pass.
- [x] Apps Script idempotency ledger code exists in template/Code.gs; deterministic build check passes.

Owner actions required for each new installation or environment:
- [ ] Deploy the current Google Apps Script web app from `google-apps-script/Code.gs` (required for `IdempotencyLedger` and webhook authentication).
- [ ] Set Worker variable `RANS_BOOKING_WEBHOOK_URL` to Apps Script `/exec`; set Worker secret `RANS_BOOKING_WEBHOOK_SECRET` to match Apps Script Script Properties; set stable `MCP_CONFIRMATION_SECRET`; optionally set `RANS_BOOKING_API_BASE`/`RANS_BOOKING_ALLOWED_ORIGINS`.
- [ ] Deploy `workers/booking-mcp` (`wrangler deploy`) after approval.
- [ ] Configure same-origin/public routing for `/api/*` and `/mcp` if desired (`https://rans-booking.pages.dev/api/*` currently serves SPA HTML).
- [ ] Configure Cloudflare edge/WAF rate limiting for `/api/*` and `/mcp` (Worker limits are per-isolate only).
- [ ] Review CORS allowlist for production consumers.
- [ ] Enable Worker observability/logs/alerts in Cloudflare dashboard (out of code).
- [ ] Run production smoke tests after deploy: `GET /api/health`, `GET /api/config`, `GET /api/slots?date=...`, MCP `tools/list`, MCP create preview+confirm on test data, then cancel/cleanup per policy.

## Open risks / operator actions

[**↑ Back to TOC**](#table-of-contents)



- Configure Cloudflare Rate Limiting rules/WAF for `/api/*` and `/mcp` (global edge quota). Worker limits are best-effort per isolate.
- Set a stable `MCP_CONFIRMATION_SECRET`; rotate only with awareness that in-flight tokens become invalid. Set matching `RANS_BOOKING_WEBHOOK_SECRET` in both Worker secrets and Apps Script Script Properties.
- Keep Apps Script lock/quotas in mind; gateway dedupe reduces but cannot remove load.
- No PII/secret logging added; review Cloudflare log retention before production.

## Reporting

[**↑ Back to TOC**](#table-of-contents)



Report suspected credential leakage or capability abuse to the site owner with
the `X-Request-Id` and timestamp; never include full confirmation codes.


