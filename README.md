# RAnS Booking — Deployment & Operations Guide

![Rumah Anak Surga (RAnS)](/public/assets/img/rans-booking.png)

**RAnS Booking** is a visitor reservation and operations system built for [**Rumah Anak Surga (RAnS) Semarang**](https://rumahanaksurga.com/?ref=rans-booking-system), a home that cares for abandoned infants and toddlers. It provides a simple, respectful way for families, communities, and donors to plan a visit, while helping the RAnS team coordinate schedules around the children's daily routines and caregiving needs.

The system combines a public booking experience with an admin portal for day-to-day operations. Visitors can check availability, submit a reservation request, and receive clear confirmation details, while administrators can review bookings, manage capacity and calendar exceptions, send notifications, and maintain an audit trail of operational activity.

Built as a lightweight TypeScript React SPA, RAnS Booking is designed to run with low operational overhead: a Google Sheets + Google Apps Script backend provides durable storage, email, and calendar automation, with optional local/self-hosted Express modes for development.

- [RAnS Booking System Design System](https://www.figma.com/deck/A5koY0Sz5pVCui59ywL2zw/RAnS-Booking-%E2%80%94-Design-System?node-id=0-1&t=sbFU0uQG5TZNGuZB-1)
- [RAnS Booking System Adoption Kit](https://www.figma.com/deck/wef6spHvWPHgQhzPXCjUxI/RAnS-Booking-Management-System?node-id=0-1&t=jTVjSU4quxDqDNID-1)
- [RAnS Booking System Documentation](https://rans-booking.pages.dev/docs/)
- [Rans Booking System Flow Diagram](https://www.figma.com/board/QcSlMww5QAONUVjNjflELG/RAnS-Booking---Visitor-to-Thank-You-Workflow?node-id=0-1&p=f&t=NBfd0VayGuRwIYIP-0)
- [RAnS Architectural Design](https://rans-booking.pages.dev/architecture/index.html)
- [RAnS Data Flow Design](https://rans-booking.pages.dev/dataflow/index.html)

| Entry point | URL |
| --- | --- |
| Public booking wizard | `/` |
| Admin portal ("Portal Pengurus / Buna") | `/buna/` |
| Durable backend | Google Sheets + Google Apps Script |
| Optional self-hosted backend | Express 5 (`server.ts`) |

Design and UI conventions are documented separately in [`docs/DESIGN.md`](./docs/DESIGN.md).

## Table of Contents

<details>
<summary>Show / hide</summary>

- [1. Features](#1-features)
  - [1.1 Public (`/`)](#11-public)
  - [1.2 Admin (`/buna/`)](#12-admin-buna)
  - [1.3 Backend Automations (Apps Script)](#13-backend-automations-apps-script)
- [2. Keyboard shortcuts & accessibility](#2-keyboard-shortcuts-accessibility)
  - [2.1 Admin keyboard shortcuts](#21-admin-keyboard-shortcuts)
  - [2.2 Global search query syntax](#22-global-search-query-syntax)
  - [2.3 Accessibility notes](#23-accessibility-notes)
- [3. Tech stack](#3-tech-stack)
- [4. Architecture](#4-architecture)
  - [4.1 Repository layout (high level)](#41-repository-layout-high-level)
- [5. Data modes](#5-data-modes)
- [6. Configuration reference](#6-configuration-reference)
- [7. Security model](#7-security-model)
- [8. Sheets created by `initialSetup`](#8-sheets-created-by-initialsetup)
- [9. Webhook API](#9-webhook-api)
- [10. Generating `Code.gs`](#10-generating-codegs)
- [11. Deployment (Google Apps Script)](#11-deployment-google-apps-script)
  - [11.1 Open the spreadsheet](#111-open-the-spreadsheet)
  - [11.2 Paste the latest code](#112-paste-the-latest-code)
  - [11.3 Authorize, set Script Properties, and bootstrap auth](#113-authorize-set-script-properties-and-bootstrap-auth)
  - [11.4 Deploy as a web app](#114-deploy-as-a-web-app)
  - [11.5 Connect the application](#115-connect-the-application)
- [12. Frontend deployment (Cloudflare Pages / Vercel)](#12-frontend-deployment-cloudflare-pages-vercel)
  - [12.1 Cloudflare Pages](#121-cloudflare-pages)
  - [12.2 Vercel](#122-vercel)
- [13. Manual deployment](#13-manual-deployment)
- [14. Local development](#14-local-development)
  - [14.1 Local API routes](#141-local-api-routes)
- [15. Scripts](#15-scripts)
  - [15.1 Environment variables](#151-environment-variables)
- [16. Troubleshooting](#16-troubleshooting)
  - [16.1 `Code.gs` in the Apps Script console is not updated](#161-codegs-in-the-apps-script-console-is-not-updated)
  - [16.2 Manual deployment fails](#162-manual-deployment-fails)
  - [16.3 Admin login fails](#163-admin-login-fails)
  - [16.4 `LOCKED_OUT` / too many attempts](#164-locked_out-too-many-attempts)
  - [16.5 Ping returns HTML or "bukan JSON"](#165-ping-returns-html-or-bukan-json)
  - [16.6 Booking submission rejected](#166-booking-submission-rejected)
  - [16.7 Dates appear one day early/late](#167-dates-appear-one-day-earlylate)
- [17. Agent discovery & MCP](#17-agent-discovery--mcp)
- [18. Related documentation](#18-related-documentation)

</details>


---

## 1. Features

[↑ Back to TOC](#table-of-contents)

### 1.1 Public (`/`)

[↑ Back to TOC](#table-of-contents)

- **4-step wizard**: `Identitas Diri` → `Jadwal & Slot` → `Rencana Kunjungan` → `Konfirmasi`.
- **On-the-fly validation** before advancing (name, email format, WhatsApp, required/adaptable fields, date/slot/consent).
- **Live availability** driven by `operating days`, `blocked dates`, `lead time`, `slot/day capacity`, `rest/break windows`, and `**event-only special days** (normal visits closed, festive/event purpose locked)`.
- **Success screen** with copyable `Booking ID + Confirmation Code`, `Google Calendar link`, `.ics` download, and pre-filled WhatsApp message.
- **Public self-service (optional)**: lookup/cancel/reschedule by Booking ID + Confirmation Code. Completed bookings can show a CTA to create a new reservation.
- **Public content**: guidelines, donation wish-list, location/contact modal, configurable hero/banner/success/donation/map/WhatsApp template.

### 1.2 Admin (`/buna/`)

[↑ Back to TOC](#table-of-contents)

- **Google Sign-In + RBAC**: no app passwords; backend-enforced permissions. Default roles: Super Admin, Administrator, Booking Manager, Viewer; custom roles supported.
- **8 admin tabs**: **Daftar Reservasi**, **Kalender & Kepadatan**, **Template Email Notifikasi**, **Log Aktivitas**, **Akses & Peran**, **Konfigurasi Sistem**, **Google Sheets & Script**, **Profil**.
- **Akses & Peran**: create/suspend/delete admin users, assign roles, create/edit/delete custom roles, revoke sessions. User list shows uploaded avatar (initials fallback). Users can edit their own **Nama tampilan**, **Username**, and profile avatar (username: required, 3–32 chars, `A-Za-z0-9._-`, unique case-insensitive).
- **Booking operations**: approve/decline/complete/no-show/cancel/reschedule, detail modal, status-progress timeline (registered/approved/rejected/etc with time, actor, manual/automated source), calendar sync status, manual resync (webhook), manual booking creation, undo with `skipNotification` (calendar sync still runs).
- **Calendar & capacity**: Bulan/Minggu/Agenda, capacity thresholds, slot breakdown, block/unblock full dates, historical occupancy for past open days.
- **Global search / command palette** (`Ctrl/⌘+K`, `/`, `F`): bookings, navigation, quick actions; bilingual keywords and filters (`status:`, `email:`, `wa:`, `name:`, `id:`). Includes Akses & Peran/Akun Admin/Peran & Izin.
- **Keyboard shortcuts**: `Ctrl/⌘+K`, `/`/`F`, `N`, `R`, `1`–`7`, `?`, `Esc` (typing-aware; permission-aware actions).
- **Config & templates**: runtime config with verified save/read-back, email template editor/preview/test send, CSV export for bookings and activity logs.
- **Audit trail**: ActivityLogs with actor/target/previous-new/request/outcome context; booking status transitions logged (who/how/when, manual vs automated/public); filters, pagination, CSV export.
- **Agentic AI booking (production)**: a Cloudflare Worker exposes remote MCP (Streamable HTTP) and public REST tools. It uses a shared booking service and calls the Apps Script webhook backed by Google Sheets. Create/reschedule/cancel over MCP require a server-enforced preview and signed confirmation token; existing-booking actions require `bookingId + confirmationCode`. Admin operations are not exposed. See [AI Agent Integration](./docs/AI_AGENT.md) and [Fresh Installation](./docs/FRESH_INSTALL.md).

### 1.3 Backend Automations (Apps Script)

[↑ Back to TOC](#table-of-contents)

- Confirmation/approval/decline/schedule-change/cancellation/reminder/thank-you emails (configurable per event/recipient where supported). Status email behavior: `approved` → approval; `completed` → thank-you only when eligible/not already sent; `declined` → rejection; `no_show`/`cancelled` → no status email unless the visitor cancelled through public self-service, which sends the `cancellation` template. Admin **Urungkan** (undo) restores status+`adminNotes` and passes `skipNotification` so undoing a notification-triggering action does not resend that notification email; calendar sync still runs.
- Google Calendar lifecycle sync for approved bookings (create/update on approve/reschedule, remove on decline/cancel/no_show/delete, keep on complete), with configurable templates/location/reminder; manual **Resync Kalender** is available in the admin detail view (webhook mode).
- Hourly time trigger for reminders, auto-completion, thank-you catch-up, SLA pending reminders, optional daily admin digest (idempotency-guarded per day), and audit-log retention pruning.
- Durable Sheets: `Bookings`, `Settings`, `ActivityLogs`, `ErrorLogs`, `AdminUsers`, `Roles`, `RolePermissions`, `AdminSessions`. Bookings record the consent version used at submission.

---

## 2. Keyboard shortcuts & accessibility

[↑ Back to TOC](#table-of-contents)

### 2.1 Admin keyboard shortcuts

[↑ Back to TOC](#table-of-contents)

Shortcuts are active in the admin dashboard (`/buna/`) and are ignored while typing in inputs, textareas, selects, or contenteditable fields. Single-key shortcuts do not fire with modifier keys.

| Shortcut | Action | Notes |
| --- | --- | --- |
| `Ctrl/⌘ + K` | Open global search / command palette | Also opens/closes the palette. |
| `/` or `F` | Open global search | Focuses the search flow. |
| `N` | Create new booking | Only when the user has booking-create permission. |
| `R` | Refresh admin data | Re-syncs from active backend. |
| `1`–`7` | Switch admin tab | 1 Reservasi, 2 Kalender, 3 Email, 4 Log Aktivitas, 5 Akses & Peran, 6 Konfigurasi, 7 Sheets & Script. (Profil available via nav/profile menu.) |
| `?` | Toggle shortcut help | Opens/closes in-app shortcuts dialog. |
| `Esc` | Close dialog / palette | Also closes modals/help. |

### 2.2 Global search query syntax

[↑ Back to TOC](#table-of-contents)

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

### 2.3 Accessibility notes

[↑ Back to TOC](#table-of-contents)

- **Keyboard & focus:** dialogs/modals use `role="dialog"`, `aria-modal`, labelled titles, Escape close, focus trap, scroll lock, and focus restoration. Common controls expose `aria-keyshortcuts`/`title` where applicable.
- **Visible focus:** interactive controls use visible focus rings/outlines; do not remove focus indicators.
- **Status semantics:** booking/status meaning is conveyed by text and color, not color alone.
- **Reduced motion:** UI respects `prefers-reduced-motion: reduce` for authored motion animations while preserving essential state feedback.
- **Language & labels:** public UI uses `lang="id"` where appropriate; inputs have associated labels; icon-only controls should have accessible names.

For detailed UI/accessibility rules, see [`docs/DESIGN.md`](./docs/DESIGN.md#8-technical-appendix-design-system-reference).

---

## 3. Tech stack

[↑ Back to TOC](#table-of-contents)

RAnS Booking is a TypeScript React SPA with a Google Apps Script + Google Sheets durable backend, plus an optional Express server for local/self-hosted development.

| Layer | Technology | Notes |
| --- | --- | --- |
| **Frontend framework** | [React 19](https://react.dev/) + React DOM | Single-page app with public booking wizard (`/`) and admin portal (`/buna/`). |
| **Language** | [TypeScript](https://www.typescriptlang.org/) | Strict-ish app code checked with `tsc --noEmit` (`npm run lint`). |
| **Build tool** | [Vite 8](https://vite.dev/) | Dev server and production build; `@vitejs/plugin-react` for React/Fast Refresh. |
| **Styling** | [Tailwind CSS 4](https://tailwindcss.com/) | Utility-first styling via `@tailwindcss/vite`; design tokens and CSS variables in `src/index.css`. |
| **UI primitives/icons** | [Lucide React](https://lucide.dev/), custom UI components | Lucide icons; shared primitives in `src/components/ui/*`. |
| **Animation** | [Motion](https://motion.dev/) | Motion primitives for UI transitions where used. |
| **Charts** | [Recharts](https://recharts.org/) | Charting library available for dashboard visualizations. |
| **UI extras** | [Vaul](https://vaul.emilkowal.ski/), [Embla Carousel](https://www.embla-carousel.com/), [canvas-confetti](https://github.com/catdad/canvas-confetti) | Drawer/sheet primitives, touch carousel, and the configurable thank-you celebration. |
| **Observability** | [Sentry](https://sentry.io/) (frontend + Express), [PostHog](https://posthog.com/) (events, errors, source maps, OTLP logs), [OpenTelemetry](https://opentelemetry.io/) logs | `instrument.ts` initialises Node Sentry; `src/main.tsx` initialises browser Sentry/PostHog; `src/lib/logger.ts` ships OTLP logs. All are env-gated and no-op when unconfigured. |
| **Auth (admin)** | [Google Identity Services](https://developers.google.com/identity/gsi/web) + backend RBAC | Frontend gets GIS credential; Apps Script/Express verify ID token and enforce sessions/permissions. |
| **Local/self-hosted server** | [Express 5](https://expressjs.com/) + [tsx](https://tsx.is/) | `server.ts` serves local API, Vite middleware in dev, and static SPA in production. |
| **Primary production backend** | [Google Apps Script](https://developers.google.com/apps-script) | Web app endpoint (`/exec`) for bookings, config, RBAC, audit logs, email, and calendar automation. |
| **Data/storage** | Google Sheets, browser-local storage, in-memory Express state, HttpOnly Express cookie | Sheets are durable production storage. Remote session tokens remain in memory / HttpOnly cookies; browser Web Storage stores booking PII only in explicit local demo mode. |
| **External Google services** | Gmail / MailApp, Google Calendar, Sheets API via Apps Script | Transactional emails, calendar sync, and durable spreadsheet persistence. |
| **Testing** | Node test runner + `tsx`, Playwright (E2E) | `npm test` runs unit/integration/component Node tests (`*.test.ts`/`*.test.tsx`); `npm run test:e2e` runs Playwright E2E. |
| **Build/deploy tooling** | Node scripts, Cloudflare Pages/Vercel (static SPA) | `build:gas` renders `Code.gs`; `compress` emits `.br/.zst/.gz`; SPA rewrites needed for `/buna/`. |

---

## 4. Architecture

[↑ Back to TOC](#table-of-contents)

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
| `server.ts` | Thin Express 5 entrypoint (Vite middleware in dev, static SPA in prod). |
| `server/*` | Local/self-hosted API implementation: state, auth, validation, and route modules. |
| `.github/workflows/validate.yml` | Regenerates and syntax-checks `Code.gs`, typechecks, and runs tests. Never deploys. |

### 4.1 Repository layout (high level)

[↑ Back to TOC](#table-of-contents)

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

## 5. Data modes

[↑ Back to TOC](#table-of-contents)

The frontend picks a backend at **runtime** (not by `npm run dev`). Resolution is in [`src/hooks/rans/usePublicFeed.ts`](./src/hooks/rans/usePublicFeed.ts) and the stored config loader in [`src/utils/appPersistence.ts`](./src/utils/appPersistence.ts).

| Order | Mode | Selected when | Storage |
| --- | --- | --- | --- |
| 1 | **Google Sheets** (`webhook`) | `googleSheetWebhookUrl` is non-empty | Google Sheets, Gmail, Calendar (via Apps Script `/exec`) |
| 2 | **Local API** (`api`) | No webhook URL and `GET /api/health` responds within 3 s | Express memory (lost on restart) |
| 3 | **Browser-local** (`local`) | Neither of the above | `localStorage` / `sessionStorage` (browser only) |

**How the webhook URL is resolved:** `VITE_WEBHOOK_URL` (`.env`, build-time) seeds the initial config when no stored config exists, or fills a stored config that has an empty webhook URL. The runtime admin setting (`/buna` → login screen **Pengaturan Koneksi Google Apps Script** or **Google Sheets & Script → URL Webhook**) is stored in browser `localStorage` config (`rans-config`) and used by `getWebhookUrl()`.

**Important:** if a webhook URL is configured, the app stays in `webhook` mode even when the health check/request fails (it shows a sync error instead of silently switching stores). The Express `/api/health` probe runs **only when no webhook URL is configured**.

> [!WARNING]
> `npm run dev` starts the Express/Vite dev server; it does **not** force local/in-memory data. If `.env` / stored config points `VITE_WEBHOOK_URL` (or `googleSheetWebhookUrl`) at a real/production Apps Script `/exec`, local actions (view/create/edit/status changes) hit that real Google Sheet.

### 5.1 Pre-dev safety checklist (isolated sandbox)

1. Check `.env` (see `.env.example`): is `VITE_WEBHOOK_URL` a production `/exec` URL?
2. Check browser-stored config (`localStorage` key `rans-config`) for `googleSheetWebhookUrl` (admin UI can set it).
3. For a truly isolated sandbox:
   - leave `VITE_WEBHOOK_URL` blank in `.env`, restart `npm run dev`;
   - clear the stored webhook URL in `/buna` (login screen / Google Sheets & Script) or clear `rans-config` in browser devtools;
   - confirm Network calls go to `/api/*` (Local API mode) or no `/exec` calls (Browser-local mode).
4. Use a separate staging Apps Script deployment + test Sheet for safe end-to-end webhook testing.

### 5.2 Deployment approach comparison

| Approach | Frontend host | Backend | Database | Persists across restart | Admin auth | Google Sheets involved |
| --- | --- | --- | --- | --- | --- | --- |
| **Google-hosted production** (recommended) | Static `dist/` on Cloudflare Pages / Vercel / Netlify | Google Apps Script Web App (`/exec`) | Google Sheets (`Bookings`, `Settings`, logs, RBAC sheets) | Yes (Sheets) | Google Sign-In (GIS) + Apps Script session token (RBAC) | Yes |
| **Self-hosted Express** | Same Node process serves SPA (`npm start`) or separate static host calling same origin API | Express 5 (`server.ts`, `/api/*`) | In-memory arrays (`server/state.ts`), empty on boot | No (lost on restart) | Google Sign-In when configured; dev-only legacy key bridge when explicitly enabled (`NODE_ENV!=production`, `RANS_DEV_AUTH=true`, keys set) | No |
| **Browser-local fallback** | Any static host / local dev page | None (client-only) | Browser `localStorage` (`rans-config`, `rans-bookings`, local demo session) | Only in that browser/profile until cleared | Explicit local demo identity only (not a real admin account) | No |

**Public data is sanitized.** The public feed returns only `id`, `visitDate`,
`timeSlotStart`, `timeSlotEnd`, `visitorCount`, and `status`. Names, emails, WhatsApp numbers,
and donation notes are only available through authenticated admin calls.

Full booking rows are cached in `localStorage` **only in explicit browser-local demo mode**. In API/webhook modes, booking PII remains in application memory and the local booking cache is removed. Remote bearer tokens are never written to `localStorage` or `sessionStorage`. Express browser sessions use an HttpOnly same-origin cookie; Apps Script tokens remain memory-only and require a fresh sign-in after a page reload.

### 5.3 Caveats (short)

- **Apps Script contract:** POST uses `Content-Type: text/plain;charset=utf-8` body to avoid CORS preflight; responses are JSON. Deploy a new `/exec` version after code changes.
- **Latency/quota:** Apps Script calls are slower than local API and subject to Google quotas/rate limits; frontend uses timeouts (health 3s, webhook GET 20s, webhook POST default 25s / booking 30s).
- **When to move to a real server:** need durable DB with SQL, high QPS, file uploads, WebSockets/realtime, or background workers. Keep the frontend contract and swap `server/state.ts` in-memory store for a real DB (SQLite/Supabase/Postgres) behind the same `/api/*` shape.

---

## 6. Configuration reference

[↑ Back to TOC](#table-of-contents)

`SystemConfig` is defined in `src/types/booking.ts`; defaults live in `src/data/mockDatabase.ts`.

| Group | Fields | Defaults |
| --- | --- | --- |
| Identity | `organizationName`, `location`, `contactPhone`, `contactEmail` | Rumah Anak Surga Semarang; Jl. Gangin RT.4/RW.4, Bangetayu Wetan, Genuk; `0812-2605-7151`; `rans@rumahanaksurga.com` |
| Visit rules | `slotIntervalMinutes`, `leadTimeHours`, `maxVisitorsPerSlot`, `maxVisitorsPerDay`, `approvalMode`, `allowPendingScheduleEdit`, `allowApprovedScheduleEdit` | 60 min; 12 h; 10; 25; `manual`; pending edit off; approved edit off. `maxVisitorsPerDay` can be pre-populated/suggested as available slots × `maxVisitorsPerSlot` (excluding break/blocked slot blockers); admin can override. |
| Schedule | `operatingHoursStart`, `operatingHoursEnd`, `breakStartTime`, `breakEndTime`, `operatingDays`, `capacityThresholds` | 09:00–16:30; break 11:00–13:00; Sun + Tue–Sat (Monday closed); thresholds 60/80/100% |
| Display | `dateFormat`, `timeFormat`, `timezone`, `bookingCodePrefix`, `confirmationCodePrefix` | `D MMMM YYYY` (8 formats); `HH:mm` (3 formats); `WIB` (WIB/WITA/WIT, default WIB/GMT+7); `RANS`; `KNF` |
| Notifications | `emailNotificationVisitor`, `emailNotificationAdmin`, `reminderLeadHours`, `thankYouDelayHours` | on; on; 24 h; 4 h (15-min increments supported) |
| Extended notifications | `notificationSettings` (per-event visitor/admin toggles, recipients, opt-in `adminEvents.dailyDigest`) | all visitor events on, new-booking/SLA admin alerts on, digest off |
| Calendar | `calendarSettings` (enabled, title/description templates, location, reminder) | enabled; org/booking templates |
| Automation & workflow | `automationSettings`, `approvalWorkflow` (incl. `publicSelfServiceEnabled`, `publicCancelEnabled`, `publicRescheduleEnabled`) | completion grace 4 h (15-min increments supported); reminders/thank-you on; public self-service off by default (cancel/reschedule flags default on when enabled) |
| Public content | `publicContent` (banner, hero overrides, `bookingUrl` for `{{bookingURL}}`, guidelines/FAQ, map/contact, success, donation link, WhatsApp share template) | empty overrides, all sections off |
| Visit purposes | `visitPurposes[]` (`id`, `label`, description, min/max visitors, org/donation flags, `extraInstructions`, `approvalMode`, `isPublished`) | default purpose set |
| Security | `securitySettings` (`sessionTimeoutHours`, `consentVersion`, `auditRetentionDays`) | 6 h; `v1`; 0 (keep forever) |
| Integration | `googleSheetWebhookUrl`, `googleSheetId` | empty; empty (set per deployment) |
| Calendar exceptions | Master toggles: `timeSlotBlockersEnabled`, `blockedDatesEnabled` (full-day + date-specific slot blocks), `recurringBlockedDatesEnabled`, `specialEventDaysEnabled` (all default `true`). `blockedDates[]` (`id`, `date`, `reason`), `dateSpecificTimeSlotBlockers[]` (`id`, `date`, `startTime`, `endTime`, `reason`), `recurringBlockedDates[]`, `specialEventDays[]` (`id`, `date`, `title`, `purposeId`, optional `coverage` `full_day`/`time_window`, window/capacity/published) | all enabled; empty lists |
| Email templates | `emailTemplates` (`pendingRegistration`, `approvalNotification`, `scheduleChange`, `cancellation`, `rejectionNotification`, `visitReminder`, `thankYouNote`) | Indonesian defaults |

Dates are always **stored** as ISO `YYYY-MM-DD` and times as `HH:mm` (24-hour); `dateFormat` and
`timeFormat` only change display. Date arithmetic uses local time (`src/utils/date.ts`) so UTC+7
never shifts a booking to the previous day.

Template variables: `{{visitorName}}`, `{{bookingId}}`, `{{visitDate}}`, `{{timeSlot}}`,
`{{visitorCount}}`, `{{purpose}}`, `{{donationNotes}}`, `{{adminNotes}}`, `{{orgName}}`, `{{orgPhone}}`,
`{{orgAddress}}`, `{{confirmationCode}}`, `{{bookingURL}}` (alias `{{bookingUrl}}`), `{{logoUrl}}`, `{{previousVisitDate}}`, `{{previousTimeSlot}}`, `{{timezone}}`.

---

## 7. Security model

[↑ Back to TOC](#table-of-contents)

- **Google Sign-In + RBAC**: admins authenticate with Google Identity Services. The backend verifies the Google ID token (`aud/iss/exp/email_verified/sub`) and maps it to a provisioned `AdminUsers` record. No Google password/token is stored as an app credential.
- **Backend-enforced authorization**: every protected Apps Script action and Express route checks the session and required permission. Frontend checks are presentation-only.
- **Bootstrap Super Admin**: code default is `ransbookingsystem@gmail.com`. For a new installation/handover, set `BOOTSTRAP_SUPERADMIN_EMAIL` (Script Property/env) to the Workspace account you control, sign in at `/buna`, then provision other admins in Access & Roles. System guard: last active Super Admin cannot be demoted/suspended/deleted.
- **Session revocation**: sessions are revoked on logout, suspension, role/permission changes, and administrative revocation. Session TTL follows `securitySettings.sessionTimeoutHours`. Apps Script stores SHA-256 token digests in the `AdminSessions` registry and rehydrates valid sessions on cache miss/eviction. The first digest migration hashes existing registry values and revokes all pre-migration sessions once. Express browser sessions use HttpOnly cookies backed by an in-memory session map.
- **Legacy key auth migration bridge**: legacy key login is disabled by default. Apps Script fails closed when `LEGACY_KEY_AUTH_ENABLED` is missing or empty; Express always disables it in production and requires a non-empty explicit `ADMIN_KEY` plus `RANS_DEV_AUTH=true` outside production. Initial Apps Script setup no longer generates a legacy key.
- **Audit trail**: ActivityLogs records actor identity, role, target, previous/new values, request ID, outcome, and request metadata where available. Sensitive values are not logged.
- **Rate limiting**: Express applies per-IP and verified-account Google-login limits. Apps Script uses fixed-window CacheService counters under the script lock and fails closed if CacheService is unavailable. Apps Script client identifiers are caller-supplied and spoofable; use a trusted edge/WAF limiter for internet-facing deployments.
- **Public endpoint scoping**: public routes only expose slot occupancy/availability and explicit self-service lookup/cancel/reschedule endpoints. Admin data and mutations require a valid session + permission.
- **Error sanitization**: API responses do not leak stack traces.
- **XSS / template safety**: public/admin surfaces render user content through React by default; admin email template bodies are edited as HTML and should only be managed by trusted admins.
- **Browser-local mode**: data stays in the browser and is explicitly labeled demo/local. It is not a real Super Admin account and not a production security boundary.

> **Security warning:** browser-local mode and legacy key bridge are convenience/migration paths, not production auth. Use Google Sign-In over HTTPS in production. See [`docs/AUTHENTICATION.md`](./docs/AUTHENTICATION.md).

## 8. Sheets created by `initialSetup`

[↑ Back to TOC](#table-of-contents)

| Sheet | Purpose |
| --- | --- |
| `Bookings` | Booking records, consent, calendar sync, and attendance fields. |
| `Settings` | Key/value runtime configuration. |
| `ActivityLogs` | Audit trail. Historical columns preserved; RBAC audit columns appended (actor identity, target, previous/new value, request ID, outcome, IP/UA). |
| `ErrorLogs` | Captured backend errors (message + stack). |
| `AdminUsers` | Provisioned admin accounts mapped to verified Google identities. |
| `Roles` | Role definitions. |
| `RolePermissions` | Role-permission assignments. |
| `AdminSessions` | SHA-256 token-digest registry for revocation/audit; raw bearer tokens are not stored in the current version. |

Payments are not handled anywhere in this system; donations are recorded as free-text notes
only.

---

## 9. Webhook API

[↑ Back to TOC](#table-of-contents)

> Full developer reference: [docs/API.md](./docs/API.md) (webhook actions, local Express endpoints, auth, errors, request/response shapes, examples).

`doPost` accepts a JSON body with an `action` field. Full reference: [docs/API.md](./docs/API.md).

| Action | Auth | Purpose |
| --- | --- | --- |
| `ping_test` | none | Health check; returns spreadsheet name and `version` |
| `admin_google_login` | Google credential | Verify Google ID token, provision/map admin user, create session |
| `get_auth_me` | token | Current authenticated user + permissions |
| `admin_login` | key (legacy bridge) | Disabled by default. Temporarily enable only with `LEGACY_KEY_AUTH_ENABLED=true` during a documented migration/recovery window. |
| `admin_logout` | token | Revokes current session |
| `get_admin_data` | token + `dashboard.view` | Config for the admin shell; bookings only when `bookings.view` or `calendar.view` is granted |
| `get_logs` | token + `audit.view` | Filtered/paginated audit rows (`limit`, `offset`, `actionFilter`, `actor`, `search`, `from`, `to`, `outcome`, `targetType`) |
| `get_booking_status_history` | token + `bookings.view` | Per-booking status progress timeline (registered/approved/rejected/etc.) from ActivityLogs |
| `save_config` | token + `config.edit` | Persists config and returns value read back from `Settings` |
| `send_test_email` | token + `emails.send_test` | Sends a test email template to contact email and optional additional recipients |
| `test_calendar_connection` | token + `calendar.manage` | Tests Google Calendar connectivity |
| `sync_booking_calendar` | token + `calendar.manage` | Manual calendar sync/resync for a booking |
| `create_booking` | none | Public booking submission |
| `admin_create_booking` | token + `bookings.create` | Creates booking from admin dashboard |
| `update_status` | token + booking status permission | Updates status/admin notes; email/calendar side effects as configured |
| `update_booking_schedule` | token + `bookings.reschedule` | Reschedules booking with slot/capacity validation |
| `list_admin_users` / `create_admin_user` / `update_admin_user` / `delete_admin_user` | token + `users.*` | Admin user management |
| `revoke_admin_sessions` | token + `system.manage_sessions` | Revoke sessions for a user |
| `list_roles` / `upsert_role` / `delete_role` | token + `roles.*` | Role management |
| `lookup_public_booking` / `public_cancel_booking` / `public_reschedule_booking` | booking ID + confirmation code | Public self-service (policy-gated) |

`doGet` returns the public config plus sanitized availability and `version`. The current Apps Script
`APP_VERSION` is `2.3.0` (see `src/utils/gas/00-header-and-constants.gs` / generated
`google-apps-script/Code.gs`).

Any deployment that answers `ping_test` without a `version` field is treated as stale, and the
dashboard tells you to redeploy a new version.

---

## 10. Generating `Code.gs`

[↑ Back to TOC](#table-of-contents)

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
  [Deployment](#11-deployment-google-apps-script) below).

Optional overrides:

```bash
SPREADSHEET_ID="your-spreadsheet-id" ADMIN_EMAIL="admin@example.com" npm run build:gas
```

`npm run build` runs `build:gas` automatically.

---

## 11. Deployment (Google Apps Script)

[↑ Back to TOC](#table-of-contents)

### 11.1 Open the spreadsheet

[↑ Back to TOC](#table-of-contents)

Open [Google Sheets](https://sheets.new) with the RAnS administrator account, then
**Extensions → Apps Script**.

### 11.2 Paste the latest code

[↑ Back to TOC](#table-of-contents)

- In this app open **Portal Pengurus (Buna) → Google Sheets & Script**, or open the generated
  `google-apps-script/Code.gs`.
- Click **Salin Seluruh Kode** (or copy the file contents of the **generated** `Code.gs`, not raw `src/utils/gas/*.gs` modules).
- Replace everything in the Apps Script editor, then press **Ctrl+S** / **Cmd+S**.
- For a standalone script created at `script.google.com`, set `SPREADSHEET_ID` in the canonical
  template and regenerate (or regenerate with the env var above) so the deployed `Code.gs` contains the correct value.

### 11.3 Authorize, set Script Properties, and bootstrap auth

[↑ Back to TOC](#table-of-contents)

- Select `testRun` (or `initialSetup`) in the function dropdown and click **Run**.
- **Review Permissions → Select account → Advanced → Go to … (unsafe) → Allow**.
- `initialSetup` creates `Bookings`, `Settings`, `ActivityLogs`, `ErrorLogs`, `AdminUsers`, `Roles`, `RolePermissions`, and `AdminSessions`, and installs the hourly automation trigger.
- In **Project Settings → Script properties**, set:
  - `GOOGLE_OAUTH_CLIENT_ID` = your OAuth Web Client ID (must match frontend `VITE_GOOGLE_CLIENT_ID`).
  - `BOOTSTRAP_SUPERADMIN_EMAIL` = handover Super Admin email (optional; code default is `ransbookingsystem@gmail.com`).
  - Leave `LEGACY_KEY_AUTH_ENABLED` unset or set it to `false` for normal operation. Missing/empty values now fail closed. Only set it to `true` for a documented, temporary migration/recovery window.
- Ensure `appsscript.json` includes required scopes, especially `https://www.googleapis.com/auth/script.external_request` for Google ID token verification. Reauthorize and deploy a **New version** after manifest changes.
- Legacy key bridge is disabled by default. `initialSetup` does not generate or log a legacy key. For a controlled recovery only, an authorized script editor may explicitly configure `ADMIN_KEY` and enable `LEGACY_KEY_AUTH_ENABLED=true` temporarily. `showAdminKey` returns only a manually configured key and must not be used during normal setup.

### 11.4 Deploy as a web app

[↑ Back to TOC](#table-of-contents)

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

> [!TIP]
> If the dashboard shows stale backend behavior, run **Uji Koneksi (Test Ping)** and confirm `version` matches current Apps Script (`2.3.0`). Missing/mismatched `version` usually means the `/exec` deployment is still old.

### 11.5 Connect the application

[↑ Back to TOC](#table-of-contents)

- Open `/buna/`.
- Expand **Pengaturan Koneksi Google Apps Script** on the login screen and paste the `/exec` URL, or paste it in **Google Sheets & Script → URL Webhook**.
- Click **Simpan & Uji Koneksi** (login screen) or **Uji Koneksi (Test Ping)** followed by **Simpan URL**.
- Sign in with **Continue with Google** using the `BOOTSTRAP_SUPERADMIN_EMAIL` account (code default: `ransbookingsystem@gmail.com`; for handover set your own).
- After first sign-in, provision other users/roles in **Akses & Peran** (keep >=2 active Super Admins for recovery). Legacy key auth is disabled by default; leave it unset or explicitly false.

The public form, confirmation emails, Google Calendar, RBAC, and audit trail are now connected.

---

## 12. Frontend deployment (Cloudflare Pages / Vercel)

[↑ Back to TOC](#table-of-contents)

The frontend is a static Vite SPA (`dist/`). SPA fallback is required for `/buna/` and deep links.

### 12.1 Cloudflare Pages

[↑ Back to TOC](#table-of-contents)

- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Env vars:** `VITE_GOOGLE_CLIENT_ID`, `VITE_WEBHOOK_URL` (recommended)
- **SPA fallback:** `public/_redirects` is included in repo (`/* /index.html 200`).

### 12.2 Vercel

[↑ Back to TOC](#table-of-contents)

- **Framework preset:** Vite
- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Env vars:** `VITE_GOOGLE_CLIENT_ID`, `VITE_WEBHOOK_URL` (recommended)
- **SPA fallback:** add `vercel.json` if missing:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

> [!TIP]
> After changing `VITE_*` variables, rebuild/redeploy (Vite bakes them at build time). Also add production/staging origins to Google OAuth Authorized JavaScript origins.

## 13. Manual deployment

[↑ Back to TOC](#table-of-contents)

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

## 14. Local development

[↑ Back to TOC](#table-of-contents)

```bash
npm install
npm run dev
```

- App: <http://localhost:3000>
- Admin: <http://localhost:3000/buna/>
- Primary admin auth: **Google Sign-In + RBAC** (configure `VITE_GOOGLE_CLIENT_ID` / `GOOGLE_OAUTH_CLIENT_ID`).
- Legacy Express key bridge is disabled by default. Outside production it is enabled only when a non-empty `ADMIN_KEY` is explicitly configured and `RANS_DEV_AUTH=true`; it is always disabled in production. Browser sessions use an HttpOnly cookie; configure `APP_ORIGIN` if a reverse proxy changes the request Host.
- Vite runs in middleware mode inside Express, so the local API is available.

> [!WARNING]
> `npm run dev` does **not** switch data to local sandbox automatically. Backend is chosen at runtime ([Data modes](#5-data-modes)): if `VITE_WEBHOOK_URL` or stored `googleSheetWebhookUrl` points to a real `/exec`, the browser reads/writes real Google Sheet data. For isolated local sandbox, blank `VITE_WEBHOOK_URL`, clear stored webhook URL in `/buna` / `localStorage` (`rans-config`), restart dev, and confirm requests go to `/api/*`.

Production build for the self-hosted mode:

```bash
npm run build
VITE_GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com" \
GOOGLE_OAUTH_CLIENT_ID="your-client-id.apps.googleusercontent.com" \
NODE_ENV=production npm start
```

`NODE_ENV=production` serves `dist/` and SPA-falls back to `index.html`. Express keeps data in
memory — use the Apps Script webhook for durable bookings, emails, and calendar events.

The build also writes precompressed siblings next to every text asset (`*.br`, `*.zst`, `*.gz`),
so a reverse proxy or CDN can serve them directly, e.g. Nginx `gzip_static` / `brotli_static` or
any server that checks for `<file>.br` / `<file>.gz` before the original. Images are copied as-is,
never recompressed. Zstd uses Node's built-in encoder when available (Node ≥ 22.15) and falls back
to the `zstd` CLI; gzip and brotli always come from Node's `zlib`.

### 14.1 Local API routes

[↑ Back to TOC](#table-of-contents)

| Method | Route | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/api/health` | — | Mode probe |
| GET | `/api/config` | — | Local config |
| GET | `/api/public/bookings` | — | Sanitised capacity rows |
| GET | `/api/slots?date=YYYY-MM-DD` | — | Slot/capacity for a date |
| GET | `/api/calendar-summary?year=&month=` | — | Per-day capacity map |
| POST | `/api/bookings` | — | Public booking submission |
| POST | `/api/admin/google-login` | Google credential | Verify Google ID token, create RBAC session |
| GET | `/api/admin/me` | bearer | Current authenticated user + permissions |
| POST | `/api/admin/login` | key | Legacy dev/migration bridge (disabled in production by default) |
| POST | `/api/admin/logout` | bearer | Ends session |
| GET | `/api/admin/users` | bearer + `users.view` | List admin users |
| POST | `/api/admin/users` | bearer + `users.create` | Create admin user |
| PATCH | `/api/admin/users/:id` | bearer + `users.edit` | Update/suspend/assign role |
| DELETE | `/api/admin/users/:id` | bearer + `users.delete` | Delete admin user |
| POST | `/api/admin/users/:id/revoke-sessions` | bearer + `system.manage_sessions` | Revoke user sessions |
| GET | `/api/admin/sessions` | bearer + `system.manage_sessions` | List active admin sessions |
| GET | `/api/admin/roles` | bearer + `roles.view` | List roles |
| POST | `/api/admin/roles` | bearer + `roles.create` | Create role |
| PATCH | `/api/admin/roles/:id` | bearer + `roles.edit` | Update role |
| DELETE | `/api/admin/roles/:id` | bearer + `roles.delete` | Delete role |
| GET | `/api/bookings` | bearer + `bookings.view` | Full bookings (admin) |
| POST | `/api/admin/bookings` | bearer + `bookings.create` | Manual admin booking |
| GET | `/api/bookings/:id/status-history` | bearer + `bookings.view` | Booking status progress timeline from ActivityLogs |
| PATCH | `/api/bookings/:id/status` | bearer + status permission | Status/admin notes |
| PATCH | `/api/bookings/:id/schedule` | bearer + `bookings.reschedule` | Reschedule booking |
| PUT | `/api/config` | bearer + `config.edit` | Save config |
| GET | `/api/logs` | bearer + `audit.view` | Audit logs (filters/pagination) |
| GET | `/api/apps-script/code` | bearer + `system.view` | Rendered `Code.gs` |
| POST | `/api/sheets/test-webhook` | bearer + `config.manage_integrations` | Webhook ping proxy |
| POST | `/api/admin/email/test` | bearer + `emails.send_test` | Not supported in local mode (501) |

---

## 15. Scripts

[↑ Back to TOC](#table-of-contents)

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
| `test` | `node --import tsx --test tests/*.test.ts tests/*.test.tsx` | All Node tests (unit + integration + component suites). |
| `test:unit` | `node --import tsx --test ...` | Focused unit tests. |
| `test:integration` | `node --import tsx --test tests/server*Integration*.test.ts ...` | Server/API integration tests. |
| `test:component` | `node --import tsx --test tests/componentBookingStatusBadge.test.tsx` | Component tests (React Testing Library + jsdom). |
| `test:e2e` | `npx playwright test` | Playwright E2E (`tests/e2e/`, starts production server on port 4173 by default). |
| `test:coverage` | `node --import tsx --experimental-test-coverage --test tests/*.test.ts` | Coverage report (Node built-in). |

### 15.1 Environment variables

[↑ Back to TOC](#table-of-contents)

| Variable | Used by | Effect |
| --- | --- | --- |
| `VITE_GOOGLE_CLIENT_ID` | Frontend build | Public Google OAuth Web Client ID for GIS sign-in. **Build-time**; rebuild/redeploy after change. |
| `GOOGLE_OAUTH_CLIENT_ID` | Express / Apps Script verification | OAuth Web Client ID used to verify Google ID token audience. Must match frontend Client ID. |
| `BOOTSTRAP_SUPERADMIN_EMAIL` | Apps Script → Project Settings → Script properties (recommended). For fresh install source default: `src/data/rbac.ts` line 117 (+ `src/utils/gas/15-auth-rbac.gs` line 3). | Bootstrap Super Admin email. Default: `ransbookingsystem@gmail.com`. Set to your own Google/Workspace email before first login. |
| `VITE_WEBHOOK_URL` | Frontend build | Build-time fallback Apps Script `/exec` URL for fresh browsers/incognito. Redeploy after change. |
| `RANS_DEV_AUTH` | Express | Legacy key bridge opt-in. Requires a non-empty `ADMIN_KEY`; production always disables it. |
| `LEGACY_KEY_AUTH_ENABLED` | Apps Script Script Property | Defaults to `false` when unset/empty; enable only for temporary, documented migration/recovery. |
| `ADMIN_KEY` | Express / Apps Script legacy bridge | Optional explicit secret for controlled recovery only; no built-in key is created. |
| `APP_ORIGIN` | Express | Optional canonical browser origin used by the cookie-auth CSRF check when a reverse proxy rewrites the request Host. |
| `ADMIN_VIEWER_KEY` | Express / Apps Script legacy bridge | Optional legacy read-only key; prefer RBAC Viewer. |
| `PORT` | `server.ts` | HTTP port (default `3000`). |
| `NODE_ENV` | `server.ts` | `production` serves `dist/`. |
| `SPREADSHEET_ID` | `build:gas` | Bakes spreadsheet ID into generated `Code.gs` (optional). |
| `ADMIN_EMAIL` | `build:gas` | Bakes admin notification address into generated `Code.gs` (optional). |
| `DISABLE_HMR` | `vite.config.ts` | Set `true` to disable HMR and file watching. |
| `VITE_POSTHOG_KEY` / `VITE_POSTHOG_HOST` | Frontend build | PostHog browser project key/host. Missing key throws in dev, warns nothing in prod. |
| `VITE_SENTRY_DSN` | Frontend build | Browser Sentry DSN for errors, tracing, and session replay. Unset = no frontend error capture. |
| `SENTRY_DSN` | `instrument.ts` (Express) | Node Sentry DSN. Code default exists; override per environment. |
| `POSTHOG_PROJECT_TOKEN` / `POSTHOG_HOST` | Express (`server/posthog.ts`) | Server-side PostHog events and exception autocapture. Unset = disabled. |
| `POSTHOG_API_KEY` / `POSTHOG_PROJECT_ID` | Vite build plugin | Uploads source maps to PostHog and deletes them from `dist/` when both are set. |
| `TRUST_PROXY` | `server.ts` | Set `1`/`true` behind a CDN/proxy so rate limiting sees the real client IP. |
| `SENTRY_DEBUG_ROUTE` | `server.ts` | Set `true` to expose `/debug-sentry` in production (otherwise 404). |

---

## 16. Troubleshooting

[↑ Back to TOC](#table-of-contents)

### 16.1 `Code.gs` in the Apps Script console is not updated

[↑ Back to TOC](#table-of-contents)

Nothing pushes code automatically: pasting into the editor and saving is the only way the cloud
copy changes.

1. **Forgot to paste** — the editor still holds the previous `Code.gs`.
2. **Regenerated but not committed** — CI fails on `Code.gs` being stale; run `npm run build:gas`.
3. **Stale deployment** — a completed paste still needs **Deploy → Manage deployments → edit →
   Version: New version** to update the live `/exec` web app.

### 16.2 Manual deployment fails

[↑ Back to TOC](#table-of-contents)

- **Not saved** — deploying without saving pushes the old/empty file and yields
  *"You need to implement doGet() or doPost() before deploying as a web app."*
- **No authorization** — run `testRun` or `initialSetup` and approve the prompt (Sheets, Gmail,
  Calendar).
- **Standalone script** — `getActiveSpreadsheet()` does not exist there; set `SPREADSHEET_ID`.

### 16.3 Admin login fails

[↑ Back to TOC](#table-of-contents)

- Confirm `GOOGLE_OAUTH_CLIENT_ID` / `VITE_GOOGLE_CLIENT_ID` is configured for the correct OAuth Web client and frontend origin.
- Confirm the sign-in email matches `BOOTSTRAP_SUPERADMIN_EMAIL` (or is provisioned in **Akses & Peran**) and status is active.
- For Apps Script webhook mode, confirm the URL ends in `/exec` and is deployed as a **New version**.
- Legacy key auth should normally remain disabled. If temporary recovery requires it, explicitly configure the strong key and corresponding opt-in flag, record the change, and disable it again immediately afterward.
- Browser-local mode is demo only and does not verify Google accounts.

### 16.4 `LOCKED_OUT` / too many attempts

[↑ Back to TOC](#table-of-contents)

- Apps Script legacy login locks the endpoint globally for 15 minutes after 5 failures.
- Express legacy login locks a single IP for 10 minutes after 8 failures.
- Google Sign-In failures should be checked against OAuth client ID, origin, token expiry, and admin account provisioning.

### 16.5 Ping returns HTML or "bukan JSON"

[↑ Back to TOC](#table-of-contents)

- The URL is probably a Drive/Sheets link or a deployment that is not a web app.
- Use the `/exec` URL, keep **Who has access: Anyone**, and avoid the `/dev` URL for
  production.

### 16.6 Booking submission rejected

[↑ Back to TOC](#table-of-contents)

- The slot may overlap a break/blocker window, be inside the lead-time window, exceed slot/day/event capacity, fall on a closed weekday, fall on a blocked date, or be invalid for the selected **special event day** purpose/window.
- For `full_day` special events, normal visit purposes are closed and the booking purpose must match the event's linked `purposeId`. For `time_window` events, normal purposes can book outside the event window, while the event purpose is allowed only inside that window.
- The API returns the specific reason and the wizard shows it above the submit button.

### 16.7 Dates appear one day early/late

[↑ Back to TOC](#table-of-contents)

- Stored dates must stay `YYYY-MM-DD`; never derive a calendar date with
  `toISOString().split('T')[0]`.
- Use `todayString()`, `toLocalDateString()`, `addDays()` from `src/utils/date.ts`.

---

## 17. Agent discovery & MCP

[↑ Back to TOC](#table-of-contents)

### Markdown negotiation (in-repo)

HTML pages support content negotiation for agent clients:

- `Accept: text/markdown` (or `text/*`, or explicit markdown preference) returns pre-rendered Markdown (`Content-Type: text/markdown; charset=utf-8`).
- `Accept: */*` or no `Accept` returns normal HTML.
- Responses include `Vary: Accept`. Markdown responses omit body-mismatch headers (`ETag`, `Last-Modified`, `Content-Length`).

Implementation:
- Build step: `npm run docs:markdown` (`scripts/generate-markdown-pages.ts`) generates `.md` alongside HTML/docs output.
- Runtime: `functions/_middleware.ts` (Cloudflare Pages Function) negotiates and serves the pre-rendered Markdown variant.

Local check:

```bash
npm run build
# serve dist, then:
curl -i -H "Accept: text/markdown" http://localhost:8788/
curl -i -H "Accept: */*" http://localhost:8788/
```

### MCP server (Streamable HTTP)

The Pages frontend proxy requires runtime variable `RANS_BOOKING_GATEWAY_ORIGIN` set to the Worker origin. See `docs/ENVIRONMENT_VARIABLES.md` for the complete variable/secret map.

Remote MCP server (separate Worker, not Pages Functions): `workers/booking-mcp/`.

- Endpoint (after deploy): `https://rans-booking-mcp.<account-subdomain>.workers.dev/mcp`
- Transport: Streamable HTTP (`@modelcontextprotocol/sdk` `WebStandardStreamableHTTPServerTransport`)
- REST gateway: `/api/health`, `/api/config`, `/api/slots`, `/api/bookings`, `/api/public/bookings/{lookup,reschedule,cancel}` on the same Worker
- Tools (exactly six): `get_booking_config`, `get_available_slots`, `create_booking`, `lookup_booking`, `reschedule_booking`, `cancel_booking`
- State-changing MCP tools require a preview + signed confirmation token (`confirm: true`); legacy `booking_*` tool names are removed
- Worker production configuration: `RANS_BOOKING_WEBHOOK_URL` (Apps Script `/exec` variable), matching `RANS_BOOKING_WEBHOOK_SECRET` (Worker secret and Apps Script Script Property), and separate stable `MCP_CONFIRMATION_SECRET` (Worker secret).
- Integration docs: [`docs/integrations/INTEGRATION_ARCHITECTURE.md`](./docs/integrations/INTEGRATION_ARCHITECTURE.md), [`REST_API.md`](./docs/integrations/REST_API.md), [`MCP_SERVER.md`](./docs/integrations/MCP_SERVER.md), [`SECURITY.md`](./docs/integrations/SECURITY.md), [`CHATGPT_INTEGRATION.md`](./docs/integrations/CHATGPT_INTEGRATION.md)

Deploy / verify:

```bash
cd workers/booking-mcp
npm install
npx wrangler deploy
# verify
npx @modelcontextprotocol/inspector
# connect inspector to https://<worker>.workers.dev/mcp
# then:
claude mcp add --transport http rans-booking https://rans-booking-mcp.gerryleonugroho.workers.dev/mcp
claude mcp list
```

Discovery: `public/.well-known/ai-catalog.json` lists the MCP server card entry (`application/mcp-server-card+json`).

### Search for Agents

- Endpoint: `GET /.well-known/search?q={query}` (Cloudflare Pages Function) → `text/markdown` results, `Accept-Query: q`, `Vary: Accept`.
- HTML discovery: `index.html` includes `agent:endpoint` / `agent:instructions` / `agent:method` / `agent:documentation` meta tags.
- Markdown discovery: generated SPA markdown includes an `agent:` front-matter block.

### Agent manifests

- API catalog (RFC 9727): `/.well-known/api-catalog`
- AI catalog (ARD): `/.well-known/ai-catalog.json` (`application/ai-catalog+json`)
- Agent skills index: `/.well-known/agent-skills/index.json`
- Booking skill: `/.well-known/agent-skills/booking-api/SKILL.md`

---

## 18. Related documentation

[↑ Back to TOC](#table-of-contents)

- [`docs/INSTALLATION.md`](./docs/INSTALLATION.md) — DevOps → SysAdmin handover: Google Cloud/OAuth, Apps Script, Cloudflare/Vercel deployment, first `/buna` sign-in.
- [`docs/USERGUIDE.md`](./docs/USERGUIDE.md) — end-user/admin onboarding: first login, add users, configure system, booking flows from `/` and `/buna`.
- [`docs/AUTHENTICATION.md`](./docs/AUTHENTICATION.md) — Google Sign-In, RBAC, bootstrap Super Admin, sessions, audit trail.
- [`docs/API.md`](./docs/API.md) — webhook actions and local Express endpoints.
- [`docs/AI_AGENT.md`](./docs/AI_AGENT.md) — AI-agent/MCP booking flow, capability auth, idempotency, and dry-run.
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — system architecture, contracts, invariants.
- [`docs/DIAGRAM.md`](./docs/DIAGRAM.md) — flow and journey diagrams.
- [`docs/FAQ.md`](./docs/FAQ.md) — FAQ and troubleshooting.
- [`docs/DESIGN.md`](./docs/DESIGN.md) — design system and accessibility rules.
- [`docs/EMAIL.md`](./docs/EMAIL.md) — email template reference.
- [`docs/MARKETING.md`](./docs/MARKETING.md) — product/marketing overview.
