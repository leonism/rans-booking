---
title: Administrator Guide (Archived)
description: Archived version of the former administrator guide, retained for historical reference.
---

> **Archived document:** This material describes an earlier administrator interface and may contain obsolete tab names, workflows, permissions, or screenshots. Do not use it as current operational guidance. Start with the [current Administrator guide](./administrator/).

> **Current guide:** The administrator interface has changed. The first tab is now labelled **Home** (internal ID: `bookings`). Use the [current Administrator guide](./administrator/) for the eight visible tabs and their current workflows. This legacy guide is retained as supplementary reference.

# RAnS Booking — Administrator Guide


> **Recommended guide:** This is the retained detailed legacy reference. For shorter, task-oriented instructions organized around the eight admin tabs, start with the [Administrator overview](./administrator/).

> **Complete UI-first guide for authorized staff, operators, and administrators.**
> This guide covers admin access, role management, system configuration, booking operations, calendars, notifications, activity logs, and operational troubleshooting in the `/buna/` portal. Visitor booking instructions are kept separately in the [User Guide](./USERGUIDE.md).

---

## Table of Contents

> [Indonesian version](./id/ADMIN-GUIDE.md)

## Quick task finder

Use these shortcuts to go directly to a common administrator task:

- [Sign in and check your access](#21-admin-login)
- [Complete first administrator onboarding](#4-first-admin-onboarding-example-bookingsrumahanaksurgacom)
- [Review and update a reservation](#7-booking-operations-daftar-reservasi)
- [Adjust availability, hours, or blocked dates](#64-ketersediaan-availability)
- [Manage accounts and permissions](#5-managing-accounts--roles-in-access--roles)
- [Edit notification email templates](#82-email-notification-templates-template-email-notifikasi)
- [Troubleshoot a configuration or operations issue](#10-troubleshooting-for-users)

If you are looking for a visitor-facing instruction, use the [User Guide](./USERGUIDE.md) instead.

---

<details>
<summary>Show / hide</summary>

- [1. Quick Overview](#1-quick-overview)
  - [1.1 What can admins do?](#11-what-can-admins-do)
- [2. Access & Roles](#2-access--roles)
  - [2.1 Admin Login](#21-admin-login)
  - [2.2 Default Roles](#22-default-roles)
  - [2.3 Edit Your Own Profile](#23-edit-your-own-profile)
- [3. Interface Orientation](#3-interface-orientation)
  - [3.1 Public Page `/`](#31-public-page-)
  - [3.2 Admin Portal `/buna/`](#32-admin-portal-buna)
  - [3.3 Admin Shell Anatomy](#33-admin-shell-anatomy)
  - [3.4 Tab Visibility and Permissions](#34-tab-visibility-and-permissions)
  - [3.5 The Shared Configuration Draft](#35-the-shared-configuration-draft)
- [4. First Admin Onboarding (Example: bookings@rumahanaksurga.com)](#4-first-admin-onboarding-example-bookingsrumahanaksurgacom)
  - [4.1 Step 1 — Open the Admin Portal](#41-step-1--open-the-admin-portal)
  - [4.2 Step 2 — Sign In with Google](#42-step-2--sign-in-with-google)
  - [4.3 Step 3 — Check Backend Connection](#43-step-3--check-backend-connection)
  - [4.4 Step 4 — Verify Your Profile](#44-step-4--verify-your-profile)
  - [4.5 Step 5 — Secure Access](#45-step-5--secure-access)
- [5. Managing Accounts & Roles in Access & Roles](#5-managing-accounts--roles-in-access--roles)
  - [5.1 Add a New Admin Account](#51-add-a-new-admin-account)
  - [5.2 Change/Suspend/Delete Users](#52-changesuspenddelete-users)
  - [5.3 Manage Roles & Permissions](#53-manage-roles--permissions)
  - [5.4 Admin Accounts Section](#54-admin-accounts-section)
  - [5.5 Roles and Permissions Section](#55-roles-and-permissions-section)
  - [5.6 Access Use Cases](#56-access-use-cases)
- [6. System Configuration Setup](#6-system-configuration-setup)
  - [6.1 How Configuration Is Organized](#61-how-configuration-is-organized)
  - [6.2 Recommended First-Run Order](#62-recommended-first-run-order)
  - [6.3 Saving, Verifying, and Discarding Changes](#63-saving-verifying-and-discarding-changes)
  - [6.4 Ketersediaan (Availability)](#64-ketersediaan-availability)
  - [6.5 Alur Reservasi (Reservation Flow)](#65-alur-reservasi-reservation-flow)
  - [6.6 Kuota & Batas (Quota & Limits)](#66-kuota--batas-quota--limits)
  - [6.7 Formulir (Form and Visit Purposes)](#67-formulir-form-and-visit-purposes)
  - [6.8 Notifikasi & Otomasi (Notifications & Automation)](#68-notifikasi--otomasi-notifications--automation)
  - [6.9 Konten Publik (Public Content)](#69-konten-publik-public-content)
  - [6.10 Keamanan & Tampilan (Security & Display)](#610-keamanan--tampilan-security--display)
  - [6.11 Task Recipes](#611-task-recipes)
  - [6.12 Misconfiguration Playbook](#612-misconfiguration-playbook)
- [7. Booking Operations (Daftar Reservasi)](#7-booking-operations-daftar-reservasi)
  - [7.1 What You Can Do](#71-what-you-can-do)
  - [7.2 Toolbar and Filters](#72-toolbar-and-filters)
  - [7.3 Capacity and Upcoming Panels](#73-capacity-and-upcoming-panels)
  - [7.4 Booking Detail Modal](#74-booking-detail-modal)
  - [7.5 Create Manual Booking](#75-create-manual-booking)
  - [7.6 Decline, Reschedule, and Status Confirmations](#76-decline-reschedule-and-status-confirmations)
  - [7.7 Undo, Export, and Common Pitfalls](#77-undo-export-and-common-pitfalls)
- [8. Calendar, Email, Logs, and Integrations](#8-calendar-email-logs-and-integrations)
  - [8.1 Calendar & Density (Kalender & Kepadatan)](#81-calendar--density-kalender--kepadatan)
  - [8.2 Email Notification Templates (Template Email Notifikasi)](#82-email-notification-templates-template-email-notifikasi)
  - [8.3 Activity Logs (Log Aktivitas)](#83-activity-logs-log-aktivitas)
  - [8.4 Google Sheets & Script (Google Sheets & Apps Script)](#84-google-sheets--script-google-sheets--apps-script)
- [9. Global Search & Keyboard Shortcuts](#9-global-search--keyboard-shortcuts)
  - [9.1 Global Search](#91-global-search)
  - [9.2 Keyboard Shortcuts](#92-keyboard-shortcuts)
- [10. Troubleshooting for Users](#10-troubleshooting-for-users)
- [11. Key Terms](#11-key-terms)
- [12. Appendix](#12-appendix)
  - [12.1 Permission to UI Map](#121-permission-to-ui-map)
  - [12.2 Config Key Index](#122-config-key-index)
  - [12.3 Defaults Quick Reference](#123-defaults-quick-reference)

</details>


---

## 1. Quick Overview

[↑ Back to TOC](#table-of-contents)

**RAnS Booking** is used for two main purposes:

| User | URL | Purpose |
|---|---|---|
| **Public / visitors** | `/` | Submit a visit reservation request |
| **Staff / admin** | `/buna/` | Review, approve, reject, create, change, and manage reservations and configuration |

### 1.1 What can admins do?

[↑ Back to TOC](#table-of-contents)

Depending on [RBAC](./GLOSSARY.md#rbac-role-based-access-control) permissions, admins can:

- View dashboard, KPIs, and reservation lists.
- Create manual bookings.
- Approve / reject / complete / cancel / reschedule bookings.
- Configure capacity, operating hours, blocked dates, and booking policies.
- Edit email templates and system configuration.
- View activity logs/audit trail.
- Manage admin accounts, roles, permissions, and sessions (**Access & Roles**).

---

## 2. Access & Roles

[↑ Back to TOC](#table-of-contents)

### 2.1 Admin Login

[↑ Back to TOC](#table-of-contents)

- Admin login uses **[Google Sign-In](./GLOSSARY.md#oauth--google-sign-in)**.
- There is no internal application password.
- Your Google account must be **provisioned/allowed** by a Super Admin in **Access & Roles**.

### 2.2 Default Roles

[↑ Back to TOC](#table-of-contents)

| Role | Description |
|---|---|
| **Super Admin** | Full access, including users/roles/permissions/sessions. Protected. |
| **Administrator** | Broad operational access; cannot manage roles/permissions, delete users, or manage sessions. |
| **Booking Manager** | Focused on booking/calendar/email operations and audit view. |
| **Viewer** | Read-only monitoring (dashboard/bookings/calendar/emails/config/audit/users/roles/system view). |

> **Note:** The UI may hide buttons based on permissions, but the [backend](./GLOSSARY.md#backend) still checks permissions. This is normal and secure.

### 2.3 Edit Your Own Profile

[↑ Back to TOC](#table-of-contents)

In **Access & Roles → Admin Accounts** (*Akses & Peran → Akun Admin*), users can edit **their own profile**:

- **Display Name** (*Nama tampilan*)
- **Username**
- **Profile photo** (avatar upload)

Username rules:

- Required
- 3–32 characters
- Only letters, numbers, dot (`.`), underscore (`_`), hyphen (`-`)
- No spaces
- Must be unique (case-insensitive)

> Changing your own profile does not require `users.edit`, but changing another user's role/status still requires the relevant permissions.

---

## 3. Interface Orientation

[↑ Back to TOC](#table-of-contents)

### 3.1 Public Page `/`

[↑ Back to TOC](#table-of-contents)

What visitors will see:

- **4-step wizard**: Identity (*Identitas Diri*) → Schedule & [Slot](./GLOSSARY.md#slot) (*Jadwal & Slot*) → Visit Plan (*Rencana Kunjungan*) → Confirmation (*Konfirmasi*).
- Visit guidelines, location/contact info, and public information strip (from **Konten Publik** config).
- Slot availability follows backend rules (operating hours, lead time, capacity, blocked dates, special event days, etc.).
- Success screen with **[Booking ID](./GLOSSARY.md#booking-id)**, **[Confirmation Code](./GLOSSARY.md#confirmation-code)**, calendar/ICS buttons, WhatsApp, and (if enabled) Manage Reservation.

### 3.2 Admin Portal `/buna/`

[↑ Back to TOC](#table-of-contents)

After login, the main layout:

| Area | Function |
|---|---|
| **Header / [sync](./GLOSSARY.md#sync--synchronize) status** | Data mode, sync status, refresh, logout, logged-in user info |
| **[KPI](./GLOSSARY.md#kpi) cards** | 4 draggable summary cards on the Reservations tab |
| **Navigation tabs** | Admin work modules; desktop top strip, mobile bottom bar |
| **Tab content** | Tables/cards/forms per module |
| **Global search** | Find bookings, navigation, quick actions |
| **[FAB](./GLOSSARY.md#fab-floating-action-button) / toast** | Mobile create button and undo/status toasts |

### 3.3 Admin Shell Anatomy

[↑ Back to TOC](#table-of-contents)

| Region | What you see | What it does | Notes |
|---|---|---|---|
| **Admin header** | App/status area, logged-in identity, sync state, refresh/logout | Confirms where you are and whether data is fresh | Sync errors appear as a banner below the header. |
| **Demo banner** | "Mode demo lokal" | Warns that data is browser-local only | Not a real Super Admin; no Google/backend verification. |
| **Read-only banner** | "Akses terbatas" | Explains hidden/disabled actions | Backend still enforces permissions. |
| **KPI cards** | 4 cards on **Daftar Reservasi** | Quick operational summary; cards are draggable to reorder | Order is kept in the UI; clicking the pending/status card can filter the list. |
| **Desktop tabs** | Top tab strip | Switch modules | Tabs shown depend on permissions. |
| **Mobile bottom bar** | Reservasi, Kalender, **+**, Cari, Lainnya | Fast mobile navigation | **+** creates a booking (if permitted). "Lainnya" opens the remaining tabs and Logout. |
| **Global search palette** | Search overlay | Jump to booking, tab, config section, or action | `Ctrl/⌘+K`, `/`, or `F`. |
| **Undo toast** | [Toast](./GLOSSARY.md#toast) after status/schedule actions | Gives an **8-second** undo window | Status actions (approve/decline/complete/no-show/cancel) and reschedule ask for confirmation first; after confirm, action finalizes on timeout or **X**. **Urungkan** cancels before finalization (no API/email) or restores previous status/notes/schedule with `skipNotification` if commit already ran. Next actions work after pending action finalizes. |
| **Admin FAB** | Floating action button (mobile) | Create manual booking | Hidden/disabled when you lack `bookings.create`. |

### 3.4 Tab Visibility and Permissions

[↑ Back to TOC](#table-of-contents)

Visible tabs are computed from your permissions. If no allowed tab is found, the app falls back to Reservations.

| Tab (UI) | Shown when | Main [permission](./GLOSSARY.md#permission) gates inside the tab |
|---|---|---|
| **Daftar Reservasi** | `bookings.view` | Create needs `bookings.create`; approve/decline/cancel/complete need matching booking permissions; reschedule needs `bookings.reschedule`; export needs `bookings.export`. |
| **Kalender & Kepadatan** | `calendar.view` | Calendar write/date blocking is read-only unless you have **both** `calendar.manage` and `config.edit` (blocking changes config). |
| **Template Email Notifikasi** | `emails.view` | Saving templates needs `config.edit`; sending test email needs `emails.send_test`. |
| **Log Aktivitas** | `audit.view` | [CSV](./GLOSSARY.md#csv) export needs `audit.export`. |
| **Akses & Peran** | `users.view` or `roles.view` | User actions need `users.*`; role actions need `roles.*`; sessions need `system.manage_sessions`. |
| **Konfigurasi Sistem** | `config.view` | Saving needs `config.edit`; integration-specific actions may also need `config.manage_integrations` or `calendar.manage`. |
| **Google Sheets & Script** | `system.view` or `config.manage_integrations` | Saving webhook/spreadsheet settings needs `config.edit` / `config.manage_integrations` as applicable. |

### 3.5 The Shared Configuration Draft

[↑ Back to TOC](#table-of-contents)

Config, Email Templates, and Sheets share **one draft** in the admin [session](./GLOSSARY.md#session). This is convenient, but it means you must understand what Save and Cancel do.

| Action | What actually happens | Expected outcome | Watch out |
|---|---|---|---|
| **Simpan** / Save | Normalizes and saves the **entire active config draft**, including changes made in other config subtabs, Emails, or Sheets. | Backend read-back confirms the stored config; success message shows where it was saved (Spreadsheet / local server / local browser). | Do not assume only the current sub-tab was saved. |
| **Batal** | Discards unsaved draft changes by resetting to the last synced/canonical config. | All unsaved fields across the shared draft revert. | It can discard edits you made in another config sub-tab or in Emails/Sheets. |
| **Verified save** | `save_config` returns the value read back from storage. | You can trust the saved state. | If save is not verified, treat it as not saved. |
| **Refresh/sync** | Background refresh updates canonical config. | Clean drafts adopt latest config; dirty drafts keep local edits. | Keep an eye on unsaved-change warnings before leaving. |

---
## 4. First Admin Onboarding (Example: bookings@rumahanaksurga.com)

[↑ Back to TOC](#table-of-contents)

This scenario assumes the SysAdmin has already set up Google OAuth, [Apps Script](./GLOSSARY.md#apps-script-gas), [webhook](./GLOSSARY.md#webhook), and `BOOTSTRAP_SUPERADMIN_EMAIL` to a controlled Workspace account (handover example: `bookings@rumahanaksurga.com`; code default: `ransbookingsystem@gmail.com`).

```mermaid
flowchart TD
  A[Open /buna/] --> B[Sign in with Google<br/>provisioned account]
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

### 4.1 Step 1 — Open the Admin Portal

[↑ Back to TOC](#table-of-contents)

1. Open `https://<your-domain>/buna/`.
2. Make sure the admin login page appears.

### 4.2 Step 2 — Sign In with Google

[↑ Back to TOC](#table-of-contents)

1. Click **Continue with Google**.
2. Select the **`bookings@rumahanaksurga.com`** account (or the provisioned account).
3. If successful, you will enter the admin dashboard.

### 4.3 Step 3 — Check Backend Connection

[↑ Back to TOC](#table-of-contents)

1. Look at the sync status indicator in the header.
2. If there is a webhook error, open **Google Sheets & Script** or the connection panel on login.
3. Make sure the [`/exec` URL](./GLOSSARY.md#web-app-exec-url) is correct and the ping test succeeds.

### 4.4 Step 4 — Verify Your Profile

[↑ Back to TOC](#table-of-contents)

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

### 4.5 Step 5 — Secure Access

[↑ Back to TOC](#table-of-contents)

- Make sure you are logged in as the correct Super Admin.
- Do not share the Super Admin account for daily operations.
- Add other users with appropriate roles (see next section).

---

## 5. Managing Accounts & Roles in Access & Roles

[↑ Back to TOC](#table-of-contents)

This tab is the access control center. Only roles with the right `users.*`, `roles.*`, and `system.manage_sessions` permissions can fully manage it.

### 5.1 Add a New Admin Account

[↑ Back to TOC](#table-of-contents)

1. Open **Access & Roles**.
2. In **Admin Accounts**, click the add-user action.
3. Fill the form.
4. Save.

| Field | Example | Rules / notes | Expected outcome |
|---|---|---|---|
| **Email Google** | `koordinator@rumahanaksurga.com` | Must be a Google account that can sign in. | Account can authenticate via Google Sign-In. |
| **Display Name** (*Nama tampilan*) | `Koordinator Kunjungan` | Required. | Shown in admin UI and audit context. |
| **Username** | `koordinator.kunjungan` | Required, unique (case-insensitive), 3–32 chars, letters/numbers/`.`/`_`/`-`, no spaces. | Stable handle for internal identification. |
| **Role** | `Booking Manager` | Choose least-privilege role. | Determines visible tabs and allowed actions. |
| **Status** | `Active` / `Suspended` | Suspended users cannot access; active sessions are revoked. | Immediate access control. |

### 5.2 Change/Suspend/Delete Users

[↑ Back to TOC](#table-of-contents)

| Action | Who can do it | What happens | Use when |
|---|---|---|---|
| **Edit own profile** | Any authenticated admin for their own row | Can edit Display Name & Username only. | Correct your name/handle. |
| **Change another user's role** | `users.assign_roles` (and relevant user edit permission) | Role changes take effect on next authorized request; active sessions may be revoked by policy. | Promote/demote responsibility. |
| **Suspend / Activate** | `users.suspend` | Suspended account cannot access; active sessions revoked. | Temporary leave, incident response. |
| **Revoke session** | `system.manage_sessions` | Forces logout of active sessions. | Lost device, suspicious activity, role change cleanup. |
| **Delete** | `users.delete` | Removes admin account. | Account no longer needed. |

**Protections:** the last active Super Admin cannot be deleted, demoted, or suspended. System-protected roles cannot be deleted.

### 5.3 Manage Roles & Permissions

[↑ Back to TOC](#table-of-contents)

1. Open the **Roles & Permissions** section.
2. Create a custom role or edit a non-system role (per policy).
3. Check the required permissions.
4. Save.

| Role type | Can edit permissions? | Can delete? | Notes |
|---|---|---|---|
| **Super Admin** | Protected/system | No | Always retains full access. |
| **Administrator / Booking Manager / Viewer** | System roles (policy-dependent) | No (system) | Use as baseline; clone/customize by creating custom roles where supported. |
| **Custom role** | Yes, if you have `roles.edit` / `roles.assign_permissions` | Yes, if you have `roles.delete` and role is unused/not protected | Best for least-privilege operational roles. |

### 5.4 Admin Accounts Section

[↑ Back to TOC](#table-of-contents)

**Purpose:** manage who can log in to `/buna/`, what role they have, and whether they are active.

| UI area | What it controls | Expected outcome |
|---|---|---|
| **Akun Admin header** | Section title, info tooltip, refresh | Reloads latest users/roles. |
| **Add account form** | Creates provisioned admin account | New user can sign in with Google and receive assigned role permissions. |
| **Users table / mobile cards** | View and act on accounts | Edit, suspend, revoke, delete depending on permissions. |

**Field-by-field (Create / Edit account):**

| Field (UI) | What it does | Rules / options | Watch out |
|---|---|---|---|
| **Email Google** | Identity key for Google Sign-In mapping | Valid email; should be the real Google account. | Provisioning the wrong email blocks login. |
| **Nama tampilan** | Human-readable name | Required. | Used in UI/audit displays. |
| **Username** | Internal handle | 3–32 chars, `[a-zA-Z0-9._-]`, unique case-insensitive. | Spaces/special chars are rejected. |
| **Role** | RBAC role assignment | Default/custom roles. | Changing role changes access immediately on next authorized request. |
| **Status** | Active/Suspended | Suspended revokes access. | Do not suspend the last active Super Admin. |

### 5.5 Roles and Permissions Section

[↑ Back to TOC](#table-of-contents)

**Purpose:** define reusable permission bundles.

| UI area | What it controls | Expected outcome |
|---|---|---|
| **Peran & Izin list** | Select role to inspect/edit | Shows role description and permission groups. |
| **Permission groups** | Fine-grained capabilities | Backend enforces each permission on API actions. |
| **Create/Edit/Delete role** | Custom role lifecycle | Least-privilege roles for specific jobs. |

**Permission groups (current catalog):**

| Group | Permissions | Typical use |
|---|---|---|
| **Dashboard** | `dashboard.view` | View admin summary. |
| **Bookings** | `bookings.view/create/edit/approve/decline/cancel/complete/reschedule/export` | Reservation operations. |
| **Calendar** | `calendar.view`, `calendar.manage` | Calendar visibility and calendar test/sync; date blocking still needs `config.edit`. |
| **Email** | `emails.view`, `emails.send_test` | Template view and test sends. |
| **Configuration** | `config.view`, `config.edit`, `config.manage_integrations` | System settings and integrations. |
| **Activity Logs** | `audit.view`, `audit.export` | Audit review and CSV export. |
| **User Management** | `users.view/create/edit/suspend/delete/assign_roles` | Admin account lifecycle. |
| **Role Management** | `roles.view/create/edit/delete/assign_permissions` | Role lifecycle. |
| **System** | `system.view`, `system.manage_sessions` | System status and session revocation. |

### 5.6 Access Use Cases

[↑ Back to TOC](#table-of-contents)

| Scenario | Recommended setup | Expected outcome |
|---|---|---|
| **Onboard Booking Manager** | Create user, assign `Booking Manager`, Active. | Can manage bookings/calendar/emails but cannot change roles/users/system sessions. |
| **Temporary volunteer** | Create custom role with only needed `bookings.view`/`bookings.create` or similar; set Suspended when done. | Minimal exposure, easy offboarding. |
| **Super Admin handover** | Provision new Super Admin, verify login, then demote/remove old account only after another active Super Admin exists. | No lockout. |
| **Read-only auditor** | `Viewer` role. | Can inspect data/logs; cannot mutate operational state. |

---
## 6. System Configuration Setup

[↑ Back to TOC](#table-of-contents)

Open **Konfigurasi Sistem**. This is the operational rule center for availability, reservation flow, form policy, notifications, public content, and security/display.

### 6.1 How Configuration Is Organized

[↑ Back to TOC](#table-of-contents)

| Sub-tab (UI) | Purpose | Affects public `/`? | Affects admin `/buna/`? |
|---|---|---|---|
| **Ketersediaan** | When and how many visitors can book | Yes — slots, closed dates, event days | Yes — calendar/capacity/overrides |
| **Alur Reservasi** | Approval, status rules, self-service, completion | Yes — booking status and self-service | Yes — action buttons and allowed transitions |
| **Kuota & Batas** | [Lead time](./GLOSSARY.md#lead-time), quotas, code prefixes | Yes — slot/day availability and booking codes | Yes — admin override warnings |
| **Formulir** | Visit purposes and form field policy | Yes — wizard fields and validation | Yes — manual booking validation |
| **Notifikasi & Otomasi** | Email events, reminders, thank-you, calendar | Indirectly (self-service/cancellation emails) | Yes — notifications, calendar sync, automation |
| **Konten Publik** | Banner, hero, links, guides, profile/contact | Yes — visible content and {{bookingURL}} | Yes — contact email for admin alerts |
| **Keamanan & Tampilan** | Session, consent, retention, formats | Indirectly (consent/version, format display) | Yes — session [TTL](./GLOSSARY.md#ttl-time-to-live), audit retention, formats |

### 6.2 Recommended First-Run Order

[↑ Back to TOC](#table-of-contents)

> **Examples below are sample values, not factory defaults.** See [12.3 Defaults Quick Reference](#123-defaults-quick-reference) for actual defaults.

1. **Konten Publik → Profil & Kontak** — set organization name, address, WhatsApp, and admin contact email. This also feeds notifications and calendar/event templates.
2. **Ketersediaan** — operating days, default hours, per-day overrides, breaks, blocked dates, special event days.
3. **Kuota & Batas** — lead time, slot/day capacity, admin overrides, booking/confirmation prefixes.
4. **Alur Reservasi** — manual/auto approval, schedule edit rules, self-service, status transition rules, conditional auto-approve, completion mode.
5. **Formulir** — visit purposes and visitor form policy.
6. **Notifikasi & Otomasi** — visitor/admin events, reminder/thank-you, calendar sync.
7. **Konten Publik** — banner, hero, WhatsApp template, links, guides.
8. **Keamanan & Tampilan** — session timeout, consent version, audit retention, date/time/timezone format.

### 6.3 Saving, Verifying, and Discarding Changes

[↑ Back to TOC](#table-of-contents)

| Control (UI) | Behavior | Expected outcome | Watch out |
|---|---|---|---|
| **Simpan** | Saves the entire normalized config draft. | Success only after backend read-back verifies. | Saves changes from all config subtabs, and also the shared draft used by Emails/Sheets. |
| **Batal** | Discards unsaved draft changes. | Reverts to last synced/canonical config. | Discards unsaved edits across all subtabs in the shared draft. |
| **Ada perubahan yang belum disimpan** | Unsaved-change warning. | Reminder before navigation/loss. | Do not leave or refresh assuming auto-save. |
| **Mode hanya-baca** | Read-only account. | Inputs/actions are disabled. | You can inspect but cannot save. |

**Status messages:**

| Message | Meaning |
|---|---|
| `Konfigurasi tersimpan ke Google Spreadsheet.` | Saved in webhook/GAS mode. |
| `Konfigurasi tersimpan ke server lokal.` | Saved in local Express API mode. |
| `Konfigurasi tersimpan secara lokal di browser ini...` | Saved in browser-local demo mode only. |
| `Konfigurasi gagal disimpan...` | Save failed; check sync error/banner and retry. |

### 6.4 Ketersediaan (Availability)

[↑ Back to TOC](#table-of-contents)

**Purpose:** define when visitors can book, how slots are generated, and when dates/times are closed.  
**Affects public:** slot picker, unavailable dates/times, event-day behavior.  
**Affects admin:** calendar capacity, date blocks, override warnings.

**Cards at a glance:**

| Card (UI) | What it controls | Use when | Expected outcome |
|---|---|---|---|
| **Interval Slot & Jam Operasional Default** | Slot length, default open/close, booking horizon | Setting normal hours | Slots generated from default schedule. |
| **Hari & Jam Operasional per Hari** | Open days and per-day hours | Different hours per weekday/weekend | Public form only offers open days/hours. |
| **Waktu Istirahat Harian** | Daily blocked time ranges | Lunch/break/prayer | Overlapping slots become unavailable. |
| **Kebijakan Waktu Blokir** | Override blocked slot times | Special admin/public exceptions | Controlled override with warnings. |
| **Tanggal Libur & Pengecualian** | Full-day blocks and date-specific time blocks | Holidays, closures, partial-day blocks | Visitors cannot book blocked dates/times. |
| **Hari Acara Khusus** | Special event dates, full-day or time-window | HUT, Maulid, Lebaran, internal events | Event rules override normal purpose/slot behavior. |
| **Pola Tanggal Berulang** | Recurring block rules | Monthly meeting, routine closure | Matching dates auto-blocked. |

#### 6.4.1 Interval Slot & Jam Operasional Default

[↑ Back to TOC](#table-of-contents)

| Field (UI) | What it does | Options / default | Watch out |
|---|---|---|---|
| **Durasi Interval Slot Kunjungan** | Length of each visit slot. | 30 / 45 / 60 / 90 minutes. Default: 60. | Changing this reshapes available slots and can affect capacity suggestions. |
| **Jam Buka (Default)** | Default opening time. | HH:mm. Default: 09:00. | Used when a day has no per-day override. |
| **Jam Selesai (Default)** | Default closing time. | HH:mm. Default: 19:30. | Must be later than opening time. |
| **Batas Pilih Tanggal (hari ke depan)** | Max advance booking horizon in public wizard. | 1–365 days. Default: 90. | Too small blocks planning; too large increases far-future changes. |

**Use when:** setting the base schedule.  
**Expected outcome:** public wizard shows slots at the selected interval between default hours, up to the advance-day limit.

#### 6.4.2 Hari & Jam Operasional per Hari

[↑ Back to TOC](#table-of-contents)

| Field (UI) | What it does | Options / default | Watch out |
|---|---|---|---|
| **Hari buka kunjungan** | Toggles which weekdays are open. | Sun–Sat buttons. Default: all days open. | Closed days cannot be booked by visitors. |
| **Jam buka / Jam selesai (per day)** | Per-day custom hours. | HH:mm; defaults to global hours. | Invalid range shows an error; intermediate edits allowed. |
| **Pakai default** | Removes per-day custom hours. | Per open day. | Day returns to global default hours. |
| **Reset semua ke jam default** | Clears all per-day overrides. | All open days. | Useful after schedule simplification. |

**Use when:** weekends/Fridays have different hours, or certain days are closed.  
**Expected outcome:** only open days appear available; each open day uses its custom hours or default hours.

#### 6.4.3 Waktu Istirahat Harian

[↑ Back to TOC](#table-of-contents)

| Field (UI) | What it does | Options / default | Watch out |
|---|---|---|---|
| **Aktifkan Waktu Istirahat Harian** | Master switch for daily break blockers. | On/Off. Default: On. | Off ignores all daily break blockers. |
| **Label** | Name for the break. | Text, e.g. "Istirahat Sore". | Keep it clear; it appears in admin context. |
| **Mulai / Selesai** | Break time range. | HH:mm options based on operating hours/interval. | Must be a valid range inside operating schedule. |
| **Tambah** | Adds a break blocker. | — | Overlaps/invalid ranges are rejected with error. |
| **Hapus** | Removes a break blocker. | Confirm dialog + undo toast. | At least one blocker can exist; behavior follows current config logic. |

**Use when:** lunch break, staff prayer/rest, routine room unavailable time.  
**Expected outcome:** slots overlapping break are not bookable.

#### 6.4.4 Kebijakan Waktu Blokir

[↑ Back to TOC](#table-of-contents)

| Field (UI) | What it does | Options / default | Watch out |
|---|---|---|---|
| **Izinkan reservasi pada waktu blokir slot** | Enables override for time-slot blockers. | Off by default. | Does **not** override blocked dates, closed days, or past slots. |
| **Siapa yang boleh override waktu blokir** | Actor allowed to override. | `Tidak ada`, `Publik saja`, `Admin (/buna/) saja`, `Publik & Admin`. Default: Admin. | Admin override applies to authenticated `/buna/` flow only. |
| **Peringatan slot waktu blokir** | Contextual warning display. | Always shown when override is used. | Not a toggle; users/admins should see the warning. |
| **Tetap terapkan kuota per slot** | Keep slot quota enforced on override. | Off by default. | Off allows over-capacity slot booking on overridden blocked slots. |
| **Tetap terapkan kuota harian** | Keep daily quota enforced on override. | Off by default. | Off allows daily cap bypass on overridden blocked slots. |

**Use when:** you occasionally need to book over a break for a special case.  
**Expected outcome:** selected actors can pick blocked slots, with warning; quota behavior follows toggles.

#### 6.4.5 Tanggal Libur & Pengecualian

[↑ Back to TOC](#table-of-contents)

| Field (UI) | What it does | Options / default | Watch out |
|---|---|---|---|
| **Aktifkan Tanggal Libur & Pengecualian** | Master switch for full-day and date-specific time blocks. | On by default. | Off ignores all entries in this card. |
| **Blokir tanggal penuh: Tanggal** | Date to close all day. | Date. | Full-day block prevents normal public booking. |
| **Blokir tanggal penuh: Alasan** | Reason label. | Text, optional. | Helps admins understand why it is closed. |
| **Tambah (full day)** | Adds full-day block. | — | Duplicate handling follows UI validation. |
| **Blokir waktu pada tanggal tertentu** | Partial-day block. | Date, start, end, reason. | Use for meetings/maintenance affecting only part of day. |
| **Hapus** | Removes block entry. | Confirm/undo behavior in UI. | Removing reopens the date/time if no other rule blocks it. |

**Use when:** public holiday, internal event, renovation, partial closure.  
**Expected outcome:** visitors cannot select blocked date/time; calendar shows the closure.  
**Date-conflict guard:** a date already used by a Special Event Day or an existing date-specific time block cannot be added as a full-day holiday (and vice versa). Dates matched by a recurring pattern are also rejected.

#### 6.4.6 Hari Acara Khusus

[↑ Back to TOC](#table-of-contents)

| Field (UI) | What it does | Options / default | Watch out |
|---|---|---|---|
| **Aktifkan Hari Acara Khusus** | Master switch. | On by default. | Off makes event dates behave as normal days. |
| **Tanggal acara** | Event date. | Required date. | One event rule per date (deterministic). |
| **Nama acara** | Public/admin label. | Required text. | Keep clear; visitors see it. |
| **Cakupan acara** | Full day or time window. | `Sepenuh hari` / `Periode waktu`. Default: full day. | Full day blocks normal visits all day; time window only blocks event window. |
| **Jam mulai/selesai acara** | Event window. | Required for time window. | Start must be before end. |
| **Tujuan kunjungan acara** | Purpose locked/assigned for event. | Published visit purposes. | Must exist and be published. |
| **Deskripsi (opsional)** | Short info. | Text. | Shown to visitors as context. |
| **Publish/Unpublish** | Visibility/activeness in public behavior. | Toggle. | Draft/unpublished event is ignored. |
| **Edit / Hapus** | Manage rules. | — | Delete removes the special rule. |

**Use when:** RAnS anniversary, Maulid, Lebaran, or a time-limited internal event.  
**Expected outcome:** `full_day` locks purpose to event all day; `time_window` reserves only the selected window for event purpose.  
**Date-conflict guard:** an event date cannot conflict with a full-day holiday or a recurring blocked pattern. A full-day event also cannot be used on a date that already has date-specific time blocks.

#### 6.4.7 Pola Tanggal Berulang

[↑ Back to TOC](#table-of-contents)

| Field (UI) | What it does | Options / default | Watch out |
|---|---|---|---|
| **Aktifkan Pola Tanggal Berulang** | Master switch. | On by default. | Off ignores all recurring rules. |
| **Jenis Pola** | Rule type. | "Tanggal tertentu setiap bulan" or "Pola minggu + hari". | Choose based on the real recurrence. |
| **Alasan** | Rule label. | Required text. | Used in admin list. |
| **Tanggal (1-31)** | Day-of-month rule. | 1–31. | Months without that date are skipped. |
| **Minggu ke / Hari** | Nth weekday rule. | 1st-4th/last + weekday. | Useful for "first Monday" style closures. |
| **Berlaku pada bulan** | Optional month filter. | Jan–Dec chips. | Empty means every month. |
| **Tambah Aturan Berulang** | Adds rule. | — | Invalid rules show error. |
| **Hapus aturan** | Removes rule. | Confirm dialog + undo. | Dates stop being auto-blocked by that rule. |

**Use when:** monthly meeting, routine maintenance, recurring religious/community schedule.  
**Expected outcome:** every matching future/present date is blocked automatically unless rule is disabled/removed.  
**Date-conflict guard:** when adding a full-day holiday, a date-specific time block, or a special event day, dates already matched by a recurring pattern are rejected to avoid confusion.

---
### 6.5 Alur Reservasi (Reservation Flow)

[↑ Back to TOC](#table-of-contents)

**Purpose:** control how bookings are approved, changed, self-served, transitioned, conditionally auto-approved, and completed.  
**Affects public:** initial booking status, self-service ability, cancellation/reschedule behavior.  
**Affects admin:** which action buttons are valid and what notifications/side effects occur.

**Cards at a glance:**

| Card (UI) | What it controls | Use when | Expected outcome |
|---|---|---|---|
| **Alur Persetujuan & Perubahan Jadwal** | Manual/auto approval and admin schedule-edit permissions | Setting approval policy | New bookings become pending or approved as configured. |
| **Layanan Mandiri Publik** | Public lookup/cancel/reschedule by ID + confirmation code | Allowing visitors to manage own booking | Visitors can self-manage only allowed actions. |
| **Aturan Transisi Status** | Reason requirements and approved-cancel policy | Audit/control discipline | Admin must provide reasons or is blocked from certain transitions. |
| **Auto-approve Kondisional** | Conditional auto-approval rules | Approving low-risk bookings automatically | Matching bookings auto-approve even if base mode is manual. |
| **Penyelesaian Reservasi** | Manual/automatic completion | Post-visit closure and thank-you timing | Approved visits become completed by policy. |

#### 6.5.1 Alur Persetujuan & Perubahan Jadwal

[↑ Back to TOC](#table-of-contents)

| Field (UI) | What it does | Options / default | Watch out |
|---|---|---|---|
| **Alur Persetujuan Reservasi** | Base approval mode. | **Persetujuan Manual** / **Konfirmasi Otomatis**. Default: Manual. | Auto-confirm still requires slot/quota/rule validity. |
| **Izin Ubah Jadwal saat Pending** | Allows admin to reschedule pending bookings. | Off by default. | Schedule change email sends only if schedule actually changed. |
| **Izin Ubah Jadwal saat Disetujui** | Allows admin to reschedule approved bookings. | Off by default. | Calendar event updates when sync is active. |

**Use when:** choosing between review-first operations and low-touch auto-confirm.  
**Expected outcome:** manual mode creates pending bookings; auto-confirm approves immediately when valid.

#### 6.5.2 Layanan Mandiri Publik

[↑ Back to TOC](#table-of-contents)

| Field (UI) | What it does | Options / default | Watch out |
|---|---|---|---|
| **Aktifkan layanan mandiri publik** | Master public self-service switch. | Off by default. | When off, visitors cannot self-manage even if sub-toggles are on. |
| **Izinkan pembatalan publik** | Visitor can cancel own booking. | On by default in policy, but effective only when master is on. | Status/policy rules still apply. |
| **Izinkan ubah jadwal publik** | Visitor can reschedule to available slot. | On by default in policy, effective only when master is on. | Capacity, lead time, and public rules still validated. |

**Use when:** reducing admin workload for simple visitor changes.  
**Expected outcome:** visitor can use Booking ID + Confirmation Code to do only enabled actions.

#### 6.5.3 Aturan Transisi Status

[↑ Back to TOC](#table-of-contents)

| Field (UI) | What it does | Options / default | Watch out |
|---|---|---|---|
| **Wajib Alasan saat Menolak** | Requires decline reason. | Off by default. | Helps audit and rejection email context. |
| **Wajib Alasan saat Membatalkan** | Requires cancel reason. | Off by default. | Useful for operational trace. |
| **Izinkan Batalkan Reservasi Disetujui** | Allows/blocks cancelling approved bookings. | On by default. | Disable to prevent accidental cancellation of confirmed visits. |

**Use when:** you need stronger audit discipline.  
**Expected outcome:** admin actions are blocked until required reason/rule is satisfied.

#### 6.5.4 Auto-approve Kondisional

[↑ Back to TOC](#table-of-contents)

| Field (UI) | What it does | Options / default | Watch out |
|---|---|---|---|
| **Aktifkan auto-approve kondisional** | Enables conditional auto-approval. | Off by default. | Can auto-approve even when base approval mode is manual. |
| **Batas Maks. Jumlah Pengunjung (opsional)** | Max visitor count condition. | Empty = no limit. | All selected conditions must match. |
| **Batasi Tujuan Kunjungan (opsional)** | Allowed purpose IDs. | Empty = all purposes. | Uses purpose IDs; labels shown in UI. |
| **Batasi Hari Kunjungan (opsional)** | Allowed weekdays. | Empty = all days. | Non-operating days can be selected as condition but normal availability still applies. |

**Use when:** auto-approving small, known-safe visits (e.g. weekday silaturahmi ≤ 5 people).  
**Expected outcome:** matching bookings are approved on submit if capacity/slot validation passes.

#### 6.5.5 Penyelesaian Reservasi

[↑ Back to TOC](#table-of-contents)

| Field (UI) | What it does | Options / default | Watch out |
|---|---|---|---|
| **Mode Penyelesaian Kunjungan** | Manual or automatic completion. | Automatic by default. | Only **Approved** bookings auto-complete. |
| **Penyelesaian Manual** | Admin clicks Selesai. | Option. | Thank-you sent on completion if eligible. |
| **Penyelesaian Otomatis** | Auto-completes after visit end + grace. | Option. | Grace/thank-you delay is set in Notifikasi & Otomasi. |

**Use when:** choosing operational control vs automation.  
**Expected outcome:** completed status and thank-you timing follow the selected mode and automation rules.

### 6.6 Kuota & Batas (Quota & Limits)

[↑ Back to TOC](#table-of-contents)

**Purpose:** control booking lead time, slot/day capacity, admin override exceptions, and booking code prefixes.  
**Affects public:** whether a slot/date can be selected.  
**Affects admin:** override capability with warning.

**Cards at a glance:**

| Card (UI) | What it controls | Use when | Expected outcome |
|---|---|---|---|
| **Batas Waktu & Kuota** | Lead time, per-slot, per-day quotas, admin exceptions | Protecting operations capacity | Public cannot overbook; admins may override only if enabled. |
| **Kode Reservasi & Konfirmasi** | Booking and confirmation code prefixes | Branding/period separation | New bookings use the configured prefixes. |

#### 6.6.1 Batas Waktu & Kuota

[↑ Back to TOC](#table-of-contents)

| Field (UI) | What it does | Options / default | Watch out |
|---|---|---|---|
| **Minimal Waktu Pemesanan (Jam)** | Minimum lead time before visit. | 0–168 hours options. Default: 12. | 0 means no minimum; near-term slots may be booked. |
| **Pengecualian admin: lewati batas minimal waktu** | Admin can bypass lead time. | Off by default. | Authenticated `/buna/` only; warning shown on use. |
| **Maks. Pengunjung per Slot** | Max guests in one slot. | 1–50. Default: 10. | Changing it may auto-adjust suggested daily max in UI logic. |
| **Pengecualian admin: lewati kuota per slot** | Admin can exceed slot cap. | Off by default. | Warning shown; public is not affected. |
| **Maks. Pengunjung per Hari** | Total guests per day. | 1–100. Default: 25. | UI suggests `availableSlots × maxVisitorsPerSlot`. |
| **Pengecualian admin: lewati kuota harian** | Admin can exceed daily cap. | Off by default. | Use sparingly; can overload operations. |

**Use when:** preventing last-minute bookings or capping visit load.  
**Expected outcome:** public sees unavailable/full slots/days; admin override works only when explicitly enabled.

#### 6.6.2 Kode Reservasi & Konfirmasi

[↑ Back to TOC](#table-of-contents)

| Field (UI) | What it does | Options / default | Watch out |
|---|---|---|---|
| **Awalan Kode Reservasi** | Prefix for booking ID. | Up to 6 chars, uppercase. Default: `RANS`. | Changing it affects future codes, not old records. |
| **Awalan Kode Konfirmasi** | Prefix for confirmation code. | Up to 6 chars, uppercase. Default: `KNF`. | Confirmation code is used in public self-service. |

**Use when:** you need period/campaign separation or consistent branding.  
**Expected outcome:** newly created bookings use the new prefixes.

### 6.7 Formulir (Form and Visit Purposes)

[↑ Back to TOC](#table-of-contents)

**Purpose:** define what visitors can select as visit purpose and which fields are required/optional/hidden.  
**Affects public:** wizard step "Rencana Kunjungan".  
**Affects admin:** manual booking validation follows the same core rules.

**Cards at a glance:**

| Card (UI) | What it controls | Use when | Expected outcome |
|---|---|---|---|
| **Tujuan Utama Kunjungan** | Purpose options, order, publish state, per-purpose rules | Adding/changing visit types | Public sees only published purposes and their rules. |
| **Kebijakan Formulir Kunjungan** | Organization/donation field policy and duplicate prevention | Tightening or simplifying form | Public form reflects required/hidden fields and duplicate checks. |

#### 6.7.1 Tujuan Utama Kunjungan

[↑ Back to TOC](#table-of-contents)

| Field (UI) | What it does | Options / default | Watch out |
|---|---|---|---|
| **Label Tujuan** | Display name. | Text. | Keep it visitor-friendly. |
| **Deskripsi (opsional)** | Short explanation. | Text; UI warns if < 10 chars when filled. | Clear descriptions improve selection accuracy. |
| **Urutan (drag/number)** | Display order. | 0 = first. | Drag handle and number input both work. |
| **Published/Unpublished** | Visibility in public form. | Toggle. | Unpublished purposes are hidden from public; old booking IDs remain readable. |
| **Min. Pengunjung** | Minimum visitors for purpose. | Optional number. | Validated on public/admin/backend. |
| **Maks. Pengunjung** | Maximum visitors for purpose. | Optional number. | Cannot be below min in normalization. |
| **Mode Persetujuan Tujuan** | Per-purpose approval override. | `Ikuti mode global` / `Manual` / `Otomatis disetujui`. Default: inherit. | Conditional auto-approve rules can still approve when matching. |
| **Wajib isi organisasi/komunitas** | Forces organization field for this purpose. | Checkbox. | Overrides general form policy for this purpose. |
| **Wajib isi catatan/donasi** | Forces donation/notes field. | Checkbox. | Overrides general form policy for this purpose. |
| **Instruksi khusus tujuan (opsional)** | Extra help text. | Textarea. | Good for syukuran/medical/large group instructions. |
| **Tambah / Hapus** | Add/remove purpose. | Delete confirm dialog. | At least one purpose must exist; old bookings keep stored purpose ID. |

**Use when:** adding "Syukuran", "Donasi", "Medical visit", or limiting group size per purpose.  
**Expected outcome:** public form shows the right purpose options and enforces per-purpose rules.

#### 6.7.2 Kebijakan Formulir Kunjungan

[↑ Back to TOC](#table-of-contents)

| Field (UI) | What it does | Options / default | Watch out |
|---|---|---|---|
| **Field Organisasi / Komunitas (Form Publik)** | General policy for organization field. | `Opsional` / `Wajib diisi` / `Disembunyikan`. Default: optional. | Per-purpose "requires organization" can still force it. |
| **Field Catatan / Donasi (Form Publik)** | General policy for donation notes field. | `Opsional` / `Wajib diisi` / `Disembunyikan`. Default: optional. | Per-purpose "requires donation notes" can still force it. |
| **Cegah pengajuan reservasi ganda (publik)** | Blocks active duplicate public submissions. | On by default. | Only applies to active (pending/approved) matches by selected scope. |
| **Cakupan Deteksi Duplikasi** | Duplicate criteria. | `Email + tanggal yang sama`, `Email + tanggal + slot waktu yang sama`, `Nomor WhatsApp + tanggal yang sama`. Default: email+date. | Choose scope that prevents spam without blocking legitimate visits. |

**Use when:** simplifying form for general visits or tightening anti-spam.  
**Expected outcome:** public form and backend validation follow the same policy.

---
### 6.8 Notifikasi & Otomasi (Notifications & Automation)

[↑ Back to TOC](#table-of-contents)

**Purpose:** control which emails are sent, when reminders/thank-you happen, admin alerts/SLA, and Google Calendar sync.  
**Affects public:** cancellation/reschedule/approval/rejection/reminder/thank-you emails; self-service relies on correct booking/contact flow.  
**Affects admin:** test email, admin alerts, calendar sync/resync.

**Cards at a glance:**

| Card (UI) | What it controls | Use when | Expected outcome |
|---|---|---|---|
| **Notifikasi Pengunjung** | Master and per-event visitor emails | Turning transactional emails on/off | Visitors receive only enabled emails. |
| **Perilaku otomatisasi** | Reminder and thank-you behavior/timing | Tuning post-visit/follow-up automation | Reminders and thank-you follow eligibility rules. |
| **Notifikasi Admin** | Admin master/events/recipients/SLA | Operational alerting | Admin team receives the right alerts. |
| **Pengaturan Kalender** | Google Calendar sync and event templates | Keeping ops calendar current | Approved/rescheduled events sync; lifecycle handled. |

#### 6.8.1 Notifikasi Pengunjung

[↑ Back to TOC](#table-of-contents)

| Field (UI) | What it does | Options / default | Watch out |
|---|---|---|---|
| **Aktifkan email ke pengunjung** | Master switch for all visitor emails. | On by default. | Off blocks all visitor emails even if individual events are on. |
| **Registrasi diterima / menunggu** | Pending registration email. | On by default. | Sent for new pending bookings. |
| **Persetujuan** | Approval email. | On by default. | Sent on admin approval or auto-confirm. |
| **Perubahan jadwal** | Schedule change email. | On by default. | Sent only when schedule actually changed. |
| **Pembatalan oleh tamu** | Guest-initiated self-service cancellation email. | On by default. | Relevant when public self-service cancel is enabled. |
| **Penolakan** | Rejection email. | On by default. | Include `{{adminNotes}}` in template for reason. |
| **Pengingat kunjungan** | Reminder email. | On by default. | Also needs reminder lead time > 0, reminder automation enabled, and GAS daily automation in webhook mode. |
| **Ucapan terima kasih** | Thank-you email. | On by default. | Subject to eligibility, thankYouSent, excluded statuses, completion mode. |

**Use when:** maintenance communication window, or tightening which emails go out.  
**Expected outcome:** only enabled visitor event emails are sent.

#### 6.8.2 Perilaku otomatisasi

[↑ Back to TOC](#table-of-contents)

| Field (UI) | What it does | Options / default | Watch out |
|---|---|---|---|
| **Kirim pengingat kunjungan** | Enables reminder automation behavior. | On by default (if lead time > 0). | Effective only with lead time > 0, visitor reminder event on, and daily GAS automation in webhook mode. |
| **Kirim email ucapan terima kasih** | Enables thank-you emails. | On by default. | Still checks eligibility and excluded statuses. |
| **Jangan kirim email terima kasih untuk status** | Status exclusion list. | Default: `declined`, `cancelled`, `no_show`. | Prevents inappropriate thank-you emails. |
| **Pengingat Sebelum Kunjungan** | Lead time before visit. | 0–168 hours in 15-min steps. Default: 24 hours. | 0 disables reminders. |
| **Jeda Penyelesaian Otomatis** | [Grace period](./GLOSSARY.md#grace-period) after visit end. | 0–720 hours in 15-min steps. Default: 4 hours. | Also used before auto thank-you/auto-complete timing. |

**Use when:** tuning when reminders/thank-you are sent.  
**Expected outcome:** automation runs at the right time and avoids excluded outcomes.

#### 6.8.3 Notifikasi Admin

[↑ Back to TOC](#table-of-contents)

| Field (UI) | What it does | Options / default | Watch out |
|---|---|---|---|
| **Aktifkan email ke admin** | Master admin notification switch. | On by default. | Off disables new booking/SLA/digest admin alerts. |
| **Reservasi baru** | New booking alert. | On by default. | Useful for manual-approval operations. |
| **Ringkasan harian** | Daily digest. | Off by default. | Processed by daily GAS automation. |
| **Pengingat SLA menunggu** | Pending SLA alert. | On by default. | Threshold 0 = inactive; processed by daily GAS automation in webhook mode. |
| **Ambang SLA (Jam)** | Pending SLA threshold. | 0,1,2,4,8,12,24,48,72,96,120,168. Default: 0. | Event toggle alone is not enough when threshold is 0. |
| **Penerima admin tambahan** | Extra recipient emails. | Max 20, deduped. | Primary org contact email (Konten Publik → Profil & Kontak) always receives admin notifications. |

**Use when:** adding coordinator emails or setting pending-response SLA.  
**Expected outcome:** right people get alerted; SLA only fires when enabled and threshold > 0.

#### 6.8.4 Pengaturan Kalender

[↑ Back to TOC](#table-of-contents)

| Field (UI) | What it does | Options / default | Watch out |
|---|---|---|---|
| **Aktifkan sinkronisasi kalender** | Master calendar sync switch. | On by default. | Automatic sync in GAS webhook mode; local/browser uses manual ICS/Google Calendar buttons. |
| **ID Google Calendar (opsional)** | Target calendar ID. | Empty = Apps Script default calendar. | Apps Script account must have access. |
| **Tes Koneksi** | Tests calendar connectivity. | Needs `onTestCalendarConnection`. | In admin UI, test action requires calendar manage permission. |
| **Judul event** | Event title template. | Default: `Kunjungan {{orgName}}: {{visitorName}} ({{visitorCount}} org)`. | Tokens: `{{visitorName}}`, `{{bookingId}}`, `{{visitorCount}}`, `{{purpose}}`, `{{orgName}}`. |
| **Lokasi event (opsional)** | Event location. | Empty = org address from Profil & Kontak. | Fill if visit location differs. |
| **Pengingat popup (menit)** | Google Calendar popup reminder. | 0–10080. Default: 0. | Separate from RAnS email reminder. |
| **Deskripsi event** | Event description template. | Default includes booking ID/purpose/notes/admin notes. | Tokens: `{{visitorName}}`, `{{bookingId}}`, `{{visitDate}}`, `{{timeSlot}}`, `{{visitorCount}}`, `{{purpose}}`, `{{donationNotes}}`, `{{adminNotes}}`, `{{orgName}}`, `{{orgAddress}}`, `{{orgPhone}}`. |

**Use when:** operations team works from Google Calendar.  
**Expected outcome:** approved/rescheduled bookings create/update events; declined/cancelled/no_show remove events; completed keeps event; use Resync in booking detail when needed.

### 6.9 Konten Publik (Public Content)

[↑ Back to TOC](#table-of-contents)

**Purpose:** manage what visitors see on the public page and which contact/link/guide information is published.  
**Affects public:** hero, banner, success message, WhatsApp, map/donation links, guides, profile/contact.  
**Affects admin/emails:** `{{bookingURL}}` comes from Public Booking URL; admin primary notification email comes from Profil & Kontak.

**Cards at a glance:**

| Card (UI) | What it controls | Use when | Expected outcome |
|---|---|---|---|
| **Banner & Pesan Publik** | Maintenance/info banner and success message | Announcements/closure/success copy | Visitors see banner or custom success text. |
| **Judul & Pesan WhatsApp** | Hero title/subtitle and WhatsApp share template | Campaign wording / WhatsApp handoff | Public hero and WhatsApp message match operations. |
| **Tautan & Informasi Kontak Publik** | Map, donation, contact hours, booking URL | Publishing visitor links | Visitors get correct links; emails get booking URL. |
| **Konten Panduan (Opsional)** | Guidelines, FAQ, wishlist, etiquette | Reducing repeated questions | Visitors can read guidance before visiting. |
| **Profil & Kontak** | Org name, address, WA, admin email | Initial setup / handover | Public info and admin notifications use correct identity. |

#### 6.9.1 Banner & Pesan Publik

[↑ Back to TOC](#table-of-contents)

| Field (UI) | What it does | Options / default | Watch out |
|---|---|---|---|
| **Tampilkan banner informasi/maintenance** | Shows banner at top of public page. | Off by default. | Use for closure/important notice. |
| **Pesan banner** | Banner text. | Text. | Only visible when banner enabled. |
| **Pesan sukses reservasi (opsional)** | Overrides default success screen message. | Text. | Keep it clear and actionable. |
| **Tampilkan konfeti perayaan** | Shows celebration confetti on public thank-you screen. | On/Off. Default: On. | Automatically disabled for visitors with reduced-motion preference. |
| **Gaya konfeti** | Confetti animation style. | `Kembang api (fireworks)`, `Meriam kiri-kanan (cannon)`, `Semburan samping (side)`. Default: fireworks. | Only applies when confetti is enabled. |

#### 6.9.2 Judul & Pesan WhatsApp

[↑ Back to TOC](#table-of-contents)

| Field (UI) | What it does | Options / default | Watch out |
|---|---|---|---|
| **Judul hero publik (opsional)** | Overrides hero title. | Text. | Empty uses default built-in text. |
| **Subjudul hero publik (opsional)** | Overrides hero subtitle. | Text. | Keep short and warm. |
| **Template pesan WhatsApp (opsional)** | Pre-filled WhatsApp share message. | Text with tokens. | Tokens: `{{bookingId}}`, `{{visitorName}}`, `{{visitDate}}`, `{{timeSlot}}`, `{{visitorCount}}`, `{{purpose}}`, `{{orgName}}`, `{{orgPhone}}`. |

#### 6.9.3 Tautan & Informasi Kontak Publik

[↑ Back to TOC](#table-of-contents)

| Field (UI) | What it does | Options / default | Watch out |
|---|---|---|---|
| **URL Peta (opsional)** | Public map link. | URL. | Use full valid URL. |
| **URL Donasi / Wishlist (opsional)** | Donation/wishlist link. | URL. | Optional. |
| **Jam kontak / respons (opsional)** | Contact hours text. | Text. | Sets visitor expectation. |
| **URL Booking Publik (Produksi)** | Public booking URL for email variable `{{bookingURL}}`. | URL. | Required if you want self-service/manage links in emails to point to [production](./GLOSSARY.md#production). |

#### 6.9.4 Konten Panduan (Opsional)

[↑ Back to TOC](#table-of-contents)

| Field (UI) | What it does | Options / default | Watch out |
|---|---|---|---|
| **Panduan kunjungan** | General visit guide. | Textarea. | Keep up to date. |
| **FAQ** | Frequently asked questions. | Textarea. | Reduces repeated admin questions. |
| **Wishlist donasi** | Donation wishlist. | Textarea. | Optional. |
| **Etika kunjungan** | Visit etiquette. | Textarea. | Helpful for infant/toddler safety. |

#### 6.9.5 Profil & Kontak

[↑ Back to TOC](#table-of-contents)

| Field (UI) | What it does | Options / default | Watch out |
|---|---|---|---|
| **Nama Yayasan / Panti** | Organization name. | Text. Default: Rumah Anak Surga. | Used in public info and templates. |
| **Alamat Lengkap** | Visit/location address. | Textarea. | Used in public info and calendar default location. |
| **WhatsApp Pengurus** | Contact WhatsApp. | Tel. | Public contact info. |
| **Email Pengurus** | Primary admin/contact email. | Email. | Also used for admin notifications and test-email recipient. |

### 6.10 Keamanan & Tampilan (Security & Display)

[↑ Back to TOC](#table-of-contents)

**Purpose:** control admin session behavior, consent traceability, audit retention, and display formats.  
**Affects public:** consent version recorded on bookings; date/time/timezone display.  
**Affects admin:** session TTL, audit retention, formats.

**Cards at a glance:**

| Card (UI) | What it controls | Use when | Expected outcome |
|---|---|---|---|
| **Sesi & Persetujuan** | Admin session timeout, consent version, audit retention | Security/compliance operations | New sessions follow TTL; bookings record consent version. |
| **Format Tampilan** | Date, time, timezone label | Localization/readability | UI/emails/exports display consistently. |

#### 6.10.1 Sesi & Persetujuan

[↑ Back to TOC](#table-of-contents)

| Field (UI) | What it does | Options / default | Watch out |
|---|---|---|---|
| **Batas waktu sesi admin (jam)** | Admin session TTL. | 1–72. Default: 12. | Applies to new sessions after save; existing sessions keep old TTL until expiry. |
| **Versi teks persetujuan (consent)** | Consent version recorded on new bookings. | Text, max length in normalization. Default: `v1`. | Change when public consent/guidelines change materially. |
| **Retensi log audit (hari)** | Audit/error log retention. | 0–3650. Default: 0 (keep forever). | Cleanup runs by daily automation; 0 means no auto-cleanup. |

#### 6.10.2 Format Tampilan

[↑ Back to TOC](#table-of-contents)

| Field (UI) | What it does | Options / default | Watch out |
|---|---|---|---|
| **Format Tampilan Tanggal** | Display format for dates. | 8 options (`DD/MM/YYYY`, `DD-MM-YYYY`, `DD.MM.YYYY`, `D MMM YYYY`, `D MMMM YYYY`, `YYYY-MM-DD`, `MMMM D, YYYY`, `dddd, D MMMM YYYY`); default `D MMMM YYYY`. | Storage remains YYYY-MM-DD; display only (including emails and preview). |
| **Format Tampilan Jam** | Display format for time. | 24-hour/12-hour options; default 24-hour. | Storage remains HH:mm. |
| **Zona Waktu** | Display timezone label. | WIB/WITA/WIT options; default WIB. | Label/display only; does not convert stored HH:mm. |

### 6.11 Task Recipes

[↑ Back to TOC](#table-of-contents)

| Goal | Where to go | Fields to set | Expected outcome |
|---|---|---|---|
| **Close a specific date** | Ketersediaan → Tanggal Libur & Pengecualian | Add full-day date + reason, keep master on, Save | Date unavailable for public booking. |
| **Block lunch every day** | Ketersediaan → Waktu Istirahat Harian | Add/adjust break range, master on, Save | Slots overlapping break disappear. |
| **Open a special event** | Ketersediaan → Hari Acara Khusus | Add date, title, coverage, purpose, publish, Save | Full-day locks purpose; time-window reserves only event period. |
| **Auto-approve small weekday groups** | Alur Reservasi → Auto-approve Kondisional | Enable, set max visitors, select purposes/days, Save | Matching bookings approved immediately. |
| **Pause all visitor emails** | Notifikasi & Otomasi → Notifikasi Pengunjung | Turn off master visitor toggle, Save | No visitor transactional email sent. |
| **Let visitors reschedule** | Alur Reservasi → Layanan Mandiri Publik | Enable master + allow public reschedule, Save | Visitor can reschedule with Booking ID + Confirmation Code. |
| **Change slot length** | Ketersediaan → Interval Slot & Jam Operasional Default | Set interval, Save | Slot grid regenerates at new interval. |
| **Add a visit purpose** | Formulir → Tujuan Utama Kunjungan | Add label/description/rules, publish, Save | Purpose appears in public and admin forms. |
| **Go live / handover check** | Konten Publik, Ketersediaan, Alur Reservasi, Notifikasi, Keamanan | Verify contact, booking URL, hours, approval, email/calendar, session, Save | System ready for daily operations. |

### 6.12 Misconfiguration Playbook

[↑ Back to TOC](#table-of-contents)

| Symptom | Likely cause | Fix |
|---|---|---|
| **Event date not blocking normal visits** | Special event day disabled, unpublished, wrong coverage, or wrong date | Check **Aktifkan Hari Acara Khusus**, event publish state, date, and coverage (`full_day` vs `time_window`). |
| **Reminders not sent** | Any of: reminder lead 0, reminder automation off, visitor reminder event off, GAS daily automation not running, non-webhook mode limitations | Set lead > 0, enable **Kirim pengingat kunjungan**, enable visitor **Pengingat kunjungan**, confirm GAS trigger/webhook mode. |
| **Calendar not syncing** | Calendar sync off, wrong calendar ID, Apps Script has no calendar access, not in webhook mode | Enable sync, test connection, verify calendar ID/access, resync booking. |
| **Self-service links missing in emails** | `{{bookingURL}}` empty or wrong template | Set **URL Booking Publik (Produksi)** in Konten Publik and check email template. |
| **Config "saved" but different on another device** | Save not verified, wrong webhook, local browser mode, stale draft | Look for verified save message, confirm webhook URL/mode, refresh after confirmed save. |
| **Admin not receiving alerts** | Admin master off, event off, SLA threshold 0, wrong contact email | Check Notifikasi Admin master/events, SLA threshold, and **Email Pengurus** in Profil & Kontak. |
| **Public can book during break** | Break master off, break missing, or blocked-slot override enabled for public | Check Waktu Istirahat Harian master, blocker entries, and Kebijakan Waktu Blokir. |

---

## 7. Booking Operations (Daftar Reservasi)

[↑ Back to TOC](#table-of-contents)

**Purpose:** manage the booking lifecycle — review incoming requests, approve/decline/complete/cancel/reschedule, create manual bookings, inspect capacity, and export data.  
**Primary tab:** **Daftar Reservasi** (`bookings.view`).

### 7.1 What You Can Do

[↑ Back to TOC](#table-of-contents)

| Action | UI label | Permission | When to use | Expected outcome |
|---|---|---|---|---|
| **Search / filter / sort** | Search, status filter, `Kunjungan Terbaru/Sebelumnya/Mendatang` | `bookings.view` | Find a booking or review a queue | List updates without changing data. |
| **Export CSV** | `Ekspor CSV` | `bookings.export` | Reporting/offline review | Downloads filtered bookings CSV. |
| **Create manual booking** | `+` / create flow | `bookings.create` | Walk-in, phone, or admin-created reservation | New booking created; status follows config rules. |
| **View detail** | `Lihat detail` / `Detail` | `bookings.view` | Inspect full booking info | Detail modal opens. |
| **Approve** | `Setujui` | `bookings.approve` | Accept a pending request | Confirmation dialog appears; after confirm, 8s undo toast. Status becomes Approved only on X/timeout finalization (approval email/calendar follow config). Urungkan cancels before finalization. |
| **Decline** | `Tolak` | `bookings.decline` | Reject a request | Decline reason modal (if policy requires reason), then 8s undo toast; finalizes on X/timeout. |
| **Complete** | `Selesaikan` / `Tandai selesai hadir` | `bookings.complete` | Mark visit done | Confirmation dialog + 8s undo toast; becomes Completed on finalization. |
| **No-show** | `Tandai tidak hadir` / `Tidak Hadir` | `bookings.complete` or related status permission (UI action) | Visitor did not arrive | Confirmation dialog + 8s undo toast; becomes No-show on finalization. |
| **Cancel** | `Batalkan` | `bookings.cancel` | Cancel booking | Confirmation dialog + 8s undo toast; approved-cancel/reason policy still applies. |
| **Reschedule** | `Ubah jadwal` | `bookings.reschedule` | Move booking to another slot/date | Save enabled only when date/slot changes. Save closes modal then 8s undo toast; schedule/email/resync finalize on X/timeout. |
| **Calendar/communication shortcuts** | Google Calendar, WhatsApp, Email, Copy ID | `bookings.view` (+ action-specific) | Quick follow-up | Opens external action or copies ID. |

> **Note:** UI hides/disables actions based on permissions, but backend always re-checks.

### 7.2 Toolbar and Filters

[↑ Back to TOC](#table-of-contents)

| Field/control (UI) | What it does | Options / default | Expected outcome | Notes |
|---|---|---|---|---|
| **Search / global search trigger** | Opens global search or filters bookings | Text; placeholder `Cari reservasi, halaman, atau aksi...` | Narrows booking results | `Ctrl/⌘+K`, `/`, or `F`. |
| **Sort** | Changes booking order | `Kunjungan Terbaru`, `Kunjungan Sebelumnya`, `Kunjungan Mendatang` | Reorders list | Choose based on operational need. |
| **Status filter tabs** | Filters by status | Status filter options with counts | Shows only matching status | Useful for pending queue. |
| **Ekspor CSV** | Exports filtered bookings | Button | CSV download | Disabled when no data/loading; needs `bookings.export`. |

### 7.3 Capacity and Upcoming Panels

[↑ Back to TOC](#table-of-contents)

| Panel | What it shows | Actions | Expected outcome |
|---|---|---|---|
| **Kapasitas Hari Ini** | Used/max visitors, tone chip, progress bar, approved/waiting/remaining, current/next approved visit, blocker summary | Collapse/expand on mobile | Quick load assessment for today. |
| **Jadwal Terdekat** | Upcoming confirmed visits | `Kalender` button, select/open booking | Jump to near-term operational view. |

### 7.4 Booking Detail Modal

[↑ Back to TOC](#table-of-contents)

| Area / field | What it shows | Actions | Notes |
|---|---|---|---|
| **Header / identity** | Booking ID, status, visitor identity | Close, copy ID (desktop) | Use ID for support/self-service. |
| **Visit info** | Date, time, purpose, visitor count, notes, admin notes | Read/review | Admin notes may be included in rejection/cancellation templates depending on config. |
| **Calendar actions** | Google Calendar/open event | `Resync Kalender` when available | Resync useful if calendar event drifted. |
| **Footer actions** | Status-dependent actions | Pending: approve/decline; Approved: complete/no-show/cancel | Actions depend on permissions and booking status. |

### 7.5 Create Manual Booking

[↑ Back to TOC](#table-of-contents)

**Use when:** phone/walk-in booking, admin assistance, or operational correction.

| Step (UI) | Fields | Validation / rules | Expected outcome |
|---|---|---|---|
| **Langkah 1: Data Pengunjung** | `visitorName`, `email`, `whatsapp`, `organization` (purpose-dependent) | Name min length; valid email; WhatsApp digits 9–15; organization required by purpose policy | Can proceed to next step. |
| **Langkah 2: Detail Kunjungan** | `visitDate`, `purpose`, `visitorCount`, `donationNotes` (purpose-dependent) | Purpose-based min/max visitors; donation notes required by purpose; date required | Valid details prepared for slot selection. |
| **Langkah 3: Pilih Slot** | Slot selection (`selectedSlot`) | Slot/date required; capacity/availability rules apply | Save creates booking. |

**Controls:** `Kembali`, `Batal`, `Lanjut`, `Simpan`.  
**Expected outcome:** success toast “Reservasi berhasil ditambahkan.”; failure shows error toast.

### 7.6 Decline, Reschedule, and Status Confirmations

[↑ Back to TOC](#table-of-contents)

| Flow | Fields / controls | Rules | Expected outcome |
|---|---|---|---|
| **Decline** | `Alasan Penolakan`, `Batal`, `Konfirmasi Tolak` | Reason required if `Wajib Alasan saat Menolak` is enabled | Booking becomes Declined; rejection email may send. |
| **Reschedule** | `Tanggal Kunjungan *`, slot picker, `Batal`, `Simpan` | Date min today; unchanged save blocked; pending/approved editability follows config | Schedule updated; toast “Jadwal reservasi berhasil diperbarui.”; calendar resync/email may follow. |
| **Status confirms (Approve/Decline/No-show/Cancel/Complete)** | Confirm dialog (or decline reason modal) | Status transition policy applies (approved-cancel, reason rules) | After confirm, 8s undo toast appears; X/timeout finalizes, Urungkan cancels/restores. |
| **Reschedule** | Edit schedule modal | Date/slot must change | Save enabled after change; finalizes via 8s undo toast (X/timeout). |

### 7.7 Undo, Export, and Common Pitfalls

[↑ Back to TOC](#table-of-contents)

| Area | Behavior | Watch out |
|---|---|---|
| **Undo toast** | 8-second undo window after status/schedule actions | X/timeout = finalize (API/email/sync run once). Urungkan before finalization = cancel with no effect; after in-flight commit = revert with `skipNotification`. Works for repeated (N-th) actions. |
| **CSV export** | Exports filtered bookings | Needs `bookings.export`; disabled when no data/loading. |
| **Read-only / hidden actions** | UI may hide buttons | Backend still enforces; check role permissions. |
| **Reschedule not available** | Depends on status + config | Enable `Izin Ubah Jadwal saat Pending/Disetujui` in Alur Reservasi. |

---

## 8. Calendar, Email, Logs, and Integrations

[↑ Back to TOC](#table-of-contents)

### 8.1 Calendar & Density (Kalender & Kepadatan)

[↑ Back to TOC](#table-of-contents)

**Purpose:** visualize booking density/capacity by day and manage date availability.  
**Permission:** `calendar.view`; write/date blocking requires **both** `calendar.manage` and `config.edit`.

| Area / control (UI) | What it does | Fields / options | Expected outcome |
|---|---|---|---|
| **View tabs** | Switch calendar mode | `Bulan`, `Minggu`, `Agenda` | Changes visualization only. |
| **Month navigation** | Move through months | Prev/next/today, date select | Updates month grid and selected day detail. |
| **Week navigation** | Move through weeks | Prev/next/today, day card select | Updates week view and detail. |
| **Agenda range** | Filter agenda window | `Hari Ini`, `Besok`, `7 Hari`, `30 Hari` | Shows bookings in selected range. |
| **Rincian Harian** | Day summary | Capacity, pending/approved/total, slot availability, blocker notice | Operational view for selected date. |
| **Blokir Tanggal Ini** | Block selected date | `Alasan penutupan` (default `Ditutup manual oleh admin`), `Blokir Tanggal`, `Batal` | Adds full-day block in config. |
| **Buka Kembali Tanggal** | Unblock explicit blocked date | Button | Removes explicit blocked date; recurring blocks remain rule-based. |
| **Daftar Reservasi (day)** | Bookings on selected day | Open detail, approve/decline/complete/no-show/cancel/reschedule as available | Same booking outcomes as Bookings tab. |

**Watch out:** Past dates cannot be blocked/unblocked by this flow. Recurring blocked dates are shown but not removed by the explicit unblock button; edit the rule in **Konfigurasi Sistem → Ketersediaan → Pola Tanggal Berulang**.

### 8.2 Email Notification Templates (Template Email Notifikasi)

[↑ Back to TOC](#table-of-contents)

**Purpose:** customize transactional email subject/body, preview, test, reset, and save.  
**Permissions:** `emails.view`; save requires `config.edit`; test send requires `emails.send_test`.

| Area / control (UI) | What it does | Fields / options | Expected outcome |
|---|---|---|---|
| **Template selector** | Choose template | Template tabs from `EMAIL_TEMPLATE_OPTIONS` | Loads selected subject/body. |
| **Subjek Email** | Email subject | Text input | Saved in template config. |
| **Visual / Kode** | Editor mode | Visual or HTML code mode | Edit body in preferred mode. |
| **Formatting toolbar / variables** | Insert snippets/variables | Formatting controls and `EMAIL_VARIABLE_OPTIONS` | Inserts dynamic tokens/placeholders. |
| **Salin HTML / Salin Teks** | Copy content | Buttons | Clipboard copy with toast. |
| **Reset ke Default** | Restore default template | Confirm dialog | Saves default template; undo action may appear. |
| **Simpan Template** | Save templates | Button | Saves whole config draft including templates; shows save status. |
| **Penerima tambahan** | Add/remove extra test recipients | Email input, **Tambah**, remove (`x`) on chips | Updates `notificationSettings.adminRecipients` in config draft; used when sending test email. |
| **Kirim** | Send test email | Uses current subject/body, `config.contactEmail`, and selected configured additional recipients | Test result shown above button; disabled if no contact email/cannot send. |

**Watch out:** Templates are part of the shared config draft. `Batal` in config discards unsaved template edits too. Test email needs a valid **Email Pengurus** in Konten Publik → Profil & Kontak. Recipients added here update the config draft; save config to persist them. Test send includes valid additional recipient emails passed in the request.

### 8.3 Activity Logs (Log Aktivitas)

[↑ Back to TOC](#table-of-contents)

**Purpose:** audit review and compliance/operations traceability.  
**Permissions:** `audit.view`; export needs `audit.export`.

| Area / control (UI) | What it does | Fields / options | Expected outcome |
|---|---|---|---|
| **Segarkan** | Reload logs | Button | Fetches latest logs. |
| **Ekspor CSV** | Export logs | Button | Downloads CSV; may be truncated at export limit. |
| **Filters** | Narrow results | `Cari`, `Aksi`, `Aktor`, `Dari`, `Sampai`, `Outcome`, `Target type` | Filtered query applied. |
| **Terapkan filter / Reset** | Apply or clear filters | Buttons | Updates log table. |
| **Log table** | Inspect events | Time, action, actor, target, outcome, detail | Desktop rows can expand; mobile uses detail modal. |
| **Copy log detail** | Copy one record as text | Copy button on each row | Copies timestamp, action, actor, target, outcome, detail, request ID, IP, user agent, and previous/new values. |
| **Pagination** | Navigate pages | `Sebelumnya`, `Berikutnya` | Moves through result set. |

**Watch out:** In local browser mode, logs may be unavailable (“Log aktivitas tidak tersedia pada mode lokal browser...”). `Aktor` can be a signed-in admin identity or `Automation` for scheduled jobs (for example, auto-complete or daily thank-you catch-up). See [Email: Terima kasih](./EMAIL.md#8-terima-kasih-post-visit) and [FAQ](./FAQ.md#2-for-adminsoperators).

### 8.4 Google Sheets & Script (Google Sheets & Apps Script)

[↑ Back to TOC](#table-of-contents)

**Purpose:** connect the admin/frontend to GAS webhook and manage Spreadsheet integration.  
**Permissions:** `system.view` or `config.manage_integrations` to view; save requires `config.edit` / `config.manage_integrations` as applicable.

| Area / control (UI) | What it does | Fields / options | Expected outcome |
|---|---|---|---|
| **URL Webhook Google Apps Script (Web App Deployment)** | Backend [endpoint](./GLOSSARY.md#endpoint) | URL input, placeholder `https://script.google.com/macros/s/.../exec` | Used for ping/save/config/booking operations in webhook mode. |
| **Uji Koneksi** | Ping webhook | Button | Success/fail message. |
| **Simpan URL** | Save webhook URL | Button | Saves to config; test [deployment](./GLOSSARY.md#deploy--deployment) version as advised. |
| **Google Spreadsheet ID** | Optional spreadsheet binding | Text input | Saved to config; optional for container-bound script. |
| **Simpan ID** | Save spreadsheet ID | Button | Persists ID. |
| **Salin Seluruh Kode** | Copy generated Apps Script | Button | Copies `Code.gs` template with configured values. |
| **Troubleshooting guide** | Deployment/auth hints | Read-only guidance | Helps fix common deployment/permission issues. |

**Watch out:** Use the `/exec` Web App Deployment URL, not the editor URL. After GAS code changes, deploy a new Web App version.

---

## 9. Global Search & Keyboard Shortcuts

[↑ Back to TOC](#table-of-contents)

### 9.1 Global Search

[↑ Back to TOC](#table-of-contents)

| Feature | How to use | What it finds | Expected outcome |
|---|---|---|---|
| **Open search** | `Ctrl/⌘+K`, `/`, or `F`; or mobile **Cari** | Bookings, navigation targets, quick actions | Search palette opens. |
| **Booking result** | Select a booking | Booking by ID/name/contact context | Opens Bookings tab and booking detail. |
| **Navigation result** | Select a tab/config section | Tabs and config subtabs/sections | Navigates directly to target. |
| **Quick action** | Select action | `create-booking`, `refresh`, `export-csv`, `keyboard-shortcuts`, `logout` | Runs action if allowed. |

### 9.2 Keyboard Shortcuts

[↑ Back to TOC](#table-of-contents)

| Shortcut | Action | Condition |
|---|---|---|
| `Ctrl/⌘+K`, `/`, `F` | Open/focus global search | When not typing in an input/textarea/select/contenteditable. |
| `N` | Create booking | Only if `bookings.create`. |
| `R` | Refresh | Only if refresh handler is available. |
| `1`–`7` | Switch tabs | Only tabs allowed by permissions; order: Bookings, Calendar, Emails, Logs, Access, Config, Sheets. |
| `?` | Open shortcuts dialog | — |
| `Esc` | Close dialogs/search/shortcuts | Context-dependent. |

---
## 10. Troubleshooting for Users

[↑ Back to TOC](#table-of-contents)

| Symptom | Likely cause | Check | Fix |
|---|---|---|---|
| **Cannot log in** | Account not provisioned, suspended, wrong Google account, OAuth/origin issue | Access & Roles status; Google account used | Ask Super Admin to provision/activate account; confirm OAuth client/origin. |
| **Tab/button missing** | Missing RBAC permission | Role permissions | Ask Super Admin to grant required permission; backend still enforces. |
| **Save failed / not verified** | Webhook error, permission issue, validation, storage issue | Sync error banner, Sheets tab, console/network | Fix webhook/permission, retry Save, confirm verified save message. |
| **Changes disappeared after Batal** | Batal resets shared draft | Unsaved-change warning | Reapply changes and Save; remember draft is shared across Config/Emails/Sheets. |
| **Public slot unavailable** | Closed day, blocked date, break, quota, lead time, event day, advance limit | Ketersediaan, Kuota & Batas, event rules | Adjust relevant rule; check blocked-slot override policy. |
| **Email not received** | Notification disabled, wrong template/event, no contact email, GAS automation missing | Notifikasi & Otomasi, Konten Publik Profil & Kontak, Email Templates | Enable event/master, set Email Pengurus, check GAS trigger/webhook mode. |
| **Calendar not syncing** | Sync off, wrong calendar ID, no Apps Script access, local mode | Pengaturan Kalender | Enable sync, test connection, verify calendar ID, use Resync Kalender. |
| **Self-service link wrong** | `{{bookingURL}}`/Public Booking URL missing | Konten Publik → URL Booking Publik (Produksi) | Set production booking URL and verify template [token](./GLOSSARY.md#token). |

---
## 11. Key Terms

[↑ Back to TOC](#table-of-contents)

| Term | Meaning |
|---|---|
| **Booking ID** | Public/admin reservation identifier (prefix configurable, e.g. `RANS-...`). |
| **Confirmation Code** | Code used with Booking ID for public self-service. |
| **Shared draft** | Unsaved Config/Emails/Sheets changes held together before Save/Batal. |
| **Verified save** | Save confirmed by backend read-back of stored config. |
| **Event Day (Hari Acara Khusus)** | Date rule that overrides normal visit purpose/slot behavior for full day or time window. |
| **Blocked-slot override** | Controlled exception allowing selected actors to book over time-slot blockers (not blocked dates/closed days/past slots). |
| **RBAC** | Role-Based Access Control; permissions determine visible/allowed actions, backend enforces. |

---
## 12. Appendix

[↑ Back to TOC](#table-of-contents)

### 12.1 Permission to UI Map

[↑ Back to TOC](#table-of-contents)

| Permission | UI area / effect |
|---|---|
| `dashboard.view` | Dashboard summary/KPIs visibility. |
| `bookings.view` | Reservasi tab, booking list/detail/search results. |
| `bookings.create` | Create booking button/FAB/modal, shortcut `N`. |
| `bookings.edit` | Booking edit-related write capability; contributes to read-only state. |
| `bookings.approve` / `decline` / `cancel` / `complete` | Corresponding status actions. |
| `bookings.reschedule` | `Ubah jadwal` action. |
| `bookings.export` | `Ekspor CSV` in bookings. |
| `calendar.view` | Kalender & Kepadatan tab. |
| `calendar.manage` | Calendar management; date blocking also needs `config.edit`. |
| `emails.view` | Template Email Notifikasi tab. |
| `emails.send_test` | `Kirim` / test send in email preview. |
| `config.view` | Konfigurasi Sistem tab. |
| `config.edit` | Save config/templates; required for date blocking and many settings changes. |
| `config.manage_integrations` | Sheets/integration management; may gate Sheets tab/save behavior. |
| `audit.view` | Log Aktivitas tab. |
| `audit.export` | Log CSV export. |
| `users.view/create/edit/suspend/delete/assign_roles` | Akses & Peran → Akun Admin. |
| `roles.view/create/edit/delete/assign_permissions` | Akses & Peran → Peran & Izin. |
| `system.view` | System/Sheets visibility. |
| `system.manage_sessions` | Revoke admin sessions. |

### 12.2 Config Key Index

[↑ Back to TOC](#table-of-contents)

> UI-first: keys below are for handover/support/debugging. Edit them through the admin UI unless you are doing a controlled migration.

| UI area | Key config keys (non-exhaustive) |
|---|---|
| **Profile & Contact** | `organizationName`, `location`, `contactPhone`, `contactEmail` |
| **Availability / Hours** | `slotIntervalMinutes`, `operatingHoursStart`, `operatingHoursEnd`, `operatingDays`, `operatingHoursByDay`, `maxBookingAdvanceDays` |
| **Breaks / Blocks** | `timeSlotBlockersEnabled`, `timeSlotBlockers`, `breakStartTime`, `breakEndTime`, `blockedDatesEnabled`, `blockedDates`, `dateSpecificTimeSlotBlockers`, `recurringBlockedDatesEnabled`, `recurringBlockedDates`, `specialEventDaysEnabled`, `specialEventDays` |
| **Reservation Flow** | `approvalMode`, `allowPendingScheduleEdit`, `allowApprovedScheduleEdit`, `completionMode`, `approvalWorkflow.*` |
| **Quota / Codes** | `leadTimeHours`, `maxVisitorsPerSlot`, `maxVisitorsPerDay`, `capacityThresholds`, `bookingCodePrefix`, `confirmationCodePrefix`, `operationPolicies.*` |
| **Form** | `visitPurposes`, `visitorFormPolicy` |
| **Notifications / Automation** | `emailNotificationVisitor`, `emailNotificationAdmin`, `notificationSettings.*`, `automationSettings.*`, `reminderLeadHours`, `thankYouDelayHours`, `calendarSettings.*`, `emailTemplates` |
| **Public Content** | `publicContent.*` |
| **Security / Display** | `securitySettings.sessionTimeoutHours`, `securitySettings.consentVersion`, `securitySettings.auditRetentionDays`, `dateFormat`, `timeFormat`, `timezone` |
| **Integrations** | `googleSheetWebhookUrl`, `googleSheetId`, `googleOAuthClientId` |

### 12.3 Defaults Quick Reference

[↑ Back to TOC](#table-of-contents)

> Values below are code defaults from `src/data/defaultConfig.ts` and related normalizers. Installations may differ.

| Key | Default |
|---|---:|
| `organizationName` | `Rumah Anak Surga` |
| `bookingCodePrefix` | `RANS` |
| `confirmationCodePrefix` | `KNF` |
| `slotIntervalMinutes` | `60` |
| `operatingHoursStart` / `End` | `09:00` / `19:30` |
| `operatingDays` | All days `[0..6]` |
| `approvalMode` | `manual` |
| `completionMode` | `automatic` |
| `allowPendingScheduleEdit` / `allowApprovedScheduleEdit` | `false` / `false` |
| `maxVisitorsPerSlot` / `maxVisitorsPerDay` | `10` / `25` |
| `leadTimeHours` | `12` |
| `maxBookingAdvanceDays` | `90` |
| `reminderLeadHours` | `24` |
| `thankYouDelayHours` / `automationSettings.autoCompleteGraceHours` | `4` |
| `notificationSettings.visitorEnabled` / `adminEnabled` | `true` / `true` |
| `calendarSettings.enabled` / `reminderMinutes` | `true` / `0` |
| `securitySettings.sessionTimeoutHours` | `12` |
| `securitySettings.consentVersion` | `v1` |
| `securitySettings.auditRetentionDays` | `0` (keep forever) |
| `dateFormat` / `timeFormat` / `timezone` | `D MMMM YYYY` / 24-hour / `WIB` |
| `publicContent.maintenanceBannerEnabled` | `false` |
| `publicContent.successConfettiEnabled` / `successConfettiStyle` | `true` / `fireworks` |
| `visitorFormPolicy.organization` / `donationNotes` | `optional` / `optional` |
| `visitorFormPolicy.preventDuplicateSubmissions` | `true` |
| `visitorFormPolicy.duplicateSubmissionScope` | `email_date` |
| `operationPolicies.blockedSlotOverride.enabled` | `false` |
| `approvalWorkflow.publicSelfServiceEnabled` | `false` |
| `approvalWorkflow.publicCancelEnabled` / `publicRescheduleEnabled` | `true` / `true` |
| `approvalWorkflow.requireDeclineReason` / `requireCancelReason` | `false` / `false` |
| `approvalWorkflow.allowCancelApproved` | `true` |
| `approvalWorkflow.pendingSlaNotifyHours` | `0` |

---
