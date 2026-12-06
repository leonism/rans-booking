# Installation & Handover Guide — RAnS Booking

> **This document is written as a DevOps → SysAdmin handover guide.**  
> Goal: you can take over the source code, replace the bootstrap/admin identity, set up Google Cloud & [Apps Script](./GLOSSARY.md#apps-script-gas), deploy the [frontend](./GLOSSARY.md#frontend) (Cloudflare Pages/Vercel/Netlify), and complete the first secure sign-in to `/buna`.

---

## Table of Contents

- [1. System Overview](#1-system-overview)
  - [1.1 Data Modes](#11-data-modes)
- [2. Handover Checklist](#2-handover-checklist)
- [3. Access & Account Prerequisites](#3-access--account-prerequisites)
  - [3.1 Machine / Tooling](#31-machine--tooling)
  - [3.2 Google / Workspace Accounts](#32-google--workspace-accounts)
  - [3.3 Frontend Hosting](#33-frontend-hosting)
- [4. Get the Source Code & Run Locally](#4-get-the-source-code--run-locally)
  - [4.1 Important Folder Structure (Handover)](#41-important-folder-structure-handover)
- [5. Environment Variable Configuration](#5-environment-variable-configuration)
- [6. Replace the Bootstrap Super Admin (Real Example)](#6-replace-the-bootstrap-super-admin-real-example)
  - [6.1 Understand the Two Bootstrap Paths](#61-understand-the-two-bootstrap-paths)
  - [6.2 Change for Production Apps Script (Required for Handover)](#62-change-for-production-apps-script-required-for-handover)
  - [6.3 Change for Local/Express (Optional but Recommended)](#63-change-for-localexpress-optional-but-recommended)
  - [6.4 If You Want to Change the Default in Source Code (Optional, for New Deployments)](#64-if-you-want-to-change-the-default-in-source-code-optional-for-new-deployments)
  - [6.5 Bootstrap Security Notes](#65-bootstrap-security-notes)
- [7. Google Cloud / OAuth Setup (Google Workspace)](#7-google-cloud--oauth-setup-google-workspace)
  - [7.1 Create/Select a Google Cloud Project](#71-createselect-a-google-cloud-project)
  - [7.2 Configure the OAuth Consent Screen](#72-configure-the-oauth-consent-screen)
  - [7.3 Create an OAuth Client ID (Web Application)](#73-create-an-oauth-client-id-web-application)
  - [7.4 Place the Client ID](#74-place-the-client-id)
  - [7.5 Verify Origins](#75-verify-origins)
- [8. Google Spreadsheet & Apps Script Backend Setup](#8-google-spreadsheet--apps-script-backend-setup)
  - [8.1 Prepare the Spreadsheet](#81-prepare-the-spreadsheet)
  - [8.2 Generate `Code.gs`](#82-generate-codegs)
  - [8.3 Paste into the Apps Script Editor](#83-paste-into-the-apps-script-editor)
  - [8.4 Set Script Properties](#84-set-script-properties)
  - [8.5 Ensure Manifest / OAuth Scopes](#85-ensure-manifest--oauth-scopes)
  - [8.6 Run `initialSetup`](#86-run-initialsetup)
  - [8.7 Deploy the `/exec` Web App](#87-deploy-the-exec-web-app)
  - [8.8 Update Rule (Very Important)](#88-update-rule-very-important)
- [9. Build, Test, and Validation](#9-build-test-and-validation)
  - [9.1 CI](#91-ci)
- [10. Frontend Deployment](#10-frontend-deployment)
  - [10.1 Cloudflare Pages](#101-cloudflare-pages)
  - [10.2 Vercel](#102-vercel)
  - [10.3 Netlify](#103-netlify)
- [11. Connect the Webhook & First Sign-In to `/buna`](#11-connect-the-webhook--first-sign-in-to-buna)
  - [11.1 Make Sure the Frontend Knows the Webhook URL](#111-make-sure-the-frontend-knows-the-webhook-url)
  - [11.2 Test Connection](#112-test-connection)
  - [11.3 First Sign-In (Handover Example)](#113-first-sign-in-handover-example)
  - [11.4 If Sign-In Fails](#114-if-sign-in-fails)
- [12. Post-Go-Live Hardening](#12-post-go-live-hardening)
- [13. Operations & Maintenance](#13-operations--maintenance)
  - [13.1 Deploy Frontend Changes](#131-deploy-frontend-changes)
  - [13.2 Deploy Apps Script Changes](#132-deploy-apps-script-changes)
  - [13.3 Runtime Configuration Changes](#133-runtime-configuration-changes)
  - [13.4 Audit & Access](#134-audit--access)
- [14. Troubleshooting](#14-troubleshooting)
- [15. Key File Reference](#15-key-file-reference)

---

## 1. System Overview

[↑ Back to TOC](#table-of-contents)

**RAnS Booking** is a visit reservation application for Rumah Anak Surga Semarang.

| Component | Details |
|---|---|
| **Frontend** | React 19 + Vite 8 + TypeScript + Tailwind v4 |
| **Public route** | `/` — public reservation wizard |
| **Admin route** | `/buna/` — admin portal (Google Sign-In + RBAC) |
| **Recommended [production](./GLOSSARY.md#production) [backend](./GLOSSARY.md#backend)** | Google Apps Script Web App (`/exec`) + Google Sheets |
| **Optional local backend** | Express (`server.ts`, in-memory, non-durable) |
| **Runtime data modes** | `[webhook](./GLOSSARY.md#webhook)` → `api` → `local` (selected automatically) |

### 1.1 Data Modes

[↑ Back to TOC](#table-of-contents)

| Mode | When active | Storage | Notes |
|---|---|---|---|
| **Webhook** | `googleSheetWebhookUrl` is set | Google Sheets + Apps Script | **Recommended for production** |
| **API** | No webhook URL, but `/api/health` responds | Express memory | Lost on restart; for dev/demo |
| **Local** | No webhook/API available | Browser `[localStorage](./GLOSSARY.md#local-storage--localstorage)` | Demo only, not production |

> **Important rule:** If a webhook URL is configured but unreachable, the app **stays in webhook mode** and shows a [sync](./GLOSSARY.md#sync--synchronize) error. It does not silently fall back to local mode.

---

## 2. Handover Checklist

[↑ Back to TOC](#table-of-contents)

Use this checklist when receiving the project from DevOps.

```mermaid
flowchart TD
  A[Receive handover] --> B[Access: repo, Google Cloud, Workspace,<br/>Sheet, Apps Script, hosting]
  B --> C[Configure OAuth + env vars]
  C --> D[Generate/paste Code.gs + initialSetup]
  D --> E[Deploy /exec New version]
  E --> F[Deploy frontend with SPA fallback]
  F --> G[Test /buna login + webhook ping]
  G --> H{All checks pass?}
  H -- No --> I[Fix config/deploy/permissions]
  I --> G
  H -- Yes --> J[Provision admins/roles<br/>Disable legacy key auth<br/>Document handover package]
```

- [ ] Git repo access granted (branch `rbac` / agreed production branch).
- [ ] Google Workspace admin access granted (or someone who can create OAuth clients / manage users).
- [ ] Google Cloud project access granted (or a new project prepared).
- [ ] Operational Google Spreadsheet access granted.
- [ ] Apps Script [deployment](./GLOSSARY.md#deploy--deployment) access granted.
- [ ] Frontend hosting access granted (Cloudflare Pages / Vercel / Netlify).
- [ ] Production domain/URL recorded.
- [ ] Bootstrap Super Admin email decided (this handover example: `bookings@rumahanaksurga.com`).
- [ ] [OAuth](./GLOSSARY.md#oauth--google-sign-in) [Client ID](./GLOSSARY.md#client-id-oauth) recorded securely (not a secret, but still internal documentation).
- [ ] Production Script Properties and env vars documented.
- [ ] New Apps Script deploy procedure understood: **paste Code.gs + Deploy New version**.
- [ ] Admin access rotation/revocation procedure understood.

---

## 3. Access & Account Prerequisites

[↑ Back to TOC](#table-of-contents)

### 3.1 Machine / Tooling

[↑ Back to TOC](#table-of-contents)

- **Node.js 22+** (recommended; CI uses Node 22).
- **npm**.
- **Git**.
- A modern browser for testing.

### 3.2 Google / Workspace Accounts

[↑ Back to TOC](#table-of-contents)

Because the target email is `bookings@rumahanaksurga.com` in the same **Google Workspace** environment:

- Make sure the `bookings@rumahanaksurga.com` account exists and is active in Google Workspace.
- Make sure the account can sign in to Google and is accessible by authorized personnel.
- Make sure you have access to **Google Cloud Console** in the organization’s related project.
- Make sure you have access to the **Google Sheets** and **Apps Script** used in production.

### 3.3 Frontend Hosting

[↑ Back to TOC](#table-of-contents)

Prepare one of:

- **Cloudflare Pages** account + project,
- **Vercel** account + project, or
- **Netlify** account + project.

---

## 4. Get the Source Code & Run Locally

[↑ Back to TOC](#table-of-contents)

```bash
# 1) Clone the repo
git clone <REPO_URL>
cd Rans-Booking

# 2) Install dependencies
npm install

# 3) Copy the example env
cp .env.example .env

# 4) Run the dev server
npm run dev
```

Local access:

- Public: `http://localhost:3000/`
- Admin: `http://localhost:3000/buna/`
- Local API: `http://localhost:3000/api/*`

> `npm run dev` runs `tsx server.ts` (Express + Vite middleware + HMR).

### 4.1 Important Folder Structure (Handover)

[↑ Back to TOC](#table-of-contents)

```text
.
├── src/                          # React frontend + logic
│   ├── components/admin/         # Admin dashboard, including Access & Roles
│   ├── utils/gas/*.gs            # Apps Script SOURCE OF TRUTH (modular)
│   └── data/                     # Default config, RBAC, email templates, slot engine
├── server/                       # Local Express API (dev/self-hosted)
├── google-apps-script/Code.gs    # GENERATED OUTPUT - do not edit manually
├── scripts/build-apps-script.ts  # Builds GAS Code.gs
├── docs/                         # Documentation
├── public/_redirects             # SPA fallback for Cloudflare Pages/static hosting
├── .env.example                  # Env template
└── README.md                     # Operations/deployment summary
```

---

## 5. Environment Variable Configuration

[↑ Back to TOC](#table-of-contents)

See `.env.example` for the full list. Summary of variables relevant to this handover:

| Variable | Used in | Required? | Purpose | Notes |
|---|---|---:|---|---|
| `VITE_GOOGLE_CLIENT_ID` | Frontend build | **Yes** | OAuth Web Client ID for the Google Sign-In button | `VITE_*` is embedded at build time; changing it requires rebuild/redeploy |
| `GOOGLE_OAUTH_CLIENT_ID` | Express / backend verification | **Yes** (self-hosted/Express) | ID [token](./GLOSSARY.md#token) audience verification | Must match the Client ID above |
| `BOOTSTRAP_SUPERADMIN_EMAIL` | Express / local bootstrap | Optional but recommended | Initial Super Admin email | Code default: `ransbookingsystem@gmail.com`; for this handover set to `bookings@rumahanaksurga.com` |
| `VITE_WEBHOOK_URL` | Frontend build | Recommended | [Fallback](./GLOSSARY.md#fallback) Apps Script [`/exec` URL](./GLOSSARY.md#web-app-exec-url) for new/incognito browsers | Build-time; redeploy after changing |
| `SPREADSHEET_ID` | `build:gas` | Optional | Injects Spreadsheet ID into Code.gs during generation | Useful for standalone scripts |
| `ADMIN_EMAIL` | `build:gas` | Recommended | Injects default admin email into Code.gs | Set to the operational email |
| `ADMIN_KEY` | Express / GAS legacy bridge | [Migration](./GLOSSARY.md#migration-bridge) only | Legacy key auth | Do not make this the primary production auth |
| `ADMIN_VIEWER_KEY` | Express / GAS legacy bridge | Optional | Legacy read-only key | Prefer [RBAC](./GLOSSARY.md#rbac-role-based-access-control) Viewer |
| `LEGACY_KEY_AUTH_ENABLED` | Express | Optional | Temporarily enables legacy key bridge | Default production: off; disable after Google Sign-In is validated |
| `RANS_DEV_AUTH` | Express | Dev only | Dev legacy bridge | Do not enable in production |
| `PORT` | Express | Optional | Server port | Default `3000` |
| `NODE_ENV` | Express | Optional | `production` serves `dist/` |  |
| `VITE_POSTHOG_KEY` / `VITE_POSTHOG_HOST` | Frontend build | Optional | PostHog browser analytics/error capture | Public project key only |
| `VITE_SENTRY_DSN` | Frontend build | Optional | Browser Sentry errors/tracing/replay | Public DSN |
| `SENTRY_DSN` | Express (`instrument.ts`) | Optional | Node Sentry errors/profiling | Set per environment |
| `POSTHOG_PROJECT_TOKEN` / `POSTHOG_HOST` | Express | Optional | Server-side PostHog events/error capture | Server env only |
| `POSTHOG_API_KEY` / `POSTHOG_PROJECT_ID` | Vite build | Optional | Upload source maps to PostHog | Secret API key; CI/build env only |

> **Warning:** Do not put secrets in `VITE_*`. `VITE_GOOGLE_CLIENT_ID` is public (client ID), but never put a client secret/private key in the frontend.

---

## 6. Replace the Bootstrap Super Admin (Real Example)

[↑ Back to TOC](#table-of-contents)

This handover example: move from `ransbookingsystem@gmail.com` to **`bookings@rumahanaksurga.com`** (same Google Workspace domain).

### 6.1 Understand the Two Bootstrap Paths

[↑ Back to TOC](#table-of-contents)

There are two contexts you need to align:

1. **Apps Script / production webhook (Google Sheets)**  
   Bootstrap is controlled by the Apps Script Script Property `BOOTSTRAP_SUPERADMIN_EMAIL`. Code default: `ransbookingsystem@gmail.com`.
2. **Express/local self-hosted**  
   Bootstrap is controlled by the `BOOTSTRAP_SUPERADMIN_EMAIL` env var. Code default is also `ransbookingsystem@gmail.com`.

### 6.2 Change for Production Apps Script (Required for Handover)

[↑ Back to TOC](#table-of-contents)

In the Apps Script editor: **Project Settings → Script properties** add/update:

| Property | Example value |
|---|---|
| `BOOTSTRAP_SUPERADMIN_EMAIL` | `bookings@rumahanaksurga.com` |
| `GOOGLE_OAUTH_CLIENT_ID` | `<CLIENT_ID>.apps.googleusercontent.com` |
| `LEGACY_KEY_AUTH_ENABLED` | `false` *(after Google Sign-In validation)* |

> **Effect:** When `initialSetup()` or the admin auth flow runs, the backend ensures the bootstrap Super Admin account exists/is active idempotently. This email cannot be “claimed” just by typing it; the verified Google token must match.

### 6.3 Change for Local/Express (Optional but Recommended)

[↑ Back to TOC](#table-of-contents)

In `.env` / Express hosting environment:

```env
BOOTSTRAP_SUPERADMIN_EMAIL=bookings@rumahanaksurga.com
GOOGLE_OAUTH_CLIENT_ID=your-client-id.apps.googleusercontent.com
```

### 6.4 If You Want to Change the Default in Source Code (Optional, for New Deployments)

[↑ Back to TOC](#table-of-contents)

If you want the source code default to change as well (not just Script Property/env), update the canonical files then regenerate:

- `src/data/rbac.ts` — `BOOTSTRAP_SUPERADMIN_EMAIL`
- `src/data/defaultConfig.ts` — `contactEmail` / default org identity if needed
- `src/utils/gas/00-header-and-constants.gs` / `15-auth-rbac.gs` related bootstrap defaults (modular GAS source)
- `.env.example` — example value
- Run:

```bash
npm run build:gas
node --check < google-apps-script/Code.gs
npm run lint
npm test
```

> **Do not edit `google-apps-script/Code.gs` manually.** Edit `src/utils/gas/*.gs` then build.

### 6.5 Bootstrap Security Notes

[↑ Back to TOC](#table-of-contents)

- The bootstrap Super Admin **cannot be deleted/demoted/suspended** if it is the last active Super Admin.
- Use an organization-controlled Workspace account (not a personal account).
- Enable 2FA/MFA in Google Workspace for admin accounts.

---

## 7. Google Cloud / OAuth Setup (Google Workspace)

[↑ Back to TOC](#table-of-contents)

This section is required for Google Sign-In at `/buna` to work.

### 7.1 Create/Select a Google Cloud Project

[↑ Back to TOC](#table-of-contents)

1. Open [Google Cloud Console](https://console.cloud.google.com/).
2. Select an organization project or create a new one, e.g. `rans-booking-prod`.
3. Billing is not required for basic OAuth, but the project must be managed properly.

### 7.2 Configure the OAuth Consent Screen

[↑ Back to TOC](#table-of-contents)

1. Open **APIs & Services → OAuth consent screen**.
2. Choose type:
   - **Internal** if only Google Workspace accounts in `rumahanaksurga.com` should be allowed to sign in (safest for internal admin).
   - **External** only if accounts outside Workspace are needed (usually not needed for this admin panel).
3. Fill in App name, user support email, developer contact.
4. Save.

> **Recommendation for this case:** `Internal`, because admins are Workspace accounts.

### 7.3 Create an OAuth Client ID (Web Application)

[↑ Back to TOC](#table-of-contents)

1. Open **APIs & Services → Credentials**.
2. Click **Create Credentials → OAuth client ID**.
3. Application type: **Web application**.
4. Name: `RAnS Booking Admin`.
5. Add **Authorized JavaScript origins** (no path):

   | Environment | Example origin |
   |---|---|
   | Local dev | `http://localhost:3000` |
   | Cloudflare Pages | `https://<project>.pages.dev` |
   | Custom domain | `https://booking.rumahanaksurga.com` |
   | Vercel | `https://<project>.vercel.app` |
   | Netlify | `https://<project>.netlify.app` |

6. Click **Create**.
7. Copy the **Client ID** (`...apps.googleusercontent.com`).

> **No Client Secret is needed** for this frontend GIS ID token flow. Do not paste a Client Secret into the frontend.

### 7.4 Place the Client ID

[↑ Back to TOC](#table-of-contents)

| Location | Variable/Property | Effective when |
|---|---|---|
| Frontend env | `VITE_GOOGLE_CLIENT_ID` | After frontend rebuild/redeploy |
| Apps Script Script Properties | `GOOGLE_OAUTH_CLIENT_ID` | Immediately (for token verification in GAS) |
| Express env | `GOOGLE_OAUTH_CLIENT_ID` | After server restart |

The value must be the **same Client ID**.

### 7.5 Verify Origins

[↑ Back to TOC](#table-of-contents)

If you see origin-not-allowed errors / credentials not showing:

- Make sure the origin is **exactly the same** (scheme + domain + port).
- `http://localhost:3000` and `http://127.0.0.1:3000` are different.
- Add all production/staging origins you use.

---

## 8. Google Spreadsheet & Apps Script Backend Setup

[↑ Back to TOC](#table-of-contents)

This is the recommended production backend.

### 8.1 Prepare the Spreadsheet

[↑ Back to TOC](#table-of-contents)

1. Create a new Google Spreadsheet in the organization Workspace account.
2. Give it a clear name, e.g. `RAnS Booking - Production`.
3. Note the Spreadsheet ID from the URL:
   `https://docs.google.com/spreadsheets/d/<SPREADSHEET_ID>/edit`

### 8.2 Generate `Code.gs`

[↑ Back to TOC](#table-of-contents)

From the local repo:

```bash
# Optional: inject spreadsheet/admin email during generation
SPREADSHEET_ID="<SPREADSHEET_ID>" ADMIN_EMAIL="bookings@rumahanaksurga.com" npm run build:gas

# Validate syntax
node --check < google-apps-script/Code.gs
```

Output: `google-apps-script/Code.gs` (generated).

> **Do not edit `Code.gs` manually.** The canonical source is in `src/utils/gas/*.gs`.

### 8.3 Paste into the Apps Script Editor

[↑ Back to TOC](#table-of-contents)

1. In the Spreadsheet: **Extensions → Apps Script**.
2. Open `Code.gs` in the editor.
3. Delete old content, paste the newly generated `google-apps-script/Code.gs`.
4. **Save**.

### 8.4 Set Script Properties

[↑ Back to TOC](#table-of-contents)

In Apps Script: **Project Settings → Script properties**.

| Property | Example | Required | Notes |
|---|---|---:|---|
| `GOOGLE_OAUTH_CLIENT_ID` | `xxxx.apps.googleusercontent.com` | Yes | Must match frontend |
| `BOOTSTRAP_SUPERADMIN_EMAIL` | `bookings@rumahanaksurga.com` | Strongly recommended | Handover bootstrap Super Admin |
| `LEGACY_KEY_AUTH_ENABLED` | `false` | Recommended after validation | Disable legacy key bridge |
| `ADMIN_KEY` | *(auto/manual)* | Migration only | Legacy bridge; do not rely on for production |
| `ADMIN_VIEWER_KEY` | *(optional)* | No | Legacy read-only; prefer RBAC |

### 8.5 Ensure Manifest / OAuth Scopes

[↑ Back to TOC](#table-of-contents)

In Apps Script: **Project Settings → Show "appsscript.json" manifest file in editor**. Make sure scopes include:

```json
{
  "timeZone": "Asia/Jakarta",
  "exceptionLogging": "STACKDRIVER",
  "runtimeVersion": "V8",
  "oauthScopes": [
    "https://www.googleapis.com/auth/spreadsheets",
    "https://www.googleapis.com/auth/gmail.send",
    "https://www.googleapis.com/auth/calendar",
    "https://www.googleapis.com/auth/script.external_request",
    "https://www.googleapis.com/auth/script.scriptapp"
  ],
  "webapp": {
    "executeAs": "USER_DEPLOYING",
    "access": "ANYONE_ANONYMOUS"
  }
}
```

> `script.external_request` is required for Google ID token verification via `UrlFetchApp`.

### 8.6 Run `initialSetup`

[↑ Back to TOC](#table-of-contents)

1. In the Apps Script editor, select the `initialSetup` function.
2. Click **Run**.
3. Review permissions → choose deployer account → Advanced → Allow.
4. `initialSetup` prepares core sheets: `Bookings`, `Settings`, `ActivityLogs`, `ErrorLogs`, `AdminUsers`, `Roles`, `RolePermissions`, `AdminSessions`, and automation triggers.

### 8.7 Deploy the `/exec` Web App

[↑ Back to TOC](#table-of-contents)

1. **Deploy → New deployment** (or Manage deployments for updates).
2. Type: **Web app**.
3. Description: `RAnS Booking API`.
4. Execute as: **Me**.
5. Who has access: **Anyone** (app access is still controlled by backend token/validation; public endpoints are limited).
6. Deploy and copy the `/exec` URL.

### 8.8 Update Rule (Very Important)

[↑ Back to TOC](#table-of-contents)

Every time `src/utils/gas/*.gs` changes:

```bash
npm run build:gas
node --check < google-apps-script/Code.gs
```

Then in Apps Script:

1. Paste the new `Code.gs`.
2. Save.
3. **Deploy → Manage deployments → Edit → Version: New version → Deploy**.

> **Pasting alone does not update the existing `/exec` deployment.**

---

## 9. Build, Test, and Validation

[↑ Back to TOC](#table-of-contents)

Run before deploying:

```bash
# Typecheck
npm run lint

# Tests
npm test

# Regenerate GAS (if GAS/source defaults changed)
npm run build:gas
node --check < google-apps-script/Code.gs

# Build frontend
npm run build
```

Frontend build output: `dist/`.

`npm run build` also creates precompressed assets (`.br`, `.zst`, `.gz`) for text files.

### 9.1 CI

[↑ Back to TOC](#table-of-contents)

Workflow `.github/workflows/validate.yml` (Node 22) runs:

- `npm ci`
- `npm run build:gas`
- fail if `Code.gs` is stale
- `node --check`
- `npm run lint`
- `npm test`

CI **does not** deploy.

---

## 10. Frontend Deployment

[↑ Back to TOC](#table-of-contents)

The frontend is a Vite [SPA](./GLOSSARY.md#spa-single-page-app). All routes (`/buna/`, deep links) must fall back to `index.html`.

### 10.1 Cloudflare Pages

[↑ Back to TOC](#table-of-contents)

#### 10.1.1 Option A: Dashboard (easiest for handover)

[↑ Back to TOC](#table-of-contents)

1. Push the repo to a connected Git provider.
2. Cloudflare Dashboard → **Workers & Pages → Create → Pages → Connect to Git**.
3. Select the production repo/branch.
4. Build settings:
   - **Framework preset**: `Vite` / `None` (Vite is fine)
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
5. Environment variables (Production & Preview as needed):

   ```text
   VITE_GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com
   VITE_WEBHOOK_URL=https://script.google.com/macros/s/.../exec
   ```

6. Deploy.

#### 10.1.2 Cloudflare SPA Fallback

[↑ Back to TOC](#table-of-contents)

This repo already includes `public/_redirects`:

```text
/*    /index.html   200
```

This file is copied into `dist/` during build and used by Cloudflare Pages for SPA fallback.

#### 10.1.3 Cloudflare Notes

[↑ Back to TOC](#table-of-contents)

- After changing `VITE_*`, do a **redeploy**.
- Add the Cloudflare Pages/custom domain to **Authorized JavaScript origins** in Google OAuth.
- If using a custom domain, make sure HTTPS is active.

### 10.2 Vercel

[↑ Back to TOC](#table-of-contents)

#### 10.2.1 Option A: Dashboard

[↑ Back to TOC](#table-of-contents)

1. Vercel → **Add New Project → Import Git Repository**.
2. Framework preset: **Vite**.
3. Build command: `npm run build`.
4. Output directory: `dist`.
5. Environment variables:

   ```text
   VITE_GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com
   VITE_WEBHOOK_URL=https://script.google.com/macros/s/.../exec
   ```

6. Deploy.

#### 10.2.2 Vercel SPA Fallback

[↑ Back to TOC](#table-of-contents)

Vercel needs a rewrite for SPA routes. Add `vercel.json` (if not present) at the repo root:

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

> The repo currently does not include `vercel.json`. If deploying to Vercel, add this file before production so `/buna/` and route refreshes do not 404.

#### 10.2.3 Vercel Notes

[↑ Back to TOC](#table-of-contents)

- Set env vars in Project Settings → Environment Variables.
- Redeploy after env var changes.
- Add the Vercel/custom domain to Google OAuth Authorized JavaScript origins.

### 10.3 Netlify

[↑ Back to TOC](#table-of-contents)

#### 10.3.1 Option A: Dashboard

[↑ Back to TOC](#table-of-contents)

1. Netlify → **Add new site → Import an existing project**.
2. Connect your Git provider and select the production repo/branch.
3. Build settings:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
4. Environment variables (Site configuration → Environment variables):

   ```text
   VITE_GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com
   VITE_WEBHOOK_URL=https://script.google.com/macros/s/.../exec
   ```

5. Deploy.

#### 10.3.2 Netlify SPA Fallback

[↑ Back to TOC](#table-of-contents)

This repo already includes `public/_redirects`:

```text
/*    /index.html   200
```

Netlify will use this file for SPA fallback when it is present in the publish directory (`dist/` after build).

Alternatively, you can add `netlify.toml` at the repo root:

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

> `public/_redirects` is already sufficient for SPA fallback. Add `netlify.toml` if you want Netlify config versioned in-repo.

#### 10.3.3 Netlify Notes

[↑ Back to TOC](#table-of-contents)

- After changing `VITE_*`, trigger a **new deploy**.
- Add the Netlify/custom domain to **Authorized JavaScript origins** in Google OAuth.
- If using a custom domain, ensure HTTPS is enabled and the domain is listed in OAuth origins.

---

## 11. Connect the Webhook & First Sign-In to `/buna`

[↑ Back to TOC](#table-of-contents)

### 11.1 Make Sure the Frontend Knows the Webhook URL

[↑ Back to TOC](#table-of-contents)

Two options:

1. **Build-time (recommended):** set `VITE_WEBHOOK_URL` then deploy.
2. **Runtime via UI:** open `/buna` → "Pengaturan Koneksi Google Apps Script" panel → paste `/exec` URL → Save & Test Connection.

### 11.2 Test Connection

[↑ Back to TOC](#table-of-contents)

In `/buna`:

1. Paste the `/exec` webhook URL.
2. Click **Simpan & Uji Koneksi** / **Test Ping**.
3. Confirm success and backend version (if shown).

### 11.3 First Sign-In (Handover Example)

[↑ Back to TOC](#table-of-contents)

Use the **`bookings@rumahanaksurga.com`** account (or the bootstrap email you set in `BOOTSTRAP_SUPERADMIN_EMAIL`).

1. Open `https://<production-domain>/buna`.
2. Click **Continue with Google**.
3. Sign in with `bookings@rumahanaksurga.com`.
4. If bootstrap is configured correctly, the account will be provisioned/recognized as **Super Admin**.
5. Verify admin tabs appear, including **Access & Roles**.

### 11.4 If Sign-In Fails

[↑ Back to TOC](#table-of-contents)

Check in order:

1. `VITE_GOOGLE_CLIENT_ID` in the frontend build is correct.
2. `GOOGLE_OAUTH_CLIENT_ID` in Apps Script Script Properties is correct and matches.
3. The domain origin is in Authorized JavaScript origins.
4. `BOOTSTRAP_SUPERADMIN_EMAIL` = `bookings@rumahanaksurga.com`.
5. Apps Script has been deployed as a **New version**.
6. The Google account used is actually `bookings@rumahanaksurga.com` and active in Workspace.
7. Check Activity Logs / Apps Script execution logs if access is denied.

---

## 12. Post-Go-Live Hardening

[↑ Back to TOC](#table-of-contents)

After the first successful sign-in:

1. **Disable legacy key bridge**: set `LEGACY_KEY_AUTH_ENABLED=false` (GAS) and do not enable `RANS_DEV_AUTH` in production.
2. **Provision other admins via Access & Roles**: do not share the Super Admin account.
3. **Use the smallest sufficient role** (Viewer, Booking Manager, Administrator, or custom role).
4. **Verify [session](./GLOSSARY.md#session) revocation**: suspending a user or changing role should revoke active sessions.
5. **Enable MFA/2FA** in Google Workspace.
6. **Restrict Spreadsheet/Apps Script/Cloud project access** to authorized personnel only.
7. **Back up the Spreadsheet**: version history + periodic export.
8. **Test email/calendar flows** with test emails / dummy bookings.
9. **Document production URL, webhook `/exec`, Spreadsheet ID, and deployment owner**.

---

## 13. Operations & Maintenance

[↑ Back to TOC](#table-of-contents)

### 13.1 Deploy Frontend Changes

[↑ Back to TOC](#table-of-contents)

```bash
npm run lint
npm test
npm run build
```

Deploy `dist/` according to platform (Cloudflare/Vercel/Netlify will build automatically if Git integration is active).

### 13.2 Deploy Apps Script Changes

[↑ Back to TOC](#table-of-contents)

```bash
npm run build:gas
node --check < google-apps-script/Code.gs
```

Paste into Apps Script → Save → **Deploy New version**.

### 13.3 Runtime Configuration Changes

[↑ Back to TOC](#table-of-contents)

Use `/buna` → **System Configuration**. A save is only considered successful when the backend confirms the read-back.

### 13.4 Audit & Access

[↑ Back to TOC](#table-of-contents)

- Use **Activity Logs** for audit.
- Use **Access & Roles** for users/roles/sessions.
- Users can edit their own profile (Display Name, Username) from **Admin Accounts**; sensitive changes still require permissions.

---

## 14. Troubleshooting

[↑ Back to TOC](#table-of-contents)

```mermaid
flowchart TD
  A[Issue] --> B{Where?}
  B -->|Login/OAuth| C{Symptom}
  C -->|Client ID missing| C1[Set VITE_GOOGLE_CLIENT_ID<br/>Rebuild/redeploy]
  C -->|origin_mismatch| C2[Add exact origin in Google Cloud]
  C -->|Access denied| C3[Check AdminUsers/provisioning<br/>bootstrap email/status]
  B -->|/buna blank/404| D[Add SPA fallback<br/>_redirects or vercel.json]
  B -->|Webhook/data sync| E{Symptom}
  E -->|Unknown action/missing feature| E1[Paste latest Code.gs<br/>Deploy New version]
  E -->|Not syncing across devices| E2[Check webhook URL, ping,<br/>verified save, mode]
  E -->|UrlFetchApp error| E3[Add script.external_request scope<br/>Reauthorize + deploy]
  B -->|Email| F[Check Gmail permission,<br/>template, notification toggle,<br/>Execution/ErrorLogs]
  B -->|Env change not visible| G[VITE_* is build-time<br/>Rebuild/redeploy]
```

| Symptom | Common cause | Fix |
|---|---|---|
| `Google OAuth Client ID belum dikonfigurasi` | `VITE_GOOGLE_CLIENT_ID` missing / not rebuilt | Set env, rebuild/redeploy |
| Google login succeeds but `Access denied` | Email not provisioned / wrong bootstrap / suspended status | Check `BOOTSTRAP_SUPERADMIN_EMAIL`, `AdminUsers`, account status |
| `origin_mismatch` / OAuth popup issues | [Origin](./GLOSSARY.md#origin-authorized-javascript-origin) not registered in Google Cloud | Add the correct Authorized JavaScript origin |
| `/buna` 404 on refresh | SPA fallback not active | Cloudflare: ensure `public/_redirects`; Vercel: add `vercel.json` rewrite; Netlify: ensure `public/_redirects` or `netlify.toml` redirect |
| Unknown action / new feature missing | Apps Script not deployed as New version | Paste new `Code.gs` → Deploy → Manage deployments → New version |
| Data not syncing across devices | Save not verified / wrong webhook / local mode | Check webhook URL, test ping, verified save message |
| `UrlFetchApp.fetch` [permission](./GLOSSARY.md#permission) error | `script.external_request` scope missing / not reauthorized | Update `appsscript.json`, run function, reauthorize, deploy new version |
| Test email fails | Gmail/Apps Script permission/notification config | Check execution log, permissions, template, recipient |
| Env change not visible | `VITE_*` is build-time | Rebuild and redeploy frontend |

---

## 15. Key File Reference

[↑ Back to TOC](#table-of-contents)

| File | Purpose |
|---|---|
| `.env.example` | Env var template |
| `src/utils/gas/*.gs` | Canonical Apps Script source |
| `google-apps-script/Code.gs` | Generated Apps Script output |
| `scripts/build-apps-script.ts` | Renders Code.gs |
| `public/_redirects` | Cloudflare/static SPA fallback |
| `docs/AUTHENTICATION.md` | Google Sign-In/RBAC/audit details |
| `docs/API.md` | Webhook/Express API contract |
| `docs/ARCHITECTURE.md` | Architecture & invariants |
| `docs/USERGUIDE.md` | Public/admin usage guide |
| `README.md` | Operations & deployment summary |
