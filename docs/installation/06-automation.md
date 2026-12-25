# Phase 6: Automation and Maintenance

This optional phase helps the technical owner publish future software updates more consistently and keep a record of where important settings and passwords are stored.

## Table of Contents

<details>
<summary>Show / hide</summary>

- [Is this phase required?](#is-this-phase-required)
- [Before you begin](#before-you-begin)
- [GitHub Actions deployment (optional)](#github-actions-deployment-optional)
- [Where the important settings are stored](#where-the-important-settings-are-stored)
- [Check that Phase 6 is complete](#check-that-phase-6-is-complete)
- [Next step](#next-step)

</details>

## Is this phase required?

[**↑ Back to TOC**](#table-of-contents)



No. If your goal is simply to start using RAnS Booking, you can stop after Phase 5. The website and booking system do not require GitHub Actions to operate.

This phase is for the technical owner who will update and redeploy the software in the future. **GitHub Actions** is an automation service that can run deployment steps after the required permissions and credentials have been configured.

## Before you begin

[**↑ Back to TOC**](#table-of-contents)



Complete Phase 5 and verify the core system. You should know which organization-owned Google and Cloudflare accounts control the deployment.

## GitHub Actions deployment (optional)

[**↑ Back to TOC**](#table-of-contents)



The repository includes:
- `.github/workflows/validate.yml`: CI validation only, no production deployment.
- `.github/workflows/deploy-worker.yml`: deploys Worker on qualifying pushes to `main`.
- `.github/workflows/deploy-cloudflare.yml`: manually triggered Pages deployment.

Only continue if you are responsible for technical maintenance and have permission to create Cloudflare API credentials. An **API token** is a password that lets GitHub perform approved deployment actions in your Cloudflare account. It should have only the permissions listed below.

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

## Where the important settings are stored

[**↑ Back to TOC**](#table-of-contents)



The table below is a technical reference for the person maintaining the installation. You do not need to memorize these names. The important rule is that public identifiers and website addresses are different from private passwords.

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

## Check that Phase 6 is complete

[**↑ Back to TOC**](#table-of-contents)



If you enabled automated deployment, the GitHub production environment should contain the required Cloudflare deployment credentials and public build settings. If you are not using automated deployment, document who owns the Cloudflare and Google accounts, where private passwords are stored, and who is responsible for future updates.

## Next step

[**↑ Back to TOC**](#table-of-contents)



For AI-assisted booking, continue with [AI Agent Integration](/AI_AGENT). For day-to-day operations, use the [Operations Runbook](/OPERATION-RUNBOOK).


