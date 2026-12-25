# Phase 3: Deploy the Backend

Now connect Cloudflare to the Google backend from Phase 2. This creates the secure service that receives requests from your website and passes them to Google.

## Table of Contents

<details>
<summary>Show / hide</summary>

- [What is a Cloudflare Worker?](#what-is-a-cloudflare-worker)
- [Before you begin](#before-you-begin)
- [Configure and deploy the Cloudflare Worker](#configure-and-deploy-the-cloudflare-worker)
  - [Prepare the Worker](#prepare-the-worker)
  - [Authenticate Wrangler](#authenticate-wrangler)
  - [Add the private connection password](#add-the-private-connection-password)
  - [Deploy and verify](#deploy-and-verify)
- [Check that Phase 3 is complete](#check-that-phase-3-is-complete)
- [Next step](#next-step)

</details>

## What is a Cloudflare Worker?

[**↑ Back to TOC**](#table-of-contents)



A **Worker** is a small service hosted by Cloudflare. It sits between your public website and the Google backend. When a visitor checks availability or submits a booking, the Worker securely passes the request to Google and returns the result.

**Wrangler** is the command-line tool used to configure and publish that Worker. You do not need to write Worker code for this installation; you will configure the supplied project and run the commands below.

## Before you begin

[**↑ Back to TOC**](#table-of-contents)



Complete Phase 2. Keep the Apps Script address ending in `/exec` and the private webhook secret nearby. You will enter the address in the project settings and the secret when Cloudflare asks for it. Make sure you are signed in to the correct Cloudflare account.

## Configure and deploy the Cloudflare Worker

[**↑ Back to TOC**](#table-of-contents)



### Prepare the Worker

~~~bash
cd workers/booking-mcp
npm ci
npm run typecheck
~~~

The first command opens the Worker project folder. The second downloads its required packages. The third checks the Worker code for type errors before deployment.

Open `wrangler.jsonc` in the `workers/booking-mcp` folder. This is the Worker configuration file. Find the `vars` section and enter the following connection address:

- `RANS_BOOKING_WEBHOOK_URL`: paste the Apps Script Web App URL ending in `/exec`. Despite the word “webhook” in the setting name, this value is an address, not a password.
- `RANS_BOOKING_API_BASE`: optional REST fallback. For normal production, keep the webhook URL configured so Google Sheets remains the source of truth.
- Review observability settings against your Cloudflare plan and data-retention policy.

Do not put the webhook secret or optional MCP confirmation secret in `wrangler.jsonc`.

### Authenticate Wrangler

~~~bash
npx wrangler login
npx wrangler whoami
~~~

Select and verify the intended Cloudflare account.

### Add the private connection password

Run these commands from the `workers/booking-mcp` folder. This is the same private webhook secret you created in Phase 2. Wrangler will ask you to enter its value:

~~~bash
npx wrangler secret put RANS_BOOKING_WEBHOOK_SECRET
~~~

When Wrangler asks for the value, paste the exact same webhook secret you saved in Phase 2.

**Optional: only if you plan to connect an AI agent.** MCP confirmations use a second, separate password. If you are only installing the booking website, skip this optional step. If you need AI integration, create a different value and store it in your password manager:

~~~bash
openssl rand -hex 32
~~~

Copy the generated value into your password manager. Then run:

~~~bash
npx wrangler secret put MCP_CONFIRMATION_SECRET
~~~

When Wrangler asks for the value, paste the password you just generated. Do not reuse the webhook secret. See [AI Agent Integration](/AI_AGENT) for the remaining setup.

If you enabled AI integration, keep `MCP_CONFIRMATION_SECRET` different from the webhook secret and store it safely. It is not required for the standard website booking flow.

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

[**↑ Back to TOC**](#table-of-contents)



You should now have a Worker deployed in your Cloudflare account. The health address should return `success: true` and show `mode: "webhook"`. This means Cloudflare can reach the Google backend. The public configuration and availability checks should also return JSON without an error.

Do not test deployment by creating or cancelling a real visitor booking.

## Next step

[**↑ Back to TOC**](#table-of-contents)



Continue to [Phase 4: Deploy the Frontend](/installation/04-frontend).


