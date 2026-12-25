# Phase 3: Deploy the Backend

Deploy the Cloudflare Worker that provides the REST API and remote MCP gateway.

## Before you begin

Complete Phase 2. You must have the Apps Script Web App `/exec` URL, the webhook secret configured in Apps Script, and access to the intended Cloudflare account.

## 7. Configure and deploy the Cloudflare Worker

### 7.1 Prepare the Worker

~~~bash
cd workers/booking-mcp
npm ci
npm run typecheck
~~~

Open `wrangler.jsonc` and configure its non-secret `vars` for the new environment:

- `RANS_BOOKING_WEBHOOK_URL`: your Apps Script Web App URL ending in `/exec`.
- `RANS_BOOKING_API_BASE`: optional REST fallback. For normal production, keep the webhook URL configured so Google Sheets remains the source of truth.
- Review observability settings against your Cloudflare plan and data-retention policy.

Do not put webhook or MCP confirmation secrets in `wrangler.jsonc`.

### 7.2 Authenticate Wrangler

~~~bash
npx wrangler login
npx wrangler whoami
~~~

Select and verify the intended Cloudflare account.

### 7.3 Add Worker secrets

Run from `workers/booking-mcp`. Wrangler prompts for each value:

~~~bash
npx wrangler secret put RANS_BOOKING_WEBHOOK_SECRET
openssl rand -hex 32
npx wrangler secret put MCP_CONFIRMATION_SECRET
~~~

Use a separate, stable, high-entropy `MCP_CONFIRMATION_SECRET`. It signs short-lived MCP confirmation tokens. Rotating it invalidates outstanding previews. Do not reuse the webhook secret.

Optional Worker variable: `RANS_BOOKING_ALLOWED_ORIGINS`, a comma-separated browser-origin allowlist if you need to restrict CORS.

### 7.4 Deploy and verify

~~~bash
npx wrangler deploy --dry-run --config wrangler.jsonc
npx wrangler deploy --config wrangler.jsonc
~~~

Use the Worker URL shown by Wrangler, normally `https://<worker-name>.<account-subdomain>.workers.dev`.

Verify read-only endpoints:

- `GET https://<worker-host>/api/health`: `success: true` and `mode: "webhook"`.
- `GET https://<worker-host>/api/config`: sanitized public configuration.
- `GET https://<worker-host>/api/slots?date=YYYY-MM-DD`: sanitized slot availability.
- `GET https://<worker-host>/.well-known/mcp-server-card`: MCP server card.

Do not create, cancel, or reschedule a real booking as a deployment health check. Use a separate staging spreadsheet and Apps Script deployment for write tests.

## Complete when

You have completed the instructions in this phase and verified the expected result.

## Next step

Continue to [Phase 4: Deploy the Frontend](/installation/04-frontend).
