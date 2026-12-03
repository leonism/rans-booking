# API Documentation — RAnS Booking

Developer-facing reference for the RAnS Booking APIs.

This project has **two backend interfaces** with similar domain behavior but different transport shapes:

| Interface | When used | Base | Auth |
| --- | --- | --- | --- |
| **Google Apps Script Webhook API** | Production/default when `googleSheetWebhookUrl` is configured | Deployed Apps Script `/exec` URL | Session token from `admin_login` for admin actions; booking ID + confirmation code for public self-service |
| **Local Express API** | Local/self-hosted mode (`server.ts`) when no webhook is configured and `/api/health` responds | Same origin, `/api/*` | Bearer token from `POST /api/admin/login` for admin routes |

> Source of truth: implementation in `src/utils/gas/*.gs` (webhook), `server/routes/*.ts` (local API), `src/utils/apiClient.ts` (client transport), and `src/types/booking.ts`. If this document and code diverge, follow the code and update this document.

## Table of Contents

- [Overview](#overview)
  - [Webhook mode (recommended production)](#webhook-mode-recommended-production)
  - [Local Express mode](#local-express-mode)
- [Authentication and authorization](#authentication-and-authorization)
  - [Admin identity (Google Sign-In + RBAC)](#admin-identity-google-sign-in--rbac)
  - [Roles and permissions](#roles-and-permissions)
  - [Webhook sessions](#webhook-sessions)
  - [Local API sessions](#local-api-sessions)
  - [Legacy key bridge](#legacy-key-bridge)
  - [Public self-service auth](#public-self-service-auth)
- [Error model](#error-model)
  - [Webhook error shape](#webhook-error-shape)
  - [Local Express error shape](#local-express-error-shape)
- [Common data shapes](#common-data-shapes)
  - [Booking (full admin shape)](#booking-full-admin-shape)
  - [Sanitized public booking](#sanitized-public-booking)
  - [Slot availability item](#slot-availability-item)
  - [Date/time contract](#datetime-contract)
  - [Admin RBAC (Webhook)](#admin-rbac-webhook)
  - [Admin RBAC (Express)](#admin-rbac-express)
- [Webhook API (Google Apps Script)](#webhook-api-google-apps-script)
  - [Transport conventions](#transport-conventions)
  - [`GET /exec` — public feed](#get-exec--public-feed)
  - [`POST /exec` actions](#post-exec-actions)
  - [Action details](#action-details)
- [Local Express API](#local-express-api)
  - [Local transport conventions](#local-transport-conventions)
  - [Endpoint reference](#endpoint-reference)
  - [Notable local behavior differences](#notable-local-behavior-differences)
- [Security and operational notes](#security-and-operational-notes)
- [Examples](#examples)
  - [Webhook: test connection](#webhook-test-connection)
  - [Webhook: admin login](#webhook-admin-login)
  - [Webhook: get admin data](#webhook-get-admin-data)
  - [Local API: login and fetch bookings](#local-api-login-and-fetch-bookings)
  - [Local API: public slots](#local-api-public-slots)
- [Related docs](#related-docs)

## Overview

### Webhook mode (recommended production)

The frontend sends JSON to a Google Apps Script web app deployment (`/exec`). Apps Script stores durable data in Google Sheets and can send Gmail/Calendar side effects.

- `GET` returns public config, sanitized public bookings, and sanitized slot availability.
- `POST` dispatches by `action` in the JSON body.
- `doPost` is serialized with `LockService.getScriptLock()` (15s wait) to reduce concurrent write conflicts.

### Local Express mode

`server.ts` exposes REST endpoints under `/api/*`. It is useful for local development and self-hosted demos, but state is **in-memory** and not durable.

> **Admin UI shortcuts & accessibility:** Keyboard shortcuts, global search query syntax, and accessibility behavior are documented in [`USERGUIDE.md`](./USERGUIDE.md) and [`DESIGN.md`](./DESIGN.md). These are UI concerns; API contracts remain unchanged.

## Authentication and authorization

### Admin identity (Google Sign-In + RBAC)

- Primary admin auth: `admin_google_login` (webhook) / `POST /api/admin/google-login` (Express) with a Google ID credential.
- Backend verifies `aud`, `iss`, `exp`, `email_verified`, and `sub`, then maps the email/subject to an active `AdminUsers` record.
- Sessions are server-side opaque tokens. Frontend stores only the session token in `sessionStorage`.
- Every protected action/route checks session validity and required permission. Frontend permission checks are presentation-only.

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
  API->>RBAC: Create session token
  API-->>FE: token + user + permissions
  FE->>API: Protected action with session token
  API->>RBAC: Validate session + permission
  API-->>FE: Authorized response / 401/403
```

### Roles and permissions

Default roles: **Super Admin**, **Administrator**, **Booking Manager**, **Viewer**. Custom roles are supported.
Super Admin has all permissions and is protected. The last active Super Admin cannot be demoted, suspended, or deleted.

Permission groups include dashboard, bookings, calendar, emails, config, audit, users, roles, and system. See `docs/AUTHENTICATION.md` for the full matrix.

### Webhook sessions

- Login: `admin_google_login` with `{ action, credential }`.
- Current user: `get_auth_me` with `{ action, token }`.
- Logout: `admin_logout`.
- Admin actions pass `token`/`sessionToken`.
- TTL follows `securitySettings.sessionTimeoutHours`. In Apps Script, session payloads are cached in CacheService (6h cap) and rehydrated from `AdminSessions` on cache miss/eviction for the remaining TTL; transient registry/RBAC lookup failures are retried.

### Local API sessions

- Login: `POST /api/admin/google-login` with `{ credential }`.
- Current user: `GET /api/admin/me` with bearer token.
- Logout: `POST /api/admin/logout`.
- Bearer token required for admin routes; route middleware enforces specific permissions.

### Legacy key bridge

`admin_login` / `POST /api/admin/login` exists only for controlled migration. Disable after Google Sign-In validation (`LEGACY_KEY_AUTH_ENABLED=false`, Express production default disabled).

### Public self-service auth

Public self-service endpoints/actions require `bookingId` + `confirmationCode`. They do not use admin session tokens and return sanitized booking data.

## Error model

### Webhook error shape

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

### Local Express error shape

```json
{
  "success": false,
  "error": "Human-readable message",
  "code": "OPTIONAL_CODE"
}
```

Uses HTTP status codes (`400`, `401`, `403`, `404`, `429`, `501`, `502`, etc.).

## Common data shapes

### Booking (full admin shape)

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

### Sanitized public booking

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

### Slot availability item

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

### Date/time contract

- Calendar date: `YYYY-MM-DD` local date, never derived with UTC slicing.
- Time: `HH:mm` 24-hour.
- `dateFormat`/`timeFormat` in config affect display only.

### Admin RBAC (Webhook)

| Action | Auth | Purpose |
| --- | --- | --- |
| `admin_google_login` | Google credential | Verify Google ID token and create RBAC session |
| `get_auth_me` | token | Current authenticated user + permissions |
| `list_admin_users` | `users.view` | List admin users |
| `create_admin_user` | `users.create` | Create admin user |
| `update_admin_user` | auth required; `users.edit` for other users, self can edit own `displayName`/`username`, `users.suspend` for status, `users.assign_roles` for role | Update user profile/status/role. Username: required, 3–32, `[A-Za-z0-9._-]`, unique case-insensitive. |
| `delete_admin_user` | `users.delete` | Delete user (guards last Super Admin/self) |
| `list_roles` | `roles.view` | List roles |
| `upsert_role` | `roles.create`/`roles.edit` + `roles.assign_permissions` | Create or update role |
| `delete_role` | `roles.delete` | Delete unused non-protected role |
| `list_admin_sessions` | `system.manage_sessions` | List active user sessions |
| `revoke_admin_sessions` | `system.manage_sessions` | Revoke active sessions for a user |

### Admin RBAC (Express)

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| POST | `/api/admin/google-login` | Google credential | Verify Google ID token and create RBAC session |
| GET | `/api/admin/me` | bearer | Current authenticated user + permissions |
| GET | `/api/admin/users` | `users.view` | List users |
| POST | `/api/admin/users` | `users.create` | Create user |
| PATCH | `/api/admin/users/:id` | auth; self can edit own `displayName`/`username`, else `users.edit`; `users.assign_roles` for role; `users.suspend` for status | Update user |
| DELETE | `/api/admin/users/:id` | `users.delete` | Delete user |
| POST | `/api/admin/users/:id/revoke-sessions` | `system.manage_sessions` | Revoke sessions |
| GET | `/api/admin/roles` | `roles.view` | List roles |
| POST | `/api/admin/roles` | `roles.create` | Create role |
| PATCH | `/api/admin/roles/:id` | `roles.edit` | Update role |
| DELETE | `/api/admin/roles/:id` | `roles.delete` | Delete role |

## Webhook API (Google Apps Script)

### Transport conventions

- **Base URL:** your deployed Apps Script web app URL ending in `/exec`.
- **POST content type:** `text/plain;charset=utf-8` (simple CORS request; avoids preflight).
- **POST body:** JSON string with `action`.
- **Success:** `success: true`.
- **Failure:** `success: false` with `error` and optional `code`.

### `GET /exec` — public feed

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

### `POST /exec` actions

#### Public/admin action reference

| Action | Auth | Purpose | Main request fields | Success payload highlights |
| --- | --- | --- | --- | --- |
| `ping_test` | none | Health/connectivity test | `action` | `message`, `spreadsheetName`, `version`, `buildId`, `capabilities`, `timestamp` |
| `admin_login` | admin key | Create admin session | `key` | `token`, `role`, `expiresInSeconds` |
| `admin_logout` | token optional | Remove session | `sessionToken`/`token` | `success` |
| `get_admin_data` | admin session + `dashboard.view` | Config for the admin shell; bookings only with `bookings.view`/`calendar.view` | `sessionToken` | `config`, `bookings`, `version` |
| `get_logs` | admin session | Filtered/paginated activity logs | `sessionToken`, `limit`, `offset`, `actionFilter`, `actor`, `search`, `from`, `to` | `logs`, `total` |
| `save_config` | owner | Persist config, read-back verify | `sessionToken`, `config` | `config` (canonical persisted), `savedAt`, `verified` |
| `create_booking` | none | Public booking submission | `booking` | `booking`, `message`, optional `duplicate` |
| `admin_create_booking` | owner | Manual admin booking | `sessionToken`, `booking` | `booking`, `message`, optional `duplicate` |
| `update_status` | owner | Change booking status/admin notes | `sessionToken`, `bookingId`, `status`, `adminNotes?` | `booking` |
| `update_booking_schedule` | owner | Reschedule pending/approved booking | `sessionToken`, `bookingId`, `visitDate`, `timeSlotStart`, `skipNotification?` | `booking`, optional `unchanged` |
| `send_test_email` | token + `emails.send_test` | Send test email to contact email and optional configured additional admin recipients | `sessionToken`, `subject`, `body`, `additionalRecipients?` | `message` |
| `test_calendar_connection` | admin session | Test calendar connectivity | `sessionToken`, `calendarId?` | `calendarName`, `calendarId`, `message` |
| `sync_booking_calendar` | owner | Manual calendar sync/resync for booking | `sessionToken`, `bookingId` | `booking` |
| `lookup_public_booking` | booking ID + confirmation code | Public self-service lookup | `bookingId`, `confirmationCode` | sanitized `booking`, `permissions` |
| `public_cancel_booking` | booking ID + confirmation code | Public self-service cancel | `bookingId`, `confirmationCode`, `reason?`, `lang?` | sanitized `booking`, `message` |
| `public_reschedule_booking` | booking ID + confirmation code | Public self-service reschedule | `bookingId`, `confirmationCode`, `visitDate`, `timeSlotStart` | sanitized `booking`, `message` |

### Action details

#### `ping_test`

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

#### `admin_login`

Request:

```json
{ "action": "admin_login", "key": "YOUR_ADMIN_KEY" }
```

Success:

```json
{ "success": true, "token": "...", "role": "owner", "expiresInSeconds": 21600 }
```

Possible failures: `AUTH_FAILED`, `LOCKED_OUT`.

#### `get_admin_data`

Request:

```json
{ "action": "get_admin_data", "sessionToken": "..." }
```

Success: full `config` and full `bookings` array. Also triggers auto-completion check (best effort).

#### `get_logs`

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

#### `save_config`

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

#### `create_booking` (public)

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
- Same `id` + same email is treated as idempotent retry and may return `duplicate: true`.
- Same `id` + different email gets a fresh booking ID (prevents confirmation-code leakage).

#### `admin_create_booking`

Owner-only. Same validation family, actor is admin. Returns created booking.

#### `update_status`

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
- Calendar lifecycle sync still runs for status updates.
- `skipNotification: true` skips status notification emails for that update (used by admin Undo), while keeping calendar lifecycle sync.

#### `update_booking_schedule`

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

#### `send_test_email`

Requires `emails.send_test`. Sends a rendered test email to `config.contactEmail`. Optional `additionalRecipients` are sent only when they are valid, deduped, and present in `config.notificationSettings.adminRecipients` (max 20).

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

#### `test_calendar_connection`

Admin session required (read-level action in router; implementation checks session). Optional `calendarId` can be passed.

Request:

```json
{ "action": "test_calendar_connection", "sessionToken": "...", "calendarId": "optional" }
```

#### `sync_booking_calendar`

Owner-only manual calendar sync/resync for a booking.

Request:

```json
{ "action": "sync_booking_calendar", "sessionToken": "...", "bookingId": "RANS-202611-001" }
```

#### `lookup_public_booking`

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

#### `public_cancel_booking`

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

#### `public_reschedule_booking`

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

## Local Express API

### Local transport conventions

- **Base:** same origin as app server (default `http://localhost:3000`).
- **JSON:** `Content-Type: application/json` for request bodies.
- **Auth:** `Authorization: Bearer <token>` for protected routes.
- **Durability:** in-memory only. Restart clears data.

### Endpoint reference

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/health` | none | Health/mode probe |
| GET | `/api/config` | none | Sanitized public config |
| GET | `/api/public/bookings` | none | Sanitized capacity bookings |
| GET | `/api/slots?date=YYYY-MM-DD` | none | Slot availability + daily capacity for date |
| GET | `/api/calendar-summary?year=YYYY&month=M` | none | Daily capacity map for month |
| POST | `/api/bookings` | none | Public booking submission |
| POST | `/api/admin/login` | key in body | Create admin session |
| POST | `/api/admin/logout` | bearer | End session |
| GET | `/api/bookings` | bearer | Full bookings (admin), optional `status`, `date` filters |
| POST | `/api/admin/bookings` | owner | Manual admin booking |
| PATCH | `/api/bookings/:id/status` | owner | Update status/admin notes |
| PATCH | `/api/bookings/:id/schedule` | owner | Reschedule pending booking (local mode rules) |
| PUT | `/api/config` | owner | Save config |
| GET | `/api/logs` | bearer | Audit logs query/pagination |
| GET | `/api/apps-script/code` | bearer | Render generated Apps Script code |
| POST | `/api/sheets/test-webhook` | owner | Proxy webhook ping test |
| POST | `/api/admin/email/test` | owner | Returns 501 in local/API mode |

### Notable local behavior differences

- **No Gmail/Calendar side effects** like Apps Script webhook mode. Some routes explicitly note email/calendar not available locally.
- **Schedule edit route**: local route currently enforces pending schedule edit (`allowPendingScheduleEdit`) and pending status; GAS webhook also supports approved reschedule when `allowApprovedScheduleEdit` is enabled. Treat GAS as the richer production backend.
- **Public config sanitization** differs slightly in implementation details; always rely on server response. Do not expose secrets from admin config to public clients.
- **Logs/sessions/config/bookings** are in-memory.

## Security and operational notes

- **Never expose admin keys in frontend code or repo.** Keys belong in Script Properties (GAS) or server environment variables (Express).
- **Public endpoints must not return PII.** Use sanitized public booking/config shapes.
- **Webhook deployment version matters.** After updating GAS code, paste generated `Code.gs` and publish **Manage deployments > Edit > New version**. `ping_test` `version`/`buildId` helps detect stale deployments.
- **Read-back verification:** `save_config` success should be trusted only when backend confirms persisted config.
- **CORS/preflight:** webhook POST uses `text/plain` intentionally. Do not change to `application/json` without considering Apps Script CORS behavior.
- **Rate/lockout:** Apps Script login lockout is global (no client IP). Express applies per-IP limits to public feeds and per-IP/email limits to booking creation; Apps Script applies CacheService limits to public create and self-service actions.

## Examples

### Webhook: test connection

```bash
curl -X POST "https://script.google.com/macros/s/.../exec" \
  -H "Content-Type: text/plain;charset=utf-8" \
  -d '{"action":"ping_test"}'
```

### Webhook: admin login

```bash
curl -X POST "https://script.google.com/macros/s/.../exec" \
  -H "Content-Type: text/plain;charset=utf-8" \
  -d '{"action":"admin_login","key":"YOUR_KEY"}'
```

### Webhook: get admin data

```bash
curl -X POST "https://script.google.com/macros/s/.../exec" \
  -H "Content-Type: text/plain;charset=utf-8" \
  -d '{"action":"get_admin_data","sessionToken":"YOUR_SESSION_TOKEN"}'
```

### Local API: login and fetch bookings

```bash
curl -X POST "http://localhost:3000/api/admin/login" \
  -H "Content-Type: application/json" \
  -d '{"key":"rans2026"}'

curl "http://localhost:3000/api/bookings" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Local API: public slots

```bash
curl "http://localhost:3000/api/slots?date=2026-11-12"
```

## Related docs

- [README.md](../README.md) — operations, deployment, and high-level webhook/local API notes.
- [ARCHITECTURE.md](./ARCHITECTURE.md) — system architecture, contracts, and invariants.
- [INSTALLATION.md](./INSTALLATION.md) — setup, deployment, and maintenance.
- [USERGUIDE.md](./USERGUIDE.md) — end-user/admin feature guide.
- [DIAGRAM.md](./DIAGRAM.md) — flow and journey diagrams.
