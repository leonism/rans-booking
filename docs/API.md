# API Documentation — RAnS Booking

Developer-facing reference for the RAnS Booking APIs.

## Current production topology

The public production API is exposed by the Cloudflare Worker in `workers/booking-mcp`. The website's Pages Functions forward same-origin `/api/*` requests to that Worker using Pages runtime variable `RANS_BOOKING_GATEWAY_ORIGIN`. AI clients connect to the Worker directly through remote MCP at `/mcp`.

The Worker uses the shared `BookingService` and forwards production booking operations to the Apps Script Web App `/exec`. Apps Script and Google Sheets remain the source of truth. The optional Express API is for local/self-hosted development and uses in-memory state by default.

| Interface | When used | Base | Authentication |
|---|---|---|---|
| **Worker REST gateway** | Production public REST and frontend Pages proxy | Worker origin, `/api/*` | Public discovery/create; existing-booking management requires Booking ID + Confirmation Code |
| **Remote MCP** | AI assistants and MCP clients | Worker origin, `/mcp` | Public discovery/create; capability auth for existing booking; server-enforced preview confirmation for mutations |
| **Apps Script webhook** | Worker upstream and administrative backend | Deployed Apps Script `/exec` | Worker POST requires matching webhook secret; admin actions require Google session/RBAC |
| **Local Express API** | Local/self-hosted development | Same origin, `/api/*` | Google Sign-In/RBAC when configured; in-memory state by default |

> Source of truth: `workers/booking-mcp/src/index.ts`, `workers/booking-mcp/src/service.ts`, `functions/api/[[path]].ts`, `functions/mcp.ts`, `src/utils/gas/*.gs`, `server/routes/*.ts`, and `src/types/booking.ts`. If this document and code diverge, follow the code and update this document.

> **AI agent integration:** see [AI_AGENT.md](./AI_AGENT.md), [Remote MCP Server](./integrations/MCP_SERVER.md), and [OpenAPI spec](./public/openapi.yaml). MCP state-changing calls require a preview and signed confirmation token. REST clients must enforce explicit human approval themselves.

> [!TIP]
> For Apps Script deployment issues, call the authenticated `ping_test` action through the configured backend and check `version`/`buildId`. The current Apps Script source declares `APP_VERSION` as `2.3.0`; deploy a **New version** after changing Apps Script code.

## Table of Contents

<details>
<summary>Show / hide</summary>

- [1. Overview](#1-overview)
  - [1.1 Webhook mode (recommended production)](#11-webhook-mode-recommended-production)
  - [1.2 Local Express mode](#12-local-express-mode)
- [2. Authentication and authorization](#2-authentication-and-authorization)
  - [2.1 Admin identity (Google Sign-In + RBAC)](#21-admin-identity-google-sign-in--rbac)
  - [2.2 Roles and permissions](#22-roles-and-permissions)
  - [2.3 Webhook sessions](#23-webhook-sessions)
  - [2.4 Local API sessions](#24-local-api-sessions)
  - [2.5 Legacy key bridge](#25-legacy-key-bridge)
  - [2.6 Public self-service auth](#26-public-self-service-auth)
- [3. Error model](#3-error-model)
  - [3.1 Webhook error shape](#31-webhook-error-shape)
  - [3.2 Local Express error shape](#32-local-express-error-shape)
- [4. Common data shapes](#4-common-data-shapes)
  - [4.1 Booking (full admin shape)](#41-booking-full-admin-shape)
  - [4.2 Sanitized public booking](#42-sanitized-public-booking)
  - [4.3 Slot availability item](#43-slot-availability-item)
  - [4.4 Date/time contract](#44-datetime-contract)
  - [4.5 Admin RBAC (Webhook)](#45-admin-rbac-webhook)
  - [4.6 Admin RBAC (Express)](#46-admin-rbac-express)
- [5. Webhook API (Google Apps Script)](#5-webhook-api-google-apps-script)
  - [5.1 Transport conventions](#51-transport-conventions)
  - [5.2 `GET /exec` — public feed](#52-get-exec--public-feed)
  - [5.3 `POST /exec` actions](#53-post-exec-actions)
  - [5.4 Action details](#54-action-details)
- [6. Local Express API](#6-local-express-api)
  - [6.1 Local transport conventions](#61-local-transport-conventions)
  - [6.2 Endpoint reference](#62-endpoint-reference)
  - [6.3 Notable local behavior differences](#63-notable-local-behavior-differences)
- [7. Security and operational notes](#7-security-and-operational-notes)
- [8. Examples](#8-examples)
  - [8.1 Webhook: test connection](#81-webhook-test-connection)
  - [8.2 Webhook: admin login](#82-webhook-admin-login)
  - [8.3 Webhook: get admin data](#83-webhook-get-admin-data)
  - [8.4 Local API: login and fetch bookings](#84-local-api-login-and-fetch-bookings)
  - [8.5 Local API: public slots](#85-local-api-public-slots)
- [9. Related docs](#9-related-docs)

</details>


## 1. Overview

[↑ Back to TOC](#table-of-contents)

### 1.1 Webhook mode (recommended production)

[↑ Back to TOC](#table-of-contents)

The [frontend](./GLOSSARY.md#frontend) sends [JSON](./GLOSSARY.md#json) to a Google Apps Script web app [deployment](./GLOSSARY.md#deploy--deployment) (`/exec`). Apps Script stores durable data in Google Sheets and can send Gmail/Calendar side effects.

- `GET` returns public config, [sanitized](./GLOSSARY.md#sanitized-data) public bookings, and sanitized [slot](./GLOSSARY.md#slot) availability.
- `POST` dispatches by `action` in the JSON body.
- `doPost` is serialized with `LockService.getScriptLock()` (15s wait) to reduce concurrent write conflicts.

### 1.2 Local Express mode

[↑ Back to TOC](#table-of-contents)

> [!WARNING]
> Local Express data is in-memory and starts empty on boot (`server/state.ts`); restart wipes it. Also, `npm run dev` does **not** force local API mode: if a webhook URL is configured, the frontend uses webhook mode and real Sheet data. See Data modes in root `README.md` (section 5).

`server.ts` exposes REST endpoints under `/api/*`. It is useful for local development and self-hosted demos, but state is **in-memory** and not durable.

> **Admin UI shortcuts & accessibility:** Keyboard shortcuts, global search query syntax, and accessibility behavior are documented in [`ADMIN-GUIDE.md`](./ADMIN-GUIDE.md) and [`DESIGN.md`](./DESIGN.md). These are UI concerns; API contracts remain unchanged.

## 2. Authentication and authorization

[↑ Back to TOC](#table-of-contents)

### 2.1 Admin identity (Google Sign-In + RBAC)

[↑ Back to TOC](#table-of-contents)

- Primary admin auth: `admin_google_login` (webhook) / `POST /api/admin/google-login` (Express) with a Google ID credential.
- Backend verifies `aud`, `iss`, `exp`, `email_verified`, and `sub`, then maps the email/subject to an active `AdminUsers` record.
- Sessions are server-side. Express sets an `HttpOnly`, `SameSite=Lax` cookie (`Secure` in production) and does not return the bearer token in JSON. Apps Script returns a session token that the frontend persists in `localStorage` together with its absolute expiry (GAS is cross-origin and cannot set a cookie). The token is cleared on logout, on auth failure, and when the expiry passes. Only the local demo identity uses tab-scoped `sessionStorage`.
- Every protected action/route checks session validity and required [permission](./GLOSSARY.md#permission). Frontend permission checks are presentation-only.

```mermaid
sequenceDiagram
  autonumber
  participant FE as Admin FE
  participant GIS as Google Identity Services
  participant API as Webhook/Express
  participant RBAC as AdminUsers/Roles/Session

  FE->>GIS: Request Google credential
  GIS-->>FE: ID credential JWT
  FE->>API: admin_google_login {credential}
  API->>API: Verify aud/iss/exp/email_verified/sub
  API->>RBAC: Resolve active user + role + permissions
  RBAC-->>API: Authorized admin identity
  API->>RBAC: Create server-side session
  alt Express
    API-->>FE: HttpOnly cookie + user/permissions (no token in JSON)
    FE->>API: Protected action with same-origin cookie
  else Apps Script
    API-->>FE: session token + user/permissions
    FE->>FE: Persist webhook token + absolute expiry in localStorage
    FE->>API: Protected action with in-memory token
  end
  API->>RBAC: Validate session + permission
  API-->>FE: Authorized response / 401/403
```

### 2.2 Roles and permissions

[↑ Back to TOC](#table-of-contents)

Default roles: **Super Admin**, **Administrator**, **Booking Manager**, **Viewer**. Custom roles are supported.
Super Admin has all permissions and is protected. The last active Super Admin cannot be demoted, suspended, or deleted.

Permission groups include dashboard, bookings, calendar, emails, config, audit, users, roles, and system. See `docs/AUTHENTICATION.md` for the full matrix.

### 2.3 Webhook sessions

[↑ Back to TOC](#table-of-contents)

- Login: `admin_google_login` with `{ action, credential }`.
- Current user: `get_auth_me` with `{ action, token }`.
- Logout: `admin_logout`.
- Admin actions pass `token`/`sessionToken`.
- [TTL](./GLOSSARY.md#ttl-time-to-live) follows `securitySettings.sessionTimeoutHours`. Apps Script session payloads are cached in CacheService (6h cap) and rehydrated from the digest-only `AdminSessions` registry on cache miss/eviction. The first token-digest migration revokes all pre-migration sessions once; admins must sign in again after that deployment.

### 2.4 Local API sessions

[↑ Back to TOC](#table-of-contents)

- Login: `POST /api/admin/google-login` with `{ credential }`.
- Current user: `GET /api/admin/me`; browser requests use the HttpOnly cookie, while trusted non-browser clients may use a bearer credential.
- Logout: `POST /api/admin/logout` clears the cookie and revokes the session.
- Browser admin routes use the HttpOnly same-origin cookie. Cookie-authenticated unsafe methods require a matching `Origin`; configure `APP_ORIGIN` behind a reverse proxy if the public Host differs. Explicit bearer credentials remain supported for trusted clients.

### 2.5 Legacy key bridge

[↑ Back to TOC](#table-of-contents)

Legacy key authentication is **disabled by default**. Apps Script fails closed when `LEGACY_KEY_AUTH_ENABLED` is missing or empty; set it to `true` only for a documented, temporary recovery/migration window. Express always disables legacy login in production and enables it outside production only when a non-empty `ADMIN_KEY` and `RANS_DEV_AUTH=true` are both explicitly configured. No built-in key exists, and initial Apps Script setup does not create one.

### 2.6 Public self-service auth

[↑ Back to TOC](#table-of-contents)

Public self-service endpoints/actions require `bookingId` + `confirmationCode`. They do not use admin session tokens and return sanitized booking data.

## 3. Error model

[↑ Back to TOC](#table-of-contents)

### 3.1 Webhook error shape

[↑ Back to TOC](#table-of-contents)

Most webhook failures return JSON:

```json
{
  "success": false,
  "error": "Human-readable message",
  "code": "OPTIONAL_CODE"
}
```

Common codes/status patterns:

| Code / Status | Meaning |
| --- | --- |
| `AUTH_REQUIRED` | Missing/invalid/expired admin session |
| `FORBIDDEN` / `WRITE_ACCESS_REQUIRED` | Viewer session attempted a mutating action |
| `AUTH_FAILED` | Wrong admin key |
| `LOCKED_OUT` | Too many failed login attempts (global lockout in Apps Script) |
| `INVALID_RESPONSE` (client-side) | Client received non-JSON response (often wrong URL or stale deployment HTML) |

> Webhook handlers often return HTTP 200 with `success: false`; the client checks the JSON body.

### 3.2 Local Express error shape

[↑ Back to TOC](#table-of-contents)

```json
{
  "success": false,
  "error": "Human-readable message",
  "code": "OPTIONAL_CODE"
}
```

Uses HTTP status codes (`400`, `401`, `403`, `404`, `429`, `501`, `502`, etc.).

## 4. Common data shapes

[↑ Back to TOC](#table-of-contents)

### 4.1 Booking (full admin shape)

[↑ Back to TOC](#table-of-contents)

Defined in `src/types/booking.ts`. Important fields:

```ts
interface Booking {
  id: string;                 // e.g. RANS-202611-482
  createdAt: string;          // ISO timestamp
  visitorName: string;
  email: string;
  whatsapp: string;
  organization?: string;
  visitDate: string;          // YYYY-MM-DD (local calendar date)
  timeSlotStart: string;      // HH:mm
  timeSlotEnd: string;        // HH:mm
  visitorCount: number;
  purpose: string;            // visit purpose id
  donationNotes: string;
  status: 'pending' | 'approved' | 'declined' | 'completed' | 'cancelled' | 'no_show';
  adminNotes?: string;
  reminderSent?: boolean;
  thankYouSent?: boolean;
  confirmationCode: string;   // e.g. KNF-48213
  consentVersion?: string;
  calendarEventId?: string;
  calendarSyncedAt?: string;
  calendarId?: string;
  actualVisitorCount?: number;
  attendanceStatus?: 'attended' | 'partial' | 'no_show' | 'unknown';
  attendedAt?: string;
  attendanceNotes?: string;
}
```

### 4.2 Sanitized public booking

[↑ Back to TOC](#table-of-contents)

Public endpoints return only capacity-safe fields:

```json
{
  "id": "RANS-202611-482",
  "visitDate": "2026-11-12",
  "timeSlotStart": "10:00",
  "timeSlotEnd": "11:00",
  "visitorCount": 4,
  "status": "pending"
}
```

### 4.3 Slot availability item

[↑ Back to TOC](#table-of-contents)

Webhook `GET /exec` availability and local `/api/slots` include slot availability. Public webhook availability is sanitized. Availability is purpose-aware for **Hari Acara Khusus** (`SystemConfig.specialEventDays`): `full_day` events reserve the whole date for the linked event `purposeId`; `time_window` events reserve only `startTime-endTime` for the event purpose while normal purposes can book outside the window. Booking create/reschedule validation rejects mismatched purpose/window combinations on event days. Master toggles (`timeSlotBlockersEnabled`, `blockedDatesEnabled`, `recurringBlockedDatesEnabled`, `specialEventDaysEnabled`, all default `true`) gate their respective blocker/exception/special-event rules in availability and validation.

```json
{
  "start": "09:00",
  "end": "10:00",
  "remainingCapacity": 6,
  "isAvailable": true,
  "reason": "",
  "warning": "optional"
}
```

### 4.4 Date/time contract

[↑ Back to TOC](#table-of-contents)

- Calendar date: `YYYY-MM-DD` local date, never derived with UTC slicing.
- Time: `HH:mm` 24-hour.
- `dateFormat`/`timeFormat` in config affect display only.

### 4.5 Admin RBAC (Webhook)

[↑ Back to TOC](#table-of-contents)

| Action | Auth | Purpose |
| --- | --- | --- |
| `admin_google_login` | Google credential | Verify Google ID token and create [RBAC](./GLOSSARY.md#rbac-role-based-access-control) session |
| `get_auth_me` | token | Current authenticated user + permissions |
| `list_admin_users` | `users.view` | List admin users |
| `create_admin_user` | `users.create` | Create admin user |
| `update_admin_user` | auth required; `users.edit` for other users, self can edit own `displayName`/`username`, `users.suspend` for status, `users.assign_roles` for role | Update user profile/status/role. Username: required, 3–32, `[A-Za-z0-9._-]`, unique case-insensitive. |
| `upload_profile_avatar` | authenticated user session | Upload own profile avatar (`fileName`, `mimeType`, `dataBase64`); stores avatar in Drive and returns resolved avatar URL + updated user. |
| `delete_admin_user` | `users.delete` | Delete user (guards last Super Admin/self) |
| `list_roles` | `roles.view` | List roles |
| `upsert_role` | `roles.create`/`roles.edit` + `roles.assign_permissions` | Create or update role |
| `delete_role` | `roles.delete` | Delete unused non-protected role |
| `list_admin_sessions` | `system.manage_sessions` | List active user sessions |
| `revoke_admin_sessions` | `system.manage_sessions` | Revoke active sessions for a user |

### 4.6 Admin RBAC (Express)

[↑ Back to TOC](#table-of-contents)

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| POST | `/api/admin/google-login` | Google credential | Verify Google ID token and create RBAC session |
| GET | `/api/admin/me` | bearer | Current authenticated user + permissions |
| GET | `/api/admin/users` | `users.view` | List users |
| POST | `/api/admin/users` | `users.create` | Create user |
| PATCH | `/api/admin/users/:id` | auth; self can edit own `displayName`/`username`, else `users.edit`; `users.assign_roles` for role; `users.suspend` for status | Update user |
| DELETE | `/api/admin/users/:id` | `users.delete` | Delete user |
| POST | `/api/admin/users/:id/revoke-sessions` | `system.manage_sessions` | Revoke sessions |
| GET | `/api/admin/sessions` | `system.manage_sessions` | List active sessions (optional `?userId=` filter) |
| GET | `/api/admin/roles` | `roles.view` | List roles |
| POST | `/api/admin/roles` | `roles.create` | Create role |
| PATCH | `/api/admin/roles/:id` | `roles.edit` | Update role |
| DELETE | `/api/admin/roles/:id` | `roles.delete` | Delete role |

## 5. Webhook API (Google Apps Script)

[↑ Back to TOC](#table-of-contents)

### 5.1 Transport conventions

[↑ Back to TOC](#table-of-contents)

- **Base URL:** your deployed Apps Script web app URL ending in `/exec`.
- **POST content type:** `text/plain;charset=utf-8` (simple CORS request; avoids preflight).
- **POST body:** JSON string with `action`.
- **Success:** `success: true`.
- **Failure:** `success: false` with `error` and optional `code`.

### 5.2 `GET /exec` — public feed

[↑ Back to TOC](#table-of-contents)

Returns public config, sanitized bookings, and availability for the next configured advance window.

**Response (shape):**

```json
{
  "success": true,
  "version": "2.3.0",
  "buildId": "...",
  "config": { "...sanitized public config..." },
  "bookings": [ { "...sanitized booking..." } ],
  "availability": {
    "2026-11-12": [
      { "start": "09:00", "end": "10:00", "remainingCapacity": 10, "isAvailable": true, "reason": "" }
    ]
  }
}
```

**Public config omits/sanitizes sensitive/internal fields**, including `googleSheetId`, `googleSheetWebhookUrl`, `emailTemplates`, `notificationSettings`, `automationSettings`; exposes only `securitySettings.consentVersion`; removes `calendarSettings.calendarId`; and exposes only public self-service flags in `approvalWorkflow`.

**Sanitized bookings** contain only `visitDate`, `timeSlotStart`, `timeSlotEnd`, `visitorCount`, and `status` — no booking id, visitor name, email, or phone.

### 5.3 `POST /exec` actions

[↑ Back to TOC](#table-of-contents)

#### 5.3.1 Public/admin action reference

[↑ Back to TOC](#table-of-contents)

| Action | Auth | Purpose | Main request fields | Success [payload](./GLOSSARY.md#payload) highlights |
| --- | --- | --- | --- | --- |
| `ping_test` | none | Health/connectivity test | `action` | `message`, `spreadsheetName`, `version`, `buildId`, `capabilities`, `timestamp` |
| `admin_login` | admin key | Create admin session | `key` | `token`, `role`, `expiresInSeconds` |
| `admin_logout` | token optional | Remove session | `sessionToken`/`token` | `success` |
| `get_admin_data` | admin session + `dashboard.view` | Config for the admin shell; bookings only with `bookings.view`/`calendar.view` | `sessionToken` | `config`, `bookings`, `version` |
| `get_logs` | admin session | Filtered/paginated activity logs | `sessionToken`, `limit`, `offset`, `actionFilter`, `actor`, `search`, `from`, `to` | `logs`, `total` |
| `get_booking_status_history` | admin session + `bookings.view` | Per-booking status timeline (from ActivityLogs) | `sessionToken`, `bookingId` | `history[]` (`timestamp`, `action`, `status`, `previousStatus`, `actor`, `how`, `source`, `details`) |
| `save_config` | owner | Persist config, read-back verify | `sessionToken`, `config` | `config` (canonical persisted), `savedAt`, `verified` |
| `create_booking` | none | Public booking submission | `booking` | `booking`, `message`, optional `duplicate` |
| `admin_create_booking` | owner | Manual admin booking | `sessionToken`, `booking` | `booking`, `message`, optional `duplicate` |
| `update_status` | owner | Change booking status/admin notes | `sessionToken`, `bookingId`, `status`, `adminNotes?` | `booking` |
| `update_booking_schedule` | owner | Reschedule pending/approved booking | `sessionToken`, `bookingId`, `visitDate`, `timeSlotStart`, `skipNotification?` | `booking`, optional `unchanged` |
| `send_test_email` | token + `emails.send_test` | Send test email to contact email and optional additional recipients | `sessionToken`, `subject`, `body`, `additionalRecipients?` | `message` |
| `test_calendar_connection` | admin session | Test calendar connectivity | `sessionToken`, `calendarId?` | `calendarName`, `calendarId`, `message` |
| `sync_booking_calendar` | owner | Manual calendar sync/resync for booking | `sessionToken`, `bookingId` | `booking` |
| `lookup_public_booking` | booking ID + confirmation code | Public self-service lookup | `bookingId`, `confirmationCode` | sanitized `booking`, `permissions` |
| `public_cancel_booking` | booking ID + confirmation code | Public self-service cancel | `bookingId`, `confirmationCode`, `reason?`, `lang?` | sanitized `booking`, `message` |
| `public_reschedule_booking` | booking ID + confirmation code | Public self-service reschedule | `bookingId`, `confirmationCode`, `visitDate`, `timeSlotStart` | sanitized `booking`, `message` |

### 5.4 Action details

[↑ Back to TOC](#table-of-contents)

#### 5.4.1 `ping_test`

[↑ Back to TOC](#table-of-contents)

Request:

```json
{ "action": "ping_test" }
```

Response:

```json
{
  "success": true,
  "message": "Pong! Google Apps Script webhook aktif dan merespons normal.",
  "spreadsheetName": "RAnS Booking",
  "version": "2.3.0",
  "buildId": "...",
  "capabilities": { "...": true },
  "timestamp": "2026-..."
}
```

#### 5.4.2 `admin_login`

**Temporary Apps Script recovery/migration action only.** It is disabled unless Script Property `LEGACY_KEY_AUTH_ENABLED=true` is explicitly set. Do not enable it for normal production operation.

[↑ Back to TOC](#table-of-contents)

Request:

```json
{ "action": "admin_login", "key": "YOUR_EXPLICITLY_CONFIGURED_RECOVERY_KEY" }
```

Success:

```json
{ "success": true, "token": "...", "role": "owner", "expiresInSeconds": 21600 }
```

Possible failures: `AUTH_FAILED`, `LOCKED_OUT`.

#### 5.4.3 `get_admin_data`

[↑ Back to TOC](#table-of-contents)

Request:

```json
{ "action": "get_admin_data", "sessionToken": "..." }
```

Success: full `config` and full `bookings` array. Also triggers auto-completion check (best effort).

#### 5.4.4 `get_logs`

[↑ Back to TOC](#table-of-contents)

Request:

```json
{
  "action": "get_logs",
  "sessionToken": "...",
  "limit": 50,
  "offset": 0,
  "actionFilter": "STATUS_CHANGE",
  "actor": "Admin",
  "search": "RANS-202611-001",
  "from": "2026-11-01",
  "to": "2026-11-30"
}
```

Success:

```json
{
  "success": true,
  "logs": [
    {
      "id": "log-...",
      "timestamp": "2026-11-12T03:00:00.000Z",
      "action": "EMAIL_APPROVAL",
      "actor": "Admin",
      "status": "sent",
      "details": "Jadwal Disetujui untuk ... — Subjek: ...",
      "bookingId": "RANS-202611-001"
    }
  ],
  "total": 123
}
```

`status` is optional for legacy/general log rows and used by email automation lifecycle logs (`sent`, `skipped`, `failed`).

#### 5.4.5 `save_config`

[↑ Back to TOC](#table-of-contents)

Owner-only. Persists config to Settings sheet and **read-back verifies** before success.

Request:

```json
{ "action": "save_config", "sessionToken": "...", "config": { "...SystemConfig..." } }
```

Success:

```json
{ "success": true, "config": { "...persisted canonical config..." }, "savedAt": "...", "verified": true }
```

If verification fails, response is `success: false` with error and may include read-back config.

#### 5.4.6 `create_booking` (public)

[↑ Back to TOC](#table-of-contents)

Request:

```json
{
  "action": "create_booking",
  "booking": {
    "id": "optional-client-generated-id",
    "createdAt": "optional ISO",
    "visitorName": "Budi Santoso",
    "email": "budi@example.com",
    "whatsapp": "081234567890",
    "organization": "Komunitas",
    "visitDate": "2026-11-12",
    "timeSlotStart": "10:00",
    "timeSlotEnd": "11:00",
    "visitorCount": 4,
    "purpose": "donation",
    "donationNotes": "...",
    "consentVersion": "v1"
  }
}
```

Notes:
- Server validates rules/capacity; client-side availability is not authoritative.
- Same `id` + same email is treated as [idempotent](./GLOSSARY.md#idempotency--idempotent) retry and may return `duplicate: true`.
- Same `id` + different email gets a fresh booking ID (prevents confirmation-code leakage).

#### 5.4.7 `admin_create_booking`

[↑ Back to TOC](#table-of-contents)

Owner-only. Same validation family, actor is admin. Returns created booking.

#### 5.4.8 `update_status`

[↑ Back to TOC](#table-of-contents)

Owner-only.

```mermaid
flowchart TD
  A[update_status request] --> B[Validate session + permission]
  B --> C[Validate booking/status/notes rules]
  C --> D{skipNotification?}
  D -- Yes --> E[Skip status notification emails]
  D -- No --> F[Send status email by event/status policy]
  E --> G[Run calendar lifecycle sync]
  F --> G
  G --> H[Write audit log + return booking]
```

Request:

```json
{
  "action": "update_status",
  "sessionToken": "...",
  "bookingId": "RANS-202611-001",
  "status": "approved",
  "adminNotes": "optional",
  "skipNotification": false
}
```

Valid statuses: `pending`, `approved`, `declined`, `completed`, `cancelled`, `no_show`.

Side effects (best effort, config-dependent):
- `approved` → `approvalNotification` email (if enabled).
- `completed` → `thankYouNote` only when not already sent and `shouldSendThankYou_`/automation policy allows.
- `declined` → `rejectionNotification` email (if enabled).
- `no_show` → no status notification email.
- `cancelled` → no status notification email for admin-initiated status updates; guest self-service cancellation via `public_cancel_booking` sends the `cancellation` template when enabled.
- Calendar lifecycle [sync](./GLOSSARY.md#sync--synchronize) still runs for status updates.
- `skipNotification: true` skips status notification emails for that update (used by admin Undo), while keeping calendar lifecycle sync.
- Audit: writes `STATUS_CHANGE` to ActivityLogs with real actor (session user), `previousValue/newValue` status JSON, and metadata `how=manual`, `source=admin_dashboard`.

#### 5.4.8a `get_booking_status_history`

[↑ Back to TOC](#table-of-contents)

Admin session + `bookings.view`.

Returns per-booking status progress timeline from ActivityLogs (append-only). Includes registration (`BOOKING_CREATE`) and status changes (`STATUS_CHANGE`).

Request:

```json
{
  "action": "get_booking_status_history",
  "sessionToken": "...",
  "bookingId": "RANS-202611-001"
}
```

Success:

```json
{
  "success": true,
  "history": [
    {
      "id": "log-...",
      "timestamp": "2026-...",
      "action": "BOOKING_CREATE",
      "status": "pending",
      "previousStatus": "",
      "actor": "Public",
      "how": "public_submit",
      "source": "public_form",
      "details": "..."
    }
  ]
}
```

#### 5.4.9 `update_booking_schedule`

[↑ Back to TOC](#table-of-contents)

Owner-only. For pending bookings, `allowPendingScheduleEdit` must be enabled; for approved bookings, `allowApprovedScheduleEdit` must be enabled.

Request:

```json
{
  "action": "update_booking_schedule",
  "sessionToken": "...",
  "bookingId": "RANS-202611-001",
  "visitDate": "2026-11-13",
  "timeSlotStart": "09:00",
  "skipNotification": false
}
```

Validates slot availability and capacity. Sends schedule-change notification and syncs calendar (best effort). `skipNotification: true` skips the schedule-change notification email (used by admin Undo) while keeping calendar lifecycle sync.

If the requested `visitDate` and slot start/end are identical to the current booking schedule, the backend returns:

```json
{ "success": true, "booking": { "...": "..." }, "unchanged": true }
```

In this unchanged case, no booking write, no schedule-change email, and no schedule-change activity log are performed.

#### 5.4.10 `send_test_email`

[↑ Back to TOC](#table-of-contents)

Requires `emails.send_test`. Sends a rendered test email to `config.contactEmail`. Optional `additionalRecipients` are validated as emails, deduped, excluded if same as contact email, and capped at 20.

Request:

```json
{
  "action": "send_test_email",
  "sessionToken": "...",
  "subject": "Test {{visitorName}}",
  "body": "Hello {{bookingId}}",
  "additionalRecipients": ["admin2@example.com"]
}
```

#### 5.4.11 `test_calendar_connection`

[↑ Back to TOC](#table-of-contents)

Admin session required (read-level action in router; implementation checks session). Optional `calendarId` can be passed.

Request:

```json
{ "action": "test_calendar_connection", "sessionToken": "...", "calendarId": "optional" }
```

#### 5.4.12 `sync_booking_calendar`

[↑ Back to TOC](#table-of-contents)

Owner-only manual calendar sync/resync for a booking.

Request:

```json
{ "action": "sync_booking_calendar", "sessionToken": "...", "bookingId": "RANS-202611-001" }
```

#### 5.4.13 `lookup_public_booking`

[↑ Back to TOC](#table-of-contents)

Public self-service lookup. Requires self-service enabled in config.

Request:

```json
{
  "action": "lookup_public_booking",
  "bookingId": "RANS-202611-001",
  "confirmationCode": "KNF-48213"
}
```

Success:

```json
{
  "success": true,
  "booking": { "...sanitized booking..." },
  "permissions": { "canCancel": true, "canReschedule": true }
}
```

#### 5.4.14 `public_cancel_booking`

[↑ Back to TOC](#table-of-contents)

```mermaid
flowchart TD
  A[public_cancel_booking] --> B[Validate public self-service enabled + ID/confirmation code]
  B --> C[Check cancel policy/status/reason]
  C --> D[Update status to cancelled]
  D --> E[Sync calendar lifecycle]
  E --> F[Send cancellation email if enabled]
  F --> G[Return sanitized booking + message]
```

Request:

```json
{
  "action": "public_cancel_booking",
  "bookingId": "RANS-202611-001",
  "confirmationCode": "KNF-48213",
  "reason": "optional depending on policy"
}
```

Policy-gated by `approvalWorkflow.publicSelfServiceEnabled` and `publicCancelEnabled` (and status rules).

#### 5.4.15 `public_reschedule_booking`

[↑ Back to TOC](#table-of-contents)

```mermaid
flowchart TD
  A[public_reschedule_booking] --> B[Validate self-service/reschedule enabled<br/>and ID+confirmation code]
  B --> C[Validate target slot/capacity/rules]
  C --> D[Update booking schedule]
  D --> E[Send schedule-change email if enabled]
  E --> F[Sync calendar lifecycle]
  F --> G[Return sanitized booking + message]
```

Request:

```json
{
  "action": "public_reschedule_booking",
  "bookingId": "RANS-202611-001",
  "confirmationCode": "KNF-48213",
  "visitDate": "2026-11-13",
  "timeSlotStart": "09:00"
}
```

Policy-gated by public self-service/reschedule flags. Validates public slot/capacity, sends schedule-change email, syncs calendar, logs.

## 6. Local Express API

[↑ Back to TOC](#table-of-contents)

### 6.1 Local transport conventions

[↑ Back to TOC](#table-of-contents)

- **Base:** same origin as app server (default `http://localhost:3000`).
- **JSON:** `Content-Type: application/json` for request bodies.
- **Auth:** `Authorization: Bearer <token>` for protected routes.
- **Durability:** in-memory only. Restart clears data.

### 6.2 Endpoint reference

[↑ Back to TOC](#table-of-contents)

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/health` | none | Health/mode probe |
| GET | `/api/config` | none | Sanitized public config |
| GET | `/api/public/bookings` | none | Sanitized capacity bookings |
| GET | `/api/slots?date=YYYY-MM-DD` | none | Slot availability + daily capacity for date |
| GET | `/api/calendar-summary?year=YYYY&month=M` | none | Daily capacity map for month |
| POST | `/api/bookings` | none | Public booking submission |
| POST | `/api/public/bookings/lookup` | bookingId + confirmationCode | Public self-service lookup (capability auth) |
| POST | `/api/public/bookings/cancel` | bookingId + confirmationCode | Public self-service cancel (capability auth) |
| POST | `/api/public/bookings/reschedule` | bookingId + confirmationCode | Public self-service reschedule (capability auth) |
| POST | `/api/admin/login` | key in body | Create admin session |
| POST | `/api/admin/logout` | bearer | End session |
| GET | `/api/bookings` | bearer | Full bookings (admin), optional `status`, `date` filters |
| POST | `/api/admin/bookings` | owner | Manual admin booking |
| GET | `/api/bookings/:id/status-history` | bearer + `bookings.view` | Booking status progress timeline from ActivityLogs |
| PATCH | `/api/bookings/:id/status` | owner | Update status/admin notes |
| PATCH | `/api/bookings/:id/schedule` | owner | Reschedule pending booking (local mode rules) |
| PUT | `/api/config` | owner | Save config |
| GET | `/api/logs` | bearer | Audit logs query/pagination |
| GET | `/api/apps-script/code` | bearer | Render generated Apps Script code |
| POST | `/api/sheets/test-webhook` | owner | Proxy webhook ping test |
| POST | `/api/admin/email/test` | owner | Returns 501 in local/API mode |

### 6.3 Notable local behavior differences

[↑ Back to TOC](#table-of-contents)

- **No Gmail/Calendar side effects** like Apps Script webhook mode. Some routes explicitly note email/calendar not available locally.
- **Schedule edit route**: local route currently enforces pending schedule edit (`allowPendingScheduleEdit`) and pending status; GAS webhook also supports approved reschedule when `allowApprovedScheduleEdit` is enabled. Treat GAS as the richer [production](./GLOSSARY.md#production) backend.
- **Public config sanitization** differs slightly in implementation details; always rely on server response. Do not expose secrets from admin config to public clients.
- **Logs/sessions/config/bookings** are in-memory.

## 7. Security and operational notes

[↑ Back to TOC](#table-of-contents)

- **Never expose admin keys in frontend code or repo.** Keys belong in Script Properties (GAS) or server environment variables (Express).
- **Public endpoints must not return [PII](./GLOSSARY.md#pii-personal-data).** Use sanitized public booking/config shapes.
- **Webhook deployment version matters.** After updating GAS code, paste generated `Code.gs` and publish **Manage deployments > Edit > New version**. `ping_test` `version`/`buildId` helps detect stale deployments.
- **[Read-back verification](./GLOSSARY.md#read-back-verification):** `save_config` success should be trusted only when backend confirms persisted config.
- **CORS/preflight:** webhook POST uses `text/plain` intentionally. Do not change to `application/json` without considering Apps Script [CORS](./GLOSSARY.md#cors) behavior.
- **Rate/lockout:** Apps Script login lockout is global (no client IP). Express applies per-IP limits to public feeds and per-IP/email limits to booking creation; Apps Script applies CacheService limits to public create and self-service actions.

## 8. Examples

[↑ Back to TOC](#table-of-contents)

### 8.1 Webhook: test connection

[↑ Back to TOC](#table-of-contents)

```bash
curl -X POST "https://script.google.com/macros/s/.../exec" \
  -H "Content-Type: text/plain;charset=utf-8" \
  -d '{"action":"ping_test"}'
```

### 8.2 Webhook: admin login

[↑ Back to TOC](#table-of-contents)

```bash
curl -X POST "https://script.google.com/macros/s/.../exec" \
  -H "Content-Type: text/plain;charset=utf-8" \
  -d '{"action":"admin_login","key":"YOUR_KEY"}'
```

### 8.3 Webhook: get admin data

[↑ Back to TOC](#table-of-contents)

```bash
curl -X POST "https://script.google.com/macros/s/.../exec" \
  -H "Content-Type: text/plain;charset=utf-8" \
  -d '{"action":"get_admin_data","sessionToken":"YOUR_SESSION_TOKEN"}'
```

### 8.4 Local API: login and fetch bookings

[↑ Back to TOC](#table-of-contents)

```bash
# Sign in with a valid Google ID credential. Express sets an HttpOnly cookie.
curl -i -c /tmp/rans-cookies.txt -X POST "http://localhost:3000/api/admin/google-login" \
  -H "Content-Type: application/json" \
  -d '{"credential":"YOUR_GOOGLE_ID_TOKEN"}'

# Reuse the cookie jar for protected API requests.
curl -b /tmp/rans-cookies.txt "http://localhost:3000/api/bookings"

### 8.5 Local API: public slots

[↑ Back to TOC](#table-of-contents)

```bash
curl "http://localhost:3000/api/slots?date=2026-11-12"
```

## 9. Related docs

[↑ Back to TOC](#table-of-contents)

- [README.md](/README) — operations, deployment, and high-level webhook/local API notes.
- [ARCHITECTURE.md](./ARCHITECTURE.md) — system architecture, contracts, and invariants.
- [INSTALLATION.md](./INSTALLATION.md) — setup, deployment, and maintenance.
- [USERGUIDE.md](./USERGUIDE.md) — visitor booking and self-service guide.
- [ADMIN-GUIDE.md](./ADMIN-GUIDE.md) — staff and administrator workflows.
- [DIAGRAM.md](./DIAGRAM.md) — flow and journey diagrams.
