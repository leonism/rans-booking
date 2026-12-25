# Phase 2: Configure Google Services

Google provides two important parts of your installation: administrator sign-in and the place where booking data is stored. In this phase, you will configure both.

## Table of Contents

<details>
<summary>Show / hide</summary>

- [First, understand these terms](#first-understand-these-terms)
- [Before you begin](#before-you-begin)
- [Configure Google Sign-In (Google Cloud OAuth)](#configure-google-sign-in-google-cloud-oauth)
- [Create the Google Spreadsheet and Apps Script backend](#create-the-google-spreadsheet-and-apps-script-backend)
  - [Create a dedicated spreadsheet](#create-a-dedicated-spreadsheet)
  - [Generate the Apps Script file](#generate-the-apps-script-file)
  - [Create the Apps Script project](#create-the-apps-script-project)
  - [Create the private connection password](#create-the-private-connection-password)
  - [Save the connection settings in Apps Script](#save-the-connection-settings-in-apps-script)
  - [Authorize and initialize](#authorize-and-initialize)
  - [Deploy the Web App](#deploy-the-web-app)
- [Check that Phase 2 is complete](#check-that-phase-2-is-complete)
- [Next step](#next-step)

</details>

## First, understand these terms

[**↑ Back to TOC**](#table-of-contents)



| Name in the instructions | In plain language |
|---|---|
| Google Cloud project | A Google project used to configure sign-in for your website. |
| OAuth / Google Sign-In | The secure sign-in service that lets administrators use their Google account. |
| Client ID | A public identifier that tells Google which website is asking a person to sign in. It is not a password. |
| Google Spreadsheet | The file where RAnS Booking stores booking and configuration data. |
| Apps Script | A Google service that runs the booking backend and connects the website to the spreadsheet. |
| Web App URL ending in `/exec` | The internet address of that Apps Script backend. |
| Webhook secret | A private password shared only by Apps Script and Cloudflare Worker so they can trust requests from each other. Never share it with visitors. |

## Before you begin

[**↑ Back to TOC**](#table-of-contents)



Complete Phase 1. You will need the production Pages hostname you intend to use, plus access to Google Cloud and the Google account that will own the spreadsheet and Apps Script project.

## Configure Google Sign-In (Google Cloud OAuth)

[**↑ Back to TOC**](#table-of-contents)



1. Open [Google Cloud Console](https://console.cloud.google.com/) and select or create an organization-owned project.
2. Configure the OAuth consent screen. Choose **Internal** only if every administrator belongs to the same Google Workspace organization. Otherwise configure the external audience and test-user/publishing settings.
3. Open **APIs & Services -> Credentials -> Create Credentials -> OAuth client ID**.
4. Select **Web application**.
5. Add **Authorized JavaScript origins**. Origins include scheme, host and optional port only, with no path or trailing slash:
   - `http://localhost:3000`
   - `https://<your-pages-project>.pages.dev`
   - Your custom production domain, if used.
6. Save and copy the **Client ID** ending in `.apps.googleusercontent.com`. This is an identifier, not a password. Keep it available because you will enter it again when publishing the website in Phase 4.
7. Use the same Client ID for frontend build variable `VITE_GOOGLE_CLIENT_ID` and Apps Script property `GOOGLE_OAUTH_CLIENT_ID`.

This flow uses a public Web Client ID and Google Identity Services. A Google OAuth client secret is not required in the browser and must never be added to `VITE_*` variables.

## Create the Google Spreadsheet and Apps Script backend

[**↑ Back to TOC**](#table-of-contents)



### Create a dedicated spreadsheet

1. Create a new Google Spreadsheet, for example `RAnS Booking - Production`.
2. Copy its Spreadsheet ID from the URL between `/d/` and `/edit`.
3. Keep ownership with the organization and share it only with trusted operators.

### Generate the Apps Script file

These commands generate the Apps Script source file from the project. Replace `YOUR_SPREADSHEET_ID` with the ID you copied from the spreadsheet URL, and replace `admin@example.com` with the first administrator's Google email address. Run them from the main RAnS Booking project folder:

~~~bash
SPREADSHEET_ID="YOUR_SPREADSHEET_ID" ADMIN_EMAIL="admin@example.com" npm run build:gas
node --check < google-apps-script/Code.gs
~~~

The first command creates `google-apps-script/Code.gs` using your spreadsheet and administrator details. The second command checks that the generated file has valid JavaScript syntax. Do not hand-edit the generated file. Canonical source files are in `src/utils/gas/*.gs`. Do not commit organization-specific spreadsheet IDs or secrets.

### Create the Apps Script project

Apps Script is Google's service for running the booking logic. It receives requests from your website and reads or updates the spreadsheet you created above.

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

The Apps Script Web App must be reachable by the Cloudflare service you will set up in Phase 3. The private webhook secret is the shared password that lets those two services recognize each other. It is separate from administrator Google Sign-In.

### Create the private connection password

This password is called a **webhook secret** in the technical settings. It lets the Google backend and Cloudflare backend communicate securely. It is not your Google password and is never shown to website visitors.

Generate a strong random value on your computer. Never paste it into chat, source files, documentation, or a `VITE_*` variable.

~~~bash
openssl rand -hex 32
~~~

Store it temporarily in your approved password manager. You will configure the exact same value in Apps Script Script Properties and as a Cloudflare Worker secret.

### Save the connection settings in Apps Script

In Apps Script, open **Project Settings -> Script properties**. This is a private settings area for the backend. Add the following four entries exactly as shown:

| Property | Value | Source |
|---|---|---|
| `GOOGLE_OAUTH_CLIENT_ID` | OAuth Web Client ID | Google Cloud Console, the Google Sign-In step above |
| `BOOTSTRAP_SUPERADMIN_EMAIL` | Initial Super Admin email | An account you control |
| `RANS_BOOKING_WEBHOOK_SECRET` | Generated high-entropy secret | the webhook-secret step above |
| `LEGACY_KEY_AUTH_ENABLED` | `false` | Keep legacy key authentication disabled |

The webhook secret must be entered again in Cloudflare during Phase 3, using exactly the same value. If the two values do not match, the website cannot safely send booking changes to Google.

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

## Check that Phase 2 is complete

[**↑ Back to TOC**](#table-of-contents)



You should have a Google Sign-In Client ID, a new spreadsheet owned by your organization, an Apps Script project attached to that spreadsheet, a successful Apps Script setup, a deployed Web App URL ending in `/exec`, and the private webhook secret saved safely in Apps Script.

Keep the `/exec` URL and the secret available for Phase 3. Do not send the secret to anyone.

## Next step

[**↑ Back to TOC**](#table-of-contents)



Continue to [Phase 3: Deploy the Backend](/installation/03-backend).


