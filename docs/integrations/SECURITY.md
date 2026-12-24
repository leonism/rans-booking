# Integration Security

Scope: public REST `/api/*` and remote MCP `/mcp` in `workers/booking-mcp`, plus
Express alignment for local/self-hosted mode.

## Trust model

- Visitors/agents are unauthenticated for discovery and booking creation.
- Managing an existing booking uses a capability: `bookingId` +
  `confirmationCode`. Treat `confirmationCode` as a secret bearer credential.
- Admin APIs are out of scope and not exposed through MCP.
- Production data lives in Google Sheets behind Apps Script; the Worker is a
  stateless gateway that holds no durable secrets or booking store.

## Controls implemented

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
  (HMAC-SHA256, 5-minute TTL, bound to tool + exact payload, one-time use).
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

- Apps Script holds the script lock during mutation validation/append, so
  concurrent normal-path creates cannot oversubscribe slot capacity.
- Gateway idempotency deduplicates concurrent in-flight and completed requests
  per Worker isolate (6 h TTL, bounded entries), rejects conflicting payloads
  with `409 IDEMPOTENCY_CONFLICT`, and releases failed attempts.
- Apps Script idempotency is cache-backed (6 h TTL), not transactional with
  sheet writes; cache eviction can lose replay matching.
- Express local mode is in-memory and multi-instance unsafe.

### Residual risk and smallest safe improvement

Duplicate booking under cross-isolate retries or cache eviction remains
possible in edge cases. The smallest safe production fix is a sheet-backed
idempotency ledger written under the same Apps Script script lock as the booking
row (key, payload hash, response snapshot, expiry), with `CacheService` as a
fast path. It requires Apps Script update/redeploy and is deferred pending
approval. Direct sheet edits bypass the lock.

## Deployment requirements (not performed by this branch)

- Provide `RANS_BOOKING_WEBHOOK_URL` as a Worker secret pointing to the
  production Apps Script `/exec` endpoint.
- Provide `MCP_CONFIRMATION_SECRET` as a stable high-entropy Worker secret.
- Optionally set `RANS_BOOKING_ALLOWED_ORIGINS`.
- Deploy the Worker (requires approval). Same-origin `/api/*` and `/mcp` on the
  Pages host require an approved route/custom domain/Pages Function proxy.
- Do not commit secrets, change DNS, or deploy production infrastructure
  without explicit approval.

## Reporting

Report suspected credential leakage or capability abuse to the site owner with
the `X-Request-Id` and timestamp; never include full confirmation codes.
