# Glossary — RAnS Booking

Plain-language explanations for technical terms used in RAnS Booking docs. This glossary is for RAnS staff, admins, and new contributors who may not be familiar with software/deployment jargon.

## Table of Contents

<details>
<summary>Show / hide</summary>

- [A](#a)
- [B](#b)
- [C](#c)
- [D](#d)
- [E](#e)
- [F](#f)
- [G](#g)
- [H](#h)
- [I](#i)
- [J](#j)
- [K](#k)
- [L](#l)
- [M](#m)
- [O](#o)
- [P](#p)
- [Q](#q)
- [R](#r)
- [S](#s)
- [T](#t)
- [U](#u)
- [W](#w)
- [Notes for RAnS users](#notes-for-rans-users)

</details>


---

## A

[↑ Back to TOC](#table-of-contents)

### API

A way for two systems to talk to each other automatically. For RAnS Booking, the website uses an API to send/read booking data from the backend.

### Apps Script (GAS)

Google's small behind-the-scenes program that runs RAnS booking logic on Google's servers (emails, calendar, Sheets).

### Audit trail / Audit log

A history record of who did what and when, so staff can trace changes later.

---

## B

[↑ Back to TOC](#table-of-contents)

### Backend

The behind-the-scenes part of the system that stores data and applies rules. Visitors and admins use the frontend; the backend does the processing.

### Bearer token

A temporary digital pass sent with a request to prove an admin is already signed in. Like showing a wristband after check-in.

### Booking ID

The reservation's reference number (for example, used to find or manage a booking).

### Bootstrap (Super Admin)

The first admin account the system creates automatically so someone can sign in and set up other users.

---

## C

[↑ Back to TOC](#table-of-contents)

### Cache / CacheService

A temporary short memory used to speed things up so the system does not re-read the same data every time.

### CI / CI pipeline

An automatic check that runs tests on code changes before they are accepted.

### Client ID (OAuth)

A public identifier that tells Google which app is asking for sign-in. It is not a password.

### Confirmation Code

A private code given to the visitor to prove they own a reservation when changing or canceling it.

### CORS

A browser safety rule that controls which websites are allowed to call the system. Usually a developer concern.

### Cron / scheduled trigger

A timer that makes the system run a task automatically on a schedule (for example, reminders).

### CSV

A simple spreadsheet-style file used for exporting data. It opens in Excel or Google Sheets.

---

## D

[↑ Back to TOC](#table-of-contents)

### Dashboard

The main admin screen showing summaries and key numbers at a glance.

### Deploy / Deployment

Publishing the latest version so the real website/system actually uses it. Saving code alone is not enough.

### Draft (shared config draft)

Unsaved changes you are still editing. In RAnS admin, Config/Email/Sheets edits can share one draft until saved.

---

## E

[↑ Back to TOC](#table-of-contents)

### Endpoint

A specific address the system uses for one kind of request (like a specific counter window at an office).

### Environment variable (env)

A setting stored outside the code (in hosting/server settings) that the app reads when it runs.

---

## F

[↑ Back to TOC](#table-of-contents)

### Fallback

A backup option the system uses when the preferred option is not available.

### FAB (Floating Action Button)

The round button that floats on screen (often on mobile) for a quick action like creating a booking.

### Frontend

The part of the app people see and click in the browser (pages, buttons, forms).

---

## G

[↑ Back to TOC](#table-of-contents)

### Grace period

A short extra waiting time after something is due before the system takes the next automatic step.

---

## H

[↑ Back to TOC](#table-of-contents)

### HMR (Hot Module Replacement)

A developer feature that refreshes code changes instantly during development. Not something RAnS staff need to use.

### HTTP status (200/401/403/404/429)

Number codes a system returns to describe what happened (for example, 401 = not signed in, 403 = not allowed).

---

## I

[↑ Back to TOC](#table-of-contents)

### Idempotency / Idempotent

A safety rule so doing the same action twice does not create double results (for example, no duplicate email or booking).

### Integration

A connection between RAnS Booking and another service, such as Google Calendar or Google Sheets.

---

## J

[↑ Back to TOC](#table-of-contents)

### JSON

A structured text format computers use to send data to each other. Staff usually do not need to read it.

---

## K

[↑ Back to TOC](#table-of-contents)

### KPI

A key number that shows performance at a glance (for example, how many bookings today).

---

## L

[↑ Back to TOC](#table-of-contents)

### Lead time

The minimum gap required before a visit can be booked (for example, book at least 12 hours in advance).

### Local storage / localStorage

Data saved inside one browser on one device. It does not sync to other devices or users.

### Lockout

When sign-in is temporarily blocked after too many failed attempts, to protect the system.

---

## M

[↑ Back to TOC](#table-of-contents)

### Migration (bridge)

A temporary transition setup used while moving from an old way to a new way (for example, old key login to Google login).

### Modal

A pop-up window that appears on top of the page asking you to view or confirm something.

---

## O

[↑ Back to TOC](#table-of-contents)

### OAuth / Google Sign-In

The "Sign in with Google" process. Google confirms who you are without sharing your Google password with RAnS Booking.

### Origin (authorized JavaScript origin)

The exact website address (domain) that Google allows to use the sign-in button. If it does not match, login can fail.

---

## P

[↑ Back to TOC](#table-of-contents)

### Payload

The bundle of information sent in a request (like the contents of a form being submitted to the system).

### Permission

A specific thing a user is allowed to do (for example, approve bookings or edit config).

### PII (Personal data)

Private personal information such as name, phone number, or email. The system limits where this is shown.

### Production

The real, live system used by real visitors and staff (not a test copy).

---

## Q

[↑ Back to TOC](#table-of-contents)

### Query parameter

Extra information added to a web link after a `?` to filter or change what is shown.

---

## R

[↑ Back to TOC](#table-of-contents)

### Rate limit

A safety limit on how many requests can happen in a short time, to prevent abuse or overload.

### RBAC (Role-Based Access Control)

A way to give access based on someone's role (for example, Viewer vs Super Admin) instead of one shared password.

### Read-back verification

After saving, the system reads the saved data again to confirm it was really stored.

### Redirect

Automatically sending a user from one web address to another.

### Rollback

Going back to a previous working version when a change causes problems.

---

## S

[↑ Back to TOC](#table-of-contents)

### Sanitized (data)

Cleaned/trimmed down so sensitive details are removed before showing to the public.

### Scope (OAuth/permission scope)

The specific access a login/connection is allowed to have (only what is needed, not everything).

### Session

The period you stay signed in after logging in. A session can expire or be revoked by an admin.

### Session storage / sessionStorage

Temporary browser storage that keeps sign-in info for the current tab/session. It is cleared more easily than saved data.

### Slot

A bookable visit time window (for example, 10:00-11:00) with a limited capacity.

### SPA (Single-Page App)

A website that loads once and then updates the screen without full page reloads.

### Sync / Synchronize

Making the screen show the latest data from the real source (for example, Google Sheets).

---

## T

[↑ Back to TOC](#table-of-contents)

### Template variable / placeholder

A `{{likeThis}}` marker in an email/message that the system replaces with real booking details.

### Token

A digital pass/code used to prove something (for example, a sign-in session or a Google login).

### Toast

A small temporary message that pops up on screen, often with an Undo option.

### TTL (Time To Live)

How long something is kept before it expires automatically (like a session or cached data).

---

## U

[↑ Back to TOC](#table-of-contents)

### UTC / ISO timestamp

A standard way to write date-and-time so computers do not get confused by time zones.

---

## W

[↑ Back to TOC](#table-of-contents)

### Webhook

A web address that receives data from another system. In RAnS, this is the Apps Script URL the website uses to send/read booking data.

### Web app (/exec URL)

The published Google Apps Script link ending in `/exec` that acts as the live booking backend.

### Wizard

A step-by-step form that guides visitors through booking one step at a time.

### Worktree

A developer's separate working copy of the same code project. Not relevant to normal RAnS staff operations.

---

## Notes for RAnS users

- **Webhook / Web app (`/exec`)**: in Indonesian instructions, read this as *alamat koneksi ke Google Spreadsheet/Apps Script* (the connection address used to store/read booking data).
- **RBAC / Permission**: *hak akses berdasarkan peran* — who can view, edit, approve, or manage settings.
- **Booking ID / Confirmation Code**: keep labels consistent with the app (*ID Reservasi* / *Kode Konfirmasi*).
- **Session expired**: *sesi masuk berakhir, silakan masuk lagi*.
- **Production vs browser-local**: browser-local is demo data on one device only, not real RAnS operational data.
- **PII / Sanitized**: visitor personal data (name, WhatsApp, email) is limited for privacy.
