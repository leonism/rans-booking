# User Manual — RAnS Booking

> **Written for new users.**  
> This guide walks you through first login, interface orientation, adding users, configuring the system, and processing bookings (approve/create/reject) from the **public page `/`** and the **admin portal `/buna`**.

---

## Table of Contents

- [1. Quick Overview](#1-quick-overview)
  - [What can admins do?](#what-can-admins-do)
- [2. Access & Roles](#2-access--roles)
  - [Admin Login](#admin-login)
  - [Default Roles](#default-roles)
  - [Edit Your Own Profile](#edit-your-own-profile)
- [3. Interface Orientation](#3-interface-orientation)
  - [3.1 Public Page `/`](#31-public-page-)
  - [3.2 Admin Portal `/buna`](#32-admin-portal-buna)
  - [Admin Tabs](#admin-tabs)
- [4. First Admin Onboarding (Example: booking@rumahanaksurga.com)](#4-first-admin-onboarding-example-bookingrumahanaksurgacom)
  - [Step 1 — Open the Admin Portal](#step-1--open-the-admin-portal)
  - [Step 2 — Sign In with Google](#step-2--sign-in-with-google)
  - [Step 3 — Check Backend Connection](#step-3--check-backend-connection)
  - [Step 4 — Verify Your Profile](#step-4--verify-your-profile)
  - [Step 5 — Secure Access](#step-5--secure-access)
- [5. Managing Accounts & Roles in Access & Roles](#5-managing-accounts--roles-in-access--roles)
  - [5.1 Add a New Admin Account](#51-add-a-new-admin-account)
  - [5.2 Change/Suspend/Delete Users](#52-changesuspenddelete-users)
  - [5.3 Manage Roles & Permissions](#53-manage-roles--permissions)
- [6. System Configuration Setup](#6-system-configuration-setup)
  - [6.1 Recommended Setup Order](#61-recommended-setup-order)
  - [6.2 Example Initial Setup](#62-example-initial-setup)
  - [6.3 Save Safely](#63-save-safely)
- [7. Booking Operations](#7-booking-operations)
  - [7.1 From the Public Page `/`](#71-from-the-public-page-)
  - [7.2 From the Admin Portal `/buna`](#72-from-the-admin-portal-buna)
  - [7.3 Approve, Reject, Reschedule, Complete, Cancel](#73-approve-reject-reschedule-complete-cancel)
- [8. Calendar, Email, Logs, and Integrations](#8-calendar-email-logs-and-integrations)
  - [Calendar & Density](#calendar--density)
  - [Email Notification Templates](#email-notification-templates)
  - [Activity Logs](#activity-logs)
  - [Google Sheets & Script](#google-sheets--script)
- [9. Global Search & Keyboard Shortcuts](#9-global-search--keyboard-shortcuts)
  - [Global Search](#global-search)
  - [Shortcuts](#shortcuts)
- [10. Quick Troubleshooting for Users](#10-quick-troubleshooting-for-users)
- [11. Key Terms](#11-key-terms)

---

## 1. Quick Overview

**RAnS Booking** is used for two main purposes:

| User | URL | Purpose |
|---|---|---|
| **Public / visitors** | `/` | Submit a visit reservation request |
| **Staff / admin** | `/buna/` | Review, approve, reject, create, change, and manage reservations and configuration |

### What can admins do?

Depending on RBAC permissions, admins can:

- View dashboard, KPIs, and reservation lists.
- Create manual bookings.
- Approve / reject / complete / cancel / reschedule bookings.
- Configure capacity, operating hours, blocked dates, and booking policies.
- Edit email templates and system configuration.
- View activity logs/audit trail.
- Manage admin accounts, roles, permissions, and sessions (**Access & Roles**).

---

## 2. Access & Roles

### Admin Login

- Admin login uses **Google Sign-In**.
- There is no internal application password.
- Your Google account must be **provisioned/allowed** by a Super Admin in **Access & Roles**.

### Default Roles

| Role | Description |
|---|---|
| **Super Admin** | Full access, including users/roles/permissions/sessions. Protected. |
| **Administrator** | Broad operational access (per default permissions) |
| **Booking Manager** | Focused on booking/calendar/email operations |
| **Viewer** | Read-only |

> **Note:** The UI may hide buttons based on permissions, but the backend still checks permissions. This is normal and secure.

### Edit Your Own Profile

In **Access & Roles → Admin Accounts** (*Akses & Peran → Akun Admin*), users can edit **their own profile**:

- **Display Name** (*Nama tampilan*)
- **Username**

Username rules:

- Required
- 3–32 characters
- Only letters, numbers, dot (`.`), underscore (`_`), hyphen (`-`)
- No spaces
- Must be unique (case-insensitive)

> Changing your own profile does not require `users.edit`, but changing another user's role/status still requires the relevant permissions.

---

## 3. Interface Orientation

### 3.1 Public Page `/`

What visitors will see:

- **4-step wizard**: Identity (*Identitas Diri*) → Schedule & Slot (*Jadwal & Slot*) → Visit Plan (*Rencana Kunjungan*) → Confirmation (*Konfirmasi*).
- Visit guidelines, location/contact info, and public information strip.
- Slot availability follows backend rules (operating hours, lead time, capacity, blocked dates, etc.).
- Success screen with **Booking ID**, **Confirmation Code**, calendar/ICS buttons, WhatsApp, and (if enabled) Manage Reservation.

### 3.2 Admin Portal `/buna`

After login, the main layout:

| Area | Function |
|---|---|
| **Header / sync status** | Data mode, sync status, refresh, logout, user info |
| **KPI cards** | Summary of pending/scheduled/visitors/approval mode |
| **Navigation tabs** | Admin work modules |
| **Tab content** | Tables/cards/forms per module |
| **Global search** | Find bookings, navigation, quick actions |

### Admin Tabs

| Tab | Main function |
|---|---|
| **Reservations** (*Daftar Reservasi*) | Manage bookings: filter, search, detail, approve/reject/reschedule/complete/cancel, create manual |
| **Calendar & Density** (*Kalender & Kepadatan*) | View occupancy, agenda, daily details, block/unblock dates |
| **Email Notification Templates** (*Template Email Notifikasi*) | Edit templates, preview, send test |
| **Activity Logs** (*Log Aktivitas*) | Audit trail, filter, CSV export |
| **Access & Roles** (*Akses & Peran*) | Admin accounts, roles, permissions, sessions |
| **System Configuration** (*Konfigurasi Sistem*) | Operational rules, form, quota, notifications, public content, security/display |
| **Google Sheets & Script** (*Google Sheets & Script*) | Webhook URL, connection test, Code.gs, troubleshooting |

> Visible tabs may differ depending on your role permissions.

---

## 4. First Admin Onboarding (Example: booking@rumahanaksurga.com)

This scenario assumes the SysAdmin has already set up Google OAuth, Apps Script, webhook, and bootstrap Super Admin to `bookings@rumahanaksurga.com`.

```mermaid
flowchart TD
  A[Open /buna] --> B[Sign in with Google<br/>provisioned account]
  B --> C{Login successful?}
  C -- No --> D[Check OAuth/client/origin<br/>provisioning, account status]
  D --> B
  C -- Yes --> E[Check backend/webhook connection]
  E --> F{Ping/sync OK?}
  F -- No --> G[Fix webhook URL / deploy / permissions]
  G --> E
  F -- Yes --> H[Verify profile in Access & Roles]
  H --> I[Add users and assign roles]
  I --> J[Review config, templates, and security]
  J --> K[Ready for daily operations]
```

### Step 1 — Open the Admin Portal

1. Open `https://<your-domain>/buna`.
2. Make sure the admin login page appears.

### Step 2 — Sign In with Google

1. Click **Continue with Google**.
2. Select the **`bookings@rumahanaksurga.com`** account (or the provisioned account).
3. If successful, you will enter the admin dashboard.

### Step 3 — Check Backend Connection

1. Look at the sync status indicator in the header.
2. If there is a webhook error, open **Google Sheets & Script** or the connection panel on login.
3. Make sure the `/exec` URL is correct and the ping test succeeds.

### Step 4 — Verify Your Profile

1. Open the **Access & Roles** tab.
2. In **Admin Accounts**, find the row with the **Your Account** (*Akun Anda*) badge.
3. Click **Edit profile**.
4. Fill in **Display Name** and **Username**.
5. Click **Save**.

**Example:**

| Field | Example |
|---|---|
| Display Name | `Booking RAnS` |
| Username | `booking.rans` |

### Step 5 — Secure Access

- Make sure you are logged in as the correct Super Admin.
- Do not share the Super Admin account for daily operations.
- Add other users with appropriate roles (see next section).

---

## 5. Managing Accounts & Roles in Access & Roles

This tab is the access control center. Usually only Super Admin / roles with `users.*` and `roles.*` permissions can fully manage it.

### 5.1 Add a New Admin Account

1. Open **Access & Roles**.
2. In **Admin Accounts**, click the add-user action.
3. Fill the form:

   | Field | Example | Notes |
   |---|---|---|
   | Google email | `koordinator@rumahanaksurga.com` | Must be a Google account that can sign in |
   | Display Name | `Koordinator Kunjungan` | Required |
   | Username | `koordinator.kunjungan` | Required, unique, 3–32 chars, no spaces |
   | Role | `Booking Manager` | Choose based on responsibility |
   | Status | `Active` | Can be `Suspended` to disable |

4. Save.

**Expected result:** that user can sign in via Google Sign-In and see menus according to their role permissions.

### 5.2 Change/Suspend/Delete Users

- **Edit your own profile**: Display Name & Username can be edited directly in your row.
- **Change another user's role/status**: requires appropriate permissions (`users.edit`, `users.assign_roles`, `users.suspend`).
- **Suspend**: user cannot access; active sessions are revoked.
- **Revoke session**: force logout of active user sessions.
- **Delete**: remove admin account (with protections; the last active Super Admin cannot be deleted/demoted/suspended).

### 5.3 Manage Roles & Permissions

1. Open the **Roles & Permissions** section.
2. Create a custom role or edit a non-system role (per policy).
3. Check the required permissions.
4. Save.

**Custom role example:** "Calendar Coordinator" with `calendar.view`, `calendar.manage`, `bookings.view` permissions.

> **Least privilege principle:** grant the minimum permissions needed.

---

## 6. System Configuration Setup

Open the **System Configuration** tab. This configuration is the source of operational rules.

### 6.1 Recommended Setup Order

1. **Form & Identity** — organization name, address, contact, email.
2. **Availability** — operating days, open/close hours, breaks, blocked dates.
3. **Quota & Limits** — lead time, max per slot/day, booking/confirmation code prefixes.
4. **Reservation Flow** — manual/auto approval, edit/reschedule, public self-service, status transition rules.
5. **Notifications & Automation** — email events, reminders, thank-you, calendar sync.
6. **Public Content** — hero/banner, booking URL, WhatsApp message, donation/map links.
7. **Security & Display** — session timeout, consent version, audit retention, date/time/timezone format.

### 6.2 Example Initial Setup

| Area | Example value | Effect |
|---|---|---|
| Operating days | Monday closed, Tue–Sun open | Slots only appear on open days |
| Operating hours | 09:00–16:30 | Bookings outside hours are rejected |
| Break | 11:30–13:00 | Slots overlapping break are unavailable |
| Lead time | 12 hours | Last-minute bookings too close are rejected |
| Max/slot | 10 | Slot becomes full when total reaches 10 |
| Max/day | 25 | Day becomes full when total reaches 25 |
| Approval mode | Manual | Public bookings enter `pending` |
| Public self-service | Off (default) | Visitors cannot self-manage unless enabled |

### 6.3 Save Safely

- **Verified save:** success only when backend read-back confirms.
- If you see a "not yet verified" warning, do not assume changes are saved.
- Config/Email/Sheets drafts are shared; saving from one tab saves the active config draft.
- After changing Apps Script/backend code, deploy a **New version**.

---

## 7. Booking Operations

### 7.1 From the Public Page `/`

This is the flow when a visitor creates a booking.

```mermaid
flowchart TD
  V1[Visitor opens /] --> V2[Fill wizard & submit]
  V2 --> V3{Backend validation/capacity OK?}
  V3 -- No --> V4[Show error, ask to pick another slot/data]
  V3 -- Yes --> V5{Approval mode}
  V5 -- Manual --> V6[Pending booking<br/>Pending email if enabled]
  V5 -- Auto-confirm --> V7[Approved booking<br/>Approval email/calendar if enabled]
  V6 --> A1[Admin reviews in Reservations]
  V7 --> A1
  A1 --> A2{Admin action}
  A2 -->|Approve| A3[Approved + email/calendar]
  A2 -->|Decline| A4[Declined + rejection email]
  A2 -->|Reschedule| A5[Schedule changed + reschedule email/calendar]
  A2 -->|Complete| A6[Completed + thank-you if eligible]
  A2 -->|Cancel/No Show| A7[Cancelled/No Show + calendar sync]
  V6 --> S1{Public self-service enabled?}
  V7 --> S1
  S1 -- Yes --> S2[Visitor can lookup/cancel/reschedule<br/>by Booking ID + Confirmation Code]
  S1 -- No --> S3[Contact admin for changes]
``` 

#### Visitor Steps

1. Open `/`.
2. Fill in **Identity** (name, email, WhatsApp, organization if requested).
3. Choose an available **Schedule & Slot**. If the date is a **Special Event Day** (e.g. RAnS anniversary, Maulid Nabi, Lebaran), it is marked as an event. A `full_day` event locks the visit purpose for the whole date; a `time_window` event reserves only its time period for the event purpose while normal purposes remain available outside that period.
4. Fill in **Visit Plan** (purpose, visitor count, notes/donation, and consent). For `full_day` special events, purpose is locked automatically. For `time_window` events, choose the event purpose inside the event window or a normal purpose outside it.
5. Review in **Confirmation**, then submit.

#### What Happens After Submit

| Approval mode | Initial status | Expected result |
|---|---|---|
| **Manual** | `pending` / Waiting | Admin needs to review; pending email may be sent |
| **Auto-confirm** | `approved` / Approved | Booking is approved immediately; email/calendar may run immediately |

Visitors get a success screen containing Booking ID + Confirmation Code.

#### Public Scenario Examples

- **Successful booking (pending):** Visitor selects an available slot, submits, status becomes `pending`, admin sees the new booking in Reservations.
- **Booking rejected because slot is full:** On submit, backend revalidates and rejects if the slot just became full. Visitor is asked to choose another slot.
- **Self-service (if enabled):** Visitor can lookup/cancel/reschedule with Booking ID + Confirmation Code. Guest-initiated cancellation sends a cancellation confirmation email when the notification event is enabled.

### 7.2 From the Admin Portal `/buna`

#### Create a Manual Booking

1. Open `/buna`.
2. Click **Add reservation** (button/FAB, if you have permission).
3. Fill in visitor data, purpose, date/slot, notes.
4. Save.

**Use this for:** walk-ins, phone/WA coordination, operational corrections that need official records.

#### View and Process Bookings

1. Open **Reservations**.
2. Use search/status filter/sort.
3. Click a booking to open details.
4. Choose action based on status and permission.

### 7.3 Approve, Reject, Reschedule, Complete, Cancel

| Action | From status | To status | When to use | Side effects |
|---|---|---|---|---|
| **Approve** | `pending` | `approved` | Booking is valid and accepted | Approval email + calendar sync (per config) |
| **Reject** | `pending` | `declined` | Slot cannot be accepted / operational reason | Rejection email; include admin reason if available |
| **Reschedule** | `pending`/`approved`* | unchanged | Need to move date/slot | Revalidates slot/capacity; schedule change email + calendar sync |
| **Complete** | `approved` | `completed` | Visit took place | Thank-you email only if eligible & not yet sent |
| **No Show** | `approved` | `no_show` | Visitor did not attend | No status email; calendar lifecycle sync still runs |
| **Cancel** | `pending`/`approved` | `cancelled` | Cancelled per policy | No status email; calendar lifecycle sync still runs |

\*Rescheduling `approved` only if `allowApprovedScheduleEdit` policy is enabled.

#### Approve Example

1. Filter **Waiting** (*Menunggu*).
2. Open the booking.
3. Check details/notes/capacity.
4. Click **Approve**.
5. Confirm status changes to `Approved`.

#### Reject Example

1. Open a `pending` booking.
2. Click **Reject**.
3. Enter a clear reason, e.g. "Caregiver quota is full at that hour".
4. Confirm.
5. Ensure status is `Declined`; rejection email is sent if enabled.

#### Undo Example

When you click a status action (Approve/Decline/Complete/Cancel/No-show), the action enters an **undo window** (toast). During this window, the status change and email are not finalized yet.
- **Undo**: cancels the action before finalization (no status change/email).
- **Timer expires / toast dismissed (X)**: the action is finalized. Status is updated and the related notification email is sent once (if enabled/eligible). In the booking detail modal, the modal closes when the timer expires.
- If undo happens after commit already started/completed, the system restores the previous status and `adminNotes` with `skipNotification` so notification emails are not resent; calendar sync still runs.

---

## 8. Calendar, Email, Logs, and Integrations

### Calendar & Density

- View **Month/Week/Agenda** modes.
- Click a date for **Daily Details**.
- Close/reopen specific dates from Daily Details (explicit block).
- Past dates show historical occupancy, not new-booking availability.

### Email Notification Templates

- Edit subject/body templates (7 templates: Pending Registration, Approval, Reschedule, **Cancellation**, Rejection, Reminder, Thank You/Post-Visit).
- The **Cancellation** template is sent when a guest cancels their own reservation through public self-service (if the cancellation event is enabled).
- Use variables such as `{{visitorName}}`, `{{bookingId}}`, `{{visitDate}}`, `{{timeSlot}}`, `{{adminNotes}}`, `{{bookingURL}}`.
- Preview and send test emails before use.
- Save with verification.

### Activity Logs

- Filter by action/actor/date/outcome/keyword.
- Use for investigation: who changed status, when, and outcome.
- Export CSV if needed (remember data may contain PII).

### Google Sheets & Script

- Paste/test `/exec` webhook.
- Check Spreadsheet ID.
- Copy generated `Code.gs`.
- If a new feature is missing: deploy a **New version** in Apps Script.

---

## 9. Global Search & Keyboard Shortcuts

### Global Search

Open with `Ctrl/⌘+K`, `/`, or `F` (outside typing fields).

Can search:

- Bookings (name, email, WA, ID, confirmation code)
- Tab/page navigation
- Quick actions

Example queries:

```text
leo status:selesai
email:budi@example.com
wa:0812
nama:leo
id:RANS-202611-001
```

### Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl/⌘+K` | Open/close global search |
| `/` or `F` | Open global search |
| `N` | Create new booking (if you have permission) |
| `R` | Refresh data |
| `1`–`7` | Switch tabs (1 Reservations, 2 Calendar, 3 Email, 4 Activity Logs, 5 Access & Roles, 6 Configuration, 7 Sheets & Script) |
| `?` | Shortcut help |
| `Esc` | Close dialog/palette |

> Letter shortcuts do not activate while you are typing in an input/textarea.

---

## 10. Quick Troubleshooting for Users

```mermaid
flowchart TD
  A[Problem reported] --> B{Category}
  B -->|Login / access| C{What happens?}
  C -->|Cannot sign in| C1[Check provisioned active account<br/>OAuth client/origin, correct domain]
  C -->|Signed in but action missing/403| C2[Check role/permission<br/>Ask Super Admin]
  B -->|Booking operation| D{What happens?}
  D -->|Cannot approve/change| D1[Check status eligibility, permission,<br/>slot/capacity validation]
  D -->|Wrong action done| D2[Use Undo toast if available<br/>Otherwise correct with proper action]
  B -->|Config / sync| E{What happens?}
  E -->|Config not saved| E1[Look for verified save message<br/>Check webhook/backend connection]
  E -->|Data differs across devices| E2[Confirm same webhook URL<br/>Not in local mode]
  B -->|Email / calendar| F[Check notification toggle/template<br/>Gmail permission, ErrorLogs/Execution log<br/>Calendar ID & sync status]
  B -->|/buna blank or 404| G[SPA fallback/deploy issue<br/>Contact SysAdmin]
```

| Problem | Quick check |
|---|---|
| Cannot sign in with Google | Account not provisioned, suspended status, OAuth Client ID/origin wrong |
| Action button missing | Role permission insufficient; contact Super Admin |
| Booking cannot be approved/changed | Status not eligible, insufficient permission, or slot/capacity validation failed |
| Config changes not saved | Ensure verified save message; check webhook/backend connection |
| Email not sent | Check notification toggle, template, Gmail permission, Apps Script log |
| Search cannot find booking | Try ID/email/WA; clear status/date filters |
| `/buna` blank/404 on refresh | SPA fallback deploy issue; contact SysAdmin |

---

## 11. Key Terms

| Term | Meaning |
|---|---|
| **Booking ID** | Reservation identifier, e.g. `RANS-...` |
| **Confirmation Code** | Public verification code for self-service |
| **Pending** | Waiting for admin review |
| **Approved** | Approved |
| **Declined** | Rejected |
| **Completed** | Visit completed |
| **Cancelled** | Cancelled |
| **No Show** | Visitor did not attend |
| **RBAC** | Role-Based Access Control; access based on role/permission |
| **Webhook mode** | Frontend connected to Apps Script `/exec` + Google Sheets |
| **Read-back verified save** | Save is considered successful only after backend returns stored data |
