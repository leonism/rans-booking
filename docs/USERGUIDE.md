# RAnS Booking — User Guide

A short guide for visitors and admins of Rumah Anak Surga (RAnS) Semarang.

## Table of Contents

<details>
<summary>Show / hide</summary>

- [1. For Visitors (Public `/`)](#1-for-visitors-public-)
- [2. For Admins (`/buna`)](#2-for-admins-buna)
  - [2.1 First Login](#21-first-login)
  - [2.2 Adding Users & Roles](#22-adding-users--roles)
  - [2.3 System Configuration](#23-system-configuration)
  - [2.4 Managing Reservations](#24-managing-reservations)
- [3. Important Notes](#3-important-notes)

</details>


## 1. For Visitors (Public `/`)

[↑ Back to TOC](#table-of-contents)

```mermaid
flowchart TD
  A[Open /] --> B[Fill 4-step wizard]
  B --> C[Submit booking]
  C --> D{Approved automatically?}
  D -- No --> E[Pending - wait for admin]
  D -- Yes --> F[Approved - receive confirmation]
  E --> G[Receive email / check status]
  F --> G
  G --> H{Need change?}
  H -->|Self-service enabled| I[Manage booking with ID + Confirmation Code]
  I --> J[Cancel or Reschedule]
  H -->|No| K[Visit as scheduled]
```

1. Open the main page at `/`.
2. Complete the **4-step wizard**:
   - **Personal Information** (*Identitas Diri*): name, email, WhatsApp number, and other required details.
   - **Schedule & Time [Slot](./GLOSSARY.md#slot)** (*Jadwal & Slot*): choose an available date and time slot.
   - **Visit Plan** (*Rencana Kunjungan*): number of visitors, purpose, and donation notes (optional). On a `full_day` special event, the purpose is locked to the event. On a `time_window` special event, the event purpose is available inside the event window while normal purposes remain available outside it.
   - **Confirmation** (*Konfirmasi*): review the details, accept the consent/acknowledgment, then submit.
3. After a successful submission, save your **[Booking ID](./GLOSSARY.md#booking-id)** and **[Confirmation Code](./GLOSSARY.md#confirmation-code)**. You can copy the ID/code, add the visit to Google Calendar, download the `.ics` file, or send a pre-filled WhatsApp message.
4. If the public self-service feature is enabled, use **Manage Booking** with your Booking ID + Confirmation Code to check status, cancel, or reschedule (depending on configuration policy).

> [!TIP]
> Save both Booking ID and Confirmation Code. Public self-service (lookup/cancel/reschedule) needs both, and admin can enable/disable it by policy.

## 2. For Admins (`/buna`)

[↑ Back to TOC](#table-of-contents)

### 2.1 First Login

[↑ Back to TOC](#table-of-contents)

1. Open `/buna`.
2. Make sure `VITE_GOOGLE_CLIENT_ID` / the [OAuth](./GLOSSARY.md#oauth--google-sign-in) client is configured and the origin is allowed in Google Cloud Console.
3. Click **Continue with Google**.
4. The account must be **provisioned and active** in the [RBAC](./GLOSSARY.md#rbac-role-based-access-control) system. Bootstrap Super Admin comes from `BOOTSTRAP_SUPERADMIN_EMAIL` (code default: `ransbookingsystem@gmail.com`; for handover/new install use the Workspace account you control). The last active Super Admin cannot be demoted/suspended/deleted.
5. If the [backend](./GLOSSARY.md#backend) connection has not been configured yet, open **Setting** on the login screen, enter the Google [Apps Script](./GLOSSARY.md#apps-script-gas) [webhook](./GLOSSARY.md#webhook) URL (`.../exec`), then click **Save & Test Connection**.

### 2.2 Adding Users & Roles

[↑ Back to TOC](#table-of-contents)

Go to the **Access & Roles** tab (requires `users.view`/`roles.view` permissions):

- **Admin Accounts**: add an account with a Google email, display name, username, and role. Users can be suspended, deleted, or have their sessions revoked.
- **Roles & Permissions**: create/edit custom roles and configure granular permissions. Role/permission/suspension changes revoke active sessions according to policy.
- **Own Profile**: users can edit their own **Display Name**, **Username**, and profile photo (avatar upload) in the **Profile** tab.
- **Access list avatars**: Access & Roles user rows show the uploaded avatar (initials fallback).

### 2.3 System Configuration

[↑ Back to TOC](#table-of-contents)

Go to **System Configuration** (requires `config.edit` permission):

- Configure organization identity, operating hours, capacity, [lead time](./GLOSSARY.md#lead-time), blocked dates, special event days, and time slot blockers.
- Configure email notifications, templates, calendar, approval workflow, public content, and security.
- Save changes; in webhook mode, the system performs a read-back verification after saving.

### 2.4 Managing Reservations

[↑ Back to TOC](#table-of-contents)

- **Reservation List**: view, filter, search, approve/decline/complete/no-show/cancel/reschedule, create manual reservations, export [CSV](./GLOSSARY.md#csv). Booking detail shows **status progress** timeline (registration + each status change: time, actor, manual/automated/public source).
- **Calendar & Capacity**: view daily/slot load, block dates, monitor occupancy.
- **Activity Log**: audit trail of admin/system actions, with filter, pagination, CSV export, and per-record copy. `Aktor` shows the signed-in admin identity or `Automation` for scheduled jobs. Status transitions are logged with who/how/when. See [Manual: Log Aktivitas](./id/MANUAL-id.md#83-log-aktivitas-log-aktivitas) and [FAQ](./FAQ.md#2-for-adminsoperators).

## 3. Important Notes

[↑ Back to TOC](#table-of-contents)

- **Google Sign-In + RBAC** is the primary authentication model. Legacy key auth is only a migration bridge and should be disabled in [production](./GLOSSARY.md#production) after validation.
- **Browser-local mode** is a demo/local mode, not a production security boundary.
- `npm run dev` does not force local mode. If a webhook URL is configured (`VITE_WEBHOOK_URL` or `/buna` webhook setting), actions can reach the configured Google Sheet. In production, browser requests use Pages Functions -> Worker -> Apps Script. For an isolated sandbox, use a separate test spreadsheet/deployment, clear stale `rans-config`, and verify the API origin before writes. See [Fresh Installation](./FRESH_INSTALL.md) and [Architecture](./ARCHITECTURE.md).
- For technical setup/deployment, see [`INSTALLATION.md`](./INSTALLATION.md), [`AUTHENTICATION.md`](./AUTHENTICATION.md), and [`README.md`](../README.md).
