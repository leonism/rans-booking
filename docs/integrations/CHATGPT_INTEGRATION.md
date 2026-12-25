# ChatGPT Integration

> **For operators:** connect a ChatGPT client to an already deployed RAnS Booking service. No Git branch or pull-request work is required. You need the Worker MCP endpoint and a ChatGPT account or workspace that supports custom MCP connections.

This guide connects ChatGPT or another MCP-capable assistant to the deployed RAnS Booking public tools.

## Table of Contents

<details>
<summary>Show / hide</summary>

- [Prerequisites](#prerequisites)
- [Remote MCP endpoint](#remote-mcp-endpoint)
- [Available tools](#available-tools)
- [Required agent behavior](#required-agent-behavior)
- [Verification](#verification)

</details>

## Prerequisites

[**↑ Back to TOC**](#table-of-contents)



- A deployed Cloudflare Worker with remote MCP reachable over HTTPS.
- Worker variable `RANS_BOOKING_WEBHOOK_URL` set to the correct Apps Script `/exec` URL.
- Worker secret `RANS_BOOKING_WEBHOOK_SECRET` matching the Apps Script Script Property.
- Worker secret `MCP_CONFIRMATION_SECRET` set to a stable, high-entropy value.
- Apps Script Web App deployed and authorized, with Google Sheets as production source of truth.

Follow [Fresh Installation](../INSTALLATION.md) before connecting a new deployment.

## Remote MCP endpoint

[**↑ Back to TOC**](#table-of-contents)



~~~text
https://<worker-host>/mcp
~~~

Discovery card:

~~~text
https://<worker-host>/.well-known/mcp-server-card
~~~

For the currently documented RAnS Worker deployment:

~~~text
https://rans-booking-mcp.gerryleonugroho.workers.dev/mcp
~~~

Configure the AI client to use a remote MCP server with **Streamable HTTP** transport. Example for clients that support Claude CLI:

~~~bash
claude mcp add --transport http rans-booking https://<worker-host>/mcp
claude mcp list
~~~

For ChatGPT, use the MCP/custom connector setup currently available in the account or workspace and enter the Worker endpoint. Product availability and setup UI may differ by plan/workspace.

## Available tools

[**↑ Back to TOC**](#table-of-contents)



- `get_booking_config`
- `get_available_slots`
- `create_booking`
- `lookup_booking`
- `reschedule_booking`
- `cancel_booking`

The server does not expose administrator operations.

## Required agent behavior

[**↑ Back to TOC**](#table-of-contents)



1. Read public config and availability before suggesting a booking.
2. Show the human all booking details before any write.
3. For create, reschedule and cancel, first call the tool without confirmation to obtain a preview.
4. Present the preview and obtain explicit human approval.
5. Repeat the same call with identical arguments, `confirm: true`, and the returned `confirmationToken`.
6. Never change payload fields between preview and confirmation. Tokens expire after five minutes.
7. For an existing booking, require the human's Booking ID and Confirmation Code. Treat the code as a secret capability.
8. Never log or unnecessarily repeat confirmation codes. Do not guess booking IDs/codes.

REST/OpenAPI integrations are also available through Worker `/api/*` endpoints and `docs/public/openapi.yaml`. Raw REST endpoints do not enforce the MCP signed preview-token flow; REST clients must enforce human approval themselves.

## Verification

[**↑ Back to TOC**](#table-of-contents)



Use read-only checks first:

- Worker `GET /api/health` returns `success: true` and `mode: "webhook"`.
- MCP server card loads.
- MCP `initialize` and `tools/list` succeed.
- Config and slot tools return sanitized public data.
- Mutation preview returns `requiresConfirmation: true` and does not write.
- Public responses contain no admin notes, webhook URL/secret, or unrelated visitor PII.

Do not create or cancel a production booking just to test connectivity. Use a separate staging spreadsheet and Apps Script deployment for write tests.


