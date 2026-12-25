# Phase 2: Configure Google Services

Set up Google Sign-In and the Google-backed system of record. Complete this phase before deploying the Worker.

## Before you begin

Complete Phase 1. You will need the production Pages hostname you intend to use, plus access to Google Cloud and the Google account that will own the spreadsheet and Apps Script project.

## Configure Google Sign-In (Google Cloud OAuth)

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

## Create the Google Spreadsheet and Apps Script backend

### Create a dedicated spreadsheet

1. Create a new Google Spreadsheet, for example `RAnS Booking - Production`.
2. Copy its Spreadsheet ID from the URL between `/d/` and `/edit`.
3. Keep ownership with the organization and share it only with trusted operators.

### Generate the Apps Script file

From the repository root:

~~~bash
SPREADSHEET_ID="YOUR_SPREADSHEET_ID" ADMIN_EMAIL="admin@example.com" npm run build:gas
node --check < google-apps-script/Code.gs
~~~

`google-apps-script/Code.gs` is generated. Do not hand-edit it. Canonical source files are in `src/utils/gas/*.gs`. Do not commit organization-specific spreadsheet IDs or secrets.

### Create the Apps Script project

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

### Generate the webhook secret

Generate a high-entropy value locally. Never paste it into chat, source files, documentation, or a `VITE_*` variable.

~~~bash
openssl rand -hex 32
~~~

Store it temporarily in your approved password manager. You will configure the exact same value in Apps Script Script Properties and as a Cloudflare Worker secret.

### Set Apps Script Script Properties

In Apps Script, open **Project Settings -> Script properties** and add:

| Property | Value | Source |
|---|---|---|
| `GOOGLE_OAUTH_CLIENT_ID` | OAuth Web Client ID | Google Cloud Console, the Google Sign-In step above |
| `BOOTSTRAP_SUPERADMIN_EMAIL` | Initial Super Admin email | An account you control |
| `RANS_BOOKING_WEBHOOK_SECRET` | Generated high-entropy secret | the webhook-secret step above |
| `LEGACY_KEY_AUTH_ENABLED` | `false` | Keep legacy key authentication disabled |

The webhook secret is required for authenticated POST actions. If absent or different from the Worker secret, gateway requests fail closed.

### Authorize and initialize

1. In Apps Script editor, select `initialSetup` and click **Run**.
2. Review the Google permission screen and authorize using the spreadsheet owner's account.
3. If Google displays an unverified-app warning for your own script, use **Advanced** only after verifying the project you created.
4. Confirm booking, settings, admin/RBAC and audit sheets are created. The idempotency ledger is initialized by the current backend as needed.
5. Check the Apps Script execution log for setup errors.

Authorization covers spreadsheet, Gmail, Calendar, Drive, outbound HTTP, and scheduled triggers used by enabled automations. If manifest scopes change, authorize again and publish a new Web App version.

### Deploy the Web App

1. Select **Deploy -> New deployment**.
2. Choose **Web app**.
3. Set **Execute as** to **Me**.
4. Set access to **Anyone** so the Worker can reach the endpoint.
5. Deploy and copy the URL ending in `/exec`.
6. Test the public GET URL. It should return JSON with `success: true` and sanitized public config/feed.
7. Record the URL in internal operations documentation. The URL is not a substitute for the webhook secret.

## Complete when

You have completed the instructions in this phase and verified the expected result.

## Next step

Continue to [Phase 3: Deploy the Backend](/installation/03-backend).
