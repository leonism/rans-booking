# RAnS Booking — User Guide

A short guide for visitors and admins of Rumah Anak Surga (RAnS) Semarang.

## Table of Contents

- [For Visitors (Public `/`)](#for-visitors-public-)
- [For Admins (`/buna`)](#for-admins-buna)
  - [First Login](#first-login)
  - [Adding Users & Roles](#adding-users--roles)
  - [System Configuration](#system-configuration)
  - [Managing Reservations](#managing-reservations)
- [Important Notes](#important-notes)

## For Visitors (Public `/`)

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
   - **Schedule & Time Slot** (*Jadwal & Slot*): choose an available date and time slot.
   - **Visit Plan** (*Rencana Kunjungan*): number of visitors, purpose, and donation notes (optional). On a `full_day` special event, the purpose is locked to the event. On a `time_window` special event, the event purpose is available inside the event window while normal purposes remain available outside it.
   - **Confirmation** (*Konfirmasi*): review the details, accept the consent/acknowledgment, then submit.
3. After a successful submission, save your **Booking ID** and **Confirmation Code**. You can copy the ID/code, add the visit to Google Calendar, download the `.ics` file, or send a pre-filled WhatsApp message.
4. If the public self-service feature is enabled, use **Manage Booking** with your Booking ID + Confirmation Code to check status, cancel, or reschedule (depending on configuration policy).

## For Admins (`/buna`)

### First Login

1. Open `/buna`.
2. Make sure `VITE_GOOGLE_CLIENT_ID` / the OAuth client is configured and the origin is allowed in Google Cloud Console.
3. Click **Continue with Google**.
4. The account must be **provisioned and active** in the RBAC system. Default bootstrap Super Admin: `optikalbahari@gmail.com` (or `BOOTSTRAP_SUPERADMIN_EMAIL`).
5. If the backend connection has not been configured yet, open **Setting** on the login screen, enter the Google Apps Script webhook URL (`.../exec`), then click **Save & Test Connection**.

### Adding Users & Roles

Go to the **Access & Roles** tab (requires `users.view`/`roles.view` permissions):

- **Admin Accounts**: add an account with a Google email, display name, username, and role. Users can be suspended, deleted, or have their sessions revoked.
- **Roles & Permissions**: create/edit custom roles and configure granular permissions. Role/permission/suspension changes revoke active sessions according to policy.
- **Own Profile**: users can edit their own **Display Name** and **Username**.

### System Configuration

Go to **System Configuration** (requires `config.edit` permission):

- Configure organization identity, operating hours, capacity, lead time, blocked dates, special event days, and time slot blockers.
- Configure email notifications, templates, calendar, approval workflow, public content, and security.
- Save changes; in webhook mode, the system performs a read-back verification after saving.

### Managing Reservations

- **Reservation List**: view, filter, search, approve/decline/complete/no-show/cancel/reschedule, create manual reservations, export CSV.
- **Calendar & Capacity**: view daily/slot load, block dates, monitor occupancy.
- **Activity Log**: audit trail of admin/system actions, with filter, pagination, and CSV export.

## Important Notes

- **Google Sign-In + RBAC** is the primary authentication model. Legacy key auth is only a migration bridge and should be disabled in production after validation.
- **Browser-local mode** is a demo/local mode, not a production security boundary.
- For technical setup/deployment, see [`INSTALLATION.md`](./INSTALLATION.md), [`AUTHENTICATION.md`](./AUTHENTICATION.md), and [`README.md`](../README.md).
