# Rans Booking — Deployment & Operations Guide

Rumah Anak Surga (Semarang) visitor booking system.

- Public booking wizard: `/`
- Admin portal: `/buna/`
- Durable backend: **Google Sheets + Google Apps Script**
- Optional local/self-hosted backend: Express (`server.ts`)

---

## Architecture

| Part | Role |
| --- | --- |
| `src/App.tsx` | Detects the data source, restores admin sessions, and owns all reads/writes. |
| `src/utils/appsScriptTemplate.gs` | **Canonical** Apps Script source. Edit this file, never `google-apps-script/Code.gs`. |
| `google-apps-script/Code.gs` | Generated output committed for Clasp/CI and manual copy/paste. |
| `scripts/build-apps-script.ts` | Renders the template into `Code.gs` (`npm run build:gas`). |
| `server.ts` | Local/self-hosted Express API. In-memory data only — Google Sheets remains the durable store. |
| `src/data/mockDatabase.ts` | Defaults, slot generation, daily capacity, and availability rules. |

### Data modes

1. **Google Sheets (webhook)** — used whenever `googleSheetWebhookUrl` is configured. This is the production mode.
2. **Local API** — used only when no webhook is configured and `/api/health` responds.
3. **Browser-local** — last-resort offline mode. Data stays in `localStorage`.

The public feed contains only `id`, `visitDate`, time slot, `visitorCount`, and `status`.
Names, emails, WhatsApp numbers, and donation notes are only returned by authenticated admin calls.

---

## Security Model

- The Apps Script backend generates a random `ADMIN_KEY` in Script Properties on `initialSetup`.
  Run `showAdminKey` in the Apps Script editor to read it.
- The key is verified **server-side**. Successful logins receive a temporary session token
  (`CacheService`, 6 hours) and the browser never receives the key back.
- There is no username field and no hardcoded credential hint. Enter only the admin key in `/buna/`.
- The Express mode uses `ADMIN_KEY` from the environment and in-memory bearer sessions (8 hours).
  If `ADMIN_KEY` is unset it falls back to the development key `rans2026`.
- Public booking writes are validated server-side for required fields, opening days,
  blocked dates, lead time, slot capacity, and daily capacity.

---

## Generating `Code.gs`

`google-apps-script/Code.gs` is generated from `src/utils/appsScriptTemplate.gs`:

```bash
npm install
npm run build:gas
node --check < google-apps-script/Code.gs
```

Optional overrides:

```bash
SPREADSHEET_ID="your-spreadsheet-id" ADMIN_EMAIL="admin@example.com" npm run build:gas
```

`npm run build` runs `build:gas` automatically, and the GitHub Actions workflow regenerates and
syntax-checks `Code.gs` before Clasp pushes it.

---

## Fastest Deployment (Google Apps Script)

### 1. Open Google Spreadsheet

Open [Google Sheets](https://sheets.new) with the Rumah Anak Surga administrator account.
Click **Extensions → Apps Script**.

### 2. Paste the Latest Code

- Open **Portal Pengurus → Google Sheets & Apps Script** in this application, or open
  `google-apps-script/Code.gs`.
- Click **Copy All Code**.
- Delete the default contents in the Apps Script editor and **paste**.
- Press **Ctrl+S** (or **Cmd+S** on macOS) to save.

For a standalone script created at `script.google.com`, fill in `SPREADSHEET_ID` at the top of the
file before saving.

### 3. Grant Authorization & Read the Admin Key

- Select `testRun` (or `initialSetup`) in the function dropdown and click **Run**.
- Click **Review Permissions → Select account → Advanced → Go to … (unsafe) → Allow**.
- The **Bookings**, **Settings**, and **ActivityLogs** sheets are created automatically.
- Select `showAdminKey` and click **Run**. Copy the `ADMIN_KEY` printed in the execution log.
  You will use it to log in to `/buna/`.

### 4. Deploy as Web App

- Click **Deploy → New deployment**.
- Select **Web app**.
- **Description**: `RAnS Booking API`.
- **Execute as**: `Me` (the administrator account).
- **Who has access**: `Anyone`.
- Click **Deploy**.

### 5. Connect the Application

- Copy the **Web App URL** ending in `/exec`.
- Open the application → **Portal Pengurus** → **Google Sheets & Apps Script**.
- Paste the URL into **Webhook URL**, click **Test Connection (Test Ping)**, then **Save URL**.
- Open `/buna/`, enter the `ADMIN_KEY` from step 3, and log in.

Done! The public form, confirmation emails, and Google Calendar are now connected.

---

## Local Development

```bash
npm install
npm run dev
```

- App: <http://localhost:3000>
- Admin: <http://localhost:3000/buna/>
- Default local admin key: `rans2026` (set `ADMIN_KEY` to override)
- The Vite dev server runs in middleware mode through Express, so the local API is available.

Production build for the self-hosted mode:

```bash
npm run build
ADMIN_KEY="choose-a-strong-key" NODE_ENV=production npm start
```

The Express server stores data in memory. Use the Google Apps Script webhook for durable bookings,
emails, and calendar events.

---

## Troubleshooting

### Problem 1: `Code.gs` in Google Script Console Is Not Updated via GitHub

GitHub Actions uses Google's official tool **Clasp** (`@google/clasp`). Common causes:

1. **The Google Apps Script API is not enabled**
   - Open <https://script.google.com/home/usersettings>.
   - Make sure **Google Apps Script API** is **ON** (it is off by default).
2. **GitHub Repository Secrets are missing**
   - Repository → **Settings → Secrets and variables → Actions**.
   - Add `SCRIPT_ID` (Apps Script project ID) and `CLASPRC_JSON_SECRET`
     (contents of the token file created by `npx @google/clasp login`).
3. **The branch name does not match**
   - The workflow supports both `main` and `master`.

### Problem 2: Error While Deploying Manually

1. **Forgot to press Save (Ctrl+S / Cmd+S)**
   - Deploying without saving pushes the old/empty file and produces:
     *"You need to implement doGet() or doPost() before deploying as a web app."*
2. **Authorization has not been granted**
   - Apps Script needs permission to write to Sheets, send Gmail, and create Calendar events.
   - Run `testRun` or `initialSetup`, then approve the permission prompt.
3. **Standalone vs container-bound script**
   - A script created at `script.google.com` cannot use `getActiveSpreadsheet()`.
   - Fill in `SPREADSHEET_ID` at the top of `Code.gs` (or regenerate with
     `SPREADSHEET_ID=… npm run build:gas`).

### Problem 3: Admin Login Fails

- Verify the webhook URL ends in `/exec` and is deployed with access **Anyone**.
- Run `showAdminKey` again and ensure no spaces were copied.
- Sessions expire after 6 hours (Apps Script) or 8 hours (Express). Log in again.
- If the app is in browser-local mode, the key is the local key (`rans2026` by default), not the
  Apps Script key.
