# Installation & Handover Guide — RAnS Booking

> **Fresh install:** for the complete clean-clone setup including Google Cloud OAuth, Apps Script authorization, Cloudflare Worker gateway, Pages Functions, secrets, and remote AI/MCP client connection, follow [Fresh Installation Guide](./FRESH_INSTALL.md). This document retains the shorter handover walkthrough.

> **Goal:** deploy RAnS Booking to production (static frontend + Google Sheet + Apps Script) and sign in as Super Admin at `/buna`.

---

## Table of Contents

<details>
<summary>Show / hide</summary>

- [1. What You Are Deploying](#1-what-you-are-deploying)
- [2. Before You Start](#2-before-you-start)
- [3. Step 1 — Get the Code](#3-step-1-get-the-code)
- [4. Step 2 — Set Your Super Admin Email (Important)](#4-step-2-set-your-super-admin-email-important)
- [5. Step 3 — Create Google Sheet + Apps Script Backend](#5-step-3-create-google-sheet-apps-script-backend)
- [6. Step 4 — Set Up Google Sign-In (OAuth)](#6-step-4-set-up-google-sign-in-oauth)
- [7. Step 5 — Deploy the Frontend](#7-step-5-deploy-the-frontend)
- [8. Step 6 — Connect Webhook and First Login](#8-step-6-connect-webhook-and-first-login)
- [9. After Go-Live (Must Do)](#9-after-go-live-must-do)
- [10. When You Update Code Later](#10-when-you-update-code-later)
- [11. Troubleshooting](#11-troubleshooting)
- [12. Key Files](#12-key-files)

</details>

---

## 1. What You Are Deploying

[↑ Back to TOC](#table-of-contents)

| Part | What it is |
|---|---|
| Public page | `/` — visitor reservation form |
| Admin page | `/buna/` — admin dashboard (Google Sign-In) |
| Frontend | React + Vite static app (Cloudflare Pages / Vercel / Netlify) |
| Gateway | Cloudflare Worker REST + remote MCP |
| Backend | Google Apps Script Web App (`/exec`) |
| Database | Google Sheets (created/managed by Apps Script) |

**Production flow:** browser -> Cloudflare Pages Functions -> Cloudflare Worker -> Apps Script `/exec` -> Google Sheets. AI clients connect to Worker `/mcp`. Apps Script remains the source of truth.

| Approach | Frontend host | Backend | Database | Persists across restart | Admin auth | Google Sheets involved |
| --- | --- | --- | --- | --- | --- | --- |
| **Cloudflare production** (recommended) | Static `dist/` on Cloudflare Pages + Pages Functions | Worker REST gateway -> Apps Script Web App (`/exec`) | Google Sheets | Yes | Google Sign-In + Apps Script session (RBAC) | Yes |
| **Self-hosted Express** | Node serves SPA (`npm start`) | Express 5 (`server.ts`, `/api/*`) | In-memory (`server/state.ts`, empty on boot) | No | Google Sign-In when configured; dev-only legacy key bridge when explicitly enabled | No |
| **Browser-local fallback** | Static/local browser | None (client-only) | Browser `localStorage` | Browser/profile only | Local demo identity only | No |

**Caveats (short):** Apps Script POST uses `text/plain` JSON body (avoids CORS preflight) and has Google quota/latency limits. For high QPS, uploads, WebSockets, or durable SQL, move to a real DB behind the same `/api/*` contract (e.g. SQLite/Supabase).

**Outputs you now have:** clear deployment target.

---

## 2. Before You Start

[↑ Back to TOC](#table-of-contents)

Prepare these:

- Node.js 22+ and npm installed.
- Git access to this repo.
- A Google/Workspace account to own the Spreadsheet + Apps Script (deployer).
- A Google/Workspace account for the first Super Admin (can be same account).
- Google Cloud access (to create OAuth Client ID).
- Frontend hosting account: Cloudflare Pages, Vercel, or Netlify.

**Outputs you now have:** access ready.

---

## 3. Step 1 — Get the Code

[↑ Back to TOC](#table-of-contents)

```bash
git clone <REPO_URL>
cd Rans-Booking
npm install
cp .env.example .env
```

Optional local check:

```bash
npm run dev
```

- Public: `http://localhost:3000/`
- Admin: `http://localhost:3000/buna/`

> [!WARNING]
> `npm run dev` starts the Express/Vite dev server; it does **not** force local-only data. The frontend picks a backend at runtime: configured webhook (`VITE_WEBHOOK_URL` / stored `googleSheetWebhookUrl`) → local Express API (`/api/health`) → browser-local fallback. If your `.env` points to a real `/exec` URL, local actions can read/write the real Google Sheet.

**Isolated sandbox before dev:**

```bash
# .env: keep VITE_WEBHOOK_URL blank for local sandbox
VITE_WEBHOOK_URL=
```

Then restart `npm run dev`, and clear `/buna` webhook setting / browser `localStorage` key `rans-config` if it contains a production webhook. Use a separate staging Apps Script deployment + test Sheet for safe webhook E2E. See Data modes in root `README.md` (section 5) and [Architecture](./ARCHITECTURE.md#3-runtime-topology-frontend-modes-and-gateway).

**Outputs you now have:** project runs locally.

---

## 4. Step 2 — Set Your Super Admin Email (Important)

[↑ Back to TOC](#table-of-contents)

Default Super Admin email in code is `ransbookingsystem@gmail.com`. For a fresh install, change it to **your own Google/Workspace email**.

### Option A (recommended): set Script Property later (no code edit)

You will set `BOOTSTRAP_SUPERADMIN_EMAIL` in Apps Script Script Properties (Step 5.4). This is best for handover because no code rebuild is needed.

> [!TIP]
> Prefer Option A for handover: setting `BOOTSTRAP_SUPERADMIN_EMAIL` as Script Property avoids source edits and frontend rebuild.

### Option B: edit source files (fresh install)

Open these files and replace the email:

1. **`src/data/rbac.ts`** (line 117)
   - Find:
     ```ts
     export const BOOTSTRAP_SUPERADMIN_EMAIL = 'ransbookingsystem@gmail.com';
     ```
   - Change to:
     ```ts
     export const BOOTSTRAP_SUPERADMIN_EMAIL = 'you@yourdomain.com';
     ```

2. **`src/utils/gas/15-auth-rbac.gs`** (line 3)
   - Find:
     ```gs
     var BOOTSTRAP_SUPERADMIN_DEFAULT_EMAIL = "ransbookingsystem@gmail.com";
     ```
   - Change to:
     ```gs
     var BOOTSTRAP_SUPERADMIN_DEFAULT_EMAIL = "you@yourdomain.com";
     ```

3. **`src/data/defaultConfig.ts`** (line 30, optional but recommended — contact/admin mailbox default)
   - Find:
     ```ts
     contactEmail: 'ransbookingsystem@gmail.com',
     ```
   - Change to:
     ```ts
     contactEmail: 'you@yourdomain.com',
     ```

After code edits, regenerate Apps Script output:

```bash
npm run build:gas
node --check < google-apps-script/Code.gs
npm run lint
npm test
```

> Do **not** edit `google-apps-script/Code.gs` manually. It is generated.

**Rule (real system guard):** Super Admin cannot be demoted/suspended/deleted when it is the **last active Super Admin**. So after first login, add another trusted Super Admin in Access & Roles. Do not leave zero active Super Admin accounts you control.

**Outputs you now have:** your own Super Admin email configured.

---

## 5. Step 3 — Create Google Sheet + Apps Script Backend

[↑ Back to TOC](#table-of-contents)

### 5.1 Create Spreadsheet

1. Create a new Google Spreadsheet (example name: `RAnS Booking - Production`).
2. Copy Spreadsheet ID from URL:
   `https://docs.google.com/spreadsheets/d/<SPREADSHEET_ID>/edit`

### 5.2 Generate `Code.gs`

```bash
SPREADSHEET_ID="<SPREADSHEET_ID>" ADMIN_EMAIL="you@yourdomain.com" npm run build:gas
node --check < google-apps-script/Code.gs
```

### 5.3 Paste into Apps Script

1. In Spreadsheet: **Extensions → Apps Script**.
2. Open `Code.gs`, delete old content, paste `google-apps-script/Code.gs`.
3. Save.

### 5.4 Set Script Properties

Apps Script → **Project Settings → Script properties**:

| Property | Value | Where to get it |
|---|---|---|
| `GOOGLE_OAUTH_CLIENT_ID` | your OAuth Web Client ID (`...apps.googleusercontent.com`) | Google Cloud Console → **APIs & Services → Credentials** → your **OAuth 2.0 Client ID (Web application)** → copy **Client ID** (see Step 6.1) |
| `BOOTSTRAP_SUPERADMIN_EMAIL` | your Super Admin email (`you@yourdomain.com`) | The Google/Workspace email you control (same one you will use to sign in) |
| `RANS_BOOKING_WEBHOOK_SECRET` | generated high-entropy secret | Must exactly match the Worker secret `RANS_BOOKING_WEBHOOK_SECRET`. |
| `LEGACY_KEY_AUTH_ENABLED` | `false` | Keep disabled for normal production use. |

> **Override rule:** if `BOOTSTRAP_SUPERADMIN_EMAIL` Script Property is set, Apps Script uses it first and ignores the hardcoded default in `src/utils/gas/15-auth-rbac.gs`. If empty, it falls back to that hardcoded default. (Same idea for local/server env: env value overrides `src/data/rbac.ts` default.)

### 5.5 Check manifest scopes

Apps Script → **Project Settings → Show "appsscript.json" manifest file in editor**. Ensure scopes include:

```json
{
  "timeZone": "Asia/Jakarta",
  "dependencies": {},
  "exceptionLogging": "STACKDRIVER",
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
```

### 5.6 Run `initialSetup`

1. Apps Script editor → select function `initialSetup` → **Run**.
2. Approve permissions (Advanced → Allow).
3. This creates sheets: `Bookings`, `Settings`, `ActivityLogs`, `ErrorLogs`, `AdminUsers`, `Roles`, `RolePermissions`, `AdminSessions`.

### 5.7 Deploy Web App (`/exec`)

1. **Deploy → New deployment**.
2. Type: **Web app**.
3. Execute as: **Me**.
4. Who has access: **Anyone**.
5. Deploy and copy the Web App URL ending with `/exec`.

> [!TIP]
> After code changes, paste new `Code.gs`, then **Deploy → Manage deployments → Edit → New version → Deploy**. Pasting code alone does not update existing `/exec`. Use `ping_test` version to confirm the live deployment.

**Outputs you now have:** Spreadsheet ID, `/exec` webhook URL, Script Properties set.

---

## 6. Step 4 — Set Up Google Sign-In (OAuth)

[↑ Back to TOC](#table-of-contents)

### 6.1 Create OAuth Client ID

1. Open [Google Cloud Console](https://console.cloud.google.com/).
2. Select/create project.
3. **APIs & Services → OAuth consent screen**.
   - Use **Internal** for Workspace-only admin users (recommended).
4. **APIs & Services → Credentials → Create Credentials → OAuth client ID**.
5. Type: **Web application**.
6. Add **Authorized JavaScript origins** (no trailing slash/path):

| Environment | Origin |
|---|---|
| Local dev | `http://localhost:3000` |
| Production domain | `https://your-domain.example` |
| Cloudflare Pages | `https://<project>.pages.dev` |
| Vercel | `https://<project>.vercel.app` |
| Netlify | `https://<project>.netlify.app` |

7. Copy the **Client ID** (`...apps.googleusercontent.com`).

Use the same Client ID in:
- frontend env `VITE_GOOGLE_CLIENT_ID`
- Apps Script Script Property `GOOGLE_OAUTH_CLIENT_ID`

> No Client Secret needed.

**Outputs you now have:** OAuth Client ID and correct origins.

---

## 7. Step 5 — Deploy the Frontend

[↑ Back to TOC](#table-of-contents)

Build settings (all hosts):

- Build command: `npm run build`
- Output directory: `dist`

Frontend env vars:

```text
VITE_GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com
VITE_WEBHOOK_URL=https://script.google.com/macros/s/.../exec
```

### Cloudflare Pages

1. Workers & Pages → Create → Pages → Connect to Git.
2. Set build command/output as above.
3. Add env vars.
4. Deploy.

SPA fallback already included: `public/_redirects`

```text
/*    /index.html   200
```

### Vercel

1. Import Git repo.
2. Framework: Vite, build/output as above.
3. Add env vars.
4. Add `vercel.json` for SPA fallback:

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

### Netlify

1. Import Git repo.
2. Build/output as above.
3. Add env vars.
4. SPA fallback already works via `public/_redirects` (or add `netlify.toml`).

> [!TIP]
> After changing `VITE_*`, rebuild/redeploy. `VITE_*` values are baked into the frontend bundle.

Also set Pages runtime variable `RANS_BOOKING_GATEWAY_ORIGIN=https://<worker-host>` so Pages Functions can proxy `/api/*` to the Worker. Configure Worker vars and secrets separately. See [Fresh Installation](./FRESH_INSTALL.md) and [Environment Variables](./ENVIRONMENT_VARIABLES.md).

**Outputs you now have:** live frontend URL.

---

## 8. Step 6 — Connect Webhook and First Login

[↑ Back to TOC](#table-of-contents)

1. Open `https://<your-domain>/buna`.
2. In webhook settings, paste `/exec` URL → **Simpan & Uji Koneksi** (if not set by `VITE_WEBHOOK_URL`).
3. Click **Continue with Google**.
4. Sign in with the same email as `BOOTSTRAP_SUPERADMIN_EMAIL`.
5. Confirm you can open **Access & Roles**.
6. Add another admin user (least privilege). Keep at least 2 active Super Admins for recovery.

If sign-in fails, check:
- `VITE_GOOGLE_CLIENT_ID` matches `GOOGLE_OAUTH_CLIENT_ID`
- domain is in Google OAuth Authorized JavaScript origins
- `BOOTSTRAP_SUPERADMIN_EMAIL` is correct
- Apps Script deployed as New version
- you signed in with the correct Google account

**Outputs you now have:** working admin login.

> [!TIP]
> If sign-in works but data does not load, check webhook URL ends with `/exec` and the deployment was published as **New version**.

---

## 9. After Go-Live (Must Do)

[↑ Back to TOC](#table-of-contents)

- Keep `LEGACY_KEY_AUTH_ENABLED` unset or explicitly `false`. If it was enabled on an older installation, set it to `false` before normal production use.
- Enable MFA/2FA for admin Google accounts.
- Do not share Super Admin account.
- Add admins by role in **Access & Roles**.
- After deploying the SHA-256 session registry migration, expect all existing Apps Script admin sessions to be revoked once; administrators must sign in again. Existing spreadsheet backups/version history may still contain historical raw tokens and must be protected under the data-retention policy.
- Back up Spreadsheet periodically.
- Record: production URL, `/exec` URL, Spreadsheet ID, OAuth Client ID, deployer owner.

---

## 10. When You Update Code Later

[↑ Back to TOC](#table-of-contents)

### Frontend change

```bash
npm run lint
npm test
npm run build
```

Deploy `dist/` (or let hosting auto-build).

### Apps Script change

```bash
npm run build:gas
node --check < google-apps-script/Code.gs
```

Paste new `Code.gs` to Apps Script → Save → **Deploy New version**.

---

## 11. Troubleshooting

[↑ Back to TOC](#table-of-contents)

| Problem | Fix |
|---|---|
| Google login says Client ID missing | Set `VITE_GOOGLE_CLIENT_ID`, rebuild/redeploy frontend |
| Login success but access denied | Check `BOOTSTRAP_SUPERADMIN_EMAIL`, user status/provisioning in Access & Roles |
| `origin_mismatch` | Add exact frontend origin in Google Cloud OAuth |
| `/buna` 404 on refresh | Enable SPA fallback (`_redirects` / `vercel.json`) |
| New Apps Script feature not working | Paste latest `Code.gs` and deploy **New version** |
| Data not syncing | Check webhook URL, Test Ping, verified save |
| `UrlFetchApp.fetch` permission error | Add `script.external_request` scope, reauthorize, deploy New version |

---

## 12. Key Files

[↑ Back to TOC](#table-of-contents)

| File | Purpose |
|---|---|
| `src/data/rbac.ts` | Frontend/bootstrap Super Admin default (`BOOTSTRAP_SUPERADMIN_EMAIL`, line 117) |
| `src/utils/gas/15-auth-rbac.gs` | Apps Script bootstrap default (line 3) |
| `src/data/defaultConfig.ts` | Default contact/admin email (line 30) |
| `src/utils/gas/*.gs` | Apps Script source (edit here) |
| `google-apps-script/Code.gs` | Generated Apps Script (do not edit manually) |
| `scripts/build-apps-script.ts` | Generates `Code.gs` |
| `.env.example` | Env template |
| `public/_redirects` | SPA fallback |
| `docs/AUTHENTICATION.md` | Auth/RBAC details |
| `docs/API.md` | API details |
