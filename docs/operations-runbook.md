# RAnS Booking Operations Runbook (Stage 4A)

## Scope
Read-only troubleshooting guide for Worker + GAS production flow. No secrets, confirmation codes, or raw PII in logs.

## Correlation
- Worker always generates a server-owned UUID as the canonical `requestId` and returns it in the response body/header.
- A valid client-supplied `x-request-id` is retained only as a separate SHA-256 `clientRequestIdHash` diagnostic value. The raw client value is not logged and never becomes the canonical audit key.
- Worker forwards the canonical `requestId` to GAS webhook payload and `x-request-id` header, including MCP tool calls.
- GAS uses the incoming canonical `requestId` when valid for audit context; otherwise it generates `req-<uuid>`.

Worker emits `api_result` for REST/proxy outcomes, `mcp_result` for MCP HTTP transport outcomes, and `mcp_tool_result` for individual MCP tool outcomes. Tool logs include only allowlisted action names and sanitized post-commit warning/status summaries.

Use `x-request-id` to correlate:
1. Client response/request-id
2. Worker logs (`api_result` / error events)
3. GAS audit rows (`Logs.requestId`) / error rows

## Safe log fields (Worker)
Allowed: `ts,level,service,event,requestId,clientRequestIdHash,method,path,action,status,code,ok,errorType,warnings,sideEffects`. `clientRequestIdHash` is optional hashed diagnostic metadata and never authoritative.
Never log: webhook secrets, MCP confirmation tokens, confirmation codes, auth tokens, request/response bodies, email/phone/name/notes.

## Common failures
- `401/403 AUTH_*` from proxy: admin token missing/invalid; GAS is authoritative.
- `503 SERVICE_UNAVAILABLE`: missing webhook URL/secret config or upstream unreachable.
- `502 UPSTREAM_ERROR`: GAS returned non-JSON/unexpected payload.
- Booking create/cancel/reschedule can return `sideEffects.committed=true` with independent `notification` and `calendar` outcomes. Create reports visitor/admin notification separately; cancel/reschedule report notification as one channel. Values are `ok`, `failed`, or `skipped`.
- `warnings[]` uses explicit codes such as `NOTIFICATION_FAILED` and `CALENDAR_SYNC_FAILED`. The booking mutation is already committed when these warnings are returned. Treat them as post-commit reconciliation work, not as a failed booking mutation.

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
