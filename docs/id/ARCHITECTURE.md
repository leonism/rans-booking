# Architecture — RAnS Booking

> **Bahasa Indonesia:** Dokumen ini diterjemahkan ke Bahasa Indonesia. Istilah teknis, nama field/API, dan kode tetap dipertahankan.

How the RAnS Booking system is put together: the layers, who owns state, how a booking travels
from the public wizard to Google Sheets, and where the seams are for future changes.

This document is the **code-level companion** to the other docs:

| Document | Answers |
| --- | --- |
| `ARCHITECTURE.md` (this file) | How the system is structured and why |
| `README.md` | How to deploy, configure, and troubleshoot it |
| `DESIGN.md` | What the interface looks like and the design rules behind it |
| `AGENTS.md` | Repo conventions, commands, and gotchas for contributors |

---

## Daftar Isi

<details>
<summary>Tampilkan / sembunyikan</summary>

- [1. Authentication and RBAC](#1-authentication-and-rbac)
- [2. System context](#2-system-context)
- [3. Runtime topology: the three data modes](#3-runtime-topology-the-three-data-modes)
- [4. Frontend architecture](#4-frontend-architecture)
  - [4.1 Boot chain](#41-boot-chain)
  - [4.2 State ownership](#42-state-ownership)
  - [4.3 Read lifecycle](#43-read-lifecycle)
  - [4.4 Public surface](#44-public-surface)
  - [4.5 Admin surface](#45-admin-surface)
  - [4.6 i18n and UI hooks](#46-i18n-and-ui-hooks)
  - [4.7 Keyboard shortcuts and accessibility](#47-keyboard-shortcuts-and-accessibility)
- [5. Domain model and invariants](#5-domain-model-and-invariants)
  - [5.1 Core types (`src/types/booking.ts`)](#51-core-types-srctypesbookingts)
  - [5.2 Defaults and normalisation](#52-defaults-and-normalisation)
  - [5.3 Date contract](#53-date-contract)
  - [5.4 Slot and capacity engine](#54-slot-and-capacity-engine)
  - [5.5 Booking identity](#55-booking-identity)
- [6. Data access, persistence, and conflicts](#6-data-access-persistence-and-conflicts)
  - [6.1 Transport (`src/utils/apiClient.ts`)](#61-transport-srcutilsapiclientts)
  - [6.2 Local storage keys](#62-local-storage-keys)
  - [6.3 Config conflict resolution](#63-config-conflict-resolution)
  - [6.4 PII boundary](#64-pii-boundary)
- [7. Google Apps Script backend (default production)](#7-google-apps-script-backend-default-production)
  - [7.1 Source pipeline](#71-source-pipeline)
  - [7.2 HTTP surface](#72-http-surface)
  - [7.3 Auth, sessions, and RBAC](#73-auth-sessions-and-rbac)
  - [7.4 Sheets schema](#74-sheets-schema)
  - [7.5 Side effects](#75-side-effects)
  - [7.6 Scheduled jobs and maintenance](#76-scheduled-jobs-and-maintenance)
- [8. Express backend (local development and self-hosting)](#8-express-backend-local-development-and-self-hosting)
- [9. Security model](#9-security-model)
- [10. Configuration edit flow](#10-configuration-edit-flow)
- [11. Build and release pipeline](#11-build-and-release-pipeline)
  - [11.1 Scripts (`package.json`)](#111-scripts-packagejson)
  - [11.2 Vite](#112-vite)
  - [11.3 Precompression](#113-precompression)
  - [11.4 CI (`validate.yml`)](#114-ci-validateyml)
- [12. Extension recipes](#12-extension-recipes)
- [13. Invariants and known constraints](#13-invariants-and-known-constraints)
- [14. Related documentation](#14-related-documentation)

</details>


## 1. Authentication and RBAC

[↑ Kembali ke Daftar Isi](#daftar-isi)

- **Primary auth**: Google Identity Services. [Backend](./GLOSSARY.md#backend) verifies Google ID [token](./GLOSSARY.md#token) and maps to `AdminUsers`.
- **Authorization**: backend-enforced [RBAC](./GLOSSARY.md#rbac-role-based-access-control) permissions. [Frontend](./GLOSSARY.md#frontend) checks are presentation-only.
- **Default roles**: Super Admin, Administrator, Booking Manager, Viewer; custom roles supported.
- **Self-profile edit**: authenticated users may edit their own `displayName` and `username` via the existing user-update path; role/status/other-user changes remain [permission](./GLOSSARY.md#permission)-gated.
- **Bootstrap**: code default `ransbookingsystem@gmail.com` is provisioned idempotently as Super Admin. For next install/handover, set `BOOTSTRAP_SUPERADMIN_EMAIL` (Apps Script Script Property / Express env) to the controlled Workspace account, sign in once, then provision other admins. Last active Super Admin cannot be demoted/suspended/deleted.
- **Audit**: ActivityLogs extended with actor identity, target, previous/new values, request ID, outcome, IP/UA.
- **[Migration](./GLOSSARY.md#migration-bridge) bridge**: legacy key auth is disabled by default; enable it only for a documented, temporary migration/recovery window.

See [`AUTHENTICATION.md`](./AUTHENTICATION.md).

## 2. System context

[↑ Kembali ke Daftar Isi](#daftar-isi)

Rumah Anak Surga (RAnS) is a home for abandoned infants and toddlers in Semarang. The product has
two audiences and one job each:

| Actor | Entry point | Job |
| --- | --- | --- |
| Visitor / donor | `/` | Book a visit in a few steps without disturbing the children's routine |
| Pengurus ("Buna") | `/buna/` | Decide on requests, watch capacity, and change rules without a developer |
| Google Sheets | backend | Durable system of record for bookings and configuration |
| Gmail / Google Calendar | backend | Visitor + admin notifications, calendar holds on approval |

The public surface is a single-page React app. There is **no dedicated application server in the
default [deployment](./GLOSSARY.md#deploy--deployment)**: the browser talks directly to a Google [Apps Script](./GLOSSARY.md#apps-script-gas) web app that owns the
spreadsheet. An optional Express server exists for local development and self-hosting.

```
                     ┌──────────────────────────────┐
   Visitor ─────────►│  React SPA  (Vite build)     │
   Pengurus ────────►│  Path "/"  and  "/buna/"     │
                     └──────────────┬───────────────┘
                                    │  mode chosen at runtime
        ┌───────────────────────────┼────────────────────────────┐
        │                           │                            │
        ▼                           ▼                            ▼
  Apps Script web app        Express API (server.ts)      Browser storage
  (Code.gs, /exec)           in-memory, self-hosted       localStorage only
        │
        ├── Google Sheets  (Bookings, Settings, ActivityLogs, ErrorLogs)
        ├── Gmail          (templated transactional email)
        └── Google Calendar (event created on approval)
```

---

## 3. Runtime topology: the three data modes

[↑ Kembali ke Daftar Isi](#daftar-isi)

Mode selection is **not** a build-time flag. It is resolved at runtime in
`src/hooks/rans/usePublicFeed.ts` (`loadPublicData`, composed by `useRansApp`) and cached for the [session](./GLOSSARY.md#session).

| Order | Mode | Selected when | Durable store | Admin login |
| --- | --- | --- | --- | --- |
| 1 | `[webhook](./GLOSSARY.md#webhook)` | `config.googleSheetWebhookUrl` is non-empty | Google Sheets via Apps Script | `admin_login` action → session token |
| 2 | `api` | No webhook URL **and** `GET /api/health` succeeds within 3 s | In-memory Express state | `POST /api/admin/login` |
| 3 | `local` | Neither of the above | Browser `localStorage` for local demo data; tab-scoped `sessionStorage` for the demo identity | Explicit local demo identity; not a remote admin account |

```mermaid
flowchart TD
  A[App start / loadPublicData] --> B{googleSheetWebhookUrl set?}
  B -- Yes --> C[Use webhook mode]
  C --> D{GET /exec reachable?}
  D -- Yes --> E[Load public config/bookings/availability]
  D -- No --> F[Stay in webhook mode<br/>Show sync error; do not fallback]
  B -- No --> G{GET /api/health ok within 3s?}
  G -- Yes --> H[Use local API mode]
  G -- No --> I[Use browser-local mode]
```

Resolution details that matter:

- The webhook URL is **preferred even if unreachable**. A failed `GET` to Apps Script is logged and
  the app stays in `webhook` mode; admin calls then surface a [sync](./GLOSSARY.md#sync--synchronize) error instead of silently
  falling back to stale local data.
- The `/api/health` probe only runs when no webhook URL is configured, so a local Express instance
  cannot shadow a configured [production](./GLOSSARY.md#production) backend.
- `npm run dev` menjalankan Express + Vite middleware ([`server.ts`](../../server.ts)) tetapi **tidak** memilih data mode. Webhook URL yang terkonfigurasi (seed `VITE_WEBHOOK_URL` via [`src/utils/appPersistence.ts`](../../src/utils/appPersistence.ts) atau pengaturan runtime admin di `/buna`) membuat aksi dev tetap ke Apps Script/Sheet nyata.
- `loadPublicData()` is memoised through `publicLoadRef` in `usePublicFeed`, so overlapping calls
  (mount, focus, interval) share one in-flight promise instead of stampeding the backend.
- The public load timeout is 20 s for the webhook and 3 s for the health probe; `callWebhook`
  defaults to 25 s, and booking submission uses 30 s.
- In webhook mode the public feed may also carry [sanitized](./GLOSSARY.md#sanitized-data) `availability` (slot-level availability
  per date) used by the wizard when present.

**Consequence for operators:** a deployment with a stale [`/exec` URL](./GLOSSARY.md#web-app-exec-url) is still "webhook mode". The
dashboard exposes "set webhook URL" on the login screen (`handleSetWebhookUrl`) so an admin can
recover without a working session. Note: `DEFAULT_CONFIG` currently ships with an empty webhook URL;
deployments that want webhook mode by default must provide a configured `/exec` URL.

> [!WARNING]
> Sebelum dev lokal, cek `../../.env.example` / `.env` dan `rans-config` yang tersimpan. Jika `VITE_WEBHOOK_URL` atau `googleSheetWebhookUrl` tersimpan menunjuk ke produksi, `npm run dev` akan membaca/menulis data produksi. Untuk sandbox terisolasi, kosongkan webhook URL, bersihkan config tersimpan, restart dev, dan pastikan traffic ke `/api/*` (atau gunakan deployment Apps Script staging).

---

## 4. Frontend architecture

[↑ Kembali ke Daftar Isi](#daftar-isi)

### 4.1 Boot chain

[↑ Kembali ke Daftar Isi](#daftar-isi)

```
index.html
  └─ src/main.tsx                     Sentry.init (VITE_SENTRY_DSN), posthog.init (VITE_POSTHOG_KEY), OTLP logger
       └─ <Sentry.ErrorBoundary>
            └─ <PostHogProvider> / <PostHogErrorBoundary>
                 └─ <LanguageProvider>          i18n + localStorage("rans_lang")
                      └─ <App>                  thin composition shell
                           ├─ <OpenGraphMeta>   document title, description, canonical, OG/Twitter tags, robots
                           ├─ <PublicInfoStrip> / <BookingWizard>   when activeView === 'public'
                           ├─ <AdminDashboard>                     lazy-loaded when activeView === 'admin'
                           ├─ <AppFooter>, <GuidelinesModal>, <LocationModal>, WhatsApp FAB
                           └─ useRansApp()        state assembly + I/O/auth orchestration
```

Observability is env-gated: browser Sentry (errors, tracing, session replay) only initialises when
`VITE_SENTRY_DSN` is set; PostHog initialises from `VITE_POSTHOG_KEY`/`VITE_POSTHOG_HOST`;
`src/lib/logger.ts` emits OTLP logs to PostHog. Server-side Sentry comes from `instrument.ts`
(loaded by `npm run dev` / `npm start`), and `server/posthog.ts` enables PostHog events and
exception autocapture when `POSTHOG_PROJECT_TOKEN`/`POSTHOG_HOST` are set. Missing configuration
degrades to no-op (PostHog key throws in dev only).

`App.tsx` is deliberately a shell: it passes `app.*` values into two feature trees and owns no
business logic. `useRansApp.ts` is the root state assembler; runtime concerns are split into
`src/hooks/rans/*` (`usePublicFeed`, `useAdminSync`, `useAdminSessionActions`,
`useConfigActions`, `useBookingActions`, `useEmailActions`, `useActivityLogs`,
`useInitialRansLoad`, `useLocalAutoCompletion`, `useCapacitySummary`, etc.). If you need to know *how* something works,
start at `useRansApp.ts` and follow into the relevant `hooks/rans/*` module or component.

### 4.2 State ownership

[↑ Kembali ke Daftar Isi](#daftar-isi)

`useRansApp` is the single owner of server-facing state:

| State | Type | Notes |
| --- | --- | --- |
| `activeView` | `'public' \| 'admin'` | Derived from `isBunaRoute()` and kept in sync with `popstate` |
| `config` | `SystemConfig` | Persisted to `localStorage` on every change |
| `bookings` | `Booking[]` | Full rows incl. [PII](./GLOSSARY.md#pii-personal-data). Only meaningful with an admin session or in local mode |
| `publicBookings` | `Booking[]` | Sanitised rows used for public capacity math |
| `publicAvailability` | `PublicAvailabilityMap` | Sanitised per-date [slot](./GLOSSARY.md#slot) availability from the public feed (webhook/API when provided), preferred by the wizard for slots/capacity when present |
| `capacityBookings` | `useMemo` | Union of `publicBookings` + `bookings` by `id`; admin rows win |
| `session` | `AdminSession \| null` | Express uses an HttpOnly same-origin cookie and stores nothing in Web Storage; Apps Script persists its token in `localStorage` with an absolute expiry; only the local demo identity uses tab-scoped `sessionStorage`. |
| `dataMode` | `'webhook' \| 'api' \| 'local' \| null` | `null` until the first load resolves |
| `syncError` | `string` | Banner text; cleared on successful writes |
| `lastSyncedAt` | `number \| null` | Shown in the admin header |
| `adminDataReady` | `boolean` | Prevents infinite skeleton states when the backend fails |

Component state stays local: active admin tab, booking search/filter/sort (persisted under
`rans_admin_booking_prefs_v1`), modal open flags, and the shared config draft.

### 4.3 Read lifecycle

[↑ Kembali ke Daftar Isi](#daftar-isi)

On mount, and then on a 60-second interval, on `window.focus`, and on `visibilitychange`:

1. `document.hidden` short-circuits the whole refresh.
2. `loadPublicData()` refreshes public config (and legacy public booking rows).
3. If a stored session exists, `refreshAdminData()` re-fetches admin config + full bookings.

`refreshAdminData` handles three outcomes:

- **success** → merge the full config into `config`, update `bookings`, `lastSyncedAt`,
  `adminDataReady`
- **`'auth-failed'`** (HTTP 401 or `code: "AUTH_REQUIRED"`) → clear session, bookings, and cached
  PII, then show "Sesi admin sudah berakhir"
- **other error** → keep the last good data visible, set `syncError`, still mark data ready

Session restore and login call it with `{ authoritative: true }`: the admin [payload](./GLOSSARY.md#payload) is the full
Settings snapshot and must replace a browser-only config (see §6.3). The periodic/focus refresh
uses the version-gated merge so an out-of-order response cannot roll back a value that was just
saved.

### 4.4 Public surface

[↑ Kembali ke Daftar Isi](#daftar-isi)

`BookingWizard` is a four-step flow with no persistence between reloads:

| Step | Component | Content |
| --- | --- | --- |
| 1 | `steps/StepIdentity` | Name, email, WhatsApp, organisation |
| 2 | `steps/StepDetails` | Purpose, group size, donation notes |
| 3 | `steps/StepSchedule` | Date strip + slot grid + conduct consent |
| 4 | `steps/StepReview` | Summary, edit links back to earlier steps, submit |

Steps 1–3 perform on-the-fly field validation before advancing (blur/change-aware), surfacing errors for required/adaptable fields (name, email format, WhatsApp, organization, donation notes, date, slot, consent) and clearing them when values become valid.

Slot options and daily capacity are computed with the shared slot/capacity engine. The wizard prefers
sanitized per-date `publicAvailability` from the public feed when available, and falls back to
client-side `generateTimeSlots(date, config, capacityBookings)` / `getDailyCapacity(...)` from the
data layer (`src/data/slotEngine.ts`, re-exported via `src/data/mockDatabase.ts`). The backend
re-validates every submission, so a stale client cannot overbook.

On success the wizard renders `WizardSuccess` with the returned booking (ID and confirmation code).
When public self-service is enabled (`approvalWorkflow.publicSelfServiceEnabled`), the wizard also
exposes **Kelola Reservasi** (`ManageBookingModal`) for booking lookup/cancel/reschedule using
booking ID + confirmation code. The public page also shows `PublicInfoStrip`, `AppFooter`, the
guidelines modal, the location modal, and a WhatsApp [FAB](./GLOSSARY.md#fab-floating-action-button) driven by `config.contactPhone`.

### 4.5 Admin surface

[↑ Kembali ke Daftar Isi](#daftar-isi)

`AdminDashboard` is the orchestrator for `/buna/`:

```
AdminDashboard
├─ AdminLoginScreen            when !isAuthenticated (also hosts webhook URL recovery)
└─ AdminHeader                 mode badge, last sync, contact email
   SyncErrorBanner             dismissible sync/auth errors
   KpiCards                    pending, approved, today's visitors, config shortcut
   AdminTabs                   bookings | calendar | emails | logs | access | config | sheets | profile
   <Suspense>                  every tab, GlobalSearchPalette, and CreateBookingModal is React.lazy()
      BookingsTab / CalendarTab / EmailsTab / ActivityLogsTab / AccessTab / ConfigTab / SheetsTab
   GlobalSearchPalette         Ctrl/⌘+K command palette: bookings, navigation, quick actions
   CreateBookingModal          one FAB, available on every tab
   Admin keyboard shortcuts    Ctrl/⌘+K or / F global search, N new booking, R refresh, 1–7 tabs, ? help dialog (Profile tab also available)
```

Only the shell (header, tabs, KPI cards) loads eagerly; each tab and the create-booking modal is
code-split so the initial admin bundle stays small. `AdminDashboard.tsx` therefore holds almost no
tab markup.

Tabs:

- **Bookings** — toolbar (search, status tabs, sort), desktop/tablet-landscape table (`lg+`) and
  mobile/tablet-portrait cards (`<lg`, Hasil Reservasi), **Kapasitas Hari Ini** occupancy summary,
  **Jadwal Terdekat** upcoming approved visits (compact booking cards), and detail/decline/edit/create
  modals. **Tablet vertical orientation (`md:portrait`)**: equal-width/equal-height 2-column pairings —
  **Kapasitas Hari Ini** + **Daftar Reservasi**, then **Hasil Reservasi** + **Jadwal Terdekat**; these
  three cards use constrained-height scrollable panes. Landscape stacks full-width; `xl+` uses 2/3 list
  + sidebar split. Booking detail includes Google Calendar sync status and manual **Resync Kalender**
  (webhook mode).
- **Calendar** — **Bulan/Minggu/Agenda** views backed by `getDailyCapacity` and slot generation.
  Month grid shows occupancy signals; Week view summarizes 7 days with capacity bars and next visit;
  Agenda groups upcoming bookings by date range. **Rincian Harian** shows capacity/status summary,
  confirmed/pending visitor metrics, slot-time breakdown, next approved visit, and historical
  performance for past open days (`x/y`, occupancy %, selesai/disetujui/ditolak/dibatalkan). Admins
  can block/unblock a full date from **Rincian Harian** (explicit blocked dates; recurring closures
  remain read-only context). This is a quick operational shortcut for the selected date; the full explicit blocked-date and date-specific time-slot blocker list is managed in **Konfigurasi Sistem → Ketersediaan → Penutupan & Blokir Tanggal**. Closing a date means it cannot be selected for new reservations; existing bookings are not auto-cancelled and can be reopened later. Day entries are rendered as compact booking cards in **Daftar Reservasi**
  (scrollable on desktop at `lg+`).
- **Emails** — template selector, editor, preview, test send.
- **Logs** (`ActivityLogsTab`) — audit trail with actor/target/outcome filters, date range, search,
  pagination, detail modal, copy-to-clipboard, and CSV export. Gated by `audit.view`.
- **Access** (`AccessTab`) — admin users, roles, and permission assignments: create/suspend/delete
  users, assign roles, create/edit/delete custom roles, and revoke sessions. User rows show uploaded
  avatar (initials fallback). Gated by `users.*`, `roles.*`, and `system.manage_sessions`.
- **Profile** (`ProfileTab`) — current admin edits own display name, username, and avatar; changes update the session snapshot used by navbar/Admin shell.
- **Config** — subtabbed settings with collapsible cards (top card open by default per subtab):
  **Ketersediaan** (interval/jam, hari operasional, waktu blokir + kebijakan override, tanggal
  diblokir), **Alur Reservasi** (alur persetujuan, ubah jadwal, layanan mandiri publik, aturan
  transisi status, auto-approve kondisional, penyelesaian manual/otomatis), **Kuota & Batas**
  (lead time, kuota slot/harian + pengecualian admin, kode reservasi; "Maks. Pengunjung per Hari" dapat dipraisi dari slot tersedia × "Maks. Pengunjung per Slot" dengan mengecualikan break/blocked slot blockers, tetap dapat di-override), **Formulir**
  (kebijakan formulir, tujuan kunjungan), **Notifikasi & Otomasi** (event email
  pengunjung/admin, penerima admin, ambang SLA pending, pengingat, jeda penyelesaian otomatis,
  perilaku terima kasih, sinkronisasi/template kalender), **Konten Publik** (banner, hero,
  pedoman/FAQ/kontak/peta, profil & kontak, pesan sukses, tautan donasi, template WhatsApp), **Keamanan & Tampilan**
  (sesi admin, versi consent, retensi audit, format tanggal/jam).
- **Sheets** — webhook URL, spreadsheet ID, generated Apps Script code, troubleshooting.

Config, Emails, and Sheets **share one draft** (`useConfigDraft`). `hasUnsavedConfigChanges`
compares normalised drafts with `[JSON](./GLOSSARY.md#json).stringify`; saving from any tab persists the entire config.

### 4.6 i18n and UI hooks

[↑ Kembali ke Daftar Isi](#daftar-isi)

- `LanguageContext` resolves `t('a.b.c')` by path against `translations.id` / `translations.en`,
  interpolates `{vars}`, sets `<html lang>`, and persists the choice to `localStorage`.
- `useAnimatedDialog` keeps a dialog mounted for its 150 ms exit animation, respects
  `prefers-reduced-motion`, and supports parent-controlled mounting.
- `useDialogA11y` handles focus trapping/restoration and Escape handling.
- Design tokens, base layer, and typeset rules live in `src/index.css`; see `docs/DESIGN.md` for the
  rules, not the values.

### 4.7 Keyboard shortcuts and accessibility

[↑ Kembali ke Daftar Isi](#daftar-isi)

**Admin shortcuts** are implemented in `src/components/admin/hooks/useAdminKeyboardShortcuts.ts` and surfaced in the dashboard/help dialog.

| Shortcut | Action | Guardrails |
| --- | --- | --- |
| `Ctrl/⌘ + K` | Toggle global search/command palette | Prevents default; works outside typing targets. |
| `/` or `F` | Open global search | Ignored in typing targets/contenteditable. |
| `N` | Create booking | Owner-only action. |
| `R` | Refresh data | Ignored in typing targets. |
| `1`–`7` | Switch admin tab | Deterministic tab order in `AdminTabs`/shortcut map. |
| `?` | Toggle shortcut help | Ignored in typing targets. |
| `Esc` | Close help/dialog/palette | Dialog/palette handlers restore focus where applicable. |

**Global search** (`src/components/admin/search/*`) indexes bookings, admin navigation/config sections, and quick actions. It supports bilingual keywords (ID/EN) and advanced booking filters: `status:`, `name:`/`nama:`, `email:`/`mail:`, `wa:`/`whatsapp:`/`phone:`/`telepon:`, `id:`/`booking:`.

**Accessibility implementation notes:**

- Dialogs/modals use `useDialogA11y` for focus trap, Escape handling, scroll lock, and focus restoration.
- Common controls expose `aria-keyshortcuts` and accessible labels/titles where applicable.
- Status is communicated with text + color; reduced motion is respected by authored animations.
- See [`DESIGN.md` §8](./DESIGN.md#8-technical-appendix-design-system-reference) for the canonical UI/a11y rules and known gaps.

---

## 5. Domain model and invariants

[↑ Kembali ke Daftar Isi](#daftar-isi)

### 5.1 Core types (`src/types/booking.ts`)

[↑ Kembali ke Daftar Isi](#daftar-isi)

`Booking` stores the canonical visit record:

```ts
{ id, createdAt, visitorName, email, whatsapp, organization?,
  visitDate /* YYYY-MM-DD */, timeSlotStart /* HH:mm */, timeSlotEnd,
  visitorCount, purpose, donationNotes, status, adminNotes?,
  reminderSent, thankYouSent, confirmationCode, consentVersion?,
  calendarEventId?, calendarSyncedAt?, calendarId?,
  actualVisitorCount?, attendanceStatus?, attendedAt?, attendanceNotes? }
```

`SystemConfig` is the full rule set: identity/contact, slot interval, operating hours, break
window, operating days (0 = Sunday), approval mode (`manual` | `auto_confirm`), completion mode
(`manual` | `automatic`, default `automatic`), per-slot and per-day visitor caps, configurable
`capacityThresholds` (moderate/nearly full/full percentages), [lead time](./GLOSSARY.md#lead-time), max
booking advance days, webhook + sheet IDs, blocked dates, visit purposes, operation/visitor/approval
policies, schedule edit flags (`allowPendingScheduleEdit`, `allowApprovedScheduleEdit`), and email
templates, plus configurable domains for:
- `notificationSettings` (visitor/admin event toggles, admin recipients; legacy notification flags kept in sync),
- `calendarSettings` (backend calendar event enable/templates/location/reminder, including `calendarId` for GAS calendar target),
- `automationSettings` (auto-complete grace, reminder/thank-you enablement and outcome rules),
- `publicContent` (banner/success/links and managed public text fields),
- `securitySettings` (admin session timeout for new sessions where supported, consent version).
- `approvalWorkflow` also includes public self-service policy: `publicSelfServiceEnabled`, `publicCancelEnabled`, `publicRescheduleEnabled` (public config exposes only these flags).

Status values: `pending`, `approved`, `declined`, `completed`, `cancelled`, `no_show`.
`isActiveBookingStatus` (`pending`/`approved`) remains the core active-status helper used by
validation/conflict checks. Slot/day occupancy counting is date-aware and consistent between
`generateTimeSlots` and `getDailyCapacity`: past days count `approved` + `completed`, today counts
`approved` + `pending` + `completed`, and future days count `approved` + `pending`
(`declined`/`cancelled`/`no_show` excluded). Past dates keep `status: 'past'` for muted calendar
rendering while their totals reflect historical performance.

Attendance fields (`actualVisitorCount`, `attendanceStatus`, `attendedAt`, `attendanceNotes`) are
persisted in the booking model and GAS row mapping for future operational use; the current admin UI
does not yet provide a dedicated attendance recording workflow.

### 5.2 Defaults and normalisation

[↑ Kembali ke Daftar Isi](#daftar-isi)

`DEFAULT_CONFIG` is defined in `src/data/defaultConfig.ts` and re-exported via the
`src/data/mockDatabase.ts` barrel (alongside other split data modules). It is the single default
source used by the client, by the local Express server, and injected into the Apps Script build, so
defaults cannot drift between deployments. The data layer is now split into focused modules under
`src/data/` (`slotEngine`, `bookingStatus`, `operatingDays`, `visitPurposes`, `emailTemplates`,
`operationPolicies`, `timeSlotBlockers`, etc.) and `src/i18n/` (`id`, `en`, `translations`).

Normalisation is defensive because data can come from `localStorage`, Sheets, or an older
deployment:

- `normalizeConfig` fills missing keys, coerces `operatingDays` (strings from Sheets), validates
  `dateFormat`, and deep-merges email templates.
- `normalizeBooking` supplies fallbacks for every field and extracts `HH:mm` from legacy Sheets
  date strings (`normalizeTimeValue`).
- `normalizeOperatingDays` de-duplicates and sorts 0–6; `includes(2)` never matches `"2"`, which
  would otherwise mark every date closed.

### 5.3 Date contract

[↑ Kembali ke Daftar Isi](#daftar-isi)

Calendar dates are **local** `YYYY-MM-DD` strings. `src/utils/date.ts` is the only place allowed to
produce them (`todayString`, `toLocalDateString`, `addDays`, `parseDateString`). Never use
`toISOString().split('T')[0]`: in UTC+7 it returns the previous day between 00:00 and 06:59.
`dateFormat`, `timeFormat`, and `timezone` are display/export-only; stored dates stay ISO `YYYY-MM-DD` and times stay `HH:mm`. Default timezone is `WIB` (GMT+7).

### 5.4 Slot and capacity engine

[↑ Kembali ke Daftar Isi](#daftar-isi)

`generateTimeSlots(date, config, bookings, now, options?)` walks operating hours in
`slotIntervalMinutes` steps while `current + interval <= end`. For each slot:

```
remaining = maxVisitorsPerSlot − Σ visitorCount of date-aware counted bookings at that start
```

Counted bookings match `getDailyCapacity`: past = `approved`+`completed`, today =
`approved`+`pending`+`completed`, future = `approved`+`pending`. Slot start matching normalizes
`HH:mm` values (minutes-based comparison) to tolerate formatting differences.

A slot is unavailable when, in priority order (each rule applies only when its corresponding master toggle is enabled; `timeSlotBlockersEnabled`, `blockedDatesEnabled`, `recurringBlockedDatesEnabled`, `specialEventDaysEnabled` all default to `true`):

1. the date is unavailable globally — past, closed weekday, blocked date (`blockedDatesEnabled`), recurring blocked date (`recurringBlockedDatesEnabled`), or a `full_day` **special event day** selected with a non-matching purpose (`specialEventDaysEnabled`)
2. the slot overlaps a reserved special-event window (for `time_window` events, normal purposes cannot book inside the event start-end window; when `specialEventDaysEnabled`)
3. the slot overlaps the break/blocker window (`timeSlotBlockers` when `timeSlotBlockersEnabled`; date-specific blockers when `blockedDatesEnabled`; event-purpose/full-day event windows skip regular blockers)
4. it starts sooner than `leadTimeHours` from now
5. the day's counted visitors already meet `maxVisitorsPerDay` (or event `maxVisitorsTotal` when event overrides apply)
6. `remaining <= 0`

#### 5.4.1 Special Event Days (Hari Acara Khusus)

[↑ Kembali ke Daftar Isi](#daftar-isi)

`SystemConfig.specialEventDays[]` defines special dates with a linked `purposeId`. When `specialEventDaysEnabled` is `false`, all special event rules are ignored. Each event has `coverage`:

- `full_day` (default/backward compatible): the whole date is reserved for the event purpose. Normal purposes are unavailable all day; the wizard locks purpose to the event.
- `time_window`: only `startTime-endTime` is reserved for the event purpose. Normal purposes can book slots outside that window; the event purpose can book only inside the window. The wizard shows the event banner but does not lock normal-purpose selection outside the event window.

Availability is **purpose-aware**: `getGlobalAvailability/getDailyCapacity/generateTimeSlots` accept a purpose. Validation (TS and GAS) rejects mismatched purpose/window combinations for event days. Public wizard flow remains **Identitas → Jadwal & Slot → Rencana Kunjungan → Tinjau**.

```mermaid
flowchart TD
  S[Evaluate slot candidate] --> D{Date available globally?}
  D -- No --> U1[Unavailable: past/closed/blocked]
  D -- Yes --> B{Overlaps break/blocker?}
  B -- Yes --> U2[Unavailable: break/blocker]
  B -- No --> L{Before lead time?}
  L -- Yes --> U3[Unavailable: lead time]
  L -- No --> C{Day capacity full?}
  C -- Yes --> U4[Unavailable: daily capacity]
  C -- No --> R{remaining <= 0?}
  R -- Yes --> U5[Unavailable: slot full]
  R -- No --> A[Available]
```

Each option carries `isAvailable` and the human-readable `reason` shown in the UI.

`getDailyCapacity` produces the calendar/day state: `past`, `closed`, `full`, `moderate`, or
`available`. Occupancy thresholds are configurable via `config.capacityThresholds` (defaults
60/80/100%). It also returns `confirmedVisitors` and `pendingVisitors` for richer day summaries.
For past dates it counts recorded visits as `approved` + `completed` (today includes `completed`)
so historical occupancy/performance can be shown while the status remains `past` (muted).

The algorithm lives in two implementations: one shared TypeScript module used by both the UI and the
local Express API, and one JavaScript port inside Apps Script.

| Layer | File(s) | Purpose |
| --- | --- | --- |
| UI / shared TS | `src/data/slotEngine.ts` (re-exported via `src/data/mockDatabase.ts`) | Render slots/capacity, disable impossible choices, calendar performance |
| Express | `server/routes/*` + `server/validation.ts` importing from `src/data/mockDatabase.js` | Validate API submissions and serve slot/capacity summaries |
| Apps Script | `src/utils/gas/*.gs` → `generateSlotsForDate_` | Authoritative check before writing |

Client-side availability is a UX optimisation, not a security boundary.

### 5.5 Booking identity

[↑ Kembali ke Daftar Isi](#daftar-isi)

- **ID** — `<prefix>-<YYYYMM>-<3 digits>`, e.g. `RANS-202611-482`. Prefix comes from
  `config.bookingCodePrefix`; collisions are retried against existing rows. Local fallbacks append
  a timestamp suffix.
- **Confirmation code** — `<prefix>-<5 digits>`, e.g. `KNF-48213`. Prefix comes from
  `config.confirmationCodePrefix` (default `KNF`), generated by whichever backend creates the booking.
- **Retries** — in webhook mode the client sends a proposed booking (`buildLocalBooking`) including
  its ID. `handleCreateBooking_` treats a repeat with the same ID **and** the same email as an
  [idempotent](./GLOSSARY.md#idempotency--idempotent) retry; a different email gets a fresh ID so one visitor can never learn another's
  confirmation code.

---

## 6. Data access, persistence, and conflicts

[↑ Kembali ke Daftar Isi](#daftar-isi)

### 6.1 Transport (`src/utils/apiClient.ts`)

[↑ Kembali ke Daftar Isi](#daftar-isi)

- `fetchJson(url, init, timeoutMs = 12000)` wraps `fetch` with an `AbortController`, parses text
  first, and converts non-JSON bodies into a friendly `INVALID_RESPONSE` error — the usual symptom
  of a Google login HTML page instead of a deployed web app.
- `callWebhook(url, payload, timeoutMs = 25000)` POSTs with
  `Content-Type: text/plain;charset=utf-8`. This is intentional: Apps Script cannot answer [CORS](./GLOSSARY.md#cors)
  preflight, so a "simple" request avoids the `OPTIONS` round trip.
- `ApiError` carries `code` and `status`; `isAuthError` treats `AUTH_REQUIRED` or HTTP 401 as an
  expired session.
- Browser Express API calls use the same-origin HttpOnly session cookie automatically. The bearer token is not exposed to frontend JavaScript; explicit Authorization headers remain supported for trusted non-browser clients.

### 6.2 Local storage keys

[↑ Kembali ke Daftar Isi](#daftar-isi)

| Key | Store | Contents | Lifetime |
| --- | --- | --- | --- |
| `rans_system_config` | `localStorage` | Full `SystemConfig` | Until cleared |
| `rans_bookings_db` | `localStorage` | Full booking rows (PII) | Browser-local demo mode only; removed for API/webhook modes |
| `rans_admin_session` | `sessionStorage` | Local demo identity only; no remote bearer token | Tab session |
| `rans-data-mode` | `localStorage` | Active data mode marker used to gate local-only booking persistence | Until mode changes |
| `rans_admin_booking_prefs_v1` | `localStorage` | Search, status filter, sort | Until cleared |
| `rans_lang` | `localStorage` | `'id'` \| `'en'` | Until cleared |

The bookings cache is deliberately conditional. Only explicit browser-local demo mode writes booking PII to disk. API/webhook modes remove the cache and keep remote bookings in application memory; remote session tokens are never written to Web Storage.

### 6.3 Config conflict resolution

[↑ Kembali ke Daftar Isi](#daftar-isi)

`updatedAt` is a **server version**, not a local edit clock: it is written only by
`saveSystemConfig_` (Apps Script) / `PUT /api/config` (Express), and identifies the stored
`Settings` row. The browser must never stamp it locally — doing so used to make a fresh browser
ignore every saved setting.

`mergeRemoteConfig(previous, remote, { authoritative? })`:

1. Ignores a payload that is not an object.
2. Applies an **equal** `updatedAt` as well as a newer one. The public `GET` and
   `get_admin_data` report the same version, but only the admin payload carries
   `emailTemplates` and the deployment keys; treating "equal" as stale silently reverted email
   templates to their defaults on any new device.
3. Skips a payload only when it is strictly **older** than the local version (out-of-order
   response from a background refresh).
4. With `authoritative: true` (login, session restore, explicit "Segarkan"), the server snapshot
   always wins, healing `localStorage` rows that older builds stamped with a future timestamp.
5. Preserves `googleSheetWebhookUrl`, `googleSheetId`, and `emailTemplates` whenever the incoming
   payload omits them, so the 60-second public refresh cannot wipe values it never receives.

```mermaid
flowchart TD
  A[Incoming remote config] --> B{Valid object?}
  B -- No --> X[Ignore]
  B -- Yes --> C{authoritative?}
  C -- Yes --> M[Apply server snapshot<br/>Heal stale local cache]
  C -- No --> D{remote.updatedAt < local.updatedAt?}
  D -- Yes --> X
  D -- No (equal or newer) --> M
  M --> P[Preserve omitted webhook/sheet/template fields<br/>if payload does not carry them]
  P --> Z[Adopt merged config]
```

Unsaved admin edits are protected by `useConfigDraft` (it only adopts an incoming config when the
draft is clean), not by dropping the server payload.

### 6.4 PII boundary

[↑ Kembali ke Daftar Isi](#daftar-isi)

| Surface | Exposed fields |
| --- | --- |
| `GET` webhook (`doGet`) | Sanitized config (no `googleSheetId`, `googleSheetWebhookUrl`, `emailTemplates`, `notificationSettings`, `automationSettings`; `securitySettings.consentVersion` only; `calendarSettings` without `calendarId`; `approvalWorkflow` public self-service flags only) plus slot availability |
| `GET /api/public/bookings` | `id`, `visitDate`, `timeSlotStart`, `timeSlotEnd`, `visitorCount`, `status` |
| Public self-service lookup | [Booking ID](./GLOSSARY.md#booking-id) + confirmation code required; returns sanitized booking fields and permissions only |
| Admin webhook (`get_admin_data`) | Full rows, session required |
| `GET /api/bookings` (Express) | Full rows, `requireAuth` |

The public booking list exists for capacity math only; names, emails, WhatsApp numbers, and notes
are never returned unauthenticated. Full booking rows are not written to browser Web Storage in API/webhook modes; only explicit browser-local demo mode persists its local booking data.

---

## 7. Google Apps Script backend (default production)

[↑ Kembali ke Daftar Isi](#daftar-isi)

### 7.1 Source pipeline

[↑ Kembali ke Daftar Isi](#daftar-isi)

```
src/utils/gas/*.gs                     canonical source modules, %%PLACEHOLDER%% tokens
        │
        ├─ browser: appsScriptTemplate.ts          Vite glob `?raw` (concatenated in filename order)
        ├─ node:    appsScriptTemplate.server.ts   loads modules via gasTemplateNode.ts
        │
        └─ src/utils/appsScriptRenderer.ts
                ├─ %%SPREADSHEET_ID_JSON%%
                ├─ %%ADMIN_EMAIL_JSON%%
                └─ %%DEFAULT_CONFIG_JSON%%  (from data layer DEFAULT_CONFIG)
                        │
                        ├─ scripts/build-apps-script.ts  concatenates + renders
                        ├─ google-apps-script/Code.gs    generated, committed, pasted by hand
                        ├─ Sheets tab code block (browser)
                        └─ GET /api/apps-script/code (Express)
```

`google-apps-script/Code.gs` is **generated output**. Never edit it by hand; edit the GAS modules
and run `npm run build:gas`.

The renderer is dependency-free so all consumers (Vite bundle, Express, build script) produce
byte-identical rendered code.

### 7.2 HTTP surface

[↑ Kembali ke Daftar Isi](#daftar-isi)

**`doGet`** — public read, returns:

```json
{ "success": true, "version": "2.3.0", "config": { ... }, "availability": { "YYYY-MM-DD": [ ... ] } }
```

(`version` reflects the deployed generated script; current generated `APP_VERSION` is `2.3.0`.)

`getPublicConfig_()` returns a sanitized public config: it omits `googleSheetId`, `googleSheetWebhookUrl`, `emailTemplates`, `notificationSettings`, and `automationSettings`; exposes only `securitySettings.consentVersion`; exposes `calendarSettings` without `calendarId`; and exposes only public self-service flags in `approvalWorkflow` (`publicSelfServiceEnabled`, `publicCancelEnabled`, `publicRescheduleEnabled`).

`getPublicAvailability_` precomputes 60 days of slot-level availability with only
`start`, `end`, `remainingCapacity`, `isAvailable`, `reason` — no booking IDs or PII.

**`doPost`** — JSON body with an `action`, serialised behind `LockService.getScriptLock()`
(15 s wait) so concurrent submissions cannot interleave sheet writes.

| Action | Auth | Handler | Effect |
| --- | --- | --- | --- |
| `ping_test` | none | `handlePing_` | Connectivity + spreadsheet name + version |
| `admin_login` | admin key | `handleAdminLogin_` | Session token, lockout counter |
| `admin_logout` | token (if present) | `handleAdminLogout_` | Remove cached session |
| `get_admin_data` | session | `handleGetAdminData_` | Config + bookings (bookings require `bookings.view` or `calendar.view`) |
| `get_logs` | session | `handleGetLogs_` | Newest-first audit rows with filters/pagination (`limit`, `offset`, `actionFilter`, `actor`, `search`, `from`, `to`) |
| `get_booking_status_history` | session (`bookings.view`) | `handleGetBookingStatusHistory_` | Per-booking status progress timeline from ActivityLogs (create + status changes, actor/how/source metadata) |
| `save_config` | session (owner) | `handleSaveConfig_` | Persist to Settings, verify read-back, return the stored config |
| `create_booking` | none | `handleCreateBooking_` | Validate, append row, notify |
| `admin_create_booking` | session (owner) | `handleAdminCreateBooking_` | Admin-created booking with admin validation/context |
| `update_status` | session (owner) | `handleUpdateStatus_` | Update status/notes, trigger side effects |
| `update_booking_schedule` | session (owner) | `handleUpdateBookingSchedule_` | Reschedule pending/approved booking (approved requires `allowApprovedScheduleEdit`), validate slot/capacity, notify, calendar sync; returns `unchanged:true` with no write/email/log when date/start/end are identical |
| `send_test_email` | session + `emails.send_test` | `handleSendTestEmail_` | Send admin-authored test email to contact and optional additional recipients |
| `test_calendar_connection` | session | `handleTestCalendarConnection_` | Test configured/default Google Calendar connectivity |
| `sync_booking_calendar` | session (owner) | `handleSyncBookingCalendar_` | Manual booking calendar lifecycle sync/resync |
| `lookup_public_booking` | none (booking ID + confirmation code) | `handleLookupPublicBooking_` | Public self-service lookup; returns sanitized booking + permissions |
| `public_cancel_booking` | none (booking ID + confirmation code) | `handlePublicCancelBooking_` | Public self-service cancel (policy-gated), cancellation email when enabled, calendar sync/log |
| `public_reschedule_booking` | none (booking ID + confirmation code) | `handlePublicRescheduleBooking_` | Public self-service reschedule (policy-gated), validate public slot/capacity, notify/calendar sync/log |

Validation for `create_booking` (`buildValidatedBooking_`) mirrors the client: name 3–120, email
format, WhatsApp 9–15 digits, `YYYY-MM-DD` date that round-trips, `HH:mm` slots, group size within
per-slot cap, selected slot available with enough remaining capacity, and the day's remaining
quota not exceeded. Unknown purposes fall back to `other`; notes are trimmed to 1000 chars.

### 7.3 Auth, sessions, and RBAC

[↑ Kembali ke Daftar Isi](#daftar-isi)

- **Primary auth**: Google Sign-In. `admin_google_login` verifies Google ID token (`aud`, `iss`, `exp`, `email_verified`, `sub`) via Google tokeninfo and maps email/subject to an active `AdminUsers` record.
- **Bootstrap Super Admin**: `BOOTSTRAP_SUPERADMIN_EMAIL` (default `ransbookingsystem@gmail.com`) is provisioned idempotently. No email-claim; verified Google token must match. Last active Super Admin cannot be demoted/suspended/deleted (system guard). For handover, set the new controlled email before first sign-in.
- **RBAC**: Roles and permissions live in `Roles`/`RolePermissions`; users live in `AdminUsers`. Every protected handler checks session + required permission (`requirePermission_`). Frontend checks are presentation-only.
- **Sessions**: Express browser sessions use a same-origin `HttpOnly`, `SameSite=Lax` cookie (`Secure` in production) backed by an in-memory session map; a server restart invalidates Express sessions. Apps Script hashes token values with SHA-256 for CacheService keys and the `AdminSessions` registry; the sheet never stores raw bearer tokens in the current version. The first migration hashes previous registry values and revokes all pre-migration sessions once. Apps Script sessions are rehydrated from the digest-only registry on cache miss/eviction. Session TTL follows `securitySettings.sessionTimeoutHours` (1–72 h, 12 h fallback). It is an absolute cap from login, not an idle timeout.
- **Legacy key bridge**: `admin_login` with `ADMIN_KEY`/`ADMIN_VIEWER_KEY` is disabled by default. Missing `LEGACY_KEY_AUTH_ENABLED` fails closed in Apps Script; Express requires non-production mode, an explicit non-empty `ADMIN_KEY`, and `RANS_DEV_AUTH=true`.
- **Audit attribution**: `setAuditRequestContext_` resolves the request actor once per `doPost`; `appendLog_` records actor identity, target, previous/new values, request ID, outcome. IP/User-Agent are unavailable in GAS webhook mode.
- **[Lockout](./GLOSSARY.md#lockout)**: legacy key login keeps global brute-force lockout (5 failures / 15 min). Google Sign-In failures are logged as audit events; token verification rejects invalid audience/issuer/expiry.

### 7.4 Sheets schema

[↑ Kembali ke Daftar Isi](#daftar-isi)

`initialSetup` creates, and the handlers use:

| Sheet | Contents |
| --- | --- |
| `Bookings` | Booking records: ID, timestamp, identity/contact, visit date/start/end, count, purpose, notes, status, admin notes, confirmation code, reminder/thank-you flags, consent version, and calendar sync fields. |
| `Settings` | Key/value rows; full config JSON lives under `SYSTEM_CONFIG`. |
| `ActivityLogs` | Append-only audit trail. Historical columns preserved; RBAC audit columns appended: actor user/subject/email/display/username/role, target type/id, previous/new value, request ID, outcome, IP address, user agent. |
| `ErrorLogs` | Severity/action/booking/message/stack for failed or partial operations. |
| `AdminUsers` | Provisioned admin accounts mapped to verified Google identity (`googleSubjectId`, email, display name, username, role, status, audit timestamps, last login). No passwords. |
| `Roles` | Role definitions (id, name, description, system/protected flags, audit timestamps). |
| `RolePermissions` | Role-permission assignments (`roleId`, `permissionId`). |
| `AdminSessions` | Digest-only session registry for revocation/audit (SHA-256 token digest, user, role, issued/expires/revoked timestamps). |

`getOrCreateSheet_` appends headers added by newer releases (e.g. the consent column) to existing
sheets without reordering or rewriting data rows. `rowToBooking_` still tolerates short rows, so a
spreadsheet created by an older script keeps working before its header is extended.

`getSystemConfig_` reads `SYSTEM_CONFIG` from `Settings`, falls back to `DEFAULT_CONFIG`, and
normalises operating days, date format, and booking-code prefix. When the row has no usable
`updatedAt` inside its JSON, it falls back to the `Last Updated` cell so clients can still order
versions.

`saveSystemConfig_` merges the payload over `DEFAULT_CONFIG`, normalises, and stamps a fresh
`updatedAt`, then writes the JSON to column B of the `SYSTEM_CONFIG` row (creating the row if it is
missing). Guard rails:

- the serialised config is rejected above 49,000 characters because one Sheets cell holds at most
  50,000 — the error names the limit and the template HTML as the usual cause;
- `handleSaveConfig_` reads the row back and only returns `success: true` when the stored
  `updatedAt`/templates match what it wrote. A failed write or mismatched read-back produces a
  specific error (and an `ErrorLogs` entry) instead of a false "saved" state.

### 7.5 Side effects

[↑ Kembali ke Daftar Isi](#daftar-isi)

Email and calendar work is best-effort and never blocks the write:

- **New booking** — `pendingRegistration` (pending) or `approvalNotification` (auto-confirmed)
  when the corresponding visitor event is enabled; admin new-booking notification to configured
  recipients when enabled; calendar event if already approved and calendar integration is enabled.
- **Status → approved** — approval email (if enabled) + calendar event (if enabled).
- **Status → completed** (manual/early admin action or auto-completion) — thank-you/follow-up email
  (`thankYouNote`) only when the booking has not already sent thank-you and automation/notification
  policy allows for the outcome/status (`shouldSendThankYou_` / thank-you disabled statuses); `thankYouSent`
  is set when sent. The log actor is the signed-in admin for manual status changes, or `Automation` for auto-complete/catch-up jobs (see [Email: Terima kasih](./EMAIL.md#8-terima-kasih-post-visit), [FAQ](./FAQ.md#2-for-adminsoperators)).
- **Automatic completion** (`completionMode: "automatic"`, triggered by daily automation and on
  `get_admin_data`) — only `approved` bookings whose visit end time plus
  `automationSettings.autoCompleteGraceHours` (fallback: legacy `thankYouDelayHours`) has passed become
  `completed`.
- **Status → declined** — rejection email (if enabled), including `adminNotes` when required/configured.
- **Status → no_show** — no status notification email; calendar lifecycle sync still runs.
- **Status → cancelled** — admin-initiated cancellation sends no status notification email; guest self-service cancellation (`public_cancel_booking`) sends the `cancellation` template when the visitor cancellation event is enabled. Calendar lifecycle sync still runs in both cases.
- **Schedule change** — schedule-change email (if enabled) + calendar lifecycle sync/upsert.
- **Undo (`skipNotification=true`)** — admin undo actions can pass `skipNotification` to status/schedule
  update handlers; notification emails for that update are skipped, but calendar lifecycle sync still runs.
  The client also restores the booking's previous `adminNotes` when undoing status/schedule actions.

```mermaid
flowchart TD
  E[Booking write event] --> T{Type}
  T -->|Create| C[Pending/Approval email by mode<br/>Admin new-booking notify<br/>Calendar if approved]
  T -->|Status change| S{Status}
  S -->|approved| SA[Approval email + calendar upsert]
  S -->|completed| SC[Thank-you if eligible + flag]
  S -->|declined| SD[Rejection email + calendar remove]
  S -->|no_show| SN[No status email + calendar sync/remove]
  S -->|cancelled admin| SX[No status email + calendar sync/remove]
  S -->|cancelled guest self-service| SG[Cancellation email + calendar sync/remove]
  T -->|Schedule change| R[Schedule-change email + calendar upsert]
  T -->|Undo skipNotification| U[Skip notification emails<br/>Still run calendar sync]
```

Daily automations may also send pending-SLA admin reminders (if configured/enabled) and respect
reminder/thank-you event and automation toggles. Notification/calendar behavior in local/API/browser
modes is limited compared to the Apps Script webhook deployment.

Notification work sits inside a `try/catch` that writes an `ErrorLogs` row on failure, so a Gmail
quota error cannot lose a booking.

### 7.6 Scheduled jobs and maintenance

[↑ Kembali ke Daftar Isi](#daftar-isi)

- `setupDailyTrigger` (name kept for compatibility) installs an **hourly** time trigger for
  `runDailyAutomations`. The hourly cadence makes reminder timing reliable (the old daily 08:00
  trigger could miss reminder windows). The automation is idempotent: `reminderSent`/`thankYouSent`
  flags prevent duplicate sends, daily digest uses a ScriptProperties day guard, and pending SLA
  reminders use a per-booking ScriptProperties guard.
- `runDailyAutomations` (in automatic completion mode) auto-completes expired approved bookings after
  the grace period, sends visit reminders inside `reminderLeadHours`, performs thank-you catch-up for
  completed bookings that were not emailed yet, sends pending-SLA admin reminders when configured, and
  optionally sends a daily admin digest. `reminderLeadHours` and `autoCompleteGraceHours` support
  15-minute increments (quarter-hour normalization in frontend and GAS). Reminder/thank-you catch-up
  failures are logged to `ErrorLogs` via `appendErrorLog_`.
- When `notificationSettings.adminEvents.dailyDigest` is enabled, the automation sends one summary
  email (today's visits + pending requests) to the configured admin recipients. It is off by
  default, so upgrading installations do not receive extra mail.
- When `securitySettings.auditRetentionDays > 0`, the same automation prunes `ActivityLogs` and
  `ErrorLogs` rows older than the window and writes an `AUDIT_PRUNE` entry. `0` keeps logs forever.
- `handleGetAdminData_` also runs auto-completion so the admin dashboard reflects completed visits
  within its refresh cycle instead of waiting for the trigger.
- `initialSetup` bootstraps sheets, default config, the admin key, and the hourly automation trigger.
- `rotateAdminKey` regenerates the key, emails it to the configured contact, and logs the rotation.
- `testRun` is the manual smoke test for the deployment.

**Deployment caveat:** deployment is manual — paste `Code.gs` into the editor and publish a new
version. An existing `/exec` URL keeps serving its pinned version until you do, even after the code
is saved. Symptom: the frontend reports "action tidak dikenal" for newer actions such as
`save_config`.

---

## 8. Express backend (local development and self-hosting)

[↑ Kembali ke Daftar Isi](#daftar-isi)

`server.ts` is a thin Express 5 entrypoint on `PORT` (default 3000). In development it mounts Vite
as middleware (HMR); in production it serves `dist/` with an [SPA](./GLOSSARY.md#spa-single-page-app) [fallback](./GLOSSARY.md#fallback) via Express 5's named wildcard (`/{*splat}`). The implementation is
split into `server/state.ts` (in-memory config/bookings/sessions/logs), `server/auth.ts`,
`server/validation.ts`, and `server/routes/*` (public, admin auth, admin bookings, admin config).
Semua state in-memory dan mulai **kosong** saat boot (`bookings=[]`, `activityLogs=[]`, config default; tanpa seed, tanpa mirror Sheet). Restart menghapusnya. The built VitePress docs in `public/docs` are mounted at `/docs` with
`express.static(..., { extensions: ['html'] })`, so `/docs` redirects to `/docs/`.

Observability is optional and env-gated: `instrument.ts` preloads Node Sentry (`npm run dev/start` uses `--import ./instrument.ts`), `server/posthog.ts` wires PostHog events/exception capture, and `server.ts` registers PostHog's Express error handler when configured. `GET /debug-sentry` exists for diagnostics and returns 404 in production unless `SENTRY_DEBUG_ROUTE=true`.

| Route | Auth | Notes |
| --- | --- | --- |
| `GET /api/health` | — | Mode probe used only when no webhook is configured |
| `GET /api/config` | — | Public/local config |
| `GET /api/public/bookings` | — | Sanitised capacity rows |
| `GET /api/slots?date=` | — | Slots + daily capacity (shared slot engine) |
| `GET /api/calendar-summary?year&month` | — | Per-day capacity map |
| `POST /api/bookings` | — | Public booking submission |
| `POST /api/admin/google-login` | Google credential | Verify Google ID token, create RBAC session |
| `GET /api/admin/me` | HttpOnly cookie (browser) / bearer (trusted client) | Current user + permissions |
| `POST /api/admin/login` | key (legacy bridge) | Requires explicit development configuration; never allowed in production |
| `POST /api/admin/logout` | HttpOnly cookie (browser) / bearer (trusted client) | Revoke session and clear cookie |
| `GET /api/admin/users` / `POST` / `PATCH /:id` / `DELETE /:id` | HttpOnly cookie (browser) / bearer + `users.*` (trusted client) | Admin user management |
| `POST /api/admin/users/:id/revoke-sessions` | HttpOnly cookie (browser) / bearer + `system.manage_sessions` | Revoke user sessions |
| `GET /api/admin/sessions` | HttpOnly cookie (browser) / bearer + `system.manage_sessions` | List active sessions (optional `?userId=`) |
| `GET /api/admin/roles` / `POST` / `PATCH /:id` / `DELETE /:id` | HttpOnly cookie (browser) / bearer + `roles.*` (trusted client) | Role management |
| `GET /api/bookings` | HttpOnly cookie (browser) / bearer + `bookings.view` | Full bookings |
| `POST /api/admin/bookings` | HttpOnly cookie (browser) / bearer + `bookings.create` | Manual admin booking |
| `GET /api/bookings/:id/status-history` | HttpOnly cookie (browser) / bearer + `bookings.view` | Per-booking status progress timeline from ActivityLogs |
| `PATCH /api/bookings/:id/status` | HttpOnly cookie (browser) / bearer + status permission | Status/admin notes |
| `PATCH /api/bookings/:id/schedule` | HttpOnly cookie (browser) / bearer + `bookings.reschedule` | Reschedule booking |
| `PUT /api/config` | HttpOnly cookie (browser) / bearer + `config.edit` | Save config |
| `GET /api/logs` | HttpOnly cookie (browser) / bearer + `audit.view` | Audit logs |
| `GET /api/apps-script/code` | HttpOnly cookie (browser) / bearer + `system.view` | Rendered `Code.gs` |
| `POST /api/sheets/test-webhook` | HttpOnly cookie (browser) / bearer + `config.manage_integrations` | Webhook ping proxy |

Hardening in place: `express.json({ limit: '2mb' })`, security response headers, Google-login rate limits by IP and verified email, and per-IP legacy lockout. There is no built-in `ADMIN_KEY`; the legacy bridge is enabled only outside production when a non-empty key and `RANS_DEV_AUTH=true` are explicitly configured. Browser sessions use HttpOnly cookies with same-origin checks on unsafe requests. New session lifetimes follow `securitySettings.sessionTimeoutHours`.

**Not for production data:** restarting the process erases bookings and config, and sessions live
in a `Map`. Google Sheets is the durable store; the Express mode exists for development and for
deployments that genuinely want an ephemeral demo.

---

## 9. Security model

[↑ Kembali ke Daftar Isi](#daftar-isi)

Trust boundaries:

```
untrusted browser ──► public: doGet, create_booking, public self-service lookup/cancel/reschedule
admin browser ──────► Google ID credential -> admin_google_login -> HttpOnly Express cookie / in-memory Apps Script token
                      server-side session + permission checks on every protected action/route
                      RBAC: users/roles/permissions managed by Super Admin
Apps Script ────────► Google Sheets / Gmail / Calendar (script authorization)
```

What is protected:

- Public endpoints can create bookings and perform explicit self-service actions (booking ID + confirmation code), but cannot read admin PII/config internals. The public feed exposes occupancy only — booking IDs are not published.
- Self-service confirmation codes are 8-character high-entropy codes generated from a CSPRNG (`crypto.randomBytes` in Express, `Utilities.getUuid` in GAS); legacy 5-digit codes still validate for existing bookings.
- Public form submissions carry a honeypot field and a minimum fill-time heuristic, and are rejected when they look automated. This is defence-in-depth on top of validation and rate limits.
- Visitor free-text (name, organization, notes) is stripped of control characters and angle brackets before storage, email rendering, and Calendar event text, preventing HTML injection into outbound emails.
- Every protected admin action requires a valid session and backend permission check. Frontend checks are presentation-only.
- Super Admin bootstrap is idempotent and protected; last active Super Admin cannot be removed/demoted/suspended.
- Sessions are revoked on logout, suspension, role/permission change, and admin revocation; TTL follows `securitySettings.sessionTimeoutHours`. Apps Script CacheService evictions/6h cap are handled by rehydrating non-revoked sessions from the digest-only `AdminSessions` registry. Express cookie-authenticated unsafe methods require a matching Origin. Apps Script tokens are stored in `localStorage` with an absolute expiry and cleared on logout or auth failure.
- Audit rows record actor identity, target, previous/new values, request ID, outcome; IP/UA are best-effort (unavailable in GAS webhook mode).
- Booking state transitions and input validation are enforced server-side.

Known limits, by design:

- Google OAuth client ID configuration and authorized origins must be correct; misconfiguration blocks login.
- GAS webhook cannot reliably capture end-user IP/User-Agent. Its client-ID rate bucket is spoofable, and per-email login limiting runs after Google token verification; use a trusted edge/WAF limiter for internet-facing deployments.
- Avatar uploads check MIME declarations, image magic bytes, size and per-user upload rate, but do not decode/re-encode image files.
- `local` browser mode is demo/local only, not real authentication.
- Legacy key bridge is disabled by default. Apps Script missing/empty `LEGACY_KEY_AUTH_ENABLED` fails closed; Express production always disables it and development requires an explicit key plus opt-in flag.
- Express serves `frame-ancestors 'none'`, `X-Frame-Options: DENY`, `nosniff`, a
  strict referrer policy, COOP and a restrictive permissions policy. Static
  hosting mirrors this in `public/_headers`. Set `TRUST_PROXY=1` only when the
  app actually runs behind a trusted proxy so rate limits see real client IPs.
- Public booking creation and self-service attempts are rate-limited in both backends (Express in-memory per IP/email; Apps Script via CacheService per client/email/booking buckets). Express rate limits are process-local and Apps Script's client identifier is spoofable; Apps Script increments are serialized with the script lock and fail closed when CacheService is unavailable. These limits complement platform quotas, not a substitute for an edge rate limiter.
- Failed self-service lookups are logged as `PUBLIC_SELF_SERVICE_DENIED` so brute-force probing leaves an audit trail.

---

## 10. Configuration edit flow

[↑ Kembali ke Daftar Isi](#daftar-isi)

```
config (remote/local) ──► useConfigDraft ──► section components
                                   │
                    onUpdateConfig(localConfig)
                                   │
              ┌────────────────────┼────────────────────┐
              ▼                    ▼                    ▼
        local mode           api mode             webhook mode
     setConfig + persist   PUT /api/config      save_config action
                                   │                    │
                                   └──────► canonical config ◄──┘
                                              (read back)
```

Key behaviours:

- The draft is seeded from `config` and normalised once, so missing templates/arrays never crash a
  form. `useConfigDraft` only adopts an incoming config when the draft is clean, so background
  refresh never discards unsaved edits.
- Config, Emails, and Sheets can each save the whole draft; there is no partial save.
- Login, session restore, and **Segarkan** merge the admin payload authoritatively (§6.3), so the
  values shown always come from the stored `Settings` row — not from the browser's cached copy.
- After saving, the backend's read-back value wins (`normalizeConfig` of the response) and every
  tab adopts it. What the admin sees is exactly what persisted, and the "unsaved changes" hint
  clears because the draft is compared with that canonical config.
- Success copy names the real destination: "tersimpan ke Google Spreadsheet" only when
  `dataMode === 'webhook'` **and** `save_config` echoed the stored config. A response without that
  confirmation returns `null` (no green banner; the draft stays as entered) and raises an amber
  "Perlu perhatian" message, so persistence is never claimed without evidence.
- On failure the previous config stays in place; a stale-deployment error message points at the
  missing `save_config` action.

---

## 11. Build and release pipeline

[↑ Kembali ke Daftar Isi](#daftar-isi)

### 11.1 Scripts (`package.json`)

[↑ Kembali ke Daftar Isi](#daftar-isi)

| Script | Does |
| --- | --- |
| `dev` / `start` | `tsx server.ts` — Express + Vite middleware, admin at `/buna/` |
| `build:gas` | Concatenates canonical GAS modules and renders `google-apps-script/Code.gs` |
| `build` | `build:gas` → `vite build` → `compress` |
| `compress` | Writes `.gz`, `.br`, `.zst` siblings for text assets in `dist/` |
| `preview` | `vite preview` |
| `lint` | `tsc --noEmit` (typecheck only — no ESLint/Prettier) |
| `test` | `node --import tsx --test tests/*.test.ts tests/*.test.tsx` — Node test suites (unit/integration/component; see also `test:unit`, `test:integration`, `test:component`, `test:e2e`, `test:coverage`). |
| `clean` | Removes `dist/` and `server.js` |

### 11.2 Vite

[↑ Kembali ke Daftar Isi](#daftar-isi)

- `@` alias resolves to the **repo root**, not `src/`.
- Output target `es2022`, esbuild minify, hidden sourcemaps (uploaded to PostHog when configured), CSS minify/split.
- Manual chunks: `vendor-react` (react/react-dom/scheduler), `vendor-observability` (Sentry/OpenTelemetry), `vendor-posthog`.
- `@posthog/rollup-plugin` uploads sourcemaps during build when `POSTHOG_API_KEY` and `POSTHOG_PROJECT_ID` are set, then deletes them from `dist/`.
- `DISABLE_HMR=true` disables [HMR](./GLOSSARY.md#hmr-hot-module-replacement) and file watching (used by hosted editing environments).

### 11.3 Precompression

[↑ Kembali ke Daftar Isi](#daftar-isi)

`scripts/compress-dist.ts` walks `dist/`, compresses `.css`, `.html`, `.js`, `.json`, `.map`,
`.mjs`, `.svg`, `.txt`, `.webmanifest`, `.xml` with gzip (level 9) and Brotli (quality 11), and
zstd (level 19) when available. zstd uses Node ≥ 22.15's built-in encoder, otherwise the `zstd`
CLI, otherwise it skips `.zst` with a warning. Serve these with `gzip_static` / `brotli_static` or a
CDN.

For HTML, the script minifies only the SPA shell (`dist/index.html`). VitePress docs HTML under `dist/docs/` is left unminified to avoid SSR hydration mismatches.

### 11.4 CI (`validate.yml`)

[↑ Kembali ke Daftar Isi](#daftar-isi)

Apps Script is deployed **manually**; CI never calls the Apps Script API and holds no secrets. On
push to `main`/`master`/`dev`, on pull requests, and on manual dispatch it runs:

1. `npm ci` on Node 22.
2. `npm run build:gas`
3. `git diff --exit-code -- google-apps-script/Code.gs` — fails when the committed output is
   stale (regenerate without `SPREADSHEET_ID`/`ADMIN_EMAIL` overrides)
4. `node --check < google-apps-script/Code.gs`
5. `npm run lint` (`tsc --noEmit`)
6. `npm run test:unit`
7. `npm run test:integration`
8. `npm run test:component`
9. `npm run test:coverage` (non-blocking)
10. `npm run build` (frontend bundle + GAS build/compress path as configured)

CI still does **not** deploy. Repopointing an existing `/exec` deployment stays a manual Apps
Script step. Playwright E2E (`npm run test:e2e`) exists locally; run it separately when needed.

---

## 12. Extension recipes

[↑ Kembali ke Daftar Isi](#daftar-isi)

**Add a booking field**

1. `src/types/booking.ts` — add to `Booking`.
2. `src/utils/bookingTransforms.ts` — `normalizeBooking` + `buildLocalBooking`.
3. `src/data/*` (and barrel/defaults) — any default or domain logic needed for capacity/validation.
4. `src/utils/gas/*.gs` — headers/row mapping/validation/handlers as applicable.
5. `server/validation.ts`, `server/state.ts`, and/or `server/routes/*` — local API validation and persistence shape.
6. [Wizard](./GLOSSARY.md#wizard) steps, review, admin detail/table/cards, email template variables.
7. `npm run build:gas` and commit the regenerated `Code.gs`.

**Add a webhook action**

1. Add a handler and dispatch in `src/utils/gas/*.gs` (`doPost`).
2. Gate it with session checks unless it is deliberately public.
3. Call it from the relevant `src/hooks/rans/*` action module (composed by `useRansApp`) via `callWebhook(...)` / `fetchJson(...)`.
4. Add the Express equivalent in `server/routes/*` and document it in `README.md`.
5. Regenerate `Code.gs` and deploy a **new version**.

**Add an admin tab**

1. Extend `AdminTabId` in `src/components/admin/types.ts`.
2. Add the tab to `AdminTabs`.
3. Render it in `AdminDashboard`, passing `localConfig`/`setLocalConfig` if it edits config.
4. Keep new server-facing state in `useRansApp` / `hooks/rans/*` and pass it through `AdminDashboardProps`.

**Add a config field**

1. `SystemConfig` + defaults in `src/data/defaultConfig.ts` (and related normalizers).
2. `normalizeConfig` / draft normalization in `src/utils/bookingTransforms.ts` and related helpers.
3. The relevant config section component(s).
4. `saveSystemConfig_` / merge logic in `src/utils/gas/*.gs`.
5. Update local API config handling (`server/routes/adminConfigRoutes.ts`, `server/validation.ts` as needed).
6. Regenerate `Code.gs`.
7. Run `npm test`; extend relevant tests (`tests/configMerge.test.ts`, `tests/dataLayer.test.ts`, etc.) when behavior/contracts change.

**Change config loading or `save_config`**

1. Update `mergeRemoteConfig` in `src/utils/bookingTransforms.ts` (keep equal versions applying and
   the omission-preservation rules — see §6.3).
2. Update the call sites in `useRansApp` (`refreshAdminData`, `loadPublicData`,
   `handleSetWebhookUrl`, `handleUpdateConfig`) and keep `authoritative: true` on login, session
   restore, and **Segarkan**.
3. Extend `tests/configMerge.test.ts` with the scenario that would have failed.
4. `npm run lint && npm test`.
5. If the backend contract changed (payload/response shape, verification), update
   `src/utils/gas/*.gs`, run `npm run build:gas`, then deploy a **new Apps Script version**.

---

## 13. Invariants and known constraints

[↑ Kembali ke Daftar Isi](#daftar-isi)

- **`google-apps-script/Code.gs` is generated.** Edit `src/utils/gas/*.gs` only.
- **Calendar dates are local `YYYY-MM-DD`.** Use `src/utils/date.ts`; never `toISOString()` slicing.
- **`@` means the repo root**, in both Vite and TypeScript.
- **`npm run lint` is `tsc --noEmit`; `npm test` runs the Node test suites.** Verify UI/code
  changes with `lint` + `test` + `build` as appropriate (+ `build:gas` + syntax check for GAS changes).
- **Capacity is enforced in three places**, with Apps Script authoritative.
- **Config/Emails/Sheets share one draft**; do not give them independent copies.
- **`updatedAt` is the server config version**; only the server stamps it, equal versions must be
  applied, and only strictly older payloads are skipped.
- **`save_config` reports success only after reading the row back.** The UI applies the returned
  canonical config and never claims "saved to the spreadsheet" without that confirmation.
- **One Settings cell holds ≤ 50,000 characters**; `saveSystemConfig_` rejects oversized configs
  with an actionable error (the four email templates are the usual cause).
- **Full booking rows are never cached without a session or local mode.**
- **Public endpoints never return PII.**
- **The webhook is preferred over the local API**, even when unreachable.
- **Express state is ephemeral** and is not a production data store.
- **An existing `/exec` URL does not update when you paste code** — publish a new web-app version.
- **Nothing in the repo deploys Apps Script.** Paste `Code.gs` and publish a version by hand;
  `validate.yml` only checks that the committed output is current and parses.

---

## 14. Related documentation

[↑ Kembali ke Daftar Isi](#daftar-isi)

- [`README.md`](./README) — deployment, configuration reference, webhook API, troubleshooting.
- [`API.md`](./API.md) — developer API reference (webhook actions, local Express endpoints, auth, errors, examples).
- [`DESIGN.md`](./DESIGN.md) — design system, tokens, typography, motion, accessibility.
- [`DIAGRAM.md`](./DIAGRAM.md) — user-flow and journey diagrams (public and admin).
- `AGENTS.md` — commands, repo conventions, and gotchas (repo root, not published).
