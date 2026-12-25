# Diagrams — RAnS Booking

> **Bahasa Indonesia:** Terjemahan ringkas. Istilah teknis/kode/API tetap dipertahankan.

Visual guide to the main user flows and journeys in RAnS Booking, for both **public visitors** and **pengurus/admin (Buna)**. Diagrams reflect the current codebase behavior (runtime data modes, slot/capacity rules, admin auth, and config persistence).

> Rendering: GitHub, VS Code (with Mermaid support), and most Markdown viewers render Mermaid blocks natively.

---

## Daftar Isi

<details>
<summary>Tampilkan / sembunyikan</summary>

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
- [12. How time slots are made available](#12-how-time-slots-are-made-available)

</details>


---

## 1. System context & runtime data modes

[↑ Kembali ke Daftar Isi](#daftar-isi)

Alur request produksi dan lokasi data booking.

~~~mermaid
flowchart TD
  V[Visitor browser] --> P[Cloudflare Pages frontend]
  AD[Admin browser] --> P
  P --> PF[Pages Function /api/*]
  PF --> W[Cloudflare Worker REST gateway]
  AI[AI client] --> MCP[Worker /mcp Streamable HTTP]
  W --> S[Shared BookingService]
  MCP --> S
  S --> GAS[Apps Script Web App /exec]
  GAS --> GS[(Google Sheets)]
  GAS --> GM[Gmail notifications]
  GAS --> GC[Google Calendar events]
  P -. optional local dev .-> EX[Local Express API]
  EX --> MEM[(In-memory state)]
~~~

What this means:
- **Production mode** = browser API requests pass through Pages Functions and the Worker to Apps Script; AI clients connect to Worker MCP. Google Sheets remains the source of truth.
- **Live mode** = real data for real operations (Sheets/Calendar/Gmail).
- **Demo mode** = test only on one device; not shared.
- If live connection fails, app shows sync error (does not silently switch to demo).

---

## 2. Public visitor journey (end-to-end)

[↑ Kembali ke Daftar Isi](#daftar-isi)

Visitor experience from first open to after booking.

```mermaid
flowchart TD
  A[1. Open RAnS Booking page] --> B[2. Read visit rules and contact]
  B --> C[3. Fill booking form]
  C --> D[4. Pick a visit date and time]
  D --> E{Slot still available?}
  E -->|No| D
  E -->|Yes| F[5. Check summary and send]
  F --> G{Approval needed?}
  G -->|Yes| H[Wait for admin approval]
  G -->|No| I[Booking confirmed immediately]
  H --> J{Approved?}
  J -->|Yes| I
  J -->|No| K[Choose another date or contact admin]
  I --> L[6. Save Booking ID and Confirmation Code]
  L --> M[7. Manage, reschedule, or cancel if needed]
```

> **How to read this chart:** follow the arrows from top to bottom. Each box is one step the visitor sees.

---

## 3. Public booking flow (wizard & validation)

[↑ Kembali ke Daftar Isi](#daftar-isi)

What visitor feels: 4 short steps, then a clear result.

```mermaid
flowchart TD
  S1[Step 1 — Who is coming<br/>Name, WhatsApp, email, organization] --> S2[Step 2 — Pick a time<br/>Choose date and available slot]
  S2 --> S3[Step 3 — Visit plan<br/>Purpose, group size, notes, agree to rules]
  S3 --> S4[Step 4 — Review and send<br/>Check summary, submit request]
  S4 --> R{Approval mode}
  R -->|Manual| P[Status: Pending<br/>Wait for admin decision]
  R -->|Auto-confirm| A[Status: Approved<br/>Calendar and email sent]
  P --> A
  A --> C[Save Booking ID and Confirmation Code]
```

> **How to read this chart:** follow the arrows from top to bottom. Each box is one wizard step.

Simple rules (behind the scenes):
- System double-checks slot/capacity on submit, so stale screen cannot overbook.
- Slot availability considers open days/hours, breaks, blocked dates, lead time, and capacity limits.

---

## 4. Public self-service (manage / cancel / reschedule)

[↑ Kembali ke Daftar Isi](#daftar-isi)

Visitor can manage own booking with Booking ID + Confirmation Code.

```mermaid
flowchart LR
  A[Open Kelola Reservasi] --> B{Self-service on?}
  B -->|No| Z[Option hidden]
  B -->|Yes| C[Enter Booking ID + Code]
  C --> D{Found?}
  D -->|No| C
  D -->|Yes| E[Show booking]
  E --> F{Choose action}
  F -->|Cancel| G[Cancel booking<br/>email/calendar updated]
  F -->|Reschedule| H[Pick new slot]
  H --> I{Slot available?}
  I -->|No| H
  I -->|Yes| J[Schedule updated<br/>email/calendar updated]
  F -->|Already completed| K[Offer new booking]
```

## 5. End-to-end booking lifecycle (visitor + admin)

[↑ Kembali ke Daftar Isi](#daftar-isi)

Full story: visitor books -> admin handles -> visit closes.

```mermaid
flowchart TD
  subgraph V[Visitor]
    V1[Open booking page] --> V2[Fill form + pick slot]
    V2 --> V3[Submit]
    V3 --> V4{Approval mode}
    V4 -->|Manual| V5[Gets Pending email]
    V4 -->|Auto-confirm| V6[Gets Approved email]
    V5 --> V7{Need to change?}
    V6 --> V7
    V7 -->|Reschedule| V8[Pick new slot]
    V8 --> V9[Gets schedule-change email]
    V9 --> V7
    V7 -->|Cancel| V10[Send cancellation]
    V10 --> V11[Gets cancellation email]
    V7 -->|No change| V12[Visit happens]
    V12 --> V13[Gets thank-you email]
  end

  subgraph S[Admin / System]
    S1[New booking arrives] --> S2[Notify admin]
    S2 --> S3{First status}
    S3 -->|Pending| S4[Admin reviews in /buna]
    S3 -->|Approved| S5[Create calendar event]
    S4 --> S6{Admin decision}
    S6 -->|Approve| S7[Approve email + calendar]
    S6 -->|Decline| S8[Decline email + calendar sync]
    S6 -->|Reschedule| S9[Validate + notify + calendar]
    S6 -->|Cancel| S10[No status email + calendar sync]
    S7 --> S11[Booking approved]
    S9 --> S4
    S5 --> S11
    S11 --> S12{Visit result}
    S12 -->|Completed| S13[Thank-you if eligible]
    S12 -->|No-show| S14[No status email]
    S12 -->|Admin cancel| S10
    V8 --> S15[System checks new slot]
    S15 -->|OK| S9
    S15 -->|Not OK| V8
    V10 --> S16[System checks cancel rule]
    S16 -->|OK| S17[Cancel + email + calendar]
    S16 -->|Not OK| V10
  end

  V3 --> S1
  V5 --> S4
  V6 --> S5
  V11 --> E1[Closed: Cancelled]
  V13 --> E2[Closed: Completed]
  S8 --> E3[Closed: Declined]
  S10 --> E1
  S13 --> E2
  S14 --> E4[Closed: No-show]
  S17 --> E1
```

Notes:
- Self-service needs Booking ID + Confirmation Code and enabled policy.
- Guest self-service cancellation sends cancellation email (when enabled). Admin cancel/no-show does not send status email.
- Calendar stays synced on status/schedule changes, including undo flows.

## 6. Booking lifecycle & status transitions

[↑ Kembali ke Daftar Isi](#daftar-isi)

Booking status from start to finish.

```mermaid
stateDiagram-v2
  [*] --> Pending: Visitor submits<br/>(manual approval)
  [*] --> Approved: Visitor submits<br/>(auto-confirm) or admin creates

  Pending --> Approved: Admin approves
  Pending --> Declined: Admin declines
  Pending --> Cancelled: Admin cancels

  Approved --> Completed: Visit done / auto-complete
  Approved --> No_show: Visitor did not come
  Approved --> Cancelled: Admin cancels

  Declined --> [*]
  Cancelled --> [*]
  Completed --> [*]
  No_show --> [*]

  note right of Pending
    Takes capacity slot
    Waiting for admin decision
  end note
  note right of Approved
    Calendar event created
    Reminders may apply
  end note
  note right of Completed
    Thank-you email if eligible
    Counted in past performance
  end note
  note right of No_show
    No status email
    Calendar still synced
  end note
```

## 7. Email notification flow on status/schedule changes

[↑ Kembali ke Daftar Isi](#daftar-isi)

What email goes out when something changes?

```mermaid
mindmap
  root((Booking changed))
    Schedule changed
      Email sent: Schedule change
      Skip only when action says skip notification
    Status changed
      Approved
        Email: Approval
      Declined
        Email: Rejection
        Includes admin reason
      Completed
        Email: Thank you
        Only if eligible and not sent before
      Cancelled by visitor self-service
        Email: Cancellation
        Includes reason
      Cancelled by admin or No-show
        No status email
      Pending or other
        No status email
    Always after change
      Calendar stays in sync
      Action logged
```

Simple rules:
- No email when notification is skipped (undo/revert safety), or email/setting/template is missing.
- Email failure does not block the booking update; system logs it.
- Admin confirm + undo window: status/reschedule actions confirm first, then finalize on X/timeout. Undo before finalization sends nothing; undo after commit restores previous state with `skipNotification`.

---

## 8. Admin journey (login to daily operations)

[↑ Kembali ke Daftar Isi](#daftar-isi)

Admin day-to-day flow.

```mermaid
journey
  title Admin day — from login to done
  section 1. Sign in
    Open /buna: 5: Admin
    Sign in with Google account: 4: Admin, System
    Data loads: 4: Admin, System
  section 2. Check
    See KPI and sync status: 5: Admin
    Review booking list: 5: Admin
    Check today capacity and calendar: 5: Admin
  section 3. Act
    Open booking detail: 4: Admin
    Approve / decline / complete / no-show / cancel / reschedule: 4: Admin, System
    Create manual booking if needed: 4: Admin
  section 4. Setup and finish
    Update config or email templates: 4: Admin
    Save and confirm saved: 4: Admin, System
    Logout: 4: Admin
```

> **How to read this journey chart:** number = experience score (5 smooth, 1 hard). Names after it = who is involved (Admin / System). Not a step count.

---

## 9. Admin booking operations flow

[↑ Kembali ke Daftar Isi](#daftar-isi)

What admin can do from one booking.

```mermaid
mindmap
  root((Admin opens Bookings))
    Find booking
      Search
      Filter by status
      Sort
    Review
      Open booking detail
    Decide
      Approve pending
        Sends approval email
        Creates calendar event
      Decline pending
        Add reason
        Sends rejection email
      Complete approved
        Sends thank you if eligible
      Mark no-show
        No status email
        Calendar synced
      Cancel pending or approved
        No status email for admin cancel
        Calendar synced
    Fix schedule
      Edit schedule
        System checks slot/capacity
        Sends schedule change email
        Calendar synced
      Resync calendar
    Add new
      Create manual reservation
        Validated then saved
```

Simple rule: every action refreshes admin view from real data.

---

## 10. Calendar & capacity interpretation flow

[↑ Kembali ke Daftar Isi](#daftar-isi)

How to read Calendar & Kepadatan.

```mermaid
mindmap
  root((Open Calendar & Kepadatan))
    Choose view
      Month
        See whole month
      Week
        7 day cards with occupancy bars
      Agenda
        Upcoming bookings by date
    Pick a day
      Past open day
        Shows recorded x/y occupancy
      Today or future open day
        Shows available visitors/quota
      Closed or blocked
        Marked Tutup/blocked
    Read Rincian Harian
      Capacity summary
      Confirmed and pending counts
      Slot time breakdown
      Past day
        Historical performance
      Today/future
        Remaining quota and next visit
    Admin action
      Close or reopen date
      Add reason
      Not for past dates
```

Simple rule: past = record, today/future = planning.

---

## 11. Admin config save flow (authoritative persistence)

[↑ Kembali ke Daftar Isi](#daftar-isi)

How config save stays safe (no fake "saved").

```mermaid
sequenceDiagram
  autonumber
  participant Admin as Admin
  participant UI as Admin screen
  participant Server as Server
  participant Store as Saved settings

  Admin->>UI: Edit settings
  UI-->>Admin: Shows unsaved changes
  Admin->>UI: Click Save
  UI->>Server: Send settings
  Server->>Store: Save settings
  Server->>Store: Read back to verify
  Store-->>Server: Confirmed saved settings
  alt Save verified
    Server-->>UI: Success + confirmed settings
    UI-->>Admin: "Saved" + where it was saved
  else Save not verified
    Server-->>UI: Error / not verified
    UI-->>Admin: Warning, draft kept (not falsely saved)
  end
```

What this means:
- Save is real only after server confirms read-back.
- If not confirmed, your draft stays so you do not lose work.

---

## 12. How time slots are made available

[↑ Kembali ke Daftar Isi](#daftar-isi)

How system decides which time slots a visitor can pick.

```mermaid
flowchart TD
  A[Choose a date] --> B{Can visitors book this date?}
  B -->|No: past, closed, or blocked| X[No time slots shown]
  B -->|Yes| C{Is there a special event?}
  C -->|Full-day event for another purpose| X
  C -->|No event, or event matches the visit purpose| D[Create time slots from opening hours]
  D --> E[Remove slots that conflict with breaks or reserved event time]
  E --> F{Is the slot too close to now?}
  F -->|Yes| G[Slot hidden]
  F -->|No| H{Is the day or slot already full?}
  H -->|Yes| G
  H -->|No| I[Slot shown as available]
```

Simple rules:
- The date is checked first: past date, closed day, blocked date, or a full-day special event for a different purpose means no slots.
- Each slot is then checked against breaks, reserved event time, the minimum booking notice, the daily visitor limit, and the per-slot limit.
- A time-window event only reserves its own hours. Other purposes can still book outside that window.
- Admin override policies may relax some limits. Public booking always follows public rules.
- The server checks again when the visitor submits. The server is the source of truth.
