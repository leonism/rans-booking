# REST API Integration

> **For operators:** this guide explains how an external application calls the deployed booking REST gateway, including endpoint purpose, request expectations, security boundaries, verification, and troubleshooting. It is not a repository development workflow.

Base URL: the deployed Worker origin, or a local/self-hosted server origin.
Local Workers use `wrangler dev`.

All responses are JSON (`application/json; charset=utf-8`). Request IDs are
returned in the `X-Request-Id` response header and in JSON (`requestId`).
A valid client-supplied `X-Request-Id` (`[A-Za-z0-9._-]{1,64}`) is echoed;
otherwise the gateway generates a UUID.

## Table of Contents

<details>
<summary>Show / hide</summary>

- [Common response shape](#common-response-shape)
  - [Error codes and statuses](#error-codes-and-statuses)
- [Production routing](#production-routing)
- [Authentication](#authentication)
- [CORS](#cors)
- [Endpoints](#endpoints)
  - [`GET /api/health`](#get-apihealth)
  - [`GET /api/config`](#get-apiconfig)
  - [`GET /api/slots?date=YYYY-MM-DD`](#get-apislotsdateyyyy-mm-dd)
  - [`POST /api/bookings`](#post-apibookings)
  - [`POST /api/public/bookings/lookup`](#post-apipublicbookingslookup)
  - [`POST /api/public/bookings/reschedule`](#post-apipublicbookingsreschedule)
  - [`POST /api/public/bookings/cancel`](#post-apipublicbookingscancel)
- [Idempotency](#idempotency)
- [Rate limiting](#rate-limiting)

</details>

## Common response shape

[**↑ Back to TOC**](#table-of-contents)



Success:

```json
{
  "success": true,
  "requestId": "..."
}
```

Error:

```json
{
  "success": false,
  "code": "VALIDATION_ERROR",
  "error": "Pesan kesalahan aman untuk pengguna.",
  "requestId": "..."
}
```

Errors never contain stack traces, upstream HTML, or raw exception text.
Rate-limited errors also include `retryAfter` (seconds) and a `Retry-After`
header.

### Error codes and statuses

| HTTP | Code | Meaning |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Invalid/missing argument, impossible date/time, invalid payload |
| 400 | `INVALID_JSON` | Malformed JSON body |
| 400 | `SLOT_UNAVAILABLE` | Slot missing or full/blocked |
| 400 | `CAPACITY_EXCEEDED` | Remaining slot capacity below visitor count |
| 400 | `INVALID_STATE` | Booking status cannot be changed via self-service |
| 403 | `FORBIDDEN` | Action disabled by config/policy |
| 404 | `NOT_FOUND` | Unknown route, or wrong booking ID/confirmation code (generic) |
| 405 | `METHOD_NOT_ALLOWED` | Wrong HTTP method (`Allow` header returned) |
| 409 | `IDEMPOTENCY_CONFLICT` | Same idempotency key used with different payload |
| 413 | `PAYLOAD_TOO_LARGE` | Body exceeds 32 KB |
| 415 | `UNSUPPORTED_MEDIA_TYPE` | `Content-Type` is not `application/json` |
| 429 | `RATE_LIMITED` | Rate limit exceeded |
| 500 | `INTERNAL_ERROR` | Gateway failure |
| 502 | `UPSTREAM_ERROR` | Invalid upstream response |
| 503 | `SERVICE_UNAVAILABLE` | Backend unreachable/busy |

## Production routing

[**↑ Back to TOC**](#table-of-contents)



The website's Pages Functions forward same-origin `/api/*` requests to the Worker using Pages runtime variable `RANS_BOOKING_GATEWAY_ORIGIN`. Direct API clients use the Worker origin. The Worker forwards production requests to Apps Script `/exec` using `RANS_BOOKING_WEBHOOK_URL` and the matching server-side webhook secret. Google Sheets remains the source of truth.

The REST create/reschedule/cancel endpoints support `dryRun` previews but do not use the remote MCP signed confirmation-token protocol. REST clients must obtain explicit human approval before sending a real state-changing request.

## Authentication

[**↑ Back to TOC**](#table-of-contents)



- Discovery and create endpoints require no account.
- Lookup, reschedule, and cancel require a capability: `bookingId` plus
  `confirmationCode`. Treat `confirmationCode` as a secret bearer credential.
  Wrong ID and wrong code both return generic `NOT_FOUND`.
- `confirmationCode` is returned in the create response only. It is never
  returned by lookup or mutation responses and must not be logged.

## CORS

[**↑ Back to TOC**](#table-of-contents)



Default is `*` for public agent access. Set `RANS_BOOKING_ALLOWED_ORIGINS` to
a comma-separated allowlist to restrict origins. Preflight `OPTIONS` returns
204 with allowed methods/headers and max-age 86400.

## Endpoints

[**↑ Back to TOC**](#table-of-contents)



### `GET /api/health`

Returns gateway liveness.

```json
{
  "success": true,
  "status": "ok",
  "service": "rans-booking-gateway",
  "mode": "webhook",
  "time": "2026-12-24T00:00:00.000Z",
  "requestId": "..."
}
```

`mode` is `webhook` when `RANS_BOOKING_WEBHOOK_URL` is set, otherwise `api`.

### `GET /api/config`

Returns sanitized public configuration. Internal fields such as sheet IDs,
webhook URLs, email templates, notification/automation settings, and calendar
configuration are omitted.

### `GET /api/slots?date=YYYY-MM-DD`

Validates a real calendar date and returns slots plus optional capacity data.
Protected by a read rate limit.

```json
{
  "success": true,
  "date": "2026-12-21",
  "capacity": {},
  "slots": [
    {
      "start": "10:00",
      "end": "11:00",
      "isAvailable": true,
      "currentBookedVisitors": 0,
      "remainingCapacity": 10
    }
  ],
  "requestId": "..."
}
```

### `POST /api/bookings`

Creates a booking. Required fields: `visitorName`, `whatsapp`, `email`,
`visitorCount`, `visitDate`, `timeSlotStart`, `timeSlotEnd`, `purpose`.
Optional: `organization`, `donationNotes`, `source`, `idempotencyKey`, `dryRun`,
`_hp` (must be empty), `_formTs` (ms timestamp).

- Success: `201` with `booking` including `id`, `status`, and
  `confirmationCode`.
- `dryRun: true`: `200`, `dryRun: true`, `valid: true`.
- Idempotent retry returns the same result without creating another booking.
- `Idempotency-Key` header is supported; if both header and body supply a key
  they must match.
- Limits: 30 creates per client / 15 min, 5 per email / hour (per Worker
  isolate).

### `POST /api/public/bookings/lookup`

Body: `bookingId`, `confirmationCode`.

Returns `200` with sanitized booking and
`permissions: { canCancel, canReschedule }`. Does not return the confirmation
code or other visitors' data.

### `POST /api/public/bookings/reschedule`

Body: `bookingId`, `confirmationCode`, `visitDate`, `timeSlotStart`, optional
`idempotencyKey`, `dryRun`.

- `dryRun: true`: `200` preview after validating capability, slot, and capacity;
  no mutation.
- Real call: `200` with updated sanitized booking.
- Rejected by policy: `403 FORBIDDEN`; invalid saved state: `400 INVALID_STATE`.

### `POST /api/public/bookings/cancel`

Body: `bookingId`, `confirmationCode`, optional `reason`, `idempotencyKey`,
`dryRun`.

- `dryRun: true`: `200` preview; no mutation.
- Real call: `200` with updated sanitized booking.

## Idempotency

[**↑ Back to TOC**](#table-of-contents)



Send `Idempotency-Key` header or `idempotencyKey` body field (max 128 visible
ASCII characters). Same key + same payload returns the original result; same
key + different payload returns `409 IDEMPOTENCY_CONFLICT`. Failed mutations
release the key. Gateway idempotency is in-memory per isolate. Apps Script uses
a durable `IdempotencyLedger` sheet (6-hour TTL) under the script lock, with
`CacheService` as a fast path; fingerprints ignore transport fields such as
`clientId` and key order. Responses over 45,000 chars stay cache-only. See
`SECURITY.md` for remaining limits and redeploy requirements.

## Rate limiting

[**↑ Back to TOC**](#table-of-contents)



Gateway buckets are per client IP (from Cloudflare/platform headers), per email
for booking creation, and per booking ID for manage actions. Standard 429
responses include `retryAfter` and `Retry-After`. Limits are per Worker isolate
and not a global quota; add Cloudflare edge rate limiting for global control.


