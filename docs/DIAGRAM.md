# Diagrams — RAnS Booking

Visual guide to the main user flows and journeys in RAnS Booking, for both **public visitors** and **pengurus/admin (Buna)**. Diagrams reflect the current codebase behavior (runtime data modes, slot/capacity rules, admin auth, and config persistence).

> Rendering: GitHub, VS Code (with Mermaid support), and most Markdown viewers render Mermaid blocks natively.

---

## Table of Contents

- [1. System context & runtime data modes](#1-system-context--runtime-data-modes)
- [2. Public visitor journey (end-to-end)](#2-public-visitor-journey-end-to-end)
- [3. Public booking flow (wizard & validation)](#3-public-booking-flow-wizard--validation)
- [4. Public self-service (manage / cancel / reschedule)](#4-public-self-service-manage--cancel--reschedule)
- [5. End-to-end booking lifecycle (visitor + admin)](#5-end-to-end-booking-lifecycle-visitor--admin)
- [6. Booking lifecycle & status transitions](#6-booking-lifecycle--status-transitions)
- [7. Email notification flow on status/schedule changes](#7-email-notification-flow-on-statusschedule-changes)
- [8. Admin journey (login to daily operations)](#8-admin-journey-login-to-daily-operations)
- [9. Admin booking operations flow](#9-admin-booking-operations-flow)
- [10. Calendar & capacity interpretation flow](#10-calendar--capacity-interpretation-flow)
- [11. Admin config save flow (authoritative persistence)](#11-admin-config-save-flow-authoritative-persistence)

---

## 1. System context & runtime data modes

[↑ Back to TOC](#table-of-contents)

How the [SPA](./GLOSSARY.md#spa-single-page-app) chooses where data lives at runtime (no build-time mode flag).

```mermaid
flowchart LR
  V[Visitor /] --> SPA[React SPA]
  A[Pengurus /buna/] --> SPA

  SPA --> M{googleSheetWebhookUrl set?}
  M -- Yes --> W[Webhook mode\nApps Script /exec]
  M -- No --> H{GET /api/health ok?\n3s probe}
  H -- Yes --> API[API mode\nExpress server.ts]
  H -- No --> L[Local mode\nBrowser storage]

  W --> GS[(Google Sheets)]
  W --> GM[Gmail]
  W --> GC[Google Calendar]

  API --> MEM[(In-memory state\nnon-durable)]
  L --> LS[(localStorage / sessionStorage)]
```

Notes:
- [Webhook](./GLOSSARY.md#webhook) is preferred even if temporarily unreachable; the app stays in webhook mode and surfaces [sync](./GLOSSARY.md#sync--synchronize) errors instead of silently falling back.
- Public read is [sanitized](./GLOSSARY.md#sanitized-data) (capacity/availability data only). Full booking [PII](./GLOSSARY.md#pii-personal-data) is available only via authenticated admin calls or local mode.

---

## 2. Public visitor journey (end-to-end)

[↑ Back to TOC](#table-of-contents)

```mermaid
journey
  title Public visitor journey — booking a visit
  section Discover
    Open landing page (/): 5: Visitor
    Read info strip, guidelines, location/contact: 4: Visitor
  section Plan visit
    Start booking wizard: 5: Visitor
    Enter identity (name, email, WhatsApp, organization): 4: Visitor
    Enter visit details (purpose, group size, donation notes): 4: Visitor
  section Choose schedule
    Pick available date: 4: Visitor, System
    Pick available time slot (capacity/lead-time/rules enforced): 3: Visitor, System
    Review unavailable reasons if slot/date blocked: 3: Visitor, System
    Accept conduct/visit consent: 4: Visitor
  section Confirm & submit
    Review summary and edit if needed: 4: Visitor
    Submit booking request: 4: Visitor, Backend
    Receive result (pending or auto-confirmed): 5: Visitor, Backend
  section After success
    Copy booking ID / confirmation code: 5: Visitor
    Add to Google Calendar / download .ics: 4: Visitor
    Send WhatsApp confirmation (pre-filled): 4: Visitor
    Manage/cancel/reschedule booking with confirmation code (if enabled): 4: Visitor, Backend
    Receive email notifications (if enabled): 4: Backend
```

---

## 3. Public booking flow (wizard & validation)

[↑ Back to TOC](#table-of-contents)

```mermaid
flowchart TD
  A[Open / public page] --> B[Load public config + sanitized bookings/availability]
  B --> C[BookingWizard Step 1: Identitas]
  C -->|valid| D[Step 2: Jadwal & Slot]
  D -->|event day locks purpose| E[Step 3: Rencana Kunjungan]
  E --> F[Client computes slots/capacity\n(generateTimeSlots/getDailyCapacity)\nuses publicAvailability when provided]
  F --> G{Date/slot available?}
  G -- No --> E
  G -- Yes + consent --> H[Step 4: Konfirmasi]
  H --> I{Submit}
  I -->|validation error / rejected| J[Show actionable error\nkeep entered values]
  J --> E
  I -->|accepted| K{Approval mode}
  K -- manual --> L[Status: pending\npending registration email/admin notify]
  K -- auto_confirm --> M[Status: approved\napproval email + calendar event]
  L --> N[Wizard success screen]
  M --> N
  N --> O[Copy booking/confirmation code / Calendar / .ics / WhatsApp / Kelola Reservasi*]
```

Key rules:
- [Backend](./GLOSSARY.md#backend) re-validates every submission (authoritative capacity/rules), so stale client availability cannot overbook.
- Slots consider operating days/hours, blockers/breaks, blocked dates, [lead time](./GLOSSARY.md#lead-time), per-slot/day caps, and admin override policies (server/admin context where applicable).

---

## 4. Public self-service (manage / cancel / reschedule)

[↑ Back to TOC](#table-of-contents)

```mermaid
flowchart TD
  A[Public page / success screen] --> B{Layanan Mandiri Publik aktif?}
  B -- No --> Z[Tidak ditampilkan]
  B -- Yes --> C[Kelola Reservasi modal]
  C --> D[Masukkan ID Reservasi + Kode Konfirmasi]
  D --> E[lookup_public_booking]
  E -->|not found / mismatch| D
  E -->|found| F[Tampilkan booking + permissions]
  F --> G{Aksi}
  G -->|Cancel & canCancel| H[public_cancel_booking]
  G -->|Reschedule & canReschedule| I[Pilih tanggal/slot baru]
  G -->|Booking completed| N[Tampilkan CTA buat reservasi baru]
  I --> J[public_reschedule_booking]
  H --> K[Update status/log/calendar sync]
  J --> L[Validasi slot/kapasitas publik]
  L -->|ok| M[Update jadwal + email perubahan + calendar sync/log]
  L -->|fail| I
```

## 5. End-to-end booking lifecycle (visitor + admin)

[↑ Back to TOC](#table-of-contents)

Single flow showing the full booking cycle from public visit to closure, including visitor and admin/system actions.

```mermaid
flowchart TD
  subgraph V[Visitor / Pengunjung]
    V1[Buka URL publik /] --> V2[Isi wizard & pilih slot tersedia]
    V2 --> V3[Kirim reservasi]
    V3 --> V4{Mode approval}
    V4 -->|Manual| V5[Terima email Registrasi Masuk<br/>status: Menunggu]
    V4 -->|Auto-confirm| V6[Terima email Persetujuan<br/>status: Disetujui]
    V5 --> V7{Kelola reservasi?<br/>Self-service aktif + ID + Kode Konfirmasi}
    V6 --> V7
    V7 -->|Reschedule| V8[Ajukan jadwal baru]
    V8 --> V9[Terima email Perubahan Jadwal<br/>jika notifikasi aktif]
    V9 --> V7
    V7 -->|Cancel oleh tamu| V10[Isi alasan bila wajib<br/>Kirim pembatalan]
    V10 --> V11[Terima email Pembatalan Jadwal<br/>status: Dibatalkan]
    V7 -->|Tidak ada aksi| V12[Datang sesuai jadwal]
    V12 --> V13[Terima email Terima Kasih<br/>setelah kunjungan selesai, jika eligible]
  end

  subgraph A[Admin & Sistem / Backend]
    A1[Terima reservasi baru] --> A2[Kirim notifikasi admin new booking<br/>jika aktif]
    A2 --> A3{Status awal}
    A3 -->|pending| A4[Review di /buna]
    A3 -->|approved| A5[Buat/update event kalender]
    A4 --> A6{Keputusan admin}
    A6 -->|Approve| A7[Kirim email Persetujuan<br/>Update kalender]
    A6 -->|Decline| A8[Kirim email Penolakan<br/>Hapus/sync kalender]
    A6 -->|Reschedule| A9[Validasi slot/kapasitas<br/>Kirim email Perubahan Jadwal<br/>Sync kalender]
    A6 -->|Cancel admin| A10[Tidak ada email status<br/>Sync kalender]
    A7 --> A11[Booking disetujui]
    A9 --> A4
    A11 --> A12{Hasil kunjungan}
    A12 -->|Complete / auto-complete| A13[Kirim Terima Kasih jika eligible<br/>Pertahankan/sync kalender]
    A12 -->|No-show| A14[Tidak ada email status<br/>Sync kalender]
    A12 -->|Cancel admin| A10
    A5 --> A11
    V8 --> A15[Validasi self-service reschedule<br/>slot/kapasitas/policy]
    A15 -->|ok| A9
    A15 -->|gagal| V8
    V10 --> A16[Validasi self-service cancel<br/>policy/alasan]
    A16 -->|ok| A17[Kirim email Pembatalan Jadwal<br/>Status cancelled<br/>Sync kalender]
    A16 -->|gagal| V10
  end

  V3 --> A1
  V5 --> A4
  V6 --> A5
  V11 --> A18[Siklus ditutup: Dibatalkan]
  V13 --> A19[Siklus ditutup: Selesai]
  A8 --> A20[Siklus ditutup: Ditolak]
  A10 --> A18
  A13 --> A19
  A14 --> A21[Siklus ditutup: No-show]
  A17 --> A18
```

Notes:
- **Guest self-service** actions depend on policy flags (`publicSelfServiceEnabled`, cancel/reschedule enabled) and [Booking ID](./GLOSSARY.md#booking-id) + [Confirmation Code](./GLOSSARY.md#confirmation-code).
- **Cancellation email** is sent for guest self-service cancellation when the visitor cancellation event is enabled; admin-initiated cancellation/no-show does not send a status notification email.
- **Calendar lifecycle sync** still runs for status/schedule changes, including undo flows (`skipNotification` skips notification emails, not calendar sync).
- **Reminder email** and SLA/daily digest admin automations may also occur between approval and visit, depending on config.

## 6. Booking lifecycle & status transitions

[↑ Back to TOC](#table-of-contents)

```mermaid
stateDiagram-v2
  [*] --> pending: Public submit\n(approvalMode = manual)
  [*] --> approved: Public submit\n(approvalMode = auto_confirm)\nor admin create (approved)

  pending --> approved: Admin approve
  pending --> declined: Admin decline\n(reason/admin notes)
  pending --> cancelled: Admin cancel

  approved --> completed: Admin mark complete\nor automatic completion
  approved --> no_show: Admin mark no-show
  approved --> cancelled: Admin cancel

  declined --> [*]
  cancelled --> [*]
  completed --> [*]
  no_show --> [*]

  note right of pending
    Counts toward capacity
    (active: pending/approved)
  end note
  note right of approved
    Calendar event on approval
    Reminder/thank-you automations apply
  end note
  note right of completed
    Thank-you email only when eligible\n(not sent / policy-disallowed skipped)
    Historical calendar performance includes
    approved + completed for past days
  end note
  note right of no_show
    No status notification email
    Calendar lifecycle sync still runs
  end note
```

## 7. Email notification flow on status/schedule changes

[↑ Back to TOC](#table-of-contents)

```mermaid
flowchart TD
  A[Admin action / automation updates booking] --> B{Change type}

  B -->|Status update| C[handleUpdateStatus_]
  B -->|Schedule update| D[handleUpdateBookingSchedule_ / public reschedule]

  C --> E{skipNotification?}
  D --> F{skipNotification?}

  E -- Yes --> G[Skip status notification emails]
  E -- No --> H{New status}

  H -->|approved| I[sendTemplateEmail_\napprovalNotification]
  H -->|completed| J{thankYou already sent\nor policy disallows?}
  J -- No, eligible --> K[sendTemplateEmail_\nthankYouNote\nset thankYouSent]
  J -- Yes, skip --> L[No thank-you email]
  H -->|declined| M[sendTemplateEmail_\nrejectionNotification\ninclude adminNotes]
  H -->|cancelled (guest self-service)| CXL[sendTemplateEmail_\ncancellation\nreason in adminNotes]
  H -->|no_show / cancelled (admin)| N[No status notification email]
  H -->|pending / other valid| O[No status notification email]

  F -- Yes --> P[Skip schedule-change notification email]
  F -- No --> Q[sendTemplateEmail_\nscheduleChange\nprevious/new schedule vars]

  I --> R[Calendar lifecycle sync]
  K --> R
  L --> R
  M --> R
  CXL --> R
  N --> R
  O --> R
  G --> R
  Q --> R
  P --> R

  R --> S[Write log / return response]
```

Notes:
- Admin status actions enter an **undo window** in the UI: before finalization no status API/email is sent. On timer expire/dismiss the action is committed once. If **Urungkan** is clicked after commit already started/completed, the client reverts with `skipNotification=true` to avoid resending notification emails; calendar lifecycle sync still runs. Undo also restores the previous `adminNotes`.
- If an admin schedule update is unchanged (same date/start/end), the UI blocks submit and backend returns `unchanged:true` with no write/email/log.
- `sendTemplateEmail_` only sends when the booking has a valid email, the visitor event/notification setting is enabled, and a template exists; failures are best-effort and logged, not blocking the write.
- Automatic completion/reminder/thank-you catch-up automations follow their own automation/notification policy gates.

---

## 8. Admin journey (login to daily operations)

[↑ Back to TOC](#table-of-contents)

```mermaid
journey
  title Admin (Pengurus/Buna) journey
  section Access
    Open /buna/: 5: Admin
    Set webhook URL if needed (recovery on login screen): 3: Admin
    Sign in with Google (provisioned RBAC account): 4: Admin, Backend
    Restore session / refresh admin data: 4: Admin, System
  section Monitor
    View KPI cards and sync status: 5: Admin
    Use global search (Ctrl/⌘+K, /F) or shortcuts: 5: Admin
    Review Bookings tab (filters/sort/table or cards): 5: Admin
    Check Kapasitas Hari Ini and Jadwal Terdekat: 5: Admin
    Open Calendar & Kepadatan (historical x/y, Rincian Harian): 5: Admin
  section Act
    Open booking detail: 4: Admin
    Approve / decline / complete / no-show / cancel / edit/resync schedule: 4: Admin, Backend
    Create manual reservation (FAB/modal): 4: Admin, Backend
  section Configure & communicate
    Edit email templates and send test email: 4: Admin, Backend
    Update system config (shared draft across tabs): 4: Admin
    Save config and verify server read-back: 4: Admin, Backend
    Manage Sheets/Apps Script connection and troubleshooting: 3: Admin
  section End
    Refresh or continue periodic sync: 4: Admin, System
    Logout (clears session/PII cache per rules): 4: Admin
```

---

## 9. Admin booking operations flow

[↑ Back to TOC](#table-of-contents)

```mermaid
flowchart TD
  A[Authenticated admin dashboard] --> B[Bookings tab]
  B --> C[Search / filter status / sort]
  C --> D{Select booking action}

  D -->|View detail| E[Booking detail modal]
  D -->|Approve pending| F[update_status -> approved]
  D -->|Decline pending| G[Decline modal + reason]
  G --> H[update_status -> declined]
  D -->|Complete approved| I[update_status -> completed]
  D -->|Mark no-show approved| NS[update_status -> no_show]
  D -->|Cancel pending/approved| J[update_status -> cancelled]
  D -->|Edit schedule pending/approved*| K[Edit schedule modal]
  K --> L[Validate slot/capacity/rules]
  L -->|ok| M[Persist schedule update + notify + calendar sync]
  L -->|fail| K
  D -->|Resync calendar| RC[sync_booking_calendar]
  D -->|Create manual booking| N[CreateBookingModal]
  N --> O[Validate & submit]
  O -->|ok| P[Booking created -> refresh/sync]
  O -->|fail| N

  F --> Q[Side effects: approval email, calendar event]
  H --> R[Side effects: rejection email]
  I --> S[Side effects: thank-you email if eligible]
  NS --> NS1[No status email; calendar sync]
  J --> T[No status email (admin cancel); calendar sync]
  M --> P
  RC --> P
  P --> U[UI updates from refreshed/admin state]
  Q --> U
  R --> U
  S --> U
  NS1 --> U
  T --> U
```

---

## 10. Calendar & capacity interpretation flow

[↑ Back to TOC](#table-of-contents)

```mermaid
flowchart TD
  A[Open Kalender & Kepadatan] --> B{View mode}
  B -->|Bulan| C[Month grid\ngetDailyCapacity per day]
  B -->|Minggu| C2[Week view\n7-day cards + occupancy bars + next visit]
  B -->|Agenda| C3[Agenda view\nupcoming bookings grouped by date range]

  C --> D{Day type}
  D -->|Past open day| E[Muted cell\nRecorded occupancy x/y]
  D -->|Today/Future open day| F[Status-toned availability\nvisitors/quota context]
  D -->|Closed/Blocked| G[Tutup/blocked state]

  E --> H[Select date]
  F --> H
  G --> H
  C2 --> H
  C3 --> H

  H --> I[Rincian Harian]
  I --> J[Capacity summary + confirmed/pending stats]
  I --> K[Slot-time breakdown\n(non-past open day)]
  I --> L{Historical date?}
  L -- Yes --> M[Performa historis\nx/y, okupansi %, status breakdown]
  L -- No --> N[Operational view\nremaining/pending/next approved visit]
  I --> O{Admin + not past?}
  O -- Yes --> P[Tutup/Buka Kembali tanggal\n(explicit blocked dates, reason form)]
  O -- No --> Q[Read-only context]
  I --> R[Daftar Reservasi cards\n(desktop: scrollable list)]
```

---

## 11. Admin config save flow (authoritative persistence)

[↑ Back to TOC](#table-of-contents)

```mermaid
sequenceDiagram
  autonumber
  participant Admin as Admin UI
  participant Draft as useConfigDraft (shared)
  participant Hook as useRansApp/useConfigActions
  participant BE as Backend (Apps Script / Express)
  participant Store as Settings store

  Admin->>Draft: Edit config/emails/sheets fields
  Draft-->>Admin: Show unsaved changes
  Admin->>Hook: Save config
  Hook->>BE: save_config / PUT /api/config
  BE->>Store: Normalize + stamp server updatedAt + persist
  BE->>Store: Read back stored config (verification)
  Store-->>BE: Stored config
  BE-->>Hook: success + canonical stored config (or verified error)
  alt Verified save
    Hook->>Hook: apply canonical config, clear sync error
    Hook-->>Draft: adopt saved canonical config
    Draft-->>Admin: Success message names destination\nunsaved hint cleared
  else Unverified / failed save
    Hook-->>Draft: keep draft values
    Draft-->>Admin: Warning/error (no false persistence claim)
  end
```

Notes:
- `updatedAt` is server-owned; equal/authoritative server snapshots must be handled correctly to avoid stale-browser regressions.
- A successful HTTP action without a verified read-back config must not be presented as persisted.
