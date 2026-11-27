# Installation & Handover Guide — Rans Booking

This document is a developer handover guide for **Rans Booking**: how to set up, run, deploy, operate, and maintain the application after source-code transfer.

> Source-of-truth hierarchy: code/config/scripts in the repository, then operational docs. If docs and implementation diverge, follow the implementation and update docs.

---

## TOC (Table of Contents)

1. [System overview](#1-system-overview)
2. [Prerequisites](#2-prerequisites)
3. [Getting the code and installing dependencies](#3-getting-the-code-and-installing-dependencies)
4. [Project structure (handover-relevant)](#4-project-structure-handover-relevant)
5. [Initial installation: variables & where to configure them](#5-initial-installation-variables--where-to-configure-them)
6. [Local development](#6-local-development)
7. [Build, test, and validation](#7-build-test-and-validation)
8. [Deployment options](#8-deployment-options)
9. [Configuration & data management](#9-configuration--data-management)
10. [Maintenance procedures](#10-maintenance-procedures)
11. [Troubleshooting (developer/operator)](#11-troubleshooting-developeroperator)
12. [Handover checklist](#12-handover-checklist)

---

## 1. System overview

Rans Booking is a React + Vite single-page application for Rumah Anak Surga (RAnS) Semarang with:
- **Public booking flow** at `/`
- **Admin portal** at `/buna/`

Runtime data modes are resolved automatically (no build-time flag):
1. **Webhook mode** (preferred): Google Apps Script web app + Google Sheets (durable backend), Gmail/Calendar side effects
2. **API mode**: local/self-hosted Express backend (`server.ts`) when no webhook URL is configured and `/api/health` responds
3. **Local mode**: browser-only storage (fallback/demo)

Key references:
- `README.md` — operations/deployment/config/troubleshooting
- `docs/AUTHENTICATION.md` — Google Sign-In, RBAC, bootstrap, audit, migration, security
- `docs/ARCHITECTURE.md` — architecture, contracts, invariants
- `docs/DIAGRAM.md` — flows/journeys
- `docs/DESIGN.md` — UI/design rules
- `AGENTS.md` — repo conventions/gotchas

---

## 2. Prerequisites

### Local development machine
- **Node.js**: 22+ recommended (required for CI/test glob behavior and zstd precompression fallback behavior consistency)
- **npm**: comes with Node (repo uses npm scripts; CI uses `npm ci`)
- **Git**

### Google backend (recommended production)
- Google account with access to:
  - Google Sheets
  - Google Apps Script
  - Gmail (sending transactional emails)
  - Google Calendar (event creation on approval, if enabled/used)

### Optional
- Static hosting/CDN for frontend (`dist/`) that supports SPA fallback routing
- Node hosting environment if running `server.ts` in production (note: in-memory, non-durable)

---

## 3. Getting the code and installing dependencies

```bash
# from repository root
npm install
```

For CI/reproducible installs:
```bash
npm ci
```

---

## 4. Project structure (handover-relevant)

```text
.
├─ index.html                    # SPA entry
├─ src/                          # React app (public + admin UI, hooks, data, utils)
│  ├─ App.tsx                    # composition shell
│  ├─ hooks/useRansApp.ts        # root state assembler
│  ├─ hooks/rans/*               # runtime/data/actions modules
│  ├─ components/wizard/*        # public booking flow
│  ├─ components/admin/*         # admin dashboard/modules
│  ├─ data/*                     # defaults, slot/capacity engine, domain helpers
│  ├─ i18n/*                     # translations
│  └─ utils/gas/*.gs             # CANONICAL Google Apps Script source modules
├─ server.ts                     # thin Express entrypoint (dev middleware/prod static)
├─ server/*                      # local API state/auth/validation/routes
├─ scripts/
│  ├─ build-apps-script.ts       # concatenates/renders GAS modules -> Code.gs
│  └─ compress-dist.ts           # precompress dist assets (.br/.zst/.gz)
├─ google-apps-script/Code.gs    # GENERATED deployable Apps Script output (do not hand-edit)
├─ tests/*.test.ts               # Node test suites
└─ docs/                         # architecture/design/diagrams/guides
```

**Important:** `src/data/mockDatabase.ts` is a backward-compatible barrel; implementation is split across `src/data/*.ts`.

---

## 5. Initial installation: variables & where to configure them

This section is the **first-install checklist** for making a new deployment use the correct organization, contact, URL, and secret values. Use it before the first real build/deploy.

### 5.1 Configuration layers (know where each value lives)

| Layer | Where | When it takes effect | Use for |
| --- | --- | --- | --- |
| **Runtime admin config (preferred)** | `/buna/` → **Konfigurasi Sistem** (and related tabs), saved to backend | Immediately after verified save; webhook mode persists in Google Sheets `SYSTEM_CONFIG` | Org/contact info, public content, booking URL, WhatsApp template, donation/map links, rules, templates, notification/calendar/security settings |
| **Build-time environment variables** | `.env` / shell / hosting CI env | Next `npm run dev`, `npm run build`, or `npm run build:gas` as applicable | Webhook fallback URL, GAS build injection, Express admin keys, port/mode |
| **Apps Script Script Properties** | Apps Script editor → **Project Settings → Script Properties** | Immediately for property reads; admin key behavior depends on key/session logic | `ADMIN_KEY` (created by `initialSetup`), optional `ADMIN_VIEWER_KEY` |
| **Canonical source defaults** | Source files under `src/` (never `google-apps-script/Code.gs`) | Next build/generate; becomes default for fresh installs/local mode/new GAS defaults | Initial defaults for a new deployment/rebrand; code-level branding/fallback strings |

> **Important:** Do not hand-edit `google-apps-script/Code.gs`. It is generated. Change canonical `src/` files or env vars, then run `npm run build:gas`.

### 5.2 Build-time / environment variables

Create a local `.env` from `.env.example` when needed, or set variables in your shell/CI/hosting provider.

| Variable | File / where to set | Required | Purpose | Notes |
| --- | --- | --- | --- | --- |
| `VITE_WEBHOOK_URL` | `.env`, CI/build env | Recommended for static prod | Build-time fallback Apps Script `/exec` URL | Vite env is **build-time only**. Redeploy frontend after changing. Used for fresh browser/incognito before webhook is set in `/buna`. |
| `VITE_GOOGLE_CLIENT_ID` | `.env`, CI/build env | Required for Google Sign-In | Public Google OAuth Web Client ID | Vite env is **build-time only**. Restart dev server/redeploy after changing. See [docs/AUTHENTICATION.md](./AUTHENTICATION.md#google-oauth-setup). |
| `GOOGLE_OAUTH_CLIENT_ID` | Express env / Apps Script Script Property | Required for Google Sign-In verification | Backend audience verification for Google ID tokens | Must match the same OAuth Web Client ID. |
| `BOOTSTRAP_SUPERADMIN_EMAIL` | Express env / Apps Script Script Property | Optional | Initial Super Admin email | Defaults to `optikalbahari@gmail.com`. |
| `RANS_DEV_AUTH` | Express env | Optional | Legacy key-login bridge control | Disabled in production by default. Use only for controlled migration/dev. |
| `SPREADSHEET_ID` | shell/CI env before `npm run build:gas` | Optional (standalone GAS) | Baked into generated `Code.gs` for standalone scripts | Edit/run in build environment; do not commit secrets unnecessarily. |
| `ADMIN_EMAIL` | shell/CI env before `npm run build:gas` | Recommended | Baked into generated `Code.gs` as default admin/contact email | Falls back to `DEFAULT_CONFIG.contactEmail` if unset. |
| `ADMIN_KEY` | Express env / Apps Script legacy bridge | Migration only | Legacy owner admin key | Keep for controlled migration; disable legacy auth after Google Sign-In validation. |
| `ADMIN_VIEWER_KEY` | Express env / Apps Script legacy bridge | Optional | Legacy read-only admin key | Prefer RBAC Viewer accounts. |
| `PORT` | Express env | Optional | HTTP port | Default `3000`. |
| `NODE_ENV` | Express env | Optional | `development` / `production` | `production` serves `dist/` and SPA fallback. |
| `DISABLE_HMR` | dev env | Optional | Disable Vite HMR/file watching | Useful in hosted editing environments. |

Example:

```bash
# .env (local example; do not commit real secrets)
VITE_WEBHOOK_URL="https://script.google.com/macros/s/DEPLOYMENT_ID/exec"

# For GAS generation (shell/CI)
SPREADSHEET_ID="your-spreadsheet-id" ADMIN_EMAIL="admin@example.org" npm run build:gas
```

### 5.3 Runtime admin-configurable values (no code edit after initial setup)

After the app is connected to its backend, configure these in `/buna/` → **Konfigurasi Sistem** and save with verification. In webhook mode, these persist in Google Sheets.

| What to configure | Admin UI location | Typical fields |
| --- | --- | --- |
| Organization identity & contact | **Formulir & Identitas** | `organizationName`, `location`, `contactPhone`, `contactEmail` |
| Public booking URL / public content | **Konten Publik** | `publicContent.bookingUrl` (`{{bookingURL}}`), hero title/subtitle, success message, donation link, map/contact hours, WhatsApp share template |
| Email/notification behavior | **Notifikasi & Otomasi** / **Template Email Notifikasi** | Event toggles, recipients, templates, calendar settings |
| Booking rules & availability | **Ketersediaan**, **Alur Reservasi**, **Kuota & Batas** | Hours, blockers, lead time, quotas, approval/schedule/self-service rules |
| Security/display | **Keamanan & Tampilan** | Session timeout, consent version, audit retention, date/time format |

> `{{bookingURL}}` in email templates uses `publicContent.bookingUrl`; if empty, it falls back to `https://rans-booking.pages.dev/`.

### 5.4 Canonical source defaults to review before first install/rebrand

These values are **source defaults** used by fresh installs, local/browser-local mode, default config generation, and/or generated GAS defaults. For a new organization/deployment, review and update the canonical files below, then rebuild/regenerate.

| Value / area | Canonical file(s) | Notes |
| --- | --- | --- |
| Default org name, address, phone, email, booking prefix, hours, quotas, webhook/sheet defaults | `src/data/defaultConfig.ts` | **Primary default source**. Injected into GAS generation via `build:gas`. Change here, not in generated `Code.gs`. |
| Default public content (`bookingUrl`, hero, WhatsApp template, donation/map/contact texts) | `src/data/publicContent.ts` | Empty strings mean "use built-in behavior/default copy" where applicable. |
| Email footer/sign-off, org website, social links | `src/utils/emailSignature.ts` | Affects default email template/signature rendering; rebuild/generate after changes. |
| Frontend footer org/tagline/about/logo | `src/components/layout/footerContent.ts`, related assets under `public/assets/img/` | Frontend branding/fallbacks; rebuild frontend. |
| Default email template bodies/branding links | `src/data/emailTemplates.ts` | Templates are also editable at runtime in admin UI; source defaults matter for fresh installs/resets. |
| i18n hardcoded contact/address/help text | `src/i18n/id.ts`, `src/i18n/en.ts` | Some UI copy includes contact/address literals; update for rebrand/new deployment. |
| Location modal / calendar / misc hardcoded fallbacks | `src/components/LocationModal.tsx`, `src/components/wizard/wizardUtils.ts`, etc. | Audit before handover/rebrand; prefer moving deployment-specific literals to config where practical. |

### 5.5 Apps Script Script Properties (webhook mode)

Set in Apps Script: **Project Settings → Script Properties**.

| Property | Required | Purpose |
| --- | --- | --- |
| `GOOGLE_OAUTH_CLIENT_ID` | Yes (Google auth) | OAuth Web Client ID for verifying Google ID tokens. Must match frontend `VITE_GOOGLE_CLIENT_ID`. |
| `BOOTSTRAP_SUPERADMIN_EMAIL` | Optional | Initial Super Admin email. Defaults to `optikalbahari@gmail.com`. |
| `LEGACY_KEY_AUTH_ENABLED` | Optional | `true`/`false`. Set `false` after Google Sign-In is validated. |
| `ADMIN_KEY` | Legacy bridge | Legacy owner admin key. Created by `initialSetup` if missing; retrieve with `showAdminKey`; rotate with `rotateAdminKey()`. |
| `ADMIN_VIEWER_KEY` | Optional | Legacy read-only admin key. Prefer RBAC Viewer accounts. |

#### `appsscript.json` manifest

Ensure the Apps Script manifest includes required scopes (especially `script.external_request` for Google token verification):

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
    "https://www.googleapis.com/auth/script.external_request",
    "https://www.googleapis.com/auth/script.scriptapp"
  ],
  "webapp": {
    "executeAs": "USER_DEPLOYING",
    "access": "ANYONE_ANONYMOUS"
  }
}
```

After manifest/scope changes: run a function to reauthorize, then deploy a **New version**.

### 5.6 First-install checklist

- [ ] Create a Google OAuth Web Client ID and add authorized JS origins (see [docs/AUTHENTICATION.md](./AUTHENTICATION.md#google-oauth-setup)).
- [ ] Set `VITE_GOOGLE_CLIENT_ID` in frontend build env and `GOOGLE_OAUTH_CLIENT_ID` in Apps Script Script Properties / Express env.
- [ ] Update canonical defaults in `src/data/defaultConfig.ts` (org name, address, phone, email, booking prefix).
- [ ] Set `ADMIN_EMAIL` and `SPREADSHEET_ID` (if needed) before `npm run build:gas` for initial GAS generation.
- [ ] Set `VITE_WEBHOOK_URL` in build env for static deployment (or configure webhook in `/buna/` after deploy).
- [ ] Review `src/data/publicContent.ts`, `src/utils/emailSignature.ts`, `src/components/layout/footerContent.ts`, and i18n/template branding strings for deployment-specific values.
- [ ] Run `npm run build:gas` and deploy the generated `google-apps-script/Code.gs` as a **new web app version**.
- [ ] Run `initialSetup`, grant permissions, set Script Properties, and confirm bootstrap Super Admin (`optikalbahari@gmail.com` by default).
- [ ] Log in to `/buna/` with Google, set webhook URL if needed, verify connection, and save runtime config.
- [ ] Provision admin users/roles in **Akses & Peran**, then disable legacy key auth after validation.
- [ ] Confirm public contact info, booking URL, WhatsApp number, email templates, and location/map links in the live UI.

## 6. Local development

### 6.1 Run development server (Express + Vite middleware)

```bash
npm run dev
```

- Default port: `3000` (override with `PORT`)
- Public app: `http://localhost:3000/`
- Admin app: `http://localhost:3000/buna/`
- Local API base: `/api/*` (served by Express in this mode)

### 6.2 Environment variables (local/self-hosted)

Common variables (see `.env.example` and `README.md` for full context). For the initial-install checklist and which values are runtime-configurable vs source-default, see [Section 5](#5-initial-installation-variables--where-to-configure-them).

| Variable | Purpose | Notes |
| --- | --- | --- |
| `VITE_GOOGLE_CLIENT_ID` | Frontend Google OAuth Web Client ID | Build-time Vite env; restart dev server/redeploy after changing. |
| `GOOGLE_OAUTH_CLIENT_ID` | Backend Google ID token audience verification | Must match `VITE_GOOGLE_CLIENT_ID`. Apps Script uses Script Property. |
| `BOOTSTRAP_SUPERADMIN_EMAIL` | Initial Super Admin email | Defaults to `optikalbahari@gmail.com`. |
| `RANS_DEV_AUTH` | Legacy key-login bridge (Express) | Disabled in production by default. |
| `PORT` | Server port | default `3000` |
| `NODE_ENV` | `development` / `production` | affects Vite middleware vs static serving |
| `ADMIN_KEY` | Legacy admin key bridge | Keep for controlled migration only. |
| `ADMIN_VIEWER_KEY` | Legacy read-only key | Prefer RBAC Viewer accounts. |
| `DISABLE_HMR` | Disable Vite HMR/watch | useful in hosted editing environments |
| `VITE_WEBHOOK_URL` | Build-time fallback Apps Script `/exec` URL | useful for staging/production so fresh browsers/incognito load public config without setting webhook in `/buna`; Vite env is build-time, redeploy required after changes |
| `SPREADSHEET_ID` | Injected into generated Apps Script template during `build:gas` (when used) | optional build-time input |
| `ADMIN_EMAIL` | Injected into generated Apps Script template during `build:gas` (when used) | optional build-time input |

> In webhook mode, admin authentication uses Google Sign-In + RBAC. Legacy Apps Script key auth is controlled by `LEGACY_KEY_AUTH_ENABLED`.

> Runtime configuration (including notifications/calendar/automation, public content, security/session timeout, consent version, and audit retention) is persisted in backend settings/storage and normalized by the app/GAS. Optional daily admin digest is off by default; audit retention `0` keeps logs forever. After changing GAS source behavior, rebuild and deploy a new `/exec` version.

> **Webhook-mode admin roles.** In Apps Script, set an optional Script Property `ADMIN_VIEWER_KEY` to enable a read-only admin login. Leave it unset to keep owner-only access (the pre-upgrade behavior).

---

## 7. Build, test, and validation

### 7.1 Typecheck / lint

```bash
npm run lint
```
- Runs `tsc --noEmit` (no ESLint/Prettier configured)

### 7.2 Tests

```bash
npm test
```
- Runs `tsx --test tests/*.test.ts`
- Includes config merge/persistence contracts and other suites (data layer, settings storage, auto-completion, etc.)

### 7.3 Generate Apps Script output

```bash
npm run build:gas
```
- Concatenates canonical modules from `src/utils/gas/*.gs` in filename order
- Renders placeholders (e.g. defaults/config JSON)
- Writes `google-apps-script/Code.gs`

Validate generated GAS syntax:
```bash
node --check < google-apps-script/Code.gs
```

### 7.4 Production frontend build

```bash
npm run build
```
Pipeline:
1. `npm run build:gas`
2. `vite build` (outputs `dist/`)
3. `npm run compress` (generates `.br`, `.zst`, `.gz` siblings for text assets when possible)

> CI validates GAS freshness + syntax + lint + tests. It does **not** deploy frontend or Apps Script.

---

## 8. Deployment options

### 8.1 Recommended: Static frontend + Google Apps Script backend (webhook mode)

This is the durable production architecture described in `README.md` and `ARCHITECTURE.md`.

#### A. Deploy Google Apps Script backend (manual)

1. Create/open the target Google Spreadsheet for RAnS bookings.
2. Open **Extensions → Apps Script** (or create a standalone script and set `SPREADSHEET_ID` as needed).
3. In this repo, ensure generated output is current:
   ```bash
   npm run build:gas
   node --check < google-apps-script/Code.gs
   ```
4. Copy the **entire contents** of generated `google-apps-script/Code.gs` into the Apps Script editor (`Code.gs`).
5. Save.
6. Run `initialSetup` once and grant permissions (Sheets, Gmail, Calendar as required by features).
7. Retrieve the admin key:
   - run `showAdminKey` and read execution logs, or
   - use the configured recovery flow if implemented in your deployment.
   - Optional: set Script Property `ADMIN_VIEWER_KEY` to a separate read-only key for staff who only
     need to view bookings, calendar, and logs.
8. Deploy web app:
   - **Deploy → Manage deployments → Edit → Version: New version → Deploy** (or create first deployment)
   - Use settings appropriate for your environment (commonly execute as script owner; access per your org policy)
9. Copy the deployed `/exec` URL.

**Critical:** Pasting code into the editor does **not** update an existing web app deployment. You must publish a **new version** for the same deployment URL to serve the new code.

#### B. Configure the frontend to use the webhook

- Set the Apps Script `/exec` URL in the admin UI:
  - Login screen recovery panel: **Pengaturan Koneksi Google Apps Script**, or
  - **Google Sheets & Script** tab → webhook URL field
- Save configuration (verified save). The app prefers webhook mode when a webhook URL is configured.
- For static deployments where fresh browsers/incognito should work without manual setup, set build-time `VITE_WEBHOOK_URL` to the same `/exec` URL and redeploy the frontend. The webhook URL is otherwise stored in browser localStorage.

#### C. Deploy frontend (static hosting)

1. Build:
   ```bash
   npm run build
   ```
2. Upload `dist/` to your static host/CDN.
3. Configure SPA fallback so unknown routes serve `index.html` (required for `/buna/` refresh/deep links).
4. Serve precompressed assets (`.br`, `.gz`, `.zst`) when supported by your host/CDN for better performance.

### 8.2 Optional: Express server (API/local-hosted mode)

Use for development, demos, or controlled environments where ephemeral in-memory state is acceptable.

- Dev: `npm run dev`
- Prod-style run: build frontend, set `NODE_ENV=production`, run `npm start` (or `tsx server.ts` via script)
- Express serves `dist/` with SPA fallback in production mode and mounts `/api/*`

**Limitations (important):**
- In-memory bookings/config/sessions are lost on restart
- Not a durable production data store
- Email/calendar behaviors tied to Apps Script are not equivalent in this mode

### 8.3 Browser-local mode (fallback/demo)

- No backend required; data persists in browser storage
- Suitable only for local demos/testing, not shared operations

---

## 9. Configuration & data management

### 9.1 Where configuration lives

- **Webhook mode**: stored in Google Sheets (`Settings` / `SYSTEM_CONFIG`) as source of truth
- **API mode**: in-memory server state (ephemeral)
- **Local mode**: browser storage

The admin UI uses a shared config draft across Config/Emails/Sheets tabs; saves must be verified by backend read-back before being treated as persisted.

### 9.2 Key operational settings (admin-managed)

Examples (see `README.md`/UI for full set): operating days/hours, break/blockers, lead time, slot/day quotas, approval/completion modes, blocked dates, visit purposes, contact/org identity, notification toggles/reminders, email templates, date/time format, webhook/sheet IDs, public-content booking URL/hero/WhatsApp overrides, session timeout, consent version, audit retention, and the opt-in daily admin digest.

Viewer/baca-saja access is configured outside the config UI (GAS Script Property `ADMIN_VIEWER_KEY`,
or Express env `ADMIN_VIEWER_KEY`). The admin **Log Aktivitas** tab exposes filtered audit rows and
CSV export in webhook/API modes; browser-local mode has no server audit trail.

### 9.3 Data model & storage (webhook backend)

Apps Script manages spreadsheet structures (created/ensured by setup flows), typically including:
- **Bookings** (reservation records/status/flags)
- **Settings** (`SYSTEM_CONFIG`)
- **ActivityLogs** (audit trail; newest-first filtering/pagination via `get_logs`)
- **ErrorLogs** (failures/partial side-effect issues)

`securitySettings.auditRetentionDays` optionally prunes both log sheets from the hourly automation
trigger (idempotency-guarded). The default `0` keeps rows forever. Booking rows include the
consent version captured at submission.

Refer to `docs/ARCHITECTURE.md` for schema/contracts and invariants.

---

## 10. Maintenance procedures

### 10.1 Routine operations

- Monitor admin dashboard sync status and recent bookings
- Verify webhook connectivity if sync errors appear
- Review **Log Aktivitas** for a filtered audit trail and export CSV when investigating changes
- Review Apps Script execution logs / spreadsheet logs when investigating issues
- Check retention settings before archiving: pruning is permanent once the hourly automation trigger runs
- Test email templates after edits (admin **test send**) before relying on them operationally

### 10.2 Updating application code

1. Pull/update source code
2. Install deps (`npm ci` or `npm install`)
3. Run checks:
   ```bash
   npm run lint
   npm test
   npm run build
   ```
4. Deploy frontend (`dist/`) if UI/app logic changed
5. If Apps Script source/modules or injected defaults changed:
   - regenerate and validate `Code.gs`
   - paste into Apps Script editor
   - **publish a new deployment version**
   - smoke-test public booking + admin login + save_config/test actions

### 10.3 Updating Apps Script safely (required practice)

- Edit only canonical modules: `src/utils/gas/*.gs`
- Never hand-edit generated `google-apps-script/Code.gs`
- Regenerate with `npm run build:gas`
- Commit regenerated `Code.gs` when source/defaults changed (CI checks staleness)
- Always deploy a **new web app version** after pasting

### 10.4 Backups and recovery

**Webhook/Sheets production (recommended):**
- Use Google Sheets version history / periodic copies for backup
- Export CSV backups of `Bookings` and `Settings` periodically (and before major changes)
- Document and securely store the active `/exec` URL and admin recovery process

**Recovery tips:**
- Webhook URL mismatch/stale deployment is a common cause of "not syncing" or missing actions
- Admin login screen includes webhook recovery/config entry points (per app behavior)
- Rotate admin key if leaked (`rotateAdminKey` in Apps Script; follow operational procedure)

### 10.5 Security & access maintenance

- Treat Apps Script admin key and deployment URL as operational secrets
- Restrict spreadsheet/script access to authorized personnel
- Rotate admin key on staff changes or suspected exposure
- Remember: public endpoints are limited, but admin access exposes PII; handle exports/logs accordingly
- Local mode is not secure authentication (browser-only, demo/development)

### 10.6 Accessibility and operator UX checks

When handing over or validating a release, include quick keyboard/a11y checks:

| Check | Expected |
| --- | --- |
| Admin shortcuts | `Ctrl/⌘+K` or `/F` opens global search, `N` new booking (owner), `R` refresh, `1-6` tabs, `?` help, `Esc` closes dialog/palette. |
| Typing guard | Single-key shortcuts do not fire while typing in input/textarea/select/contenteditable. |
| Focus visibility | Tab navigation shows visible focus on interactive controls. |
| Dialog behavior | Modals trap focus, close on `Esc`, and restore focus to trigger. |
| Status meaning | Status is readable by text/label, not color alone. |
| Reduced motion | With `prefers-reduced-motion: reduce`, UI still communicates state changes clearly. |

> See [`DESIGN.md` §11](./DESIGN.md#11-accessibility) and [`users-guide.md` §4.5](./users-guide.md#45-pintasan-keyboard--aksesibilitas) for details.

---

## 11. Troubleshooting (developer/operator)

| Symptom | Likely cause | Action |
| --- | --- | --- |
| Admin says "action tidak dikenal" / missing newer action | Apps Script code pasted but **new deployment version not published** | Publish new web app version for existing `/exec` deployment |
| "Log Aktivitas" shows `Action tidak dikenal: get_logs` | Live `/exec` deployment predates audit-log support (v2.3.0) | Deploy the latest generated `Code.gs`, publish a **New version**, then test ping (expect `2.3.0`) and refresh the tab |
| App stuck in webhook mode with sync errors | Webhook URL configured but unreachable/invalid deployment | Verify `/exec` URL, deployment access, script permissions; use login recovery panel |
| Saves appear successful but data not persisted across devices | Unverified save or wrong mode/destination | Check save message destination, backend response/read-back, logs; retry after fixing backend |
| CI fails on `Code.gs` stale diff | Canonical GAS modules/defaults changed but generated file not committed | Run `npm run build:gas`, commit `google-apps-script/Code.gs` |
| Tests pass locally but CI behavior differs | Node version mismatch | Use Node 22+ (same major as CI) |
| `/buna/` 404 on refresh in static hosting | SPA fallback not configured | Configure host/CDN rewrite to `index.html` |
| Emails/calendar side effects not happening | GAS permissions/triggers/config toggles/issues | Check Apps Script execution logs, Gmail/Calendar permissions, notification/automation settings, and hourly automation trigger setup (rerun `setupDailyTrigger()` after redeploy) |

---

## 12. Handover checklist

- [ ] Repository access transferred
- [ ] Node 22+ environment documented for maintainers/CI
- [ ] Google Spreadsheet owner/access confirmed
- [ ] Apps Script project access confirmed
- [ ] Active `/exec` deployment URL recorded
- [ ] Admin key retrieval/rotation procedure documented securely
- [ ] Static hosting deployment process documented (build/upload, SPA fallback, cache/compression)
- [ ] Backup/export routine established (Sheets/version history/copies)
- [ ] CI status and required checks understood (`build:gas` freshness, `node --check`, lint, tests)
- [ ] Operators trained on config save verification and "publish new Apps Script version" rule
- [ ] Operators trained on admin shortcuts (`Ctrl/⌘+K`, `/`/`F`, `N`, `R`, `1-6`, `?`, `Esc`) and basic accessibility checks (keyboard navigation, focus trap, status labels)
- [ ] Initial org/contact/URL/email/WhatsApp variables configured (canonical defaults, env/build vars, GAS Script Properties, and admin runtime config)
- [ ] Docs (`README.md`, `docs/*`) reviewed and updated for environment-specific details
