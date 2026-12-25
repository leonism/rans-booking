# Phase 3: Deploy the Backend

Now connect Cloudflare to the Google backend from Phase 2. This creates the secure service that receives requests from your website and passes them to Google.

**On this page**

- [What is a Cloudflare Worker?](#what-is-a-cloudflare-worker)
- [Before you begin](#before-you-begin)
- [Configure and deploy the Cloudflare Worker](#configure-and-deploy-the-cloudflare-worker)
  - [Prepare the Worker](#prepare-the-worker)
  - [Authenticate Wrangler](#authenticate-wrangler)
  - [Add the two private passwords](#add-the-two-private-passwords)
  - [Deploy and verify](#deploy-and-verify)
- [Check that Phase 3 is complete](#check-that-phase-3-is-complete)
- [Next step](#next-step)

## What is a Cloudflare Worker?

A **Worker** is a small service hosted by Cloudflare. It sits between your public website and the Google backend. When a visitor checks availability or submits a booking, the Worker securely passes the request to Google and returns the result.

**Wrangler** is the command-line tool used to configure and publish that Worker. You do not need to write Worker code for this installation; you will configure the supplied project and run the commands below.

## Before you begin

Complete Phase 2. Keep the Apps Script address ending in `/exec` and the private webhook secret nearby. You will enter the address in the project settings and the secret when Cloudflare asks for it. Make sure you are signed in to the correct Cloudflare account.

## Configure and deploy the Cloudflare Worker

### Prepare the Worker

~~~bash
cd workers/booking-mcp
npm ci
npm run typecheck
~~~

Open `wrangler.jsonc` in the `workers/booking-mcp` folder. This is the Worker configuration file. Find the `vars` section and enter the following connection address:

- `RANS_BOOKING_WEBHOOK_URL`: paste the Apps Script Web App URL ending in `/exec`. Despite the word “webhook” in the setting name, this value is an address, not a password.
- `RANS_BOOKING_API_BASE`: optional REST fallback. For normal production, keep the webhook URL configured so Google Sheets remains the source of truth.
- Review observability settings against your Cloudflare plan and data-retention policy.

Do not put webhook or MCP confirmation secrets in `wrangler.jsonc`.

### Authenticate Wrangler

~~~bash
npx wrangler login
npx wrangler whoami
~~~

Select and verify the intended Cloudflare account.

### Add the two private passwords

These values are passwords used by backend services. Never add them to the configuration file or share them with visitors. Run the commands from the `workers/booking-mcp` folder.

**First, add the same webhook secret you created in Phase 2:**

~~~bash
npx wrangler secret put RANS_BOOKING_WEBHOOK_SECRET
~~~

When Wrangler asks for the value, paste the exact same webhook secret you saved in Phase 2.

**Next, create a different password for MCP confirmations.** This protects confirmation steps used by AI tools. It must not be the same as the webhook secret:

~~~bash
openssl rand -hex 32
~~~

Copy the newly generated value into your password manager, then run:

~~~bash
npx wrangler secret put MCP_CONFIRMATION_SECRET
~~~

When prompted, paste that second value.
~~~

`MCP_CONFIRMATION_SECRET` must be different from the webhook secret. Keep it in your password manager; do not reuse or publish it.

Optional Worker variable: `RANS_BOOKING_ALLOWED_ORIGINS`, a comma-separated browser-origin allowlist if you need to restrict CORS.

### Deploy and verify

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

## Check that Phase 3 is complete

You should now have a Worker deployed in your Cloudflare account. The health address should return `success: true` and show `mode: "webhook"`. This means Cloudflare can reach the Google backend. The public configuration and availability checks should also return JSON without an error.

Do not test deployment by creating or cancelling a real visitor booking.

## Next step

Continue to [Phase 4: Deploy the Frontend](/installation/04-frontend).
