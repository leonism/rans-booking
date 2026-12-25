# Environment Variables and Secrets

This reference separates browser build variables, Pages runtime variables, Worker variables/secrets, Apps Script Script Properties, and GitHub Actions credentials.

## Browser build variables

Variables prefixed with `VITE_` are embedded in the frontend bundle. They are public to every visitor and must never contain secrets.

| Variable | Required | Where configured | Source / purpose |
|---|---|---|---|
| `VITE_GOOGLE_CLIENT_ID` | Admin sign-in | Pages build env / GitHub Actions | Google Cloud Console -> OAuth 2.0 Client ID (Web application). Public Client ID. |
| `VITE_WEBHOOK_URL` | Recommended connection seed | Pages build env / GitHub Actions | Apps Script Deploy -> Manage deployments -> Web App URL ending `/exec`. Seeds frontend connection config; not Worker authentication secret. |
| `VITE_POSTHOG_KEY` | Optional | Pages build environment | Public PostHog project key. |
| `VITE_POSTHOG_HOST` | Optional | Pages build environment | PostHog host. |
| `VITE_SENTRY_DSN` | Optional | Pages build environment | Public Sentry DSN. |

## Cloudflare Pages runtime

| Variable | Required | Where configured | Source / purpose |
|---|---|---|---|
| `RANS_BOOKING_GATEWAY_ORIGIN` | Yes for Pages proxy | Cloudflare Pages -> Settings -> Variables and Secrets | Origin of deployed Worker, e.g. `https://<worker-host>`. Do not append `/api` or `/mcp`. |

Pages Functions `functions/api/[[path]].ts` and `functions/mcp.ts` proxy requests to this Worker origin. A Cloudflare service binding named `BOOKING_MCP` is supported if deliberately configured, but the standard repository setup uses the origin variable.

## Cloudflare Worker variables

Non-secret values are configured in `workers/booking-mcp/wrangler.jsonc` under `vars`, or via Wrangler environment configuration.

| Variable | Required | Source / purpose |
|---|---|---|
| `RANS_BOOKING_WEBHOOK_URL` | Yes for production Sheets mode | Your Apps Script Web App `/exec` URL. |
| `RANS_BOOKING_API_BASE` | Fallback only | REST backend origin when webhook mode is not configured. Do not use static Pages origin as production booking database. |
| `RANS_BOOKING_ALLOWED_ORIGINS` | Optional | Comma-separated browser origins allowed by Worker CORS behavior. |

## Cloudflare Worker secrets

Set these with `npx wrangler secret put NAME` from `workers/booking-mcp`. Wrangler prompts for the value; do not put values in source files.

| Secret | Required | Where the value comes from |
|---|---|---|
| `RANS_BOOKING_WEBHOOK_SECRET` | Yes for production | Generate a high-entropy random secret. Set the exact same value in Apps Script Script Properties. |
| `MCP_CONFIRMATION_SECRET` | Yes for production MCP confirmations | Generate a separate high-entropy random secret. Keep stable across Worker deployments. |

Example generation:

~~~bash
openssl rand -hex 32
~~~

Generate two independent values. Do not reuse one secret for both purposes.

## Google Apps Script Script Properties

Set under Apps Script -> Project Settings -> Script properties.

| Property | Required | Value |
|---|---|---|
| `GOOGLE_OAUTH_CLIENT_ID` | Admin Google Sign-In | Same OAuth Web Client ID as `VITE_GOOGLE_CLIENT_ID`. |
| `BOOTSTRAP_SUPERADMIN_EMAIL` | First administrator | Google account email to provision as initial Super Admin. |
| `RANS_BOOKING_WEBHOOK_SECRET` | Worker-to-GAS authentication | Exact same value as Worker secret `RANS_BOOKING_WEBHOOK_SECRET`. |
| `LEGACY_KEY_AUTH_ENABLED` | Security baseline | Keep `false` or unset. |

## GitHub Actions secrets and variables

Production workflows use the GitHub `production` environment.

| Name | Kind | Used by | Source |
|---|---|---|---|
| `CLOUDFLARE_API_TOKEN` | Secret | Pages and Worker deploy workflows | Cloudflare API token with required deployment permissions for target account. |
| `CLOUDFLARE_ACCOUNT_ID` | Secret | Pages and Worker deploy workflows | Cloudflare account dashboard. |
| `VITE_GOOGLE_CLIENT_ID` | Secret or variable | Pages build | Public OAuth Client ID. |
| `VITE_WEBHOOK_URL` | Secret or variable | Pages build | Apps Script `/exec` URL. |
| `VITE_POSTHOG_KEY` | Secret or variable | Pages build | Public PostHog project key, optional. |
| `VITE_SENTRY_DSN` | Secret or variable | Pages build | Public Sentry DSN, optional. |
| `VITE_POSTHOG_HOST` | Variable | Pages build | PostHog host, optional. |

The Worker workflow deploys from `main` when Worker paths change. The Pages workflow is manually triggered. CI validation does not deploy production.

## Local-only MCP stdio variables

The local stdio adapter `scripts/mcp-booking-server.mjs` can use:

| Variable | Purpose |
|---|---|
| `RANS_BOOKING_API_BASE` | Local/self-hosted REST API origin; defaults to `http://localhost:3000`. |
| `RANS_BOOKING_WEBHOOK_URL` | Optional Apps Script `/exec` upstream for local stdio mode. |
| `RANS_BOOKING_WEBHOOK_SECRET` | Matching webhook secret for local stdio-to-GAS requests. |

The stdio adapter does not implement the Cloudflare Worker's signed preview/confirmation-token flow. Use remote Worker MCP for the production MCP confirmation contract. Load a root `.env` file explicitly when launching stdio, for example with Node's `--env-file=.env` option where supported.

## Secret-handling rules

- Never put a secret in a `VITE_*` variable, Git commit, README, issue, screenshot, or chat.
- `VITE_GOOGLE_CLIENT_ID` is public; the browser flow does not use a Google OAuth client secret.
- The Apps Script webhook URL is an endpoint address, not a substitute for the webhook secret.
- Keep `RANS_BOOKING_WEBHOOK_SECRET` identical between Apps Script and Worker.
- Keep `MCP_CONFIRMATION_SECRET` separate and stable.
- Rotate leaked secrets at every system storing the value, then redeploy/restart affected services.
