# Rans Booking — Deployment & Operations Guide

Visitor booking system for **Rumah Anak Surga (RAnS) Semarang**, a home for abandoned
infants and toddlers.

| Entry point | URL |
| --- | --- |
| Public booking wizard | `/` |
| Admin portal ("Portal Pengurus / Buna") | `/buna/` |
| Durable backend | Google Sheets + Google Apps Script |
| Optional self-hosted backend | Express (`server.ts`) |

Design and UI conventions are documented separately in [`docs/DESIGN.md`](./docs/DESIGN.md).

## Table of Contents

- [Features](#features)
- [Keyboard shortcuts & accessibility](#keyboard-shortcuts-accessibility)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
  - [Repository layout (high level)](#repository-layout-high-level)
- [Data modes](#data-modes)
- [Configuration reference](#configuration-reference)
- [Security model](#security-model)
  - [Read-only viewer key (`ADMIN_VIEWER_KEY`)](#read-only-viewer-key-admin_viewer_key)
- [Sheets created by `initialSetup`](#sheets-created-by-initialsetup)
- [Webhook API](#webhook-api)
- [Generating `Code.gs`](#generating-codegs)
- [Deployment (Google Apps Script)](#deployment-google-apps-script)
- [Manual deployment](#manual-deployment)
- [Local development](#local-development)
  - [Local API routes](#local-api-routes)
- [Scripts](#scripts)
  - [Environment variables](#environment-variables)
- [Troubleshooting](#troubleshooting)
- [Related documentation](#related-documentation)

---

## Features

**Public (`/`)**

- Four-step wizard: Identitas Diri → Rencana Kunjungan → Jadwal & Slot → Konfirmasi.
- On-the-fly field validation before **Selanjutnya/Next** (name, email format, WhatsApp number, required/adaptable fields such as organization/donation notes, date/slot/consent), with errors clearing as values become valid.
- Live availability driven by operating days, blocked dates, lead time, slot capacity,
  daily capacity, and the toddlers' 11:00–13:00 rest window.
- Success screen with copyable booking code + confirmation code, Google Calendar link, `.ics` download, and a
  pre-filled WhatsApp confirmation message (optionally driven by an admin-defined template).
- Optional **public self-service** (if enabled): visitors can look up/cancel/reschedule their booking with booking ID + confirmation code. If a looked-up booking is already `completed`, the modal offers a localized CTA to create a new reservation.
- Visit guidelines and donation wish-list modal (scrollable, mobile-responsive), plus a location/contact modal.
- Optional **Public Content** overrides for the wizard hero title/subtitle, maintenance banner,
  success message, donation link, and info strip.

**Admin (`/buna/`)**

- Key-only login; the key never reaches the browser. An optional read-only **viewer** key can be
  provisioned through `ADMIN_VIEWER_KEY` (GAS Script Property / Express env); when unset, only the
  owner key works.
- Six tabs: **Daftar Reservasi**, **Kalender & Kepadatan**, **Template Email Notifikasi**,
  **Log Aktivitas**, **Konfigurasi Sistem**, **Google Sheets & Script**.
- KPI cards (pending, scheduled, today's visitors, approval mode) that double as filters.
- Desktop table and responsive card layout for bookings (tablet vertical orientation pairs Kapasitas/Daftar Reservasi and Hasil Reservasi/Jadwal Terdekat in equal 2-column rows with scrollable panes; table on tablet landscape/desktop), with approve / decline / complete / cancel / schedule actions and detail views. Booking cards preserve status/action rules (including `no_show`).
- Global admin search / command palette (`Ctrl/⌘+K` or `/`/`F`) for bookings (name, email, WhatsApp, ID, confirmation code), navigation (tabs/config sections), and quick actions. Supports bilingual keywords (Bahasa/English) and advanced filters such as `leo status:selesai`, `email:`, `wa:`, `name:`.
- Admin keyboard shortcuts for common actions (`Ctrl/⌘+K` global search, `N` new booking, `R` refresh, `1`–`6` switch tabs, `?` shortcut help, `Esc` close dialog), with `aria-keyshortcuts` on common controls.
- Approved booking reschedule is available when `allowApprovedScheduleEdit` is enabled; schedule changes notify visitors and upsert synced calendar events. If date/start/end are unchanged, the UI blocks submit and the backend returns `success: true, unchanged: true` with no write/email/log.
- Booking detail modal shows Google Calendar sync status and a manual **Resync Kalender** action (webhook mode).
- Admin **Urungkan** (undo) restores the previous status and `adminNotes`; undo actions pass `skipNotification` so notification emails are not resent, while calendar sync still runs.
- Calendar & capacity view: **Bulan/Minggu/Agenda** modes, configurable capacity thresholds, richer daily metrics (confirmed/pending visitors), slot-time breakdown, and full-day block/unblock from **Rincian Harian**. Closing a date creates an explicit block so it cannot be selected for new reservations (existing bookings are not auto-cancelled). Past open days show recorded historical occupancy (`x/y`) in muted cells, and **Rincian Harian** includes a historical performance breakdown.
- Sidebar panels for **Kapasitas Hari Ini** and **Jadwal Terdekat**; long booking-card lists (calendar **Daftar Reservasi** and **Jadwal Terdekat**) are scrollable on desktop.
- Editable email templates with live preview and variable insertion.
- Runtime configuration (availability, quotas, identity/form, notifications/calendar/automation, public content, security, display, public self-service) — no code changes required.
- CSV export of filtered bookings from **Daftar Reservasi** and of filtered audit rows from
  **Log Aktivitas** (client-side downloads).
- Activity log viewer with search, action/actor/date filters and pagination (webhook and API modes;
  browser-local mode has no server audit trail).

**Backend automations (Apps Script)**

- Confirmation/approval/decline/schedule-change/reminder/thank-you emails (configurable per event/recipient where supported). Status email behavior: `approved` → approval; `completed` → thank-you only when eligible/not already sent; `declined` → rejection; `no_show`/`cancelled` → no status email. Admin **Urungkan** (undo) restores status+`adminNotes` and passes `skipNotification` so undoing a notification-triggering action does not resend that notification email; calendar sync still runs.
- Google Calendar lifecycle sync for approved bookings (create/update on approve/reschedule, remove on decline/cancel/no_show/delete, keep on complete), configurable templates/location/reminder; manual **Resync Kalender** available in admin detail (webhook mode).
- Hourly time trigger for reminders, auto-completion, thank-you catch-up, SLA pending reminders, optional daily admin digest (idempotency-guarded per day), and audit-log retention pruning.
- `Bookings`, `Settings`, `ActivityLogs`, and `ErrorLogs` sheets. Bookings record the consent version used at submission.

---

## Keyboard shortcuts & accessibility

### Admin keyboard shortcuts

Shortcuts are active in the admin dashboard (`/buna/`) and are ignored while typing in inputs, textareas, selects, or contenteditable fields. Single-key shortcuts do not fire with modifier keys.

| Shortcut | Action | Notes |
| --- | --- | --- |
| `Ctrl/⌘ + K` | Open global search / command palette | Also works while focus is in non-typing contexts; closes/opens palette. |
| `/` or `F` | Open global search | Focuses the booking/global search flow. |
| `N` | Create new booking | Owner only; disabled for viewer sessions. |
| `R` | Refresh admin data | Re-syncs bookings/config/logs from active backend. |
| `1`–`6` | Switch admin tab | 1 Daftar Reservasi, 2 Kalender, 3 Email, 4 Log Aktivitas, 5 Konfigurasi, 6 Sheets & Script. |
| `?` | Toggle shortcut help | Opens/closes the in-app shortcuts dialog. |
| `Esc` | Close dialog / palette | Also closes modals and the shortcut help dialog. |

### Global search query syntax

The admin search field (toolbar) opens the global command palette. It searches bookings, navigation targets, and quick actions with bilingual keywords (Bahasa/English).

| Query example | Behavior |
| --- | --- |
| `leo` | Free-text search across booking name/email/WhatsApp/ID and features. |
| `leo status:selesai` | Combine free text with booking status filter. |
| `email:budi@example.com` | Filter by email. |
| `wa:0812` or `whatsapp:0812` | Filter by WhatsApp/phone number. |
| `nama:leo` / `name:leo` | Filter by visitor name. |
| `id:RANS-...` / `booking:...` | Filter by booking ID. |

> **Supported filter keys:** `status:`, `name:`/`nama:`, `email:`/`mail:`, `wa:`/`whatsapp:`/`phone:`/`telepon:`, `id:`/`booking:`. Values may be quoted, e.g. `status:"tidak hadir"`.

### Accessibility notes

- **Keyboard & focus:** dialogs/modals use `role="dialog"`, `aria-modal`, labelled titles, Escape close, focus trap, scroll lock, and focus restoration. Common controls expose `aria-keyshortcuts`/`title` where applicable.
- **Visible focus:** interactive controls use visible focus rings/outlines; do not remove focus indicators.
- **Status semantics:** booking/status meaning is conveyed by text and color, not color alone.
- **Reduced motion:** UI respects `prefers-reduced-motion: reduce` for authored motion animations while preserving essential state feedback.
- **Language & labels:** public UI uses `lang="id"` where appropriate; inputs have associated labels; icon-only controls should have accessible names.

For detailed UI/accessibility rules, see [`docs/DESIGN.md`](./docs/DESIGN.md#11-accessibility).

---

## Tech stack

| Layer | Technology | Notes |
| --- | --- | --- |
| **Frontend framework** | [React 19](https://react.dev/) + React DOM | SPA with public wizard and admin dashboard. |
| **Language** | [TypeScript](https://www.typescriptlang.org/) | Type-checked with `tsc --noEmit`. |
| **Build tool** | [Vite 8](https://vite.dev/) | Dev server and production build; `@vitejs/plugin-react` for React support. |
| **Styling** | [Tailwind CSS 4](https://tailwindcss.com/) | Utility-first styling via `@tailwindcss/vite`; design tokens in `src/index.css`. |
| **Icons** | [Lucide React](https://lucide.dev/) | Icon set used across public/admin UI. |
| **Animation** | [Motion](https://motion.dev/) | UI motion/animation primitives. |
| **Charts** | [Recharts](https://recharts.org/) | Dashboard/chart visualizations where used. |
| **Local/self-hosted server** | [Express 4](https://expressjs.com/) + [tsx](https://tsx.is/) | `server.ts` serves local API, Vite middleware in dev, and static SPA in production. |
| **Primary production backend** | [Google Apps Script](https://developers.google.com/apps-script) | Web app endpoint (`/exec`) backed by Google Sheets, Gmail, and Google Calendar. |
| **Data storage (by mode)** | Google Sheets / in-memory / browser storage | Durable webhook mode uses Sheets; local API uses memory; browser-local uses `localStorage`/`sessionStorage`. |
| **Testing** | Node test runner + `tsx` | `npm test` runs `tsx --test tests/*.test.ts`. |
| **Compression/build scripts** | Node scripts (`tsx`) | `build:gas` renders `Code.gs`; `compress` writes `.br`, `.zst`, `.gz` assets. |

---

## Architecture

```
Browser (React 19 + Vite)
│
├── googleSheetWebhookUrl set ──► Apps Script Web App ──► Google Sheets
│                                  │                     Gmail
│                                  └────────────────────► Google Calendar
│
├── no webhook + /api/health ok ─► Express (server.ts, in-memory)
│
└── neither ─────────────────────► localStorage (browser-only)
```

| Path | Responsibility |
| --- | --- |
| `src/App.tsx` | Thin composition shell; renders public/admin surfaces and delegates orchestration to `useRansApp`. |
| `src/hooks/useRansApp.ts` | Root state assembler; composes concern modules under `src/hooks/rans/*` (view, public feed, admin sync/session, config/booking/email actions, capacity). |
| `src/hooks/rans/*` | Runtime mode resolution, public feed/availability, admin data sync, persistence-aware actions, and derived capacity state. |
| `src/components/wizard/*` | Public four-step booking flow, step UI, availability helpers, and success state. |
| `src/components/admin/AdminDashboard.tsx` | Admin orchestrator: auth gate, tab routing, shared dashboard state, create-booking modal/FAB. |
| `src/components/admin/*` | Focused admin UI modules (bookings, calendar, emails, config, sheets, dashboard, layout, shared). |
| `src/data/*` | Split domain/data layer (defaults, slot/capacity engine, statuses, purposes, blockers, policies, email templates) re-exported by `src/data/mockDatabase.ts`. |
| `src/i18n/*` | Indonesian/English dictionaries and translation barrel (`translations.ts`). |
| `src/utils/*` | API client, persistence, booking/config transforms, date helpers, Apps Script rendering/template loaders. |
| `src/utils/gas/*.gs` | **Canonical** Apps Script source modules, concatenated in filename order (contain `%%...%%` placeholders). Edit these modules, never `google-apps-script/Code.gs`, and do **not** deploy module files individually to Apps Script. |
| `src/utils/appsScriptRenderer.ts` | Injects spreadsheet ID, admin email, and defaults from the data layer into the GAS template/modules. |
| `google-apps-script/Code.gs` | **Generated, deployable** Apps Script output (placeholders rendered), committed for manual copy-paste into the Apps Script editor. |
| `scripts/build-apps-script.ts` | Concatenates GAS modules and renders `Code.gs` (`npm run build:gas`). |
| `server.ts` | Thin Express entrypoint (Vite middleware in dev, static SPA in prod). |
| `server/*` | Local/self-hosted API implementation: state, auth, validation, and route modules. |
| `.github/workflows/validate.yml` | Regenerates and syntax-checks `Code.gs`, typechecks, and runs tests. Never deploys. |

### Repository layout (high level)

```
src/
├── App.tsx, main.tsx, index.css
├── components/
│   ├── Navbar.tsx, GuidelinesModal.tsx, LocationModal.tsx
│   ├── layout/                    # AppFooter, footer content
│   ├── public/                    # PublicInfoStrip
│   ├── ui/                        # Shared UI primitives (button/card/tabs/scroll-area/etc.)
│   ├── wizard/                    # BookingWizard + WizardLayout/Stepper/steps/hooks/utils
│   └── admin/
│       ├── AdminDashboard.tsx, types.ts, constants.ts
│       ├── auth/                  # AdminLoginScreen
│       ├── layout/                # AdminHeader, AdminTabs, SyncErrorBanner
│       ├── dashboard/             # KPI cards/shells, admin toast/fab, dashboard state hooks
│       ├── bookings/              # Bookings tab/list/table/cards, capacity/upcoming panels,
│       │                          # detail/decline/edit/create modals and booking form steps
│       ├── calendar/              # Calendar tab (Month/Week/Agenda), grid, week/agenda views, day detail (slot breakdown, block/unblock, historical performance)
│       ├── emails/                 # Template selector/editor/preview/toolbar
│       ├── logs/                  # Activity-log viewer: filters, pagination, CSV export
│       ├── config/                # ConfigTab + subtab sections, shared/availability/quota modules
│       ├── sheets/                # Webhook/settings/code/troubleshooting UI
│       ├── shared/                # BookingStatusBadge
│       ├── hooks/                 # useConfigDraft
│       └── utils/                 # ping/email preview helpers
├── hooks/
│   ├── useRansApp.ts              # Root assembler
│   └── rans/                      # Split runtime/state/action modules
├── data/                          # Split domain/data modules + mockDatabase.ts barrel
├── i18n/                          # id/en dictionaries + translations barrel
├── types/booking.ts
└── utils/                         # api/persistence/transforms/date + GAS template render/loaders

server.ts                          # Thin Express entrypoint
server/                            # state, auth, validation, routes/*
src/utils/gas/                     # Canonical GAS source modules (*.gs)
scripts/build-apps-script.ts       # Concatenate/render GAS modules -> Code.gs
scripts/compress-dist.ts
google-apps-script/Code.gs         # Generated, deployable output
tests/                             # Node test runner suites (*.test.ts)
```

Key structure notes:
- `src/data/mockDatabase.ts` is now a backward-compatible barrel; implementation lives in focused `src/data/*.ts` modules (including `slotEngine.ts` and `defaultConfig.ts`).
- `src/hooks/useRansApp.ts` is an assembler; runtime concerns live in `src/hooks/rans/*`.
- Local API server logic is split into `server/state.ts`, `server/auth.ts`, `server/validation.ts`, and `server/routes/*`.
- Apps Script source is split into `src/utils/gas/*.gs` and concatenated in filename order during build.

See `docs/DIAGRAM.md` for user-flow and journey diagrams.

The Config, Emails, and Sheets tabs deliberately share one draft (`useConfigDraft`), so unsaved
edits stay in sync and saving from any of them persists the whole configuration.

---

## Data modes

| Order | Mode | Selected when | Storage |
| --- | --- | --- | --- |
| 1 | **Google Sheets** (`webhook`) | `googleSheetWebhookUrl` is non-empty | Google Sheets, Gmail, Calendar |
| 2 | **Local API** (`api`) | No webhook URL and `GET /api/health` responds | Express memory (lost on restart) |
| 3 | **Browser-local** (`local`) | Neither of the above | `localStorage` / `sessionStorage` |

`DEFAULT_CONFIG` ships with an empty `googleSheetWebhookUrl` by default, so a fresh clone without a configured webhook runs in **Local API** mode when `/api/health` is reachable, otherwise in **Browser-local** mode. Set the Apps Script `/exec` URL from the login screen's **Pengaturan Koneksi Google Apps Script** panel or from **Google Sheets & Script → URL Webhook** to use the durable Google Sheets backend. (A specific deployment may intentionally ship a preconfigured webhook URL.)

The Express fallback is only probed when no webhook URL is configured. If a webhook is
configured but unreachable, the app stays in webhook mode and surfaces a sync error instead of
silently switching stores.

**Public data is sanitized.** The public feed returns only `id`, `visitDate`,
`timeSlotStart`, `timeSlotEnd`, `visitorCount`, and `status`. Names, emails, WhatsApp numbers,
and donation notes are only available through authenticated admin calls.

Full booking rows are cached in `localStorage` only while an admin session is active, or in
browser-local mode; otherwise the cache is cleared on logout.

---

## Configuration reference

`SystemConfig` is defined in `src/types/booking.ts`; defaults live in `src/data/mockDatabase.ts`.

| Group | Fields | Defaults |
| --- | --- | --- |
| Identity | `organizationName`, `location`, `contactPhone`, `contactEmail` | Rumah Anak Surga Semarang; Jl. Gangin RT.4/RW.4, Bangetayu Wetan, Genuk; `0812-2605-7151`; `rans@rumahanaksurga.com` |
| Visit rules | `slotIntervalMinutes`, `leadTimeHours`, `maxVisitorsPerSlot`, `maxVisitorsPerDay`, `approvalMode`, `allowPendingScheduleEdit`, `allowApprovedScheduleEdit` | 60 min; 12 h; 10; 25; `manual`; pending edit off; approved edit off. `maxVisitorsPerDay` can be pre-populated/suggested as available slots × `maxVisitorsPerSlot` (excluding break/blocked slot blockers); admin can override. |
| Schedule | `operatingHoursStart`, `operatingHoursEnd`, `breakStartTime`, `breakEndTime`, `operatingDays`, `capacityThresholds` | 09:00–16:30; break 11:30–13:00; Sun + Tue–Sat (Monday closed); thresholds 60/80/100% |
| Display | `dateFormat`, `timeFormat`, `timezone`, `bookingCodePrefix`, `confirmationCodePrefix` | `D MMMM YYYY` (8 formats); `HH:mm` (3 formats); `WIB` (WIB/WITA/WIT, default WIB/GMT+7); `RANS`; `KNF` |
| Notifications | `emailNotificationVisitor`, `emailNotificationAdmin`, `reminderLeadHours`, `thankYouDelayHours` | on; on; 24 h; 4 h (15-min increments supported) |
| Extended notifications | `notificationSettings` (per-event visitor/admin toggles, recipients, opt-in `adminEvents.dailyDigest`) | all visitor events on, new-booking/SLA admin alerts on, digest off |
| Calendar | `calendarSettings` (enabled, title/description templates, location, reminder) | enabled; org/booking templates |
| Automation & workflow | `automationSettings`, `approvalWorkflow` (incl. `publicSelfServiceEnabled`, `publicCancelEnabled`, `publicRescheduleEnabled`) | completion grace 4 h (15-min increments supported); reminders/thank-you on; public self-service off by default (cancel/reschedule flags default on when enabled) |
| Public content | `publicContent` (banner, hero overrides, `bookingUrl` for `{{bookingURL}}`, guidelines/FAQ, map/contact, success, donation link, WhatsApp share template) | empty overrides, all sections off |
| Security | `securitySettings` (`sessionTimeoutHours`, `consentVersion`, `auditRetentionDays`) | 6 h; `v1`; 0 (keep forever) |
| Integration | `googleSheetWebhookUrl`, `googleSheetId` | empty; empty (set per deployment) |
| Calendar exceptions | `blockedDates[]` (`id`, `date`, `reason`), `dateSpecificTimeSlotBlockers[]` (`id`, `date`, `startTime`, `endTime`, `reason`) | empty; empty |
| Email templates | `emailTemplates` (`pendingRegistration`, `approvalNotification`, `scheduleChange`, `rejectionNotification`, `visitReminder`, `thankYouNote`) | Indonesian defaults |

Dates are always **stored** as ISO `YYYY-MM-DD` and times as `HH:mm` (24-hour); `dateFormat` and
`timeFormat` only change display. Date arithmetic uses local time (`src/utils/date.ts`) so UTC+7
never shifts a booking to the previous day.

Template variables: `{{visitorName}}`, `{{bookingId}}`, `{{visitDate}}`, `{{timeSlot}}`,
`{{visitorCount}}`, `{{purpose}}`, `{{donationNotes}}`, `{{adminNotes}}`, `{{orgName}}`, `{{orgPhone}}`,
`{{orgAddress}}`, `{{confirmationCode}}`, `{{bookingURL}}` (alias `{{bookingUrl}}`), `{{previousVisitDate}}`, `{{previousTimeSlot}}`, `{{timezone}}`.

---

## Security model

**Apps Script (production)**

- `initialSetup` generates a random 24-character `ADMIN_KEY` stored in Script Properties.
  Run `showAdminKey` in the editor to read it.
- The key is verified **server-side**; the browser receives only a session token
  (`CacheService`) and never the key itself. New sessions use
  `securitySettings.sessionTimeoutHours` (1–168 h, default 6 h).
- An optional `ADMIN_VIEWER_KEY` Script Property grants a **read-only** role: the session can load
  the dashboard, calendar, and logs, but every write (`save_config`, `update_status`,
  `update_booking_schedule`, `admin_create_booking`, `send_test_email`) is rejected with
  `code: "FORBIDDEN"`. When the property is absent, viewer login is disabled.
- Brute-force protection is global because Apps Script has no client IP: 5 failed attempts
  lock the endpoint for 15 minutes (`code: "LOCKED_OUT"`).
- `rotateAdminKey()` writes a new key, logs a `KEY_ROTATION` entry, and emails the new key to
  the configured admin address. Existing tokens stay valid until their configured session TTL expires.
- Failed logins, lockouts, config saves, status changes, and booking creation are written to
  `ActivityLogs`; caught exceptions go to `ErrorLogs` (message + stack). `get_logs` serves the
  filtered/paginated audit list used by the **Log Aktivitas** tab.
- `securitySettings.auditRetentionDays` enables pruning of `ActivityLogs`/`ErrorLogs` by the daily
  trigger. `0` (default) keeps every row, preserving pre-upgrade behavior.
- Public writes are validated server-side for required fields, ISO date validity, operating
  days, blocked dates, lead time, slot capacity, and daily capacity.
- Booking creation is idempotent per ID + email: a retry returns the saved row, while a
  different email always receives a fresh booking ID.

**Express (self-hosted)**

- `ADMIN_KEY` comes from the environment (`rans2026` when unset) and is verified server-side.
- Optional `ADMIN_VIEWER_KEY` creates read-only sessions; viewer calls to mutating routes return
  `403 FORBIDDEN`.
- Bearer sessions are held in memory; new sessions honor `securitySettings.sessionTimeoutHours`
  (8 h fallback).
- Per-IP lockout: 8 failed attempts → 10-minute `429 RATE_LIMITED`.
- JSON bodies are capped at 256 KB; `X-Content-Type-Options: nosniff` and
  `Referrer-Policy: same-origin` are set on every response.

**Browser-local mode** is not a security boundary. The local key is a fixed development
constant and the data never leaves the browser.

### Read-only viewer key (`ADMIN_VIEWER_KEY`)

Use this when staff need to see bookings, the calendar, and activity logs without changing
anything. The viewer key is a deployment secret: it is not exposed in the admin config UI and must
never be committed to the repository.

1. **Generate a strong value** — use a different value from `ADMIN_KEY`:

   ```bash
   openssl rand -hex 24
   # or, without OpenSSL:
   node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"
   ```

2. **Webhook mode (Apps Script)** — deploy the current `Code.gs` (`2.3.0` or newer) first, then in
   the Apps Script editor open **Project Settings → Script Properties → Add script property**:
   - **Property**: `ADMIN_VIEWER_KEY`
   - **Value**: the generated key

   Save. Script Property changes take effect immediately; no new deployment is needed after the
   supporting code is live. If the property is absent or empty, viewer login is disabled.

3. **API/self-hosted mode (Express)** — set the environment variable before starting the server:

   ```bash
   ADMIN_KEY="owner-secret" ADMIN_VIEWER_KEY="viewer-secret" npm run dev
   ```

   `server.ts` does not auto-load `.env`, so set it in the shell or in your hosting provider's
   environment settings.

4. **Log in** at `/buna/` with the viewer key. The dashboard shows **Mode hanya-baca**, and the
   server rejects writes (`save_config`, status/schedule changes, manual bookings, test email, and
   Sheets/webhook settings) with `code: "FORBIDDEN"`.

5. **Revoke access** by deleting/emptying the property or environment variable. This blocks new
   viewer logins; already-issued viewer sessions stay valid until their session TTL expires.

---

## Sheets created by `initialSetup`

| Sheet | Columns |
| --- | --- |
| `Bookings` | Booking ID, Timestamp, Nama Pengunjung, Email, WhatsApp, Organisasi, Tanggal Kunjungan, Jam Mulai, Jam Selesai, Jumlah Pengunjung, Tujuan, Catatan/Donasi, Status, Admin Notes, Kode Konfirmasi, Reminder Sent, Thank You Sent, Consent Version, Calendar Event ID, Calendar Synced At, Calendar ID, Actual Visitor Count, Attendance Status, Attended At, Attendance Notes |
| `Settings` | Key, Value, Description, Last Updated |
| `ActivityLogs` | Log ID, Timestamp, Action, Booking ID, Actor, Status, Details |
| `ErrorLogs` | Log ID, Timestamp, Severity, Action, Booking ID, Message, Stack |

Payments are not handled anywhere in this system; donations are recorded as free-text notes
only.

---

## Webhook API

> Full developer reference: [docs/API.md](./docs/API.md) (webhook actions, local Express endpoints, auth, errors, request/response shapes, examples).

`doPost` accepts a JSON body with an `action` field:

| Action | Auth | Purpose |
| --- | --- | --- |
| `ping_test` | none | Health check; returns spreadsheet name and `version` |
| `admin_login` | key | Returns a session token |
| `admin_logout` | token | Removes the session |
| `get_admin_data` | token | Full config + all bookings |
| `get_logs` | token | Filtered/paginated audit rows (`limit`, `offset`, `actionFilter`, `actor`, `search`, `from`, `to`) |
| `save_config` | token (owner) | Persists config and returns the value read back from `Settings` |
| `send_test_email` | token (owner) | Sends a test of the provided email template (subject/body) to the configured **Email Pengurus** (`contactEmail`) |
| `test_calendar_connection` | token | Tests configured/default Google Calendar connectivity |
| `sync_booking_calendar` | token (owner) | Manual calendar lifecycle sync/resync for a booking |
| `create_booking` | none | Validates and appends a booking, then sends notifications |
| `admin_create_booking` | token (owner) | Creates a booking from admin dashboard |
| `update_status` | token (owner) | Updates status; sends relevant email and performs calendar lifecycle sync |
| `update_booking_schedule` | token (owner) | Reschedules pending/approved booking (approved requires `allowApprovedScheduleEdit`), validates slot/capacity, notifies, syncs calendar |
| `lookup_public_booking` | booking ID + confirmation code | Public self-service lookup; returns sanitized booking + permissions |
| `public_cancel_booking` | booking ID + confirmation code | Public self-service cancel (policy-gated), calendar sync/log |
| `public_reschedule_booking` | booking ID + confirmation code | Public self-service reschedule (policy-gated), validates public slot/capacity, notifies/syncs/logs |

`doGet` returns the public config plus sanitized availability and `version`. The current Apps Script
`APP_VERSION` is `2.3.0` (see `src/utils/gas/00-header-and-constants.gs` / generated
`google-apps-script/Code.gs`).

Any deployment that answers `ping_test` without a `version` field is treated as stale, and the
dashboard tells you to redeploy a new version.

---

## Generating `Code.gs`

`src/utils/gas/*.gs` modules are the **single source of truth** for the Apps Script backend. They include build-time placeholders (e.g. `%%ADMIN_EMAIL_JSON%%`, `%%SPREADSHEET_ID_JSON%%`, `%%DEFAULT_CONFIG_JSON%%`) and are **not** valid/runnable Apps Script on their own until concatenated/rendered.

`google-apps-script/Code.gs` is the **rendered, deployable** output. Always edit the template (and related canonical sources such as `src/data/mockDatabase.ts` / `src/utils/emailSignature.ts` when needed), then regenerate:

```bash
npm install
npm run build:gas
node --check < google-apps-script/Code.gs
```

- **Do not edit** `google-apps-script/Code.gs` directly (your changes will be overwritten).
- **Do not deploy** raw `src/utils/gas/*.gs` module files directly to Apps Script.
- Deploy `google-apps-script/Code.gs` by pasting it into the Apps Script editor (see
  [Deployment](#deployment-google-apps-script) below).

Optional overrides:

```bash
SPREADSHEET_ID="your-spreadsheet-id" ADMIN_EMAIL="admin@example.com" npm run build:gas
```

`npm run build` runs `build:gas` automatically.

---

## Deployment (Google Apps Script)

### 1. Open the spreadsheet

Open [Google Sheets](https://sheets.new) with the RAnS administrator account, then
**Extensions → Apps Script**.

### 2. Paste the latest code

- In this app open **Portal Pengurus (Buna) → Google Sheets & Script**, or open the generated
  `google-apps-script/Code.gs`.
- Click **Salin Seluruh Kode** (or copy the file contents of the **generated** `Code.gs`, not raw `src/utils/gas/*.gs` modules).
- Replace everything in the Apps Script editor, then press **Ctrl+S** / **Cmd+S**.
- For a standalone script created at `script.google.com`, set `SPREADSHEET_ID` in the canonical
  template and regenerate (or regenerate with the env var above) so the deployed `Code.gs` contains the correct value.

### 3. Authorize and read the admin key

- Select `testRun` (or `initialSetup`) in the function dropdown and click **Run**.
- **Review Permissions → Select account → Advanced → Go to … (unsafe) → Allow**.
- `initialSetup` creates `Bookings`, `Settings`, `ActivityLogs`, and `ErrorLogs`, and installs
  the hourly automation trigger.
- Select `showAdminKey` and click **Run**. Copy the `ADMIN_KEY` from the execution log.
- Optional: add a read-only `ADMIN_VIEWER_KEY` Script Property (see
  [Read-only viewer key](#read-only-viewer-key-admin_viewer_key)). Generate a separate secret and
  do not reuse `ADMIN_KEY`.

### 4. Deploy as a web app

- **Deploy → New deployment**.
- Select **Web app**.
- **Description**: `RAnS Booking API`.
- **Execute as**: `Me`.
- **Who has access**: `Anyone`.
- Click **Deploy** and copy the URL ending in `/exec`.

After pasting updated code, always create/publish a **new web app version** for the existing
deployment (**Deploy → Manage deployments → Edit → Version: New version → Deploy**) — otherwise
the old code keeps serving the same `/exec` URL. Saving or pasting updated `Code.gs` alone does not
update an existing `/exec` deployment.

### 5. Connect the application

- Open `/buna/`.
- Expand **Pengaturan Koneksi Google Apps Script** on the login screen and paste the `/exec`
  URL, or paste it in **Google Sheets & Script → URL Webhook**.
- Click **Simpan & Uji Koneksi** (login screen) or **Uji Koneksi (Test Ping)** followed by
  **Simpan URL**.
- Enter the `ADMIN_KEY` and log in.

The public form, confirmation emails, and Google Calendar are now connected.

---

## Manual deployment

Apps Script is deployed by hand; nothing in this repository pushes to Google.

```bash
npm run build:gas                          # regenerate google-apps-script/Code.gs
node --check < google-apps-script/Code.gs  # fail fast on a syntax error
```

Then, in the spreadsheet's **Extensions → Apps Script**:

1. Paste the contents of `google-apps-script/Code.gs` over the editor, replacing everything.
2. **Cmd/Ctrl+S** to save.
3. **Deploy → Manage deployments → Edit → Version: New version → Deploy** (or
   **Deploy → New deployment** the first time). The `/exec` URL stays the same; the version it
   serves does not change until you do this.

`.github/workflows/validate.yml` is the only CI. It never deploys — it regenerates `Code.gs`, fails
if the committed copy is stale, syntax-checks it, typechecks, and runs the tests. There are no
repository secrets to configure.

---

## Local development

```bash
npm install
npm run dev
```

- App: <http://localhost:3000>
- Admin: <http://localhost:3000/buna/>
- Default local admin key: `rans2026` (override with `ADMIN_KEY`; optional read-only key with
  `ADMIN_VIEWER_KEY`)
- Vite runs in middleware mode inside Express, so the local API is available.

Production build for the self-hosted mode:

```bash
npm run build
ADMIN_KEY="choose-a-strong-key" NODE_ENV=production npm start
```

`NODE_ENV=production` serves `dist/` and SPA-falls back to `index.html`. Express keeps data in
memory — use the Apps Script webhook for durable bookings, emails, and calendar events.

The build also writes precompressed siblings next to every text asset (`*.br`, `*.zst`, `*.gz`),
so a reverse proxy or CDN can serve them directly, e.g. Nginx `gzip_static` / `brotli_static` or
any server that checks for `<file>.br` / `<file>.gz` before the original. Images are copied as-is,
never recompressed. Zstd uses Node's built-in encoder when available (Node ≥ 22.15) and falls back
to the `zstd` CLI; gzip and brotli always come from Node's `zlib`.

### Local API routes

| Method | Route | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/api/health` | — | Mode probe |
| GET | `/api/config` | — | Local config |
| GET | `/api/public/bookings` | — | Sanitised capacity rows |
| GET | `/api/slots?date=YYYY-MM-DD` | — | Slot/capacity for a date |
| GET | `/api/calendar-summary?year=&month=` | — | Per-day capacity map |
| POST | `/api/bookings` | — | Public booking submission |
| POST | `/api/admin/login` | key | Returns token + role |
| POST | `/api/admin/logout` | bearer | Ends session |
| GET | `/api/bookings` | bearer | Full bookings (admin) |
| POST | `/api/admin/bookings` | bearer (owner) | Manual admin booking |
| PATCH | `/api/bookings/:id/status` | bearer (owner) | Status/admin notes |
| PATCH | `/api/bookings/:id/schedule` | bearer (owner) | Reschedule booking |
| PUT | `/api/config` | bearer (owner) | Save config |
| GET | `/api/logs` | bearer | Audit logs (filters/pagination) |
| GET | `/api/apps-script/code` | bearer | Rendered `Code.gs` |
| POST | `/api/sheets/test-webhook` | bearer (owner) | Webhook ping proxy |
| POST | `/api/admin/email/test` | bearer (owner) | Not supported in local mode (501) |

---

## Scripts

| Script | Command | Purpose |
| --- | --- | --- |
| `dev` | `tsx server.ts` | Express + Vite middleware with HMR |
| `build` | `npm run build:gas && vite build && npm run compress` | Regenerate `Code.gs`, build `dist/`, precompress assets |
| `compress` | `tsx scripts/compress-dist.ts` | Write `.gz`, `.br`, and `.zst` siblings for text assets in `dist/` |
| `build:gas` | `tsx scripts/build-apps-script.ts` | Render the Apps Script template |
| `start` | `tsx server.ts` | Run the server |
| `preview` | `vite preview` | Preview the Vite build |
| `clean` | `rm -rf dist server.js` | Remove build output |
| `lint` | `tsc --noEmit` | Type-check only |
| `test` | `tsx --test tests/*.test.ts` | Node test suites (config merge/persistence, data layer, settings storage, auto-completion, etc.) |

### Environment variables

| Variable | Used by | Effect |
| --- | --- | --- |
| `ADMIN_KEY` | `server.ts` | Express admin key; falls back to `rans2026` |
| `ADMIN_VIEWER_KEY` | `server.ts` | Optional read-only admin key; unset disables viewer logins |
| `PORT` | `server.ts` | HTTP port (default `3000`) |
| `NODE_ENV` | `server.ts` | `production` serves `dist/` |
| `VITE_WEBHOOK_URL` | `src/utils/appPersistence.ts` (Vite build) | Build-time fallback Apps Script `/exec` URL for fresh browsers/incognito; redeploy required after changing |
| `SPREADSHEET_ID` | `scripts/build-apps-script.ts` | Bakes the spreadsheet ID into `Code.gs` |
| `ADMIN_EMAIL` | `scripts/build-apps-script.ts` | Bakes the admin notification address |
| `DISABLE_HMR` | `vite.config.ts` | Set `true` to disable HMR and file watching |

---

## Troubleshooting

### 1. `Code.gs` in the Apps Script console is not updated

Nothing pushes code automatically: pasting into the editor and saving is the only way the cloud
copy changes.

1. **Forgot to paste** — the editor still holds the previous `Code.gs`.
2. **Regenerated but not committed** — CI fails on `Code.gs` being stale; run `npm run build:gas`.
3. **Stale deployment** — a completed paste still needs **Deploy → Manage deployments → edit →
   Version: New version** to update the live `/exec` web app.

### 2. Manual deployment fails

- **Not saved** — deploying without saving pushes the old/empty file and yields
  *"You need to implement doGet() or doPost() before deploying as a web app."*
- **No authorization** — run `testRun` or `initialSetup` and approve the prompt (Sheets, Gmail,
  Calendar).
- **Standalone script** — `getActiveSpreadsheet()` does not exist there; set `SPREADSHEET_ID`.

### 3. Admin login fails

- Confirm the URL ends in `/exec` and is deployed with access **Anyone**.
- If ping says *"versi deployment masih lama (tidak melaporkan versi)"*, redeploy a new version.
- `Action tidak dikenal` / `unknown action` means the deployment predates `admin_login` or
  `save_config`; redeploy.
- Re-run `showAdminKey` and confirm there are no spaces in the pasted key.
- Sessions expire after `securitySettings.sessionTimeoutHours` (default 6 hours; Express falls
  back to 8 hours).
- In browser-local mode the key is `rans2026`, not the Apps Script key.

### 4. `LOCKED_OUT` / too many attempts

- Apps Script locks the endpoint globally for 15 minutes after 5 failures.
- Express locks a single IP for 10 minutes after 8 failures.
- Wait for the lockout, or run `rotateAdminKey()` and log in with the new key.

### 5. Ping returns HTML or "bukan JSON"

- The URL is probably a Drive/Sheets link or a deployment that is not a web app.
- Use the `/exec` URL, keep **Who has access: Anyone**, and avoid the `/dev` URL for
  production.

### 6. Booking submission rejected

- The slot may overlap the 11:30–13:00 break, be inside the lead-time window, exceed the slot
  or daily capacity, fall on a closed weekday, or fall on a blocked date.
- The API returns the specific reason and the wizard shows it above the submit button.

### 7. Dates appear one day early/late

- Stored dates must stay `YYYY-MM-DD`; never derive a calendar date with
  `toISOString().split('T')[0]`.
- Use `todayString()`, `toLocalDateString()`, `addDays()` from `src/utils/date.ts`.

---

## Related documentation

- [`docs/FAQ.md`](./docs/FAQ.md) — frequently asked questions and troubleshooting for public users and admins.
- [`docs/API.md`](./docs/API.md) — developer API reference for webhook actions and local Express endpoints.
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — layers, data modes, state ownership, backend
  contracts, security model, and build pipeline.
- [`docs/DESIGN.md`](./docs/DESIGN.md) — brand tokens, typography, component patterns, motion,
  accessibility, and content voice.
- [`docs/DIAGRAM.md`](./docs/DIAGRAM.md) — user-flow and journey diagrams (public and admin).
- `google-apps-script/Code.gs` — generated, ready-to-paste backend.
- `src/utils/gas/*.gs` — canonical backend source modules.
