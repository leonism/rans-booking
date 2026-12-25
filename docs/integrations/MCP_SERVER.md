# Remote MCP Server

> **For operators:** this guide covers the deployed remote MCP endpoint used by AI clients, including connection details, safe verification, and troubleshooting. No Git branch or pull-request operations are required.

Endpoint: `POST https://<worker-host>/mcp` (Streamable HTTP, JSON responses).
Discovery card: `GET /server-card`, `/mcp/server-card`, or
`/.well-known/mcp-server-card` (`application/mcp-server-card+json`).

The server is implemented in `workers/booking-mcp` with
`@modelcontextprotocol/sdk` and shares `src/service.ts` with the REST API.
It is stateless (`sessionIdGenerator` disabled, JSON responses). No admin tools
are exposed.

## Table of Contents

<details>
<summary>Show / hide</summary>

- [Tools (exactly six)](#tools-exactly-six)
  - [Argument validation](#argument-validation)
- [Confirmation flow for state-changing tools](#confirmation-flow-for-state-changing-tools)
- [Capability auth and privacy](#capability-auth-and-privacy)
- [Example JSON-RPC flow](#example-json-rpc-flow)
- [Legacy tool names](#legacy-tool-names)
- [Local verification](#local-verification)

</details>

## Tools (exactly six)

[**↑ Back to TOC**](#table-of-contents)



| Tool | Auth | Annotations | Behavior |
| --- | --- | --- | --- |
| `get_booking_config` | none | `readOnlyHint: true` | Sanitized public config |
| `get_available_slots` | none | `readOnlyHint: true` | Slot availability for a valid `YYYY-MM-DD` date |
| `lookup_booking` | capability | `readOnlyHint: true` | Sanitized booking + `permissions` |
| `create_booking` | none | `readOnlyHint: false`, `destructiveHint: false` | Preview/confirm create |
| `reschedule_booking` | capability | `readOnlyHint: false`, `destructiveHint: true` | Preview/confirm reschedule |
| `cancel_booking` | capability | `readOnlyHint: false`, `destructiveHint: true` | Preview/confirm cancel |

Annotations are advisory UX hints only. Enforcement is server-side.

### Argument validation

Each tool has a strict Zod schema (`additionalProperties: false`). Arguments
are validated again inside the shared service layer (dates are real calendar
dates, times are 24-hour `HH:mm`, lengths/counts bounded, `_hp` empty,
`_formTs` plausible). Invalid arguments return MCP `isError: true` with a
safe structured payload; backend calls are not made for schema failures.

## Confirmation flow for state-changing tools

[**↑ Back to TOC**](#table-of-contents)



`create_booking`, `reschedule_booking`, and `cancel_booking` require explicit
human confirmation that is enforced server-side.

1. **Preview call**: call the tool without `confirm: true`. The server
   validates inputs, performs a dry-run/preview against the backend where
   applicable, and returns the preview plus:
   - `requiresConfirmation: true`
   - `confirmationToken`: HMAC-SHA256-signed, opaque token
   - `confirmationExpiresAt`: ISO time (5-minute TTL)
   - tool guidance to show the preview to the human and only confirm after
     approval.
2. **Confirm call**: call the same tool with identical arguments plus
   `confirm: true` and `confirmationToken` from the preview. The server
   verifies signature, action, exact canonical payload hash, expiry, and
   one-time-use tracking.

Confirmation errors:

| Code | Cause |
| --- | --- |
| `CONFIRMATION_REQUIRED` | `confirm: true` without a token |
| `CONFIRMATION_INVALID` | Malformed/bad signature/reused token |
| `CONFIRMATION_MISMATCH` | Arguments differ from the previewed payload |
| `CONFIRMATION_EXPIRED` | Token older than 5 minutes |

A preview never mutates state. Repeating the real mutating call with the same
`idempotencyKey` is safe and returns the original booking.

Token reuse: same-isolate replay is rejected (used-JTI cache, token marked used
before execution). With a stable shared secret, a different isolate can still
verify the same unexpired token; Worker derives `idempotencyKey=mcp-<jti>` for
confirmed calls without an explicit key, so Apps Script durable ledger dedupes
the mutation after redeploy. This is not a globally shared one-time-use registry.

Configuration: set `MCP_CONFIRMATION_SECRET` to a stable high-entropy Worker secret. Also set Worker secret `RANS_BOOKING_WEBHOOK_SECRET` to the exact value stored in Apps Script Script Properties, and configure Worker variable `RANS_BOOKING_WEBHOOK_URL` to the Apps Script `/exec` URL. If `MCP_CONFIRMATION_SECRET` is unset, a random per-isolate secret is used and cross-isolate confirmation verification fails. See [Environment Variables](../ENVIRONMENT_VARIABLES.md) and [Fresh Installation](../INSTALLATION.md).

## Capability auth and privacy

[**↑ Back to TOC**](#table-of-contents)



`lookup_booking`, `reschedule_booking`, and `cancel_booking` require
`bookingId` and `confirmationCode`. Wrong IDs/codes return generic `NOT_FOUND`.
Responses never include `confirmationCode`, admin notes, other visitors' PII,
or private configuration.

## Example JSON-RPC flow

[**↑ Back to TOC**](#table-of-contents)



Initialize:

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "initialize",
  "params": {
    "protocolVersion": "2025-03-26",
    "capabilities": {},
    "clientInfo": { "name": "example-client", "version": "1.0.0" }
  }
}
```

List tools:

```json
{ "jsonrpc": "2.0", "id": 2, "method": "tools/list", "params": {} }
```

Preview a create:

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "tools/call",
  "params": {
    "name": "create_booking",
    "arguments": {
      "visitorName": "Budi Santoso",
      "whatsapp": "081234567890",
      "email": "budi@example.com",
      "organization": "Komunitas A",
      "visitorCount": 2,
      "visitDate": "2026-12-21",
      "timeSlotStart": "10:00",
      "timeSlotEnd": "11:00",
      "purpose": "donation",
      "idempotencyKey": "optional-key"
    }
  }
}
```

Confirm using the returned `confirmationToken` with the same arguments plus
`"confirm": true`.

## Legacy tool names

[**↑ Back to TOC**](#table-of-contents)



Old names (`booking_get_rules`, `booking_list_slots`, `booking_create`,
`booking_get`, `booking_reschedule`, `booking_cancel`) are removed. Clients
must use the six names above.

## Local verification

[**↑ Back to TOC**](#table-of-contents)



```bash
cd workers/booking-mcp
npm run typecheck
npx wrangler dev
# connect an MCP inspector or client to http://localhost:8787/mcp
```


