# AI Agent Integration

RAnS Booking exposes public booking tools for an AI assistant acting on behalf of a human visitor. Administrator operations are not exposed.

## Table of Contents

<details>
<summary>Show / hide</summary>

- [Production architecture](#production-architecture)
- [Public tools](#public-tools)
- [Actual end-to-end booking flow](#actual-end-to-end-booking-flow)
  - [Existing booking management](#existing-booking-management)
- [Confirmation and idempotency](#confirmation-and-idempotency)
- [Capability authentication and privacy](#capability-authentication-and-privacy)
- [Remote MCP connection](#remote-mcp-connection)
- [Local stdio alternative](#local-stdio-alternative)
- [REST endpoints](#rest-endpoints)
- [Operational configuration](#operational-configuration)
- [Verification](#verification)

</details>

## Production architecture

[**↑ Back to TOC**](#table-of-contents)



AI clients connect to the Cloudflare Worker at `https://<worker-host>/mcp` using Streamable HTTP. The website's Pages Functions proxy same-origin `/api/*` requests to the same Worker through the Pages runtime variable `RANS_BOOKING_GATEWAY_ORIGIN`.

Both surfaces use `workers/booking-mcp/src/service.ts` and forward production operations to the Apps Script Web App `/exec`. Apps Script validates the webhook secret, applies booking rules and ScriptLock, and writes Google Sheets. Gmail and Calendar are Apps Script side effects when enabled.

~~~text
AI client -> Worker /mcp -> BookingService -> Apps Script /exec -> Google Sheets
Browser   -> Pages /api/* -> Worker REST -> BookingService -> Apps Script /exec
~~~

For a clean deployment, follow [Fresh Installation](./INSTALLATION.md). For configuration ownership, see [Environment Variables](./ENVIRONMENT_VARIABLES.md).

## Public tools

[**↑ Back to TOC**](#table-of-contents)



The remote Worker exposes exactly six tools:

| Tool | Input / output |
|---|---|
| `get_booking_config` | No arguments. Returns sanitized public booking rules and config. |
| `get_available_slots` | `date: YYYY-MM-DD`. Returns available slots and capacity. |
| `create_booking` | Visitor and booking details. Preview first, then confirmed create. |
| `lookup_booking` | `bookingId` + `confirmationCode`. Returns sanitized booking and permissions. |
| `reschedule_booking` | Booking capability plus new date and start time. Preview first, then confirmed reschedule. |
| `cancel_booking` | Booking capability plus optional reason. Preview first, then confirmed cancel. |

No admin login, admin data, RBAC management, configuration editing, or internal logs are exposed through the public MCP server.

## Actual end-to-end booking flow

[**↑ Back to TOC**](#table-of-contents)



1. Call `get_booking_config` and read allowed purposes, dates, operating hours, visitor limits, policies, and public self-service flags.
2. Ask the human for missing visitor details. Never invent a visitor name, contact detail, organization, purpose, date, or time.
3. Call `get_available_slots` for the requested date. Only offer slots reported as available with sufficient capacity.
4. Present the exact booking summary, including visitor count, date, start/end time, purpose, and supplied notes.
5. Call `create_booking` **without** `confirm: true`. The Worker validates the request and returns a preview, `requiresConfirmation: true`, a signed `confirmationToken`, and an expiry.
6. Show the preview to the human and obtain explicit approval.
7. Repeat `create_booking` with identical arguments plus `confirm: true` and the returned token. Do not change any field between preview and confirmation.
8. Return the booking result and securely relay the Booking ID and Confirmation Code. The confirmation code is a bearer capability and must be treated as a secret.

### Existing booking management

For lookup, reschedule, or cancel:

1. Ask the human for the exact Booking ID and Confirmation Code.
2. Call `lookup_booking` first and explain the current status and allowed actions.
3. For reschedule, read slots for the proposed date and confirm the exact new slot is available.
4. Call the relevant mutation tool without confirmation to obtain its preview.
5. Show the proposed change and obtain explicit approval.
6. Repeat the same call with identical arguments, `confirm: true`, and the returned token.
7. Report the result. Never expose the confirmation code in a general transcript or log.

## Confirmation and idempotency

[**↑ Back to TOC**](#table-of-contents)



The Worker requires preview/confirmation for `create_booking`, `reschedule_booking`, and `cancel_booking`.

- Preview calls validate the request and do not commit the mutation.
- Confirmation tokens are HMAC-SHA256 signed using `MCP_CONFIRMATION_SECRET`.
- Tokens expire after five minutes and are bound to the action and canonical payload. Changed arguments return `CONFIRMATION_MISMATCH`.
- The Worker tracks used token IDs within an isolate. This is not a globally shared one-time-use registry across all isolates.
- Confirmed MCP calls derive an idempotency key when needed. Apps Script maintains the durable `IdempotencyLedger` for retry protection.
- Keep `MCP_CONFIRMATION_SECRET` stable across deployments. Rotating it invalidates outstanding previews.

A repeated mutation with the same idempotency key and same payload should replay the original result. Reusing the key with a different payload is rejected.

## Capability authentication and privacy

[**↑ Back to TOC**](#table-of-contents)



- Discovery, config, slots, and create do not require an end-user account.
- Lookup, reschedule, and cancel require both `bookingId` and `confirmationCode`.
- Invalid ID/code combinations return a generic not-found response.
- Public results are allowlist-sanitized. They do not return other visitors' PII, admin notes, internal sheet fields, webhook secrets, or confirmation codes from lookup/mutation responses.
- The public API is not an admin API. Never automate administrator operations through these tools.

## Remote MCP connection

[**↑ Back to TOC**](#table-of-contents)



Use the remote Streamable HTTP endpoint:

~~~text
https://<worker-host>/mcp
~~~

The discovery card is available at:

~~~text
https://<worker-host>/.well-known/mcp-server-card
~~~

For the currently documented RAnS deployment:

~~~text
https://rans-booking-mcp.gerryleonugroho.workers.dev/mcp
~~~

Example for clients that support Claude CLI:

~~~bash
claude mcp add --transport http rans-booking https://<worker-host>/mcp
claude mcp list
~~~

For ChatGPT, use the MCP/custom connector setup available in the account and supply the same remote endpoint. Connector availability and UI differ by plan and workspace.

## Local stdio alternative

[**↑ Back to TOC**](#table-of-contents)



The repository also contains `scripts/mcp-booking-server.mjs`, a lightweight local stdio adapter. It is useful for local development and MCP clients that launch a local process:

~~~bash
npm run dev
node --env-file=.env scripts/mcp-booking-server.mjs
~~~

Its upstream is selected with `RANS_BOOKING_API_BASE` or `RANS_BOOKING_WEBHOOK_URL`. The stdio adapter is a legacy local wrapper and does not implement the remote Worker's signed preview-token flow. It is not equivalent to the deployed remote MCP server.

## REST endpoints

[**↑ Back to TOC**](#table-of-contents)



The Worker exposes:

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/health` | Gateway health and upstream mode |
| GET | `/api/config` | Sanitized public config |
| GET | `/api/public/bookings` | Sanitized occupancy/status feed |
| GET | `/api/slots?date=YYYY-MM-DD` | Slot availability |
| POST | `/api/bookings` | Public booking create |
| POST | `/api/public/bookings/lookup` | Capability lookup |
| POST | `/api/public/bookings/reschedule` | Capability reschedule |
| POST | `/api/public/bookings/cancel` | Capability cancel |

Raw REST endpoints do not enforce the MCP signed preview-token protocol. A REST client must obtain explicit human approval before sending a state-changing request.

## Operational configuration

[**↑ Back to TOC**](#table-of-contents)



The production Worker requires:

- `RANS_BOOKING_WEBHOOK_URL`: Apps Script `/exec` URL.
- `RANS_BOOKING_WEBHOOK_SECRET`: Worker secret matching the Apps Script Script Property.
- `MCP_CONFIRMATION_SECRET`: separate stable high-entropy Worker secret.
- `RANS_BOOKING_API_BASE`: optional REST fallback.
- `RANS_BOOKING_ALLOWED_ORIGINS`: optional CORS allowlist.

The Pages proxy requires `RANS_BOOKING_GATEWAY_ORIGIN` as a Pages runtime variable. GitHub Actions deployment credentials are separate from Worker runtime secrets.

## Verification

[**↑ Back to TOC**](#table-of-contents)



Use read-only checks:

- `GET /api/health` reports `success: true` and `mode: "webhook"`.
- `GET /.well-known/mcp-server-card` returns the server card.
- MCP `initialize` and `tools/list` succeed and return six tools.
- `get_booking_config` and `get_available_slots` return sanitized public data.
- A mutation preview returns `requiresConfirmation: true` and does not change state.
- A changed payload with the preview token is rejected.
- Public responses contain no admin data, webhook secrets, or another visitor's PII.

Do not use a live booking mutation as a health check. Use a dedicated staging spreadsheet and Apps Script deployment for end-to-end write tests.


