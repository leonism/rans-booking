# Installation & Handover Guide — RAnS Booking

> **This document is written as a DevOps → SysAdmin handover guide.**  
> Goal: take over the source code, set up Google Cloud & [Apps Script](./GLOSSARY.md#apps-script-gas), deploy the [frontend](./GLOSSARY.md#frontend) (Cloudflare Pages/Vercel/Netlify), and complete the first secure sign-in to `/buna`.

> **How to read this doc:** follow sections in order. Each section ends with **Outputs you now have**. Steps are tagged `[Mode A]` (recommended: static frontend + Apps Script webhook + Google Sheet), `[Mode B]` (Express self-hosted), or `[Both]`.

---

## Table of Contents

<details>
<summary>Show / hide</summary>

- [1. System Overview & Deployment Mode](#1-system-overview--deployment-mode)
  - [1.1 Data Modes](#11-data-modes)
  - [1.2 Pick Deployment Mode](#12-pick-deployment-mode)
- [2. Before You Start (Access, Prereqs, Checklist)](#2-before-you-start-access-prereqs-checklist)
  - [2.1 Machine / Tooling](#21-machine--tooling)
  - [2.2 Google / Workspace Accounts](#22-google--workspace-accounts)
  - [2.3 Frontend Hosting](#23-frontend-hosting)
  - [2.4 Handover Checklist](#24-handover-checklist)
- [3. Get the Source Code & Local Smoke Test (Optional)](#3-get-the-source-code--local-smoke-test-optional)
  - [3.1 Important Folder Structure](#31-important-folder-structure)
- [4. Backend Setup: Google Sheet + Apps Script `[Mode A]`](#4-backend-setup-google-sheet--apps-script-mode-a)
  - [4.1 Prepare the Spreadsheet](#41-prepare-the-spreadsheet)
  - [4.2 Generate `Code.gs`](#42-generate-codegs)
  - [4.3 Paste into the Apps Script Editor](#43-paste-into-the-apps-script-editor)
  - [4.4 Set Script Properties](#44-set-script-properties)
  - [4.5 Ensure Manifest / OAuth Scopes](#45-ensure-manifest--oauth-scopes)
  - [4.6 Run `initialSetup`](#46-run-initialsetup)
  - [4.7 Deploy the `/exec` Web App](#47-deploy-the-exec-web-app)
  - [4.8 Update Rule (Very Important)](#48-update-rule-very-important)
- [5. Google Sign-In Setup (OAuth) `[Both]`](#5-google-sign-in-setup-oauth-both)
  - [5.1 Create/Select a Google Cloud Project](#51-createselect-a-google-cloud-project)
  - [5.2 Configure the OAuth Consent Screen](#52-configure-the-oauth-consent-screen)
  - [5.3 Create an OAuth Client ID (Web Application)](#53-create-an-oauth-client-id-web-application)
  - [5.4 Verify Origins](#54-verify-origins)
- [6. Configure Values (Single Source of Truth) `[Both]`](#6-configure-values-single-source-of-truth-both)
- [7. Deploy Frontend `[Mode A]`](#7-deploy-frontend-mode-a)
  - [7.1 Cloudflare Pages](#71-cloudflare-pages)
    - [7.1.1 Option A: Dashboard (easiest for handover)](#711-option-a-dashboard-easiest-for-handover)
    - [7.1.2 Cloudflare SPA Fallback](#712-cloudflare-spa-fallback)
    - [7.1.3 Cloudflare Notes](#713-cloudflare-notes)
  - [7.2 Vercel](#72-vercel)
    - [7.2.1 Option A: Dashboard](#721-option-a-dashboard)
    - [7.2.2 Vercel SPA Fallback](#722-vercel-spa-fallback)
    - [7.2.3 Vercel Notes](#723-vercel-notes)
  - [7.3 Netlify](#73-netlify)
    - [7.3.1 Option A: Dashboard](#731-option-a-dashboard)
    - [7.3.2 Netlify SPA Fallback](#732-netlify-spa-fallback)
    - [7.3.3 Netlify Notes](#733-netlify-notes)
- [8. First Sign-In, Bootstrap Admin, and Webhook Connect `[Both]`](#8-first-sign-in-bootstrap-admin-and-webhook-connect-both)
  - [8.1 Make Sure the Frontend Knows the Webhook URL](#81-make-sure-the-frontend-knows-the-webhook-url)
  - [8.2 Test Connection](#82-test-connection)
  - [8.3 Set Bootstrap Super Admin](#83-set-bootstrap-super-admin)
  - [8.4 First Sign-In (Handover Example)](#84-first-sign-in-handover-example)
  - [8.5 If Sign-In Fails](#85-if-sign-in-fails)
- [9. Build, Test, and Validation `[Both]`](#9-build-test-and-validation-both)
  - [9.1 CI](#91-ci)
- [10. Post-Go-Live Hardening `[Both]`](#10-post-go-live-hardening-both)
- [11. Operations & Maintenance `[Both]`](#11-operations--maintenance-both)
  - [11.1 Deploy Frontend Changes](#111-deploy-frontend-changes)
  - [11.2 Deploy Apps Script Changes](#112-deploy-apps-script-changes)
  - [11.3 Runtime Configuration Changes](#113-runtime-configuration-changes)
  - [11.4 Audit & Access](#114-audit--access)
- [12. Troubleshooting](#12-troubleshooting)
- [13. Key File Reference](#13-key-file-reference)

</details>


---

## 1. System Overview & Deployment Mode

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

### 1.2 Pick Deployment Mode

[↑ Back to TOC](#table-of-contents)

| Mode | Use when | You need | Skip |
|---|---|---|---|
| **Mode A (recommended)** | Normal production handover | Static frontend hosting + Google Sheet + Apps Script + Google OAuth | Express-only env vars (`PORT`, `NODE_ENV`, `RANS_DEV_AUTH`, server `SENTRY_DSN`/PostHog server unless you run Express) |
| **Mode B** | You run your own Node server | Node host + Express env + Google OAuth | Apps Script deploy steps; you still may use Sheet/Webhook separately, but this doc's main path is Mode A |

**Main path below is Mode A.** Mode B notes are marked `[Mode B]`.

**Outputs you now have:** chosen mode (A or B).

---

## 2. Before You Start (Access, Prereqs, Checklist)

[↑ Back to TOC](#table-of-contents)

Before starting, make sure you have access to the source repository, the Google account that will own the Apps Script and Spreadsheet, a Google Cloud project for OAuth, and the frontend hosting account. Keep the production webhook URL, Spreadsheet ID, and admin email ready because you will use them during setup.

### 2.1 Machine / Tooling

[↑ Back to TOC](#table-of-contents)

- **Node.js 22+** (recommended; CI uses Node 22).
- **npm**.
- **Git**.
- A modern browser for testing.

### 2.2 Google / Workspace Accounts

[↑ Back to TOC](#table-of-contents)

Because the target email is `bookings@rumahanaksurga.com` in the same **Google Workspace** environment:

- Make sure the `bookings@rumahanaksurga.com` account exists and is active in Google Workspace.
- Make sure the account can sign in to Google and is accessible by authorized personnel.
- Make sure you have access to **Google Cloud Console** in the organization’s related project.
- Make sure you have access to the **Google Sheets** and **Apps Script** used in production.

**Bootstrap admin vs Apps Script deployer (can be different):**

- `BOOTSTRAP_SUPERADMIN_EMAIL` is the Google/Workspace account that signs into `/buna` and becomes the first Super Admin. It must be able to complete Google Sign-In.
- The Apps Script deployer/owner is the account that deploys/runs the script (`Execute as: Me`) and authorizes Sheets/Gmail/Calendar access. It can be the same account or a different one.
- Same account is simplest. If different, give the deployer account access to the Spreadsheet/Apps Script project and document both owners clearly.

### 2.3 Frontend Hosting

[↑ Back to TOC](#table-of-contents)

Prepare one of:

- **Cloudflare Pages** account + project,
- **Vercel** account + project, or
- **Netlify** account + project.

### 2.4 Handover Checklist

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

- [ ] Git repo access granted (branch `main` / agreed production branch).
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

**Outputs you now have:** access confirmed, production domain, bootstrap admin email decided.

---

## 3. Get the Source Code & Local Smoke Test (Optional)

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

> `npm run dev` runs `tsx server.ts` (Express + Vite middleware + HMR). This is local verification only.

### 3.1 Important Folder Structure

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

**Outputs you now have:** local app running (optional), repo on your machine.

---

## 4. Backend Setup: Google Sheet + Apps Script `[Mode A]`

[↑ Back to TOC](#table-of-contents)

This is the recommended production backend.

### 4.1 Prepare the Spreadsheet

[↑ Back to TOC](#table-of-contents)

1. Create a new Google Spreadsheet in the organization Workspace account.
2. Give it a clear name, e.g. `RAnS Booking - Production`.
3. Note the Spreadsheet ID from the URL:
   `https://docs.google.com/spreadsheets/d/<SPREADSHEET_ID>/edit`

### 4.2 Generate `Code.gs`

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
>
> Not one-time, regenerate whenever `src/utils/gas/*.gs` changes (see §4.8). `npm run build` also runs `build:gas`, but without `SPREADSHEET_ID`/`ADMIN_EMAIL` set it falls back to defaults (`SPREADSHEET_ID` empty, `ADMIN_EMAIL` = `contactEmail` default in code). Use the explicit command when you need handover values injected.

### 4.3 Paste into the Apps Script Editor

[↑ Back to TOC](#table-of-contents)

1. In the Spreadsheet: **Extensions → Apps Script**.
2. Open `Code.gs` in the editor.
3. Delete old content, paste the newly generated `google-apps-script/Code.gs`.
4. **Save**.

### 4.4 Set Script Properties

[↑ Back to TOC](#table-of-contents)

In Apps Script: **Project Settings → Script properties**. Set values from the [§6 config matrix](#6-configure-values-single-source-of-truth-both) (single source of truth):

- `GOOGLE_OAUTH_CLIENT_ID` (required)
- `BOOTSTRAP_SUPERADMIN_EMAIL` (strongly recommended for handover)
- `LEGACY_KEY_AUTH_ENABLED=false` (after Google Sign-In validation)
- `ADMIN_KEY` / `ADMIN_VIEWER_KEY` only for temporary legacy migration

### 4.5 Ensure Manifest / OAuth Scopes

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

### 4.6 Run `initialSetup`

[↑ Back to TOC](#table-of-contents)

1. In the Apps Script editor, select the `initialSetup` function.
2. Click **Run**.
3. Review permissions → choose deployer account → Advanced → Allow.
4. `initialSetup` prepares core sheets: `Bookings`, `Settings`, `ActivityLogs`, `ErrorLogs`, `AdminUsers`, `Roles`, `RolePermissions`, `AdminSessions`, and automation triggers.

### 4.7 Deploy the `/exec` Web App

[↑ Back to TOC](#table-of-contents)

1. **Deploy → New deployment** (or Manage deployments for updates).
2. Type: **Web app**.
3. Description: `RAnS Booking API`.
4. Execute as: **Me**.
5. Who has access: **Anyone** (app access is still controlled by backend token/validation; public endpoints are limited).
6. Deploy and copy the `/exec` URL.

### 4.8 Update Rule (Very Important)

[↑ Back to TOC](#table-of-contents)

Every time `src/utils/gas/*.gs` changes:

```bash
# include SPREADSHEET_ID/ADMIN_EMAIL if you need non-default injected values
npm run build:gas
node --check < google-apps-script/Code.gs
```

Then in Apps Script:

1. Paste the new `Code.gs`.
2. Save.
3. **Deploy → Manage deployments → Edit → Version: New version → Deploy**.

> **Pasting alone does not update the existing `/exec` deployment.**

---

**Outputs you now have:** Spreadsheet ID, Apps Script `/exec` Web App URL, Script Properties set.

---

## 5. Google Sign-In Setup (OAuth) `[Both]`

[↑ Back to TOC](#table-of-contents)

This section is required for Google Sign-In at `/buna` to work.

### 5.1 Create/Select a Google Cloud Project

[↑ Back to TOC](#table-of-contents)

1. Open [Google Cloud Console](https://console.cloud.google.com/).
2. Select an organization project or create a new one, e.g. `rans-booking-prod`.
3. Billing is not required for basic OAuth, but the project must be managed properly.

### 5.2 Configure the OAuth Consent Screen

[↑ Back to TOC](#table-of-contents)

1. Open **APIs & Services → OAuth consent screen**.
2. Choose type:
   - **Internal** if only Google Workspace accounts in `rumahanaksurga.com` should be allowed to sign in (safest for internal admin).
   - **External** only if accounts outside Workspace are needed (usually not needed for this admin panel).
3. Fill in App name, user support email, developer contact.
4. Save.

> **Recommendation for this case:** `Internal`, because admins are Workspace accounts.

### 5.3 Create an OAuth Client ID (Web Application)

[↑ Back to TOC](#table-of-contents)

An OAuth Client ID identifies this web app to Google Sign-In. The frontend uses it to show the Google login button, and the backend checks that sign-in tokens were issued for this same client.

1. Open **APIs & Services → Credentials**.
2. Click **Create Credentials → OAuth client ID**.
3. Application type: **Web application**.
4. Name: `RAnS Booking Admin`.
5. Add **Authorized JavaScript origins** (no trailing slash "/" & no path):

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

### 5.4 Verify Origins

[↑ Back to TOC](#table-of-contents)

If you see origin-not-allowed errors / credentials not showing:

- Make sure the origin is **exactly the same** (scheme + domain + port).
- `http://localhost:3000` and `http://127.0.0.1:3000` are different.
- Add all production/staging origins you use.

---

**Outputs you now have:** OAuth Web Client ID (`...apps.googleusercontent.com`), correct JS origins.

---

## 6. Configure Values (Single Source of Truth) `[Both]`

[↑ Back to TOC](#table-of-contents)

Use this table as the only place to look up “what is it / where to get it / where to set it”. No value is intentionally repeated elsewhere.

| Variable / Property | Mode | Required? | Where to find | Where to set | Effective when |
|---|---|---:|---|---|---|
| `VITE_GOOGLE_CLIENT_ID` | Both | **Yes** | Google Cloud Console → APIs & Services → Credentials → OAuth 2.0 Web Client ID | Frontend build env (`.env`, Cloudflare/Vercel/Netlify env) | After rebuild/redeploy |
| `GOOGLE_OAUTH_CLIENT_ID` | A: Script Properties; B: server env | **Yes** | Same value as `VITE_GOOGLE_CLIENT_ID` | Mode A: Apps Script → Project Settings → Script properties. Mode B: Express/server env | A: immediately. B: after server restart |
| `BOOTSTRAP_SUPERADMIN_EMAIL` | Both | Recommended | Workspace admin mailbox you control (handover: `bookings@rumahanaksurga.com`) | Mode A: Apps Script Script properties. Mode B: Express/server env | Next bootstrap/auth check |
| `VITE_WEBHOOK_URL` | A | Recommended | Apps Script → Deploy → Manage deployments → Web app URL ending `/exec` | Frontend build env, or runtime in `/buna` → Pengaturan Koneksi Google Apps Script | Build-time value: rebuild/redeploy. Runtime UI: immediately |
| `SPREADSHEET_ID` | A (build-time) | Optional | Google Sheets URL `.../d/<SPREADSHEET_ID>/edit` | Local shell env when running `npm run build:gas` (injects into `Code.gs`) | When generating `Code.gs` |
| `ADMIN_EMAIL` | A (build-time) | Recommended | Operational admin mailbox | Local shell env when running `npm run build:gas` | When generating `Code.gs` |
| `LEGACY_KEY_AUTH_ENABLED` | A/B migration | Optional | Set manually | Apps Script Script properties / Express env | A: immediate. B: restart |
| `ADMIN_KEY` | Migration only | No | Existing Script property or generate random secret | Apps Script Script properties / Express env | Immediate / restart |
| `ADMIN_VIEWER_KEY` | Migration only | No | Existing Script property or generate random secret | Apps Script Script properties / Express env | Immediate / restart |
| `RANS_DEV_AUTH` | B local dev only | No | Manual | Local `.env` only | Dev server restart |
| `PORT` / `NODE_ENV` | B | Optional | Hosting/runtime config | Express/server env | Restart |
| `VITE_POSTHOG_KEY` / `VITE_POSTHOG_HOST` | Both (optional) | No | PostHog project settings | Frontend build env | Rebuild/redeploy |
| `VITE_SENTRY_DSN` | Both (optional) | No | Sentry project settings → Client Keys (DSN) | Frontend build env | Rebuild/redeploy |
| `SENTRY_DSN` | B (optional) | No | Sentry project settings → Client Keys (DSN) | Express/server env | Restart |
| `POSTHOG_PROJECT_TOKEN` / `POSTHOG_HOST` | B (optional) | No | PostHog project settings | Express/server env | Restart |
| `POSTHOG_API_KEY` / `POSTHOG_PROJECT_ID` | Both (optional) | No | PostHog personal/project API key + project ID | CI/build env only (secret) | Next build |

> **Warning:** Do not put secrets in `VITE_*`. `VITE_GOOGLE_CLIENT_ID` is public (client ID), but never put a client secret/private key in the frontend.

**Outputs you now have:** every required value has a known source and destination.

---

## 7. Deploy Frontend `[Mode A]`

[↑ Back to TOC](#table-of-contents)

The frontend is a Vite [SPA](./GLOSSARY.md#spa-single-page-app). All routes (`/buna/`, deep links) must fall back to `index.html`.

### 7.1 Cloudflare Pages

[↑ Back to TOC](#table-of-contents)

#### 7.1.1 Option A: Dashboard (easiest for handover)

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

#### 7.1.2 Cloudflare SPA Fallback

[↑ Back to TOC](#table-of-contents)

This repo already includes `public/_redirects`:

```text
/*    /index.html   200
```

This file is copied into `dist/` during build and used by Cloudflare Pages for SPA fallback.

#### 7.1.3 Cloudflare Notes

[↑ Back to TOC](#table-of-contents)

- After changing `VITE_*`, do a **redeploy**.
- Add the Cloudflare Pages/custom domain to **Authorized JavaScript origins** in Google OAuth.
- If using a custom domain, make sure HTTPS is active.

### 7.2 Vercel

[↑ Back to TOC](#table-of-contents)

#### 7.2.1 Option A: Dashboard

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

#### 7.2.2 Vercel SPA Fallback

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

#### 7.2.3 Vercel Notes

[↑ Back to TOC](#table-of-contents)

- Set env vars in Project Settings → Environment Variables.
- Redeploy after env var changes.
- Add the Vercel/custom domain to Google OAuth Authorized JavaScript origins.

### 7.3 Netlify

[↑ Back to TOC](#table-of-contents)

#### 7.3.1 Option A: Dashboard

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

#### 7.3.2 Netlify SPA Fallback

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

#### 7.3.3 Netlify Notes

[↑ Back to TOC](#table-of-contents)

- After changing `VITE_*`, trigger a **new deploy**.
- Add the Netlify/custom domain to **Authorized JavaScript origins** in Google OAuth.
- If using a custom domain, ensure HTTPS is enabled and the domain is listed in OAuth origins.

---

**Outputs you now have:** live frontend URL, SPA fallback active, frontend env vars set.

---

## 8. First Sign-In, Bootstrap Admin, and Webhook Connect `[Both]`

[↑ Back to TOC](#table-of-contents)

### 8.1 Make Sure the Frontend Knows the Webhook URL

[↑ Back to TOC](#table-of-contents)

Two options:

1. **Build-time (recommended):** set `VITE_WEBHOOK_URL` then deploy.
2. **Runtime via UI:** open `/buna` → "Pengaturan Koneksi Google Apps Script" panel → paste `/exec` URL → Save & Test Connection.

### 8.2 Test Connection

[↑ Back to TOC](#table-of-contents)

In `/buna`:

1. Paste the `/exec` webhook URL.
2. Click **Simpan & Uji Koneksi** / **Test Ping**.
3. Confirm success and backend version (if shown).

### 8.3 Set Bootstrap Super Admin

[↑ Back to TOC](#table-of-contents)

Handover target: `bookings@rumahanaksurga.com` (same Google Workspace domain).

**Two bootstrap paths (align the one you use):**

1. **Mode A (Apps Script / production webhook):** Script Property `BOOTSTRAP_SUPERADMIN_EMAIL`. Code default: `ransbookingsystem@gmail.com`.
2. **Mode B (Express/self-hosted):** env var `BOOTSTRAP_SUPERADMIN_EMAIL`. Same default.

Set values per [§6 config matrix](#6-configure-values-single-source-of-truth-both). Minimum for Mode A:

| Property | Example value |
|---|---|
| `BOOTSTRAP_SUPERADMIN_EMAIL` | `bookings@rumahanaksurga.com` |
| `GOOGLE_OAUTH_CLIENT_ID` | `<CLIENT_ID>.apps.googleusercontent.com` |
| `LEGACY_KEY_AUTH_ENABLED` | `false` *(after Google Sign-In validation)* |

> **Effect:** When `initialSetup()` or the admin auth flow runs, the backend ensures the bootstrap Super Admin account exists/is active idempotently. This email cannot be “claimed” just by typing it; the verified Google token must match.

**Mode B env example:**

```env
BOOTSTRAP_SUPERADMIN_EMAIL=bookings@rumahanaksurga.com
GOOGLE_OAUTH_CLIENT_ID=your-client-id.apps.googleusercontent.com
```

**Optional (new deployments only): change source defaults** — edit `src/data/rbac.ts`, `src/data/defaultConfig.ts`, and `src/utils/gas/00-header-and-constants.gs` / `15-auth-rbac.gs` (see `src/utils/gas/00-header-and-constants.gs` / `15-auth-rbac.gs`), then:

```bash
npm run build:gas
node --check < google-apps-script/Code.gs
npm run lint
npm test
```

> Do not edit `google-apps-script/Code.gs` manually.

**Bootstrap security notes:**
- The bootstrap Super Admin **cannot be deleted/demoted/suspended** if it is the last active Super Admin.
- Use an organization-controlled Workspace account (not a personal account).
- Enable 2FA/MFA in Google Workspace for admin accounts.

### 8.4 First Sign-In (Handover Example)

[↑ Back to TOC](#table-of-contents)

Use the **`bookings@rumahanaksurga.com`** account (or the bootstrap email you set in `BOOTSTRAP_SUPERADMIN_EMAIL`).

1. Open `https://<production-domain>/buna`.
2. Click **Continue with Google**.
3. Sign in with `bookings@rumahanaksurga.com`.
4. If bootstrap is configured correctly, the account will be provisioned/recognized as **Super Admin**.
5. Verify admin tabs appear, including **Access & Roles**.

### 8.5 If Sign-In Fails

[↑ Back to TOC](#table-of-contents)

Check in order:

1. `VITE_GOOGLE_CLIENT_ID` in the frontend build is correct.
2. `GOOGLE_OAUTH_CLIENT_ID` in Apps Script → Project Settings → Script properties is correct and matches.
3. The domain origin is in Authorized JavaScript origins.
4. `BOOTSTRAP_SUPERADMIN_EMAIL` = `bookings@rumahanaksurga.com`.
5. Apps Script has been deployed as a **New version**.
6. The Google account used is actually `bookings@rumahanaksurga.com` and active in Workspace.
7. Check Activity Logs / Apps Script execution logs if access is denied.

---

**Outputs you now have:** webhook connected, bootstrap Super Admin can sign in to `/buna`.

---

## 9. Build, Test, and Validation `[Both]`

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

**Outputs you now have:** lint/tests/build pass; Code.gs in sync if changed.

---

## 10. Post-Go-Live Hardening `[Both]`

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

**Outputs you now have:** legacy bridge off, admins provisioned by role, backup/MFA/handover notes done.

---

## 11. Operations & Maintenance `[Both]`

[↑ Back to TOC](#table-of-contents)

### 11.1 Deploy Frontend Changes

[↑ Back to TOC](#table-of-contents)

```bash
npm run lint
npm test
npm run build
```

Deploy `dist/` according to platform (Cloudflare/Vercel/Netlify will build automatically if Git integration is active).

### 11.2 Deploy Apps Script Changes

[↑ Back to TOC](#table-of-contents)

```bash
npm run build:gas
node --check < google-apps-script/Code.gs
```

Paste into Apps Script → Save → **Deploy New version**.

### 11.3 Runtime Configuration Changes

[↑ Back to TOC](#table-of-contents)

Use `/buna` → **System Configuration**. A save is only considered successful when the backend confirms the read-back.

### 11.4 Audit & Access

[↑ Back to TOC](#table-of-contents)

- Use **Activity Logs** for audit.
- Use **Access & Roles** for users/roles/sessions.
- Users can edit their own profile (Display Name, Username) from **Admin Accounts**; sensitive changes still require permissions.

---

---

## 12. Troubleshooting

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

---

## 13. Key File Reference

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
