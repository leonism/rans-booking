# Integration Architecture

> **Scope:** This operator-facing guide covers deployed service boundaries, Pages-to-Worker routing, Apps Script connectivity, REST/MCP interfaces, and deployment responsibilities. For source-code structure, frontend state, domain rules, and internal module relationships, see [Application Architecture](../ARCHITECTURE.md).

> **For operators:** understand how the deployed website, gateway, Apps Script backend, Google Sheets store, and AI clients communicate, and where each configuration belongs. This is an operational system map, not a contributor branching guide.

This document describes the deployed integration architecture, not the earlier design proposal.

## Table of Contents

<details>
<summary>Show / hide</summary>

- [Runtime topology](#runtime-topology)
- [Components](#components)
- [Pages proxy configuration](#pages-proxy-configuration)
- [Worker configuration](#worker-configuration)
- [REST surface](#rest-surface)
- [MCP surface](#mcp-surface)
- [Apps Script upstream mapping](#apps-script-upstream-mapping)
- [Privacy and safety boundaries](#privacy-and-safety-boundaries)
- [Operational deployment sequence](#operational-deployment-sequence)

</details>

## Runtime topology

[**↑ Back to TOC**](#table-of-contents)



~~~text
Visitor browser
  -> Cloudflare Pages static frontend
  -> Pages Function: /api/*
  -> Cloudflare Worker: rans-booking-mcp
  -> BookingService (workers/booking-mcp/src/service.ts)
  -> Apps Script Web App (/exec)
  -> Google Sheets + configured Gmail/Calendar side effects

AI client
  -> Cloudflare Worker: /mcp (Streamable HTTP)
  -> same BookingService
  -> Apps Script Web App (/exec)
  -> Google Sheets
~~~

Google Sheets through Apps Script is the production source of truth. The Worker is a stateless public gateway and does not own booking records. The same BookingService backs REST and MCP. Pages Functions provide a same-origin proxy for browser calls and optional Pages-hosted MCP access.

## Components

[**↑ Back to TOC**](#table-of-contents)



| Component | Source | Responsibility |
|---|---|---|
| Frontend | React/Vite `src/` | Public booking wizard and admin UI |
| Pages API proxy | `functions/api/[[path]].ts` | Forward same-origin `/api/*` to Worker |
| Pages MCP proxy | `functions/mcp.ts` | Optional forwarder to Worker `/mcp` |
| Worker entry | `workers/booking-mcp/src/index.ts` | REST routing, MCP transport, server card, validation boundary, confirmation tokens, safe response/log handling |
| Shared service | `workers/booking-mcp/src/service.ts` | Validation, rate limits, idempotency, backend mapping, output sanitization |
| Apps Script | `src/utils/gas/*.gs`, generated `google-apps-script/Code.gs` | Business rules, ScriptLock, durable idempotency ledger, Sheets, RBAC, audit, email/calendar |
| Local MCP stdio | `scripts/mcp-booking-server.mjs` | Local legacy MCP adapter for development |

## Pages proxy configuration

[**↑ Back to TOC**](#table-of-contents)



Pages Functions read `RANS_BOOKING_GATEWAY_ORIGIN` at runtime. Set it to the Worker origin only, for example `https://<worker-host>`. Do not include `/api` or `/mcp`. A Cloudflare service binding `BOOKING_MCP` is supported if deliberately configured; the standard repository deployment uses the origin variable.

If the origin is empty, Pages Functions return `SERVICE_UNAVAILABLE`. If it points back to the Pages host, they reject the loop to avoid recursive proxying.

## Worker configuration

[**↑ Back to TOC**](#table-of-contents)



Non-secret variables:

| Name | Role |
|---|---|
| `RANS_BOOKING_WEBHOOK_URL` | Apps Script Web App `/exec` endpoint. Production upstream when set. |
| `RANS_BOOKING_API_BASE` | REST fallback when no webhook URL is configured. |
| `RANS_BOOKING_ALLOWED_ORIGINS` | Optional comma-separated CORS allowlist. |

Worker secrets:

| Name | Role |
|---|---|
| `RANS_BOOKING_WEBHOOK_SECRET` | Sent server-to-server in POST payloads and validated by Apps Script Script Properties. |
| `MCP_CONFIRMATION_SECRET` | HMAC-SHA256 signing key for MCP confirmation tokens. Must remain stable across deployments. |

Set secrets with Wrangler. Never put them in `wrangler.jsonc`, Pages build variables, or `VITE_*` variables.

## REST surface

[**↑ Back to TOC**](#table-of-contents)



The Worker exposes:

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/health` | Liveness and upstream mode |
| GET | `/api/config` | Sanitized public config |
| GET | `/api/public/bookings` | Occupancy/status-only public feed |
| GET | `/api/slots?date=YYYY-MM-DD` | Sanitized slot availability |
| POST | `/api/bookings` | Create booking |
| POST | `/api/public/bookings/lookup` | Capability lookup |
| POST | `/api/public/bookings/reschedule` | Capability reschedule |
| POST | `/api/public/bookings/cancel` | Capability cancel |

The public Worker REST API exposes no admin endpoints. Pages `/api/*` proxy preserves incoming path, query, method, headers and request body when forwarding.

## MCP surface

[**↑ Back to TOC**](#table-of-contents)



Endpoint: `POST /mcp` using Streamable HTTP. Server card routes:

- `/server-card`
- `/mcp/server-card`
- `/.well-known/mcp-server-card`

The six tools are `get_booking_config`, `get_available_slots`, `create_booking`, `lookup_booking`, `reschedule_booking`, and `cancel_booking`.

Read-only tools are config, slots and lookup. Create, reschedule and cancel use server-enforced preview/confirmation:

1. Initial call validates and previews without mutation.
2. Worker returns `requiresConfirmation`, a signed token and expiry.
3. Client obtains explicit human approval.
4. Client repeats the same action with identical arguments, `confirm: true`, and the token.
5. Worker verifies signature, action, canonical payload hash and expiry before forwarding the mutation.

Tokens expire after five minutes. The used-JTI map is isolate-local, not a global shared one-time-use registry. Durable Apps Script idempotency protects actual booking mutations across retries. Keep `MCP_CONFIRMATION_SECRET` stable.

## Apps Script upstream mapping

[**↑ Back to TOC**](#table-of-contents)



| BookingService method | Apps Script action |
|---|---|
| `getConfig` | `get_booking_config` |
| `getSlots(date)` | `get_slots` |
| `createBooking(input)` | `create_booking` |
| `lookupBooking(input)` | `lookup_public_booking` |
| `rescheduleBooking(input)` | `public_reschedule_booking` |
| `cancelBooking(input)` | `public_cancel_booking` |

Apps Script validates `RANS_BOOKING_WEBHOOK_SECRET` on POST, serializes mutating actions with `LockService.getScriptLock()`, checks booking rules and capacity, and writes the spreadsheet. The durable `IdempotencyLedger` stores retry fingerprints and result snapshots. Worker in-memory rate-limit/idempotency maps are per-isolate, not global or durable.

## Privacy and safety boundaries

[**↑ Back to TOC**](#table-of-contents)



- Public booking create does not require a visitor account.
- Existing booking lookup/reschedule/cancel require `bookingId` and `confirmationCode`.
- Wrong capability values return a generic not-found response.
- Public feed and booking responses are allowlist-sanitized.
- Confirmation codes are returned only on successful create/replay. They are not returned by lookup or mutation responses and must not be logged.
- Admin endpoints and internal configuration are not exposed through public REST/MCP routes.
- MCP mutating actions require preview confirmation. Raw REST clients must implement explicit human approval themselves.
- Upstream Apps Script responses are normalized. Raw HTML, stack traces and secrets are not forwarded.

## Operational deployment sequence

[**↑ Back to TOC**](#table-of-contents)



1. Create a dedicated Spreadsheet and Apps Script project.
2. Generate and deploy `google-apps-script/Code.gs`.
3. Set Apps Script Script Properties including OAuth client ID, bootstrap admin email and webhook secret.
4. Deploy the Apps Script Web App and copy the `/exec` URL.
5. Configure Worker variables and secrets, then deploy `workers/booking-mcp`.
6. Set Pages runtime variable `RANS_BOOKING_GATEWAY_ORIGIN` to the Worker origin.
7. Build/deploy Pages with `VITE_GOOGLE_CLIENT_ID` and `VITE_WEBHOOK_URL`.
8. Verify health, public privacy fields, server card, tools/list and admin Google Sign-In.

See [Fresh Installation](../INSTALLATION.md), [AI Agent Integration](../AI_AGENT.md), [Remote MCP Server](./MCP_SERVER.md), and [Integration Security](./SECURITY.md).


