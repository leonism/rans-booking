# RAnS Booking Installation Guide

This guide installs a new RAnS Booking instance from a clean GitHub clone. It covers the public booking website, administrator portal, Google Sheets backend, Cloudflare gateway, and remote AI/MCP integration.

> **Important:** create a separate environment. Do not reuse another organization's Apps Script deployment, spreadsheet, OAuth client, webhook secret, Worker, or production credentials. Never commit secrets. Use a separate test spreadsheet and Apps Script deployment for testing.

<details>
<summary>Table of Contents</summary>

- [1. Overview and installation paths](#1-overview-and-installation-paths)
- [2. Components and request paths](#2-components-and-request-paths)
- [3. Accounts and prerequisites](#3-accounts-and-prerequisites)
- [4. Clone and prepare the repository](#4-clone-and-prepare-the-repository)
- [5. Create the Google Spreadsheet and Apps Script backend](#5-create-the-google-spreadsheet-and-apps-script-backend)
  - [5.1 Create a dedicated spreadsheet](#51-create-a-dedicated-spreadsheet)
  - [5.2 Generate the Apps Script file](#52-generate-the-apps-script-file)
  - [5.3 Create the Apps Script project](#53-create-the-apps-script-project)
  - [5.4 Generate the webhook secret](#54-generate-the-webhook-secret)
  - [5.5 Set Apps Script Script Properties](#55-set-apps-script-script-properties)
  - [5.6 Authorize and initialize](#56-authorize-and-initialize)
  - [5.7 Deploy the Web App](#57-deploy-the-web-app)
- [6. Configure Google Sign-In (Google Cloud OAuth)](#6-configure-google-sign-in-google-cloud-oauth)
- [7. Configure and deploy the Cloudflare Worker](#7-configure-and-deploy-the-cloudflare-worker)
  - [7.1 Prepare the Worker](#71-prepare-the-worker)
  - [7.2 Authenticate Wrangler](#72-authenticate-wrangler)
  - [7.3 Add Worker secrets](#73-add-worker-secrets)
  - [7.4 Deploy and verify](#74-deploy-and-verify)
- [8. Deploy the frontend and Pages Functions](#8-deploy-the-frontend-and-pages-functions)
  - [8.1 Create the Pages project](#81-create-the-pages-project)
  - [8.2 Set the Pages gateway origin](#82-set-the-pages-gateway-origin)
  - [8.3 Verify the frontend](#83-verify-the-frontend)
- [9. First administrator login and hardening](#9-first-administrator-login-and-hardening)
- [10. Connect an AI client to remote MCP](#10-connect-an-ai-client-to-remote-mcp)
  - [Mandatory action safety](#mandatory-action-safety)
- [11. GitHub Actions deployment (optional)](#11-github-actions-deployment-optional)
- [12. Configuration and secret ownership](#12-configuration-and-secret-ownership)
- [13. Final verification checklist](#13-final-verification-checklist)
- [Related documentation](#related-documentation)

</details>

## 1. Overview and installation paths


This guide supports two paths. **New environment:** follow the clean-clone sequence and create organization-owned Google and Cloudflare resources. **Existing deployment or component replacement:** follow only the relevant component sections, preserve existing resource ownership and credentials, and verify the changed layer with read-only checks. Do not repeat initial account setup or change production resources unless required and explicitly approved.

## 2. Components and request paths

| Component | Responsibility | Deployment |
|---|---|---|
| React + Vite frontend | Visitor booking wizard and `/buna/` admin portal | Cloudflare Pages |
| Pages Functions | Same-origin `/api/*` and optional `/mcp` proxy | Deployed with Pages |
| Booking gateway | REST API and remote MCP tools, validation, rate limits, confirmation enforcement | Cloudflare Worker in `workers/booking-mcp` |
| Booking system of record | Booking rules, Google Sheets writes, admin RBAC, audit, notifications and calendar automation | Google Apps Script Web App |
| Durable data | Bookings, settings, users, roles, sessions and audit/idempotency records | Google Spreadsheet |
| AI client | Connects to remote MCP endpoint and calls public tools | ChatGPT or another MCP-capable client |

Production request paths:

~~~text
Visitor browser
  -> Cloudflare Pages frontend
  -> Pages Function /api/*
  -> Cloudflare Worker REST gateway
  -> Apps Script /exec
  -> Google Sheets
  -> Gmail / Google Calendar (configured side effects)

AI client
  -> Cloudflare Worker /mcp (Streamable HTTP)
  -> shared BookingService
  -> Apps Script /exec
  -> Google Sheets
~~~

Pages Functions require the Pages runtime variable `RANS_BOOKING_GATEWAY_ORIGIN`. AI clients can connect directly to the Worker `/mcp` endpoint. The Worker must use Apps Script as its production upstream. The local stdio server is a development alternative, not the production remote MCP service.

## 3. Accounts and prerequisites

Prepare accounts you control:

- GitHub access to `leonism/rans-booking`.
- Google account to own the new Spreadsheet and Apps Script deployment.
- Google Cloud project access to create an OAuth 2.0 Web Client ID.
- Cloudflare account with Pages and Workers enabled.
- Google account email for the initial Super Admin. It may be the deployer account.
- Node.js 22 or newer, npm, Git, and a terminal.

Choose the Pages production hostname before creating OAuth credentials, for example `https://<project>.pages.dev`. Add every development and production frontend origin to the OAuth client.

## 4. Clone and prepare the repository

~~~bash
git clone https://github.com/leonism/rans-booking.git
cd rans-booking
git switch main
npm ci
cp .env.example .env
~~~

Do not use the repository's existing live endpoints or credentials as the backend for a new organization.

For isolated local development, leave `VITE_WEBHOOK_URL` blank and ensure browser storage does not contain an old `rans-config` webhook URL. Local Express uses in-memory data and is not a durable production database.

## 5. Create the Google Spreadsheet and Apps Script backend

### 5.1 Create a dedicated spreadsheet

1. Create a new Google Spreadsheet, for example `RAnS Booking - Production`.
2. Copy its Spreadsheet ID from the URL between `/d/` and `/edit`.
3. Keep ownership with the organization and share it only with trusted operators.

### 5.2 Generate the Apps Script file

From the repository root:

~~~bash
SPREADSHEET_ID="YOUR_SPREADSHEET_ID" ADMIN_EMAIL="admin@example.com" npm run build:gas
node --check < google-apps-script/Code.gs
~~~

`google-apps-script/Code.gs` is generated. Do not hand-edit it. Canonical source files are in `src/utils/gas/*.gs`. Do not commit organization-specific spreadsheet IDs or secrets.

### 5.3 Create the Apps Script project

1. Open the spreadsheet and select **Extensions -> Apps Script**.
2. Replace the editor's complete `Code.gs` contents with `google-apps-script/Code.gs`.
3. Save the project.
4. In **Project Settings**, enable **Show "appsscript.json" manifest file in editor**.
5. Verify the manifest includes the scopes below. Preserve other valid generated fields.

~~~json
{
  "timeZone": "Asia/Jakarta",
  "runtimeVersion": "V8",
  "oauthScopes": [
    "https://www.googleapis.com/auth/spreadsheets",
    "https://www.googleapis.com/auth/gmail.send",
    "https://www.googleapis.com/auth/calendar",
    "https://www.googleapis.com/auth/drive",
    "https://www.googleapis.com/auth/script.external_request",
    "https://www.googleapis.com/auth/script.scriptapp"
  ],
  "webapp": {
    "executeAs": "USER_DEPLOYING",
    "access": "ANYONE_ANONYMOUS"
  }
}
~~~

The Web App must be reachable by the Worker. The webhook secret authenticates Worker-to-Apps-Script requests. Administrator operations remain protected by Google Sign-In and backend RBAC.

### 5.4 Generate the webhook secret

Generate a high-entropy value locally. Never paste it into chat, source files, documentation, or a `VITE_*` variable.

~~~bash
openssl rand -hex 32
~~~

Store it temporarily in your approved password manager. You will configure the exact same value in Apps Script Script Properties and as a Cloudflare Worker secret.

### 5.5 Set Apps Script Script Properties

In Apps Script, open **Project Settings -> Script properties** and add:

| Property | Value | Source |
|---|---|---|
| `GOOGLE_OAUTH_CLIENT_ID` | OAuth Web Client ID | Google Cloud Console, section 6 |
| `BOOTSTRAP_SUPERADMIN_EMAIL` | Initial Super Admin email | An account you control |
| `RANS_BOOKING_WEBHOOK_SECRET` | Generated high-entropy secret | Section 5.4 |
| `LEGACY_KEY_AUTH_ENABLED` | `false` | Keep legacy key authentication disabled |

The webhook secret is required for authenticated POST actions. If absent or different from the Worker secret, gateway requests fail closed.

### 5.6 Authorize and initialize

1. In Apps Script editor, select `initialSetup` and click **Run**.
2. Review the Google permission screen and authorize using the spreadsheet owner's account.
3. If Google displays an unverified-app warning for your own script, use **Advanced** only after verifying the project you created.
4. Confirm booking, settings, admin/RBAC and audit sheets are created. The idempotency ledger is initialized by the current backend as needed.
5. Check the Apps Script execution log for setup errors.

Authorization covers spreadsheet, Gmail, Calendar, Drive, outbound HTTP, and scheduled triggers used by enabled automations. If manifest scopes change, authorize again and publish a new Web App version.

### 5.7 Deploy the Web App

1. Select **Deploy -> New deployment**.
2. Choose **Web app**.
3. Set **Execute as** to **Me**.
4. Set access to **Anyone** so the Worker can reach the endpoint.
5. Deploy and copy the URL ending in `/exec`.
6. Test the public GET URL. It should return JSON with `success: true` and sanitized public config/feed.
7. Record the URL in internal operations documentation. The URL is not a substitute for the webhook secret.

## 6. Configure Google Sign-In (Google Cloud OAuth)

1. Open [Google Cloud Console](https://console.cloud.google.com/) and select or create an organization-owned project.
2. Configure the OAuth consent screen. Choose **Internal** only if every administrator belongs to the same Google Workspace organization. Otherwise configure the external audience and test-user/publishing settings.
3. Open **APIs & Services -> Credentials -> Create Credentials -> OAuth client ID**.
4. Select **Web application**.
5. Add **Authorized JavaScript origins**. Origins include scheme, host and optional port only, with no path or trailing slash:
   - `http://localhost:3000`
   - `https://<your-pages-project>.pages.dev`
   - Your custom production domain, if used.
6. Save and copy the **Client ID** ending in `.apps.googleusercontent.com`.
7. Use the same Client ID for frontend build variable `VITE_GOOGLE_CLIENT_ID` and Apps Script property `GOOGLE_OAUTH_CLIENT_ID`.

This flow uses a public Web Client ID and Google Identity Services. A Google OAuth client secret is not required in the browser and must never be added to `VITE_*` variables.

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

## 8. Deploy the frontend and Pages Functions

### 8.1 Create the Pages project

1. In Cloudflare Dashboard, open **Workers & Pages -> Create -> Pages -> Connect to Git**.
2. Select the repository and production branch.
3. Configure build command `npm run build` and output directory `dist`.
4. Add build variables:
   - `VITE_GOOGLE_CLIENT_ID`: Client ID from section 6.
   - `VITE_WEBHOOK_URL`: your Apps Script `/exec` URL if you want it to seed frontend connection configuration.
   - Optional analytics variables.
5. Deploy Pages. The repository's `functions/` directory supplies Pages Functions for `/api/*` and `/mcp`.

`VITE_WEBHOOK_URL` is not the Worker webhook secret.

### 8.2 Set the Pages gateway origin

In Cloudflare Dashboard, open Pages project -> **Settings -> Variables and Secrets**. Add a production runtime variable:

~~~text
RANS_BOOKING_GATEWAY_ORIGIN=https://<your-worker-host>
~~~

Use only the Worker origin, without `/api`, `/mcp`, or a trailing path. This is a Pages runtime variable, not a `VITE_*` build variable.

Pages Functions proxy same-origin browser API requests to the Worker. The Pages `/mcp` Function forwards MCP client requests to the Worker through `functions/mcp.ts`; clients may also connect directly to the Worker endpoint. AI clients can connect directly to the Worker endpoint.

### 8.3 Verify the frontend

- Open the Pages URL and confirm the public booking wizard loads.
- Open `/api/health` on the Pages origin. It should return the Worker gateway health response.
- Open `/api/config` and `/api/public/bookings`. Confirm valid JSON and verify the public feed contains no visitor PII.
- Open `/buna/` and confirm Google Sign-In loads.

## 9. First administrator login and hardening

1. Open the deployed `/buna/` route.
2. Sign in with the exact Google account configured as `BOOTSTRAP_SUPERADMIN_EMAIL`.
3. Confirm the account is provisioned as Super Admin and can open **Access & Roles**.
4. Create at least one additional trusted administrator with least privilege and document a Super Admin recovery path.
5. Review organization name, contact details, timezone, operating hours, capacity, visit purposes, approval workflow, email templates and Calendar settings.
6. Confirm the correct accounts own the Spreadsheet, Apps Script project, Cloudflare project and deployment credentials.
7. Keep `LEGACY_KEY_AUTH_ENABLED=false` and enable MFA/2FA on administrator Google accounts.
8. Back up the Spreadsheet and document account and secret ownership.

## 10. Connect an AI client to remote MCP

The remote MCP endpoint is `https://<worker-host>/mcp`. For a current RAnS deployment, see [AI Agent Integration](./AI_AGENT.md). For a new installation, use the Worker hostname from section 7.

The Worker exposes six tools: `get_booking_config`, `get_available_slots`, `create_booking`, `lookup_booking`, `reschedule_booking`, and `cancel_booking`.

Configure the MCP-capable client with a **remote Streamable HTTP** server. Example for clients supporting Claude CLI syntax:

~~~bash
claude mcp add --transport http rans-booking https://<worker-host>/mcp
claude mcp list
~~~

For ChatGPT, use the MCP/custom connector setup available in your account and enter the same endpoint. Connector availability and setup UI may differ by plan and workspace.

### Mandatory action safety

- Read config and slots before proposing a booking.
- Show exact visitor details, date, time, visitor count and purpose.
- For create, reschedule and cancel, first call the tool without confirmation. Present its preview and obtain explicit human approval.
- Only then repeat the same call with identical arguments, `confirm: true`, and the returned `confirmationToken`.
- For an existing booking, require `bookingId` and `confirmationCode` from the human. Treat the code as a secret.
- Never expose or automate administrator operations through public MCP.

Tokens expire after five minutes. The used-token cache is isolate-local, so do not claim globally one-time token consumption. The Apps Script durable idempotency ledger protects repeated confirmed booking mutations.

## 11. GitHub Actions deployment (optional)

The repository includes:
- `.github/workflows/validate.yml`: CI validation only, no production deployment.
- `.github/workflows/deploy-worker.yml`: deploys Worker on qualifying pushes to `main`.
- `.github/workflows/deploy-cloudflare.yml`: manually triggered Pages deployment.

Before configuring the workflow secrets:

1. In Cloudflare Dashboard, open **My Profile -> API Tokens -> Create Token -> Create Custom Token**.
2. Add account-level permissions for **Cloudflare Workers Scripts: Edit**, **Cloudflare Pages: Edit**, and **Account Settings: Read**. Restrict the token's account resource to the one hosting this installation.
3. Create the token and copy it once. Store it in a password manager. Do not paste it into repository files or chat.
4. Find the Cloudflare **Account ID** on the account overview page or in the Pages/Workers project overview.
5. In GitHub, open **Settings -> Environments** and create an environment named `production` if it does not exist.
6. Open that environment's **Environment secrets and variables**, add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`, then add `VITE_GOOGLE_CLIENT_ID` and `VITE_WEBHOOK_URL` as environment variables or secrets for the Pages build.
7. If your workflow uses repository-level secrets instead, add them under **Settings -> Secrets and variables -> Actions**. Prefer environment-scoped credentials for production deployment.

The Cloudflare token is a deployment credential, not a Worker runtime secret. The Worker runtime secrets `RANS_BOOKING_WEBHOOK_SECRET` and `MCP_CONFIRMATION_SECRET` remain configured with Wrangler in section 7.

Configure the GitHub `production` environment with:
- `CLOUDFLARE_API_TOKEN`: Cloudflare API token with required Workers Scripts and Pages deployment permissions.
- `CLOUDFLARE_ACCOUNT_ID`: Cloudflare account ID.
- `VITE_GOOGLE_CLIENT_ID`: public OAuth Client ID used during frontend build.
- `VITE_WEBHOOK_URL`: Apps Script `/exec` URL used to seed frontend configuration.

Optional build variables include `VITE_POSTHOG_KEY`, `VITE_SENTRY_DSN` and `VITE_POSTHOG_HOST`. Worker secrets are configured directly on the Worker with Wrangler, not in the Pages frontend build. Never use `VITE_*` for secrets.

The Worker workflow deploys only from `main`. A PR targeting `dev` does not deploy Worker or Pages.

## 12. Configuration and secret ownership

| Value | Configure in | Purpose |
|---|---|---|
| `VITE_GOOGLE_CLIENT_ID` | Pages build env / GitHub Actions | Public browser OAuth Client ID |
| `VITE_WEBHOOK_URL` | Pages build env / GitHub Actions | Seeds frontend connection config with Apps Script URL |
| `GOOGLE_OAUTH_CLIENT_ID` | Apps Script Script Properties | Verifies Google ID token audience |
| `BOOTSTRAP_SUPERADMIN_EMAIL` | Apps Script Script Properties | Initial admin account |
| `RANS_BOOKING_WEBHOOK_SECRET` | Apps Script Script Properties and Worker secret | Authenticates Worker-to-GAS POST requests |
| `MCP_CONFIRMATION_SECRET` | Worker secret | Signs MCP preview confirmation tokens |
| `RANS_BOOKING_WEBHOOK_URL` | Worker `wrangler.jsonc` variable | Apps Script `/exec` upstream URL |
| `RANS_BOOKING_GATEWAY_ORIGIN` | Pages runtime variable | Worker origin used by Pages Functions |
| `CLOUDFLARE_API_TOKEN` | GitHub Actions secret / Wrangler login | Deployment authentication |
| `CLOUDFLARE_ACCOUNT_ID` | GitHub Actions secret | Cloudflare account identifier |

Never put secrets in Git, docs, frontend bundles, browser storage, or support messages. Rotate compromised secrets at every system that stores them, then redeploy/restart affected services.

## 13. Final verification checklist

- [ ] Apps Script GET `/exec` returns sanitized JSON.
- [ ] Apps Script Script Properties contain matching webhook secret, OAuth Client ID and Super Admin email.
- [ ] `initialSetup` completed and required scopes authorized.
- [ ] Worker health reports webhook mode.
- [ ] Worker MCP server card is reachable and `tools/list` returns six tools.
- [ ] Pages `RANS_BOOKING_GATEWAY_ORIGIN` points to the correct Worker origin.
- [ ] Pages `/api/health` and `/api/config` return valid JSON.
- [ ] Public feed contains no visitor names, emails, phone numbers, confirmation codes or admin-only data.
- [ ] Admin can sign in with the bootstrap Google account.
- [ ] AI client connects, lists tools, and runs read-only config/slot calls.
- [ ] MCP mutations return a preview and do not change state before explicit confirmation.
- [ ] Spreadsheet backup and account ownership are documented.

## Related documentation

- [AI Agent Integration](./AI_AGENT.md)
- [Environment variables and secrets](./ENVIRONMENT_VARIABLES.md)
- [Architecture](./ARCHITECTURE.md)
- [Authentication and RBAC](./AUTHENTICATION.md)
- [REST API](./integrations/REST_API.md)
- [Remote MCP Server](./integrations/MCP_SERVER.md)
- [Integration security](./integrations/SECURITY.md)
- [Operations runbook](./OPERATION-RUNBOOK.md)
