# RAnS Booking Production Operations Runbook

## Table of Contents

<details>
<summary>Show / hide</summary>

- [Scope](#scope)
- [Correlation](#correlation)
- [Safe log fields (Worker)](#safe-log-fields-worker)
- [Cloudflare Workers Logs configuration (deployed baseline)](#cloudflare-workers-logs-configuration-deployed-baseline)
  - [Free-plan usage and retention](#free-plan-usage-and-retention)
  - [Post-deployment verification checklist](#post-deployment-verification-checklist)
- [Common failures](#common-failures)
- [Read-only checks](#read-only-checks)
- [Audit path](#audit-path)
- [Notification reconciliation](#notification-reconciliation)
- [Escalation](#escalation)

</details>

## Scope

[**↑ Back to TOC**](#table-of-contents)


Read-only troubleshooting guide for Worker + GAS production flow. Worker structured logs exclude secrets, confirmation codes, request/response bodies, and visitor PII. Notification audit details in the GAS Logs sheet are also privacy-minimized; the protected audit sheet may still contain administrator attribution fields for accountability.

## Correlation

[**↑ Back to TOC**](#table-of-contents)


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

[**↑ Back to TOC**](#table-of-contents)


Allowed: `ts,level,service,event,requestId,clientRequestIdHash,method,path,action,status,code,ok,errorType,warnings,sideEffects`. `clientRequestIdHash` is optional hashed diagnostic metadata and never authoritative.
Never log: webhook secrets, MCP confirmation tokens, confirmation codes, auth tokens, request/response bodies, email/phone/name/notes.

## Cloudflare Workers Logs configuration (deployed baseline)

[**↑ Back to TOC**](#table-of-contents)


The current production Worker configuration in `workers/booking-mcp/wrangler.jsonc` enables persisted structured logs, disables invocation logs and traces, and redacts query strings. The deployed baseline is:

```jsonc
{
  "observability": {
    "redact_query_string": true,
    "logs": {
      "enabled": true,
      "head_sampling_rate": 1,
      "invocation_logs": false,
      "persist": true
    },
    "traces": {
      "enabled": false
    }
  }
}
```

Rationale:
- Persist the Worker's structured `console.log/warn/error` events in Cloudflare Workers Logs.
- Keep custom application events at 100% sampling so request correlation and failure outcomes are not randomly omitted.
- Disable invocation logs to avoid collecting additional request/response metadata that is not needed for the structured application audit trail.
- Redact query strings as defense in depth. Current routes use a date query for slot lookup, but query strings should not become a future PII channel.
- Leave automatic traces disabled. Traces are not required for the current Worker-to-GAS audit path and would collect additional outbound-call metadata.
- No Logpush, external telemetry destination, Tail Worker, request-body capture, or additional service is configured.

### Free-plan usage and retention
Cloudflare's published Workers Logs limits for Workers Free are:
- 0.5 GB (500 MB) daily Observability ingestion per account, shared across supported Observability products.
- Seven days of retention.
- When the Free daily ingestion allowance is reached, Cloudflare stops ingesting new events until the UTC daily reset. Existing data remains queryable until its retention expires.

Review account-level ingestion usage after enablement. If the account approaches its allowance, reduce the log sampling rate only after confirming the impact on audit coverage. Do not switch to a paid plan or external destination without separate approval.

### Post-deployment verification checklist
For a fresh installation, complete these checks after deployment. For an existing production Worker, repeat them after an approved observability/configuration change.
1. Confirm Worker settings show Logs enabled, invocation logs disabled, query-string redaction enabled, and Traces disabled.
2. Generate only safe read-only traffic: `GET /api/health`, `GET /api/config`, and a known available `GET /api/slots?date=YYYY-MM-DD`.
3. In Cloudflare Workers & Pages → `rans-booking-mcp` → Observability, verify `request_received` and `api_result` events appear and are searchable.
4. Confirm each event has a server-generated `requestId`, method, path, status, and controlled event fields only.
5. Confirm no query string, request/response body, visitor identity, email, phone, booking confirmation code, webhook secret, admin token, or MCP confirmation token is present.
6. Confirm one request's ID matches the client response and the corresponding GAS audit context where an audit row is produced.
7. Verify account-level ingestion remains within the Free allowance and events are retained/queryable.
8. Record the verification date, Worker version, test request IDs, and pass/fail results in the operational change record. Do not create, cancel, or reschedule bookings as an observability test.

Access to Cloudflare Observability should be limited to authorized operators who need production troubleshooting access. Do not export or share raw logs outside approved operational channels.

## Common failures

[**↑ Back to TOC**](#table-of-contents)


- `401/403 AUTH_*` from proxy: admin token missing/invalid; GAS is authoritative.
- `503 SERVICE_UNAVAILABLE`: missing webhook URL/secret config or upstream unreachable.
- `502 UPSTREAM_ERROR`: GAS returned non-JSON/unexpected payload.
- Booking create/cancel/reschedule can return `sideEffects.committed=true` with independent `notification` and `calendar` outcomes. Create reports visitor/admin notification separately; cancel/reschedule report notification as one channel. Values are `ok`, `failed`, or `skipped`.
- `warnings[]` uses explicit codes such as `NOTIFICATION_FAILED` and `CALENDAR_SYNC_FAILED`. The booking mutation is already committed when these warnings are returned. Treat them as post-commit reconciliation work, not as a failed booking mutation.

## Read-only checks

[**↑ Back to TOC**](#table-of-contents)


- `GET /api/health`
- `GET /api/config`
- `GET /api/slots?date=YYYY-MM-DD`
- `POST /api/webhook/proxy` with `{"action":"get_booking_config"}` (read-only)
- MCP `initialize`, `tools/list`, `get_booking_config`

## Audit path

[**↑ Back to TOC**](#table-of-contents)


- GAS `get_logs` action requires authenticated admin permission `audit.view` (read-only).
- Returns filtered/paginated rows from the Logs sheet; use `actionFilter` and booking ID search to isolate notification outcomes.
- Visitor lifecycle notification actions include `EMAIL_PENDING_REGISTRATION`, `EMAIL_APPROVAL`, `EMAIL_SCHEDULE_CHANGE`, `EMAIL_CANCELLATION`, `EMAIL_REJECTION`, `EMAIL_REMINDER`, and `EMAIL_THANK_YOU`.
- Admin booking notification attempts use `EMAIL_ADMIN_BOOKING`.
- Notification audit details contain channel, provider, template (visitor channel), attempt/failure counts (admin channel), and a controlled evidence code. They do not include recipient addresses, visitor names, email subjects, or raw provider exception text. Booking ID remains in the protected target field for authorized reconciliation.
- Status `sent` means the `GmailApp.sendEmail()` call returned without throwing and Gmail accepted the send request. It is not proof of inbox delivery, reading, or absence of a later bounce.
- Do not expose `get_logs` or the Logs sheet through public endpoints.

## Notification reconciliation

[**↑ Back to TOC**](#table-of-contents)


1. Start from the Worker response warning and canonical `requestId`; locate the related GAS audit row using booking ID and, where available, request ID.
2. Inspect visitor and admin notification actions independently. `failed` means the send call threw; `skipped` means it was not attempted due to disabled settings or unavailable recipient; `sent` means accepted by Gmail for processing.
3. Verify actual delivery using the authorized sender mailbox's Sent/Bounce evidence or the intended recipient's confirmation. Do not infer delivery from `sent` alone.
4. Before any manual resend, verify current booking status, notification history, and whether a message already exists in the sender's Sent folder. Avoid blind retries and duplicate customer messages.
5. Record any manual reconciliation in the authorized admin audit workflow. No automated retry is performed by this phase.

## Escalation

[**↑ Back to TOC**](#table-of-contents)


If create/cancel returns success but a side-effect warning is present, the booking mutation is already committed. Verify booking state by lookup/admin audit, then reconcile the specific notification/calendar channel manually. Do not retry the booking mutation or resend a notification blindly.


