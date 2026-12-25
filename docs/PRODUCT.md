# Product

<!-- impeccable:product-schema 1 -->

## Table of Contents

<details>
<summary>Show / hide</summary>

- [1. Platform](#1-platform)
- [2. Users](#2-users)
- [3. Product Purpose](#3-product-purpose)
- [4. Positioning](#4-positioning)
- [5. Operating Context](#5-operating-context)
- [6. Capabilities and Constraints](#6-capabilities-and-constraints)
- [7. Brand Commitments](#7-brand-commitments)
- [8. Evidence on Hand](#8-evidence-on-hand)
- [9. Product Principles](#9-product-principles)
- [10. Accessibility & Inclusion](#10-accessibility--inclusion)

</details>


---

## 1. Platform

[↑ Back to TOC](#table-of-contents)

RAnS Booking is a visitor reservation and operations platform for Rumah Anak Surga (RAnS) Semarang. It runs as a web React [SPA](./GLOSSARY.md#spa-single-page-app) for public visitors and administrators, backed by Google [Apps Script](./GLOSSARY.md#apps-script-gas) and Google Sheets, with Google Calendar and email integrations.

```mermaid
mindmap
  root((RAnS Booking))
    Public Visitors
      Booking wizard
      Availability
      Confirmation
      Self-service
    Admins / Pengurus
      Dashboard
      Booking operations
      Calendar & density
      Email templates
      Logs & RBAC
      Configuration
    Backend
      Google Apps Script
      Google Sheets
      Gmail
      Google Calendar
    Principles
      Dignity
      Clarity
      Operational calm
      Security
      Auditability
```

## 2. Users

[↑ Back to TOC](#table-of-contents)

- **Public visitors (primary):** Families, communities, and donors who want to book a visit to Rumah Anak Surga Semarang. Their situation is often time-constrained and emotionally sensitive; their job is to request a visit confidently and easily without disrupting the children’s routine.
- **Admin staff / Pengurus / Buna (primary):** Caregivers and administrators who review visit requests, manage capacity and schedules, communicate decisions, and maintain operational settings. Their job is to run visit operations reliably with minimal friction, even when juggling caregiving duties.

Both audiences are first-class. Future work should balance visitor ease with admin operational reliability.

## 3. Product Purpose

[↑ Back to TOC](#table-of-contents)

RAnS Booking is a visitor booking and management system for **Rumah Anak Surga (RAnS) Semarang**, a home for abandoned infants and toddlers. It exists to make visits possible in a way that protects the children’s routine, gives visitors a clear and respectful booking experience, and gives staff a dependable way to review, schedule, and communicate visit decisions. Success means visits are booked and managed accurately, with clear expectations, appropriate capacity control, and minimal operational burden on staff.

## 4. Positioning

[↑ Back to TOC](#table-of-contents)

RAnS Booking is a **routine-protective booking system** for a sensitive child-care institution. Unlike a generic booking form, it treats availability, approval, capacity, scheduling rules, and communication as safeguards for the children’s daily routine and the institution’s operating reality, not just calendar logistics.

## 5. Operating Context

[↑ Back to TOC](#table-of-contents)

- The product serves visit scheduling for a real child home (panti/rumah anak) where children’s rest, care routines, and group capacity constrain when visits can happen.
- Admin users are caregivers/administrators (Pengurus/Buna) who may have limited time and digital training; the interface must support clear, low-friction operation.
- Admin work may happen on **shared devices across shifts**; sessions, handover, login/logout, and visible state must be safe and clear.
- The system operates in a real-world context with existing contact channels (WhatsApp, email) and operational coordination outside the app.

## 6. Capabilities and Constraints

[↑ Back to TOC](#table-of-contents)

**Confirmed capabilities (from current product):**
- Public 4-step booking wizard (Identitas → Jadwal & Slot → Rencana Kunjungan → Konfirmasi) for visit requests, with live availability, slot/capacity rules, blocked dates, **special event days** (`full_day` locks the date to the event purpose; `time_window` reserves only the event window while normal purposes can book outside it), [lead time](./GLOSSARY.md#lead-time), and rest/break windows.
- Public booking confirmation with booking ID/confirmation code, calendar actions, and pre-filled WhatsApp messaging.
- Public self-service booking lookup/cancel/reschedule where enabled by product policy.
- Admin portal for booking review and actions (approve/decline/complete/no-show/cancel/reschedule), calendar/capacity views, email templates, activity logs, RBAC/access management, system configuration, and Google Sheets/Apps Script integration.
- Notification and automation support through the configured [backend](./GLOSSARY.md#backend) (transactional emails, calendar lifecycle sync, scheduled automations when using Apps Script).

**Confirmed constraints/facts to preserve:**
- Protect children’s routines and institutional operating rules through explicit availability, capacity, approval, and scheduling constraints.
- Data/runtime modes are part of the product reality: durable Google Sheets + Google Apps Script backend is the preferred/durable [production](./GLOSSARY.md#production) mode; local Express API and browser-local modes exist for development/fallback/self-hosted scenarios. Do not assume a single [deployment](./GLOSSARY.md#deploy--deployment) mode without checking configuration.
- Admin users are often non-technical caregivers; workflows must remain understandable and recoverable.
- Shared-device, shift-based admin usage requires clear [session](./GLOSSARY.md#session) boundaries and safe handover behavior.
- Real contact, identity, and operational assets must not be fabricated. Use confirmed organization details/assets only.
- Dates are treated as local calendar dates (`YYYY-MM-DD`) in product behavior; calendar-day meaning must not drift due to timezone conversion.

**Open decisions:**
- Any stricter data-retention, [PII](./GLOSSARY.md#pii-personal-data) handling, or compliance policy beyond current implementation behavior should be confirmed before being treated as binding.
- Specific device/browser support targets for shared-shift hardware should be confirmed if future work depends on them.

## 7. Brand Commitments

[↑ Back to TOC](#table-of-contents)

- **Name:** “Rumah Anak Surga” in product/navigation contexts; “Rumah Anak Surga Semarang” on first/formal mentions; “RAnS” only in compact/internal contexts.
- **Voice:** Indonesian, formal but warm. Use “Anda”; avoid “kamu/kalian”. Language should be clear, respectful, and plain enough for low digital literacy users.
- **Assets/identity:** Use existing confirmed logo and favicon/app icon assets in `public/assets/img/`; do not recolor, distort, or invent alternate logos/taglines/English brand names.
- **Contact identity (confirmed):** WhatsApp `0812-2605-7151` (`wa.me/6281226057151`), email `rans@rumahanaksurga.com`.

## 8. Evidence on Hand

[↑ Back to TOC](#table-of-contents)

- Product/design documentation: `README.md`, `docs/DESIGN.md`, `docs/USERGUIDE.md`, `docs/ADMIN-GUIDE.md`, `ARCHITECTURE.md`.
- Codebase implementation: `src/` (React/Vite/Tailwind frontend), `server.ts` + `server/` (local Express backend), `src/utils/gas/*.gs` and `google-apps-script/Code.gs` (Apps Script source/generated output).
- Confirmed brand assets: logo and icon set under `public/assets/img/` (referenced by `index.html` and design docs).
- Confirmed contact channels: WhatsApp and email shown in README/design docs.

**Absences / do not fabricate:** Do not invent testimonials, donor/customer quotes, impact metrics, pricing, partnerships, certifications, or compliance claims not present in confirmed project evidence.

## 9. Product Principles

[↑ Back to TOC](#table-of-contents)

1. **Protect the children’s routine first.** Scheduling, capacity, and approval rules are safeguards for care, not just workflow features.
2. **Be clear and respectful for everyone.** Public visitors and staff should understand what is happening, what to do next, and why, in plain Indonesian.
3. **Fit real operations.** Support non-technical caregivers, shared devices, shift handovers, and low-friction administration.
4. **Be trustworthy with real data.** Show accurate state, name where data is saved, preserve auditability, and never fabricate evidence or confirmations.
5. **Keep the system maintainable.** Prefer durable, understandable flows and configuration over fragile, operator-dependent workarounds.

## 10. Accessibility & Inclusion

[↑ Back to TOC](#table-of-contents)

- Target **WCAG 2.1 AA** as the baseline accessibility standard.
- Support **low digital literacy**: use plain, concrete Indonesian language; clear labels; actionable errors; minimal jargon; and recoverable flows.
- Admin and public flows must remain usable on common mobile and desktop devices; prioritize clarity and ease of use for non-technical caregivers.
- Shared-device/shift use requires accessible, obvious session state, login/logout, and handover cues to reduce mistakes.
