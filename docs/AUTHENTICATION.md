# Authentication, RBAC, and Audit Trail

This document describes the [Google Sign-In](./GLOSSARY.md#oauth--google-sign-in) authentication model, configurable [Role-Based Access Control](./GLOSSARY.md#rbac-role-based-access-control) (RBAC), and administrative audit trail implemented for RAnS Booking.

## Table of Contents

<details>
<summary>Show / hide</summary>

- [1. Overview](#1-overview)
- [2. Authentication Architecture](#2-authentication-architecture)
  - [2.1 Google Sign-In Flow](#21-google-sign-in-flow)
  - [2.2 Token Verification](#22-token-verification)
  - [2.3 Sessions](#23-sessions)
  - [2.4 Legacy Key Auth Migration Bridge](#24-legacy-key-auth-migration-bridge)
  - [2.5 Diagram overview](#25-diagram-overview)
- [3. Bootstrap Super Admin](#3-bootstrap-super-admin)
- [4. RBAC Model](#4-rbac-model)
  - [4.1 Default Roles](#41-default-roles)
  - [4.2 Permission Catalog](#42-permission-catalog)
  - [4.3 Authorization Rules](#43-authorization-rules)
- [5. Audit Trail](#5-audit-trail)
  - [5.1 ActivityLogs Schema](#51-activitylogs-schema)
  - [5.2 Logged Actions](#52-logged-actions)
  - [5.3 Backward Compatibility](#53-backward-compatibility)
- [6. Admin UI](#6-admin-ui)
- [7. Google OAuth Setup](#7-google-oauth-setup)
  - [7.1 Where to get `VITE_GOOGLE_CLIENT_ID`](#71-where-to-get-vite_google_client_id)
  - [7.2 Configure it in RAnS Booking](#72-configure-it-in-rans-booking)
  - [7.3 Common error](#73-common-error)
- [8. Apps Script Properties](#8-apps-script-properties)
- [9. Apps Script Manifest (`appsscript.json`)](#9-apps-script-manifest-appsscriptjson)
- [10. Deployment Steps](#10-deployment-steps)
- [11. Migration and Rollback](#11-migration-and-rollback)
  - [11.1 Migration](#111-migration)
  - [11.2 Rollback](#112-rollback)
- [12. Security Notes](#12-security-notes)
- [13. Limitations](#13-limitations)

</details>


## 1. Overview

[↑ Back to TOC](#table-of-contents)

RAnS Booking uses **Google Identity Services (GIS)** for admin authentication. Passwords are never stored or accepted. The [backend](./GLOSSARY.md#backend) verifies the Google ID [token](./GLOSSARY.md#token) independently and maps the verified Google identity to an admin account provisioned in `AdminUsers`.

Authorization is **backend-enforced RBAC**. [Frontend](./GLOSSARY.md#frontend) [permission](./GLOSSARY.md#permission) checks are presentation-only. Every protected operation in [Apps Script](./GLOSSARY.md#apps-script-gas) and Express resolves the acting identity from the server [session](./GLOSSARY.md#session) and checks the required permission.

## 2. Authentication Architecture

[↑ Back to TOC](#table-of-contents)

### 2.1 Google Sign-In Flow

[↑ Back to TOC](#table-of-contents)

1. Admin opens `/buna/` and clicks **Continue with Google**.
2. GIS returns a Google ID credential (JWT) to the frontend.
3. Frontend sends the credential to the backend (`admin_google_login` webhook action or `POST /api/admin/google-login`).
4. Backend verifies the token, finds the matching active admin account, and creates a server-side session. Express sets an HttpOnly cookie and returns the user identity/permissions without the bearer token; Apps Script returns a session token that the frontend persists in `localStorage` with an absolute expiry.
5. Session handling depends on the backend: Express returns an `HttpOnly`, `SameSite=Lax` cookie (and `Secure` in production) rather than a token in JSON; Apps Script returns a session token that is persisted in `localStorage` with an absolute expiry; the local demo identity uses tab-scoped `sessionStorage`. The token is cleared on logout, auth failure, or expiry.

```mermaid
sequenceDiagram
  autonumber
  participant Admin as Admin Browser (/buna)
  participant GIS as Google Identity Services
  participant FE as RAnS Frontend
  participant BE as Apps Script / Express
  participant Store as AdminUsers + Session Store

  Admin->>GIS: Click "Continue with Google"
  GIS-->>FE: ID credential (JWT)
  FE->>BE: admin_google_login / POST /api/admin/google-login {credential}
  BE->>BE: Verify aud/iss/exp/email_verified/sub
  BE->>Store: Find active AdminUser by sub/email
  Store-->>BE: Admin user + role
  BE->>Store: Create server-side session
  BE-->>FE: Express: HttpOnly cookie + user / Apps Script: session token + user
  FE->>FE: Persist Apps Script session in localStorage with absolute expiry
  FE-->>Admin: Authenticated dashboard
```

### 2.2 Token Verification

[↑ Back to TOC](#table-of-contents)

Both backends independently verify:

- `aud` matches configured `GOOGLE_OAUTH_CLIENT_ID` / `VITE_GOOGLE_CLIENT_ID`
- `iss` is `accounts.google.com` or `https://accounts.google.com`
- `exp` is in the future
- `email_verified` is true
- `email` and `sub` are present

Apps Script verifies via `https://oauth2.googleapis.com/tokeninfo?id_token=...`. Express uses the same tokeninfo [endpoint](./GLOSSARY.md#endpoint).

### 2.3 Sessions

[↑ Back to TOC](#table-of-contents)

- Sessions are server-side. Apps Script keeps the live session payload in `CacheService`; the `AdminSessions` sheet stores only a SHA-256 digest of the bearer token plus user/expiry/revocation metadata. Cache keys are derived from the same digest.
- The first Apps Script request after this security migration hashes existing registry tokens and revokes all pre-migration sessions. Admins must sign in again once after deployment. Historical token values are replaced in the current sheet, but backups or prior spreadsheet versions may still contain the old values and must be protected or purged under the organization's retention policy.
- CacheService entries are capped at 6 hours. On cache miss/eviction, `getSession_` rehydrates a still-valid, non-revoked session from the digest-only registry and restores it to cache for the remaining [TTL](./GLOSSARY.md#ttl-time-to-live) (capped to 21600s).
- Express browser sessions use a same-origin `HttpOnly`, `SameSite=Lax` cookie, `Secure` in production. Unsafe cookie-authenticated requests require a matching `Origin` (configure `APP_ORIGIN` when a reverse proxy changes the request host). Express keeps its session store in process memory; restarting the process invalidates those sessions.
- Express browser clients rely on the HttpOnly cookie and store nothing in Web Storage. Apps Script-backed admin sessions are stored in `localStorage` with an absolute expiry; the current Apps Script gateway flow does not issue an HttpOnly browser cookie, so a reload restores the session until expiry. This is a security trade-off because JavaScript running on the same origin can access the token. Only the explicit local demo session uses tab-scoped `sessionStorage`. Only the explicit local demo session uses tab-scoped `sessionStorage`.
- Full booking PII is not cached in browser Web Storage for API/webhook modes. Browser-local demo mode remains local-only and is not a production security boundary.
- Session expiry is controlled by `securitySettings.sessionTimeoutHours`. User sessions are revoked on logout, suspension, role/permission changes, and administrative session revocation.

### 2.4 Legacy Key Auth Migration Bridge

[↑ Back to TOC](#table-of-contents)

Legacy `ADMIN_KEY` / `admin_login` remains only as a controlled migration bridge.

- **Apps Script**: controlled by Script Property `LEGACY_KEY_AUTH_ENABLED`. Missing or empty configuration now fails closed (`false`). Set to `true` only for a short, controlled migration or recovery window.
- **Express**: always disabled when `NODE_ENV=production`. Outside production it is enabled only when a non-empty `ADMIN_KEY` and `RANS_DEV_AUTH=true` are both explicitly configured. There is no built-in fallback credential.
- Legacy sessions are labeled clearly in audit logs as legacy owner/viewer sessions.
- Do not use legacy key auth as a permanent production mechanism.


### 2.5 Diagram overview

[↑ Back to TOC](#table-of-contents)

This document includes three Mermaid diagrams; each explains a different auth/RBAC concern:

| Diagram | Location | What it explains |
|---|---|---|
| Sequence diagram | [2.1 Google Sign-In Flow](#21-google-sign-in-flow) | End-to-end login exchange: browser gets a GIS ID credential → backend verifies it and resolves an active `AdminUsers` record → Express sets an HttpOnly cookie, while Apps Script returns a bearer session stored in localStorage with an absolute expiry. |
| Mindmap | [4. RBAC Model](#4-rbac-model) | RBAC structure at a glance: verified Google identity maps to provisioned users/roles/permissions; backend checks the required permission per action (frontend checks are presentation-only); privileged and operational actions are recorded in `ActivityLogs` with actor/target/outcome. |
| Flowchart | [11.2 Rollback](#112-rollback) | Safe rollout/recovery path: deploy new auth/RBAC version → keep legacy bridge temporarily → verify Google Sign-In → provision users/roles and confirm audit logs → disable legacy bridge. If issues occur, recover by fixing OAuth/provisioning, redeploying the previous Apps Script version, or keeping additive RBAC/audit sheets intact (no audit-history deletion). |

## 3. Bootstrap Super Admin

[↑ Back to TOC](#table-of-contents)

The initial Super Admin is provisioned idempotently.

| Where | Config | Where to set | Default in code |
|---|---|---|---|
| Production (recommended) | `BOOTSTRAP_SUPERADMIN_EMAIL` | Apps Script → Project Settings → Script properties | `ransbookingsystem@gmail.com` |
| Fresh install source default | `BOOTSTRAP_SUPERADMIN_EMAIL` / `BOOTSTRAP_SUPERADMIN_DEFAULT_EMAIL` | `src/data/rbac.ts` line 117 and `src/utils/gas/15-auth-rbac.gs` line 3 | `ransbookingsystem@gmail.com` |

Behavior:

- Created/ensured during `initialSetup` and admin-auth flows as needed.
- No password, no invitation, no self-registration.
- No email "claim": verified Google token email must match a provisioned/active admin account.
- **Handover (next installation):** set `BOOTSTRAP_SUPERADMIN_EMAIL` to the new Workspace account you control, deploy/restart as needed, then sign in with that account at `/buna`. It becomes/is ensured as active Super Admin.
- After first sign-in, provision additional admins in **Access & Roles** (least privilege). Keep >=2 trusted active Super Admins for recovery.
- **Last-active guard (enforced):** a Super Admin cannot be demoted, suspended, or deleted when they are the **last active Super Admin**. Once another active Super Admin exists, Super Admins can be managed by another Super Admin, but the system never leaves zero active Super Admins.
- To retire the old default account (`ransbookingsystem@gmail.com`), make the handover account active first, add a second trusted Super Admin, then demote/suspend/remove the old account only when it is not the last active Super Admin and policy allows.

> [!TIP]
> Keep at least 2 active Super Admins. After Google Sign-In is verified in production, disable legacy key auth (`LEGACY_KEY_AUTH_ENABLED=false`; Express prod default is disabled).

## 4. RBAC Model

[↑ Back to TOC](#table-of-contents)

```mermaid
mindmap
  root((RBAC))
    Identity
      Google Sign-In
      Verified ID token
      AdminUsers mapping
    Roles
      Super Admin
      Administrator
      Booking Manager
      Viewer
      Custom roles
    Permissions
      Dashboard
      Bookings
      Calendar
      Email
      Config
      Audit
      Users
      Roles
      System
    Enforcement
      Backend checks session
      Required permission per action
      Frontend presentation only
    Audit
      ActivityLogs
      Actor/target/outcome
      Access denied events
```

### 4.1 Default Roles

[↑ Back to TOC](#table-of-contents)

| Role | Description | Notes |
| --- | --- | --- |
| **Super Admin** | Full system access | Protected. Cannot be deleted. Has all permissions. |
| **Administrator** | Operational admin access | Cannot manage role permissions/sessions deletion by default; configurable. |
| **Booking Manager** | Booking/calendar/email operations | No config/system/user-role management. |
| **Viewer** | Read-only monitoring | View-only; no export by default. |

### 4.2 Permission Catalog

[↑ Back to TOC](#table-of-contents)

| Group | Permissions |
| --- | --- |
| Dashboard | `dashboard.view` |
| Bookings | `bookings.view`, `bookings.create`, `bookings.edit`, `bookings.approve`, `bookings.decline`, `bookings.cancel`, `bookings.complete`, `bookings.reschedule`, `bookings.export` |
| Calendar | `calendar.view`, `calendar.manage` (test/sync; date blocking requires `config.edit`) |
| Email | `emails.view`, `emails.send_test` |
| Configuration | `config.view`, `config.edit` (includes email templates and security settings), `config.manage_integrations` |
| Activity Logs | `audit.view`, `audit.export` |
| User Management | `users.view`, `users.create`, `users.edit`, `users.suspend`, `users.delete`, `users.assign_roles` |
| Role Management | `roles.view`, `roles.create`, `roles.edit`, `roles.delete`, `roles.assign_permissions` |
| System | `system.view`, `system.manage_sessions` |

> Booking [CSV](./GLOSSARY.md#csv) export requires `bookings.export`; activity-log export requires
> `audit.export`. Both are enforced in the action layer and hidden in the UI
> when absent.

### 4.3 Authorization Rules

[↑ Back to TOC](#table-of-contents)

- Backend checks permission on every protected request.
- Actor identity comes from the verified server session, never from client-supplied actor fields.
- Super Admin always has full access.
- Last active Super Admin cannot be demoted, suspended, or deleted.
- Users cannot self-delete through the admin UI/API.
- Role deletion is blocked for protected roles and roles assigned to users.
- Permission/role/status changes revoke affected active sessions for immediate effect.
- **Self-profile edit:** an authenticated user may update their own `displayName`, `username`, and avatar through the existing user-update/avatar path (`update_admin_user` / `PATCH /api/admin/users/:id`, `upload_profile_avatar` / profile avatar API) even without `users.edit`. Role/status/other-user edits still require the corresponding permissions. Username rules: required, 3–32 chars, `[A-Za-z0-9._-]`, no spaces, case-insensitive unique. Avatar uploads are stored as Drive-backed avatar files (private, resolved server-side) and shown in the admin profile/navbar account UI. Profile-only edits refresh session snapshots; role/status changes revoke sessions.

## 5. Audit Trail

[↑ Back to TOC](#table-of-contents)

### 5.1 ActivityLogs Schema

[↑ Back to TOC](#table-of-contents)

Existing columns are preserved in order:

1. `Log ID`
2. `Timestamp`
3. `Action`
4. `[Booking ID](./GLOSSARY.md#booking-id)`
5. `Actor`
6. `Status`
7. `Details`

New columns appended for backward-compatible migration:

8. `Actor User ID`
9. `Actor Google Subject ID`
10. `Actor Email`
11. `Actor Display Name`
12. `Actor Username`
13. `Actor Role`
14. `Target Type`
15. `Target ID`
16. `Previous Value`
17. `New Value`
18. `Request ID`
19. `Outcome`
20. `IP Address`
21. `User Agent`

### 5.2 Logged Actions

[↑ Back to TOC](#table-of-contents)

The audit log includes authentication, authorization, access management, and operational events, including:

- `AUTH_LOGIN_SUCCESS`, `AUTH_LOGIN_FAILED`, `AUTH_LOGOUT`, `AUTH_ACCESS_DENIED`, `AUTH_SESSION_REVOKED`
- `USER_CREATED`, `USER_UPDATED`, `USER_SUSPENDED`, `USER_ACTIVATED`, `USER_ROLE_CHANGED`, `USER_DELETED`
- `ROLE_CREATED`, `ROLE_UPDATED`, `ROLE_DELETED`
- `SUPERADMIN_CREATED`
- Existing booking/config/email/calendar/system events (`STATUS_CHANGE`, `SCHEDULE_CHANGE`, `CONFIG_UPDATE`, etc.)

### 5.3 Backward Compatibility

[↑ Back to TOC](#table-of-contents)

- Existing 6/7-column sheets are migrated in place by Apps Script header logic.
- Historical rows remain readable; missing new fields render as `-` in the UI.
- CSV export includes new fields.
- Retention/pruning continues to work on the `Timestamp` column.

## 6. Admin UI

[↑ Back to TOC](#table-of-contents)

- **Login**: Google Sign-In only in production webhook/API mode. Browser-local mode is explicitly labeled as demo/local and does not grant a real Super Admin account.
- **Akses & Peran** tab: manage users, roles, permissions, and sessions (visible based on permissions). Users can edit their own display name and username from **Akun Admin**; sensitive changes remain permission-gated.
- **Log Aktivitas**: shows actor identity, role, target, outcome, previous/new values, request metadata, and expandable details; supports filters and CSV export.

## 7. Google OAuth Setup

[↑ Back to TOC](#table-of-contents)

### 7.1 Where to get `VITE_GOOGLE_CLIENT_ID`

[↑ Back to TOC](#table-of-contents)

The value is the **OAuth 2.0 [Client ID](./GLOSSARY.md#client-id-oauth)** from Google Cloud Console. Creating it is **free** for normal Google Sign-In use.

1. Go to [Google Cloud Console](https://console.cloud.google.com/).
2. Select or create a project.
3. Configure the **OAuth consent screen** (APIs & Services → OAuth consent screen) if needed.
   - For testing, External consent with your account added as a Test User is usually enough.
4. Go to **APIs & Services → Credentials**.
5. Click **+ Create Credentials → OAuth client ID**.
6. Choose **Application type: Web application**.
7. Add **Authorized JavaScript origins**:
   - `http://localhost:3000` (local dev)
   - Your production frontend origin, e.g. `https://yourdomain.com`
8. Click **Create**.
9. Copy the **Client ID**. It looks like:
   ```text
   123456789012-abcdefghijklmno.apps.googleusercontent.com
   ```
   Use the **Client ID** only. Do **not** put the Client Secret in the frontend.

### 7.2 Configure it in RAnS Booking

[↑ Back to TOC](#table-of-contents)

Set the same Client ID in all relevant places:

- **Frontend env** (`.env.local` / `.env`, restart dev server after changing):
  ```env
  VITE_GOOGLE_CLIENT_ID=123456789012-abcdefghijklmno.apps.googleusercontent.com
  ```
- **Apps Script Script Property**: `GOOGLE_OAUTH_CLIENT_ID=<same Client ID>`
- **Express env**: `GOOGLE_OAUTH_CLIENT_ID=<same Client ID>`
- **Optional runtime config**: `googleOAuthClientId` in system config

### 7.3 Common error

[↑ Back to TOC](#table-of-contents)

If `/buna` shows:

> Google OAuth Client ID belum dikonfigurasi. Set `VITE_GOOGLE_CLIENT_ID` atau isi `googleOAuthClientId` di konfigurasi sistem.

It means the frontend cannot find a Client ID. Add `VITE_GOOGLE_CLIENT_ID` to `.env.local`, restart `npm run dev`, or set `googleOAuthClientId` in the loaded system config. Also ensure the backend has `GOOGLE_OAUTH_CLIENT_ID` for token verification.

## 8. Apps Script Properties

[↑ Back to TOC](#table-of-contents)

Set in **Apps Script → Project Settings → Script properties**:

| Property | Required | Description |
| --- | --- | --- |
| `GOOGLE_OAUTH_CLIENT_ID` | Yes (Google auth) | OAuth Web Client ID used to verify `aud`. Must match frontend `VITE_GOOGLE_CLIENT_ID`. |
| `BOOTSTRAP_SUPERADMIN_EMAIL` | Recommended | Default: `ransbookingsystem@gmail.com`. Set to your own Google/Workspace email (Script Property), or change source default in `src/data/rbac.ts` line 117 / `src/utils/gas/15-auth-rbac.gs` line 3 for fresh install. |
| `LEGACY_KEY_AUTH_ENABLED` | Optional | Defaults to `false` when missing or empty. Set `true` only during a controlled migration/recovery window. |
| `ADMIN_KEY` | Legacy bridge | Optional explicit strong secret for temporary recovery only. Never enable the bridge for normal production use. |
| `ADMIN_VIEWER_KEY` | Legacy bridge | Optional legacy read-only key. |

## 9. Apps Script Manifest (`appsscript.json`)

[↑ Back to TOC](#table-of-contents)

If you see `UrlFetchApp.fetch` permission errors during Google Sign-In, ensure the Apps Script manifest includes the required scopes. In Apps Script editor: **Project Settings → Show “appsscript.json” manifest file in editor**.

Example manifest:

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

> The key scope for Google ID token verification is `https://www.googleapis.com/auth/script.external_request`. After changing the manifest or permissions, run a function to reauthorize and deploy a **New version** of the web app.

## 10. Deployment Steps

[↑ Back to TOC](#table-of-contents)

1. Run locally:
   ```bash
   npm run build:gas
   npm run lint
   npm test
   npm run build
   ```
2. In Apps Script, paste the regenerated `google-apps-script/Code.gs`.
3. Set Script Properties (`GOOGLE_OAUTH_CLIENT_ID`, `BOOTSTRAP_SUPERADMIN_EMAIL=<handover Super Admin email>`).
4. Run `initialSetup()` once to ensure sheets/roles/bootstrap user exist.
5. [Deploy](./GLOSSARY.md#deploy--deployment) as **Web app** using a **New version**. Pasting code does not update an existing `/exec` deployment.
6. In the admin Config tab or env, set the [webhook](./GLOSSARY.md#webhook) URL and Google Client ID.
7. Sign in with the handover Super Admin email (the `BOOTSTRAP_SUPERADMIN_EMAIL` value) and verify access.
8. Create additional admin users and assign roles (keep >=2 active Super Admins).
9. Confirm `LEGACY_KEY_AUTH_ENABLED=false` (the default when the property is unset).

## 11. Migration and Rollback

[↑ Back to TOC](#table-of-contents)

### 11.1 Migration

[↑ Back to TOC](#table-of-contents)

1. Deploy new code as a new Apps Script version.
2. Keep legacy key auth disabled by default. Enable it temporarily only when a documented migration exception is required.
3. Configure Google OAuth Client ID and `BOOTSTRAP_SUPERADMIN_EMAIL` (handover account).
4. Verify the handover Super Admin email can sign in as Super Admin.
5. Provision AdminUsers and assign roles.
6. Confirm audit logs record actor identity and permission changes.
7. Disable legacy key auth.

### 11.2 Rollback

[↑ Back to TOC](#table-of-contents)

- **Auth rollback (temporary)**: only if absolutely necessary, explicitly set `LEGACY_KEY_AUTH_ENABLED=true` for a controlled recovery window, then set it back to `false` and redeploy.
- **Code rollback**: redeploy the previous Apps Script version in the Apps Script deployment UI.
- **Data rollback**: AdminUsers/Roles/RolePermissions/AdminSessions are additive sheets. Existing Bookings/Settings/ActivityLogs remain intact. Do not delete old audit columns.

```mermaid
flowchart TD
  A[Deploy new auth/RBAC version] --> B[Legacy key bridge temporarily enabled]
  B --> C{Google Sign-In verified?}
  C -- No --> D[Fix OAuth/client/origin/provisioning]
  D --> C
  C -- Yes --> E[Provision users/roles<br/>Verify audit logs]
  E --> F[Disable legacy key auth]
  F --> G{Production issue?}
  G -- No --> H[Normal operation]
  G -- Yes --> I{Issue type}
  I -->|Auth emergency| J[Temporarily enable legacy bridge<br/>Recover, then disable again]
  I -->|Code regression| K[Redeploy previous Apps Script version]
  I -->|Data concern| L[Keep additive RBAC sheets<br/>Do not delete audit history]
```

## 12. Security Notes

[↑ Back to TOC](#table-of-contents)

- No Google password is stored or accepted as an application credential; the Google ID token is used only for the login exchange.
- Express uses an HttpOnly cookie for same-origin browser sessions. Apps Script bearer tokens are stored in `localStorage` with an absolute expiry and removed on logout, auth failure, or expiry. Treat this storage as sensitive and protect the admin origin against XSS.
- Backend authorization is authoritative. All protected actions require a valid session and permission; cookie-authenticated unsafe Express requests also require a same-origin `Origin`.
- Apps Script stores token digests, not raw bearer tokens, in the current `AdminSessions` registry. The first deployment of this migration revokes existing sessions.
- Rate limiting is defense in depth: Apps Script's client bucket is caller-supplied and spoofable, and verified-email limits occur after Google token verification. Put a trusted edge/WAF rate limiter in front of an internet-facing webhook or Express service.
- Avatar uploads validate allowed MIME declarations, image magic bytes and size, and limit uploads per user. They are not decoded/re-encoded, so these checks are not a complete image-file sanitizer.
- Audit logs record denied access, privileged changes, and auth lifecycle events. Browser-local mode is not a production security boundary.

## 13. Limitations

[↑ Back to TOC](#table-of-contents)

- Express RBAC store is in-memory and intended for development/self-hosted parity; production durable storage is Google Sheets via Apps Script.
- Apps Script execution model has limited request metadata (no reliable end-user IP/User-Agent). Its client-ID rate bucket is a best-effort signal, not a trusted IP control; CacheService failures fail closed for rate-limited actions.
- Session revocation for GAS user sessions relies on CacheService token removal plus the `AdminSessions` registry. CacheService can evict early or hit the 6-hour cap; valid sessions are rehydrated from `AdminSessions` when possible, and transient registry/RBAC lookup failures are retried. Natural expiry still applies.
- Google OAuth Client ID must be configured for each frontend origin/environment.
