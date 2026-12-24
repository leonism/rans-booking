# RAnS Booking Operations Runbook (Stage 4A)

## Scope
Read-only troubleshooting guide for Worker + GAS production flow. No secrets, confirmation codes, or raw PII in logs.

## Correlation
- Worker generates/accepts `x-request-id` (sanitized) and returns it in response body/header.
- Worker forwards `requestId` to GAS webhook payload and `x-request-id` header.
- GAS uses incoming `requestId` when valid for audit context; falls back to generated `req-<uuid>`.

Use `x-request-id` to correlate:
1. Client response/request-id
2. Worker logs (`api_result` / error events)
3. GAS audit rows (`Logs.requestId`) / error rows

## Safe log fields (Worker)
Allowed: `ts,level,service,event,requestId,method,path,status,code,ok`.
Never log: webhook secrets, MCP confirmation tokens, confirmation codes, auth tokens, request/response bodies, email/phone/name/notes.

## Common failures
- `401/403 AUTH_*` from proxy: admin token missing/invalid; GAS is authoritative.
- `503 SERVICE_UNAVAILABLE`: missing webhook URL/secret config or upstream unreachable.
- `502 UPSTREAM_ERROR`: GAS returned non-JSON/unexpected payload.
- Booking create returns success with `sideEffects.notificationOrCalendar=failed` and `warnings[]`: booking row committed; notification/calendar side effect failed. Treat as post-commit side-effect failure, not booking-create failure.

## Read-only checks
- `GET /api/health`
- `GET /api/slots?date=YYYY-MM-DD`
- `POST /api/webhook/proxy` with `{"action":"get_booking_config"}` (read-only)
- MCP `initialize`, `tools/list`, `get_booking_config`

## Proposed production config (NOT applied)
Enable Cloudflare Workers observability in `workers/booking-mcp/wrangler.jsonc` (owner approval required):

```jsonc
"observability": { "enabled": true }
```

Optional later: logs/traces destinations/alerting in Cloudflare dashboard. Do not enable request/response body logging.

## Audit path
- GAS `get_logs` action requires authenticated admin permission `audit.view` (read-only).
- Returns filtered/paginated logs from sheet; do not expose via public endpoints.

## Escalation
If create/cancel returns success but side-effect warning present: verify booking state by lookup/admin audit, then reconcile notification/calendar manually per owner process. Do not resend blindly.
