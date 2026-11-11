# Rumah Anak Surga (RAnS) Booking Management System

A dedicated, lightweight visit and donor booking management system designed for **Rumah Anak Surga** (orphanage and nursery for infants and toddlers in Genuk, Semarang, Indonesia). The platform enables prospective visitors and donors to schedule guided visits through a slick mobile-friendly interactive wizard, while granting orphanage administrators full configurable control over time slots, approval modes, capacity caps, calendar views, and automated Google Workspace email notifications backed by Google Sheets.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> The following core design decisions have been established based on requirements and clarification:
> - **Architecture**: Full React web app featuring a built-in server proxy API and a bidirectional Google Sheets / Google Apps Script bridge (`Code.gs` webhook/doGet/doPost connector).
> - **Booking Wizard Scope**: Captures visitor name, email, WhatsApp number, visit date, available time slot, visitor count (adults/children), visit purpose (e.g., Silaturahmi/Play with kids, In-kind donation handover, Birthday/charity event, Routine inspection), and donation/notes.
> - **Configurable Scheduling Engine**: Admins can toggle between **Manual Approval** and **Instant Confirmation**, set custom slot intervals (30 min, 45 min, 1 hr, 2 hrs), configure operating days/hours (e.g. Tuesday–Sunday 09:00–16:30 with Friday prayer breaks), set max visitors per slot/day, and customize reminder intervals.
> - **Branding & Visual Language**: Follows Rumah Anak Surga's signature magenta/rose aesthetic (`#D81B60` / `#C2185B`) balanced with warm Indonesian institutional warmth, clear Bahasa Indonesia & English toggle, and WCAG AA contrast.

---

## 1. Product Requirements Document (PRD)

### 1.1 Objective & Context
Rumah Anak Surga (Jl. Gangin, Bangetayu Wetan, Genuk, Semarang) shelters vulnerable infants and toddlers, requiring strict yet welcoming visit coordination to safeguard the children's daily care routines, feeding schedules, and sleep hours. The booking system replaces ad-hoc WhatsApp message tracking with a structured, transparent, and respectful scheduling workflow.

### 1.2 User Personas
1. **Prospective Visitor / Donor (Public)**: Community members, families, corporate CSR representatives, or students wishing to deliver goods (diapers, formula milk, clothes) or spend time with the children. Needs an effortless, reassuring mobile booking experience with WhatsApp and email confirmations.
2. **Orphanage Administrator / Staff (Admin)**: Caregivers and administrative staff in Semarang who review pending requests, check daily visitor tallies, block dates (e.g., pediatric health visits or quarantine days), adjust slot intervals, and send automated notifications.

### 1.3 Public Visitor Experience (Wizard Flow)
- **Step 1: Visitor Identity & Contact**:
  - Full Name, Email Address, Indonesian WhatsApp Number (`+62...` auto-formatting and validation).
  - Institution / Community / Family Name (optional).
- **Step 2: Visit Purpose & Attendees**:
  - Visit Type: Silaturahmi & Play with Toddlers, Donation Handover (Susu/Pampers/Kebutuhan Pokok), Celebration / Tasyakuran Event, Volunteering / Healthcare Check.
  - Number of Visitors (with advice/limit warning for groups $\ge 5$).
  - Notes on planned donations or special requests.
- **Step 3: Date & Interactive Time Slot Selector**:
  - Interactive mini-calendar with real-time day status (Available, High Capacity, Fully Booked, Blocked/Holiday).
  - Dynamic time slot chips filtered by admin-configured intervals (e.g. 09:30 - 10:30, 11:00 - 12:00, 14:00 - 15:00) showing remaining visitor capacity.
  - Orphanage visit etiquette guidelines brief (quiet hours, sanitization notice, toddler photo consent terms).
- **Step 4: Review, Confirmation & Summary**:
  - Clean summary card with one-click edit to previous steps.
  - Consent checkbox for visit etiquette and data handling.
  - Instant submission with registration code (e.g., `RANS-202611-042`).
  - Add to Google Calendar / Download ICS action button.
  - Direct WhatsApp help contact button for urgent reschedule requests.

### 1.4 Admin & Operations Portal (Protected)
- **Authentication**: Secure credentials authentication (configurable username & password with secure session token and persistent storage).
- **Pending Approvals Queue**: Live triage dashboard for requests awaiting confirmation when manual mode is active, with instant 1-click Approve, Reschedule, or Decline (with custom reason) actions.
- **Calendar & Daily Capacity View**:
  - Visual monthly and weekly grid displaying total confirmed visitors per day against the safety threshold.
  - Color-coded daily density indicators (e.g., `< 5` green, `5-15` amber, `15+` red).
  - Day details drawer listing all approved slots, attendee tallies, and visitor notes.
- **Configurable Settings Panel**:
  - *Time Slot Configuration*: Slot duration (30 min, 45 min, 60 min, 90 min), start hour, end hour, lunch/break blackout windows (e.g. 11:30–13:00).
  - *Capacity Limits*: Maximum visitors per time slot, maximum total visitors per day.
  - *Approval Workflow Toggle*: Automatic Instant Approval vs. Manual Admin Approval.
  - *Operating Days*: Active weekday checklist (e.g., Tuesday through Sunday, closed Mondays for sanitization).
  - *Blackout Dates*: Add specific holidays, orphanage internal events, or quarantine dates.
  - *Email & Notification Triggers*: Customizable confirmation templates, pre-visit reminder hours (e.g., 24 hours prior), and post-visit thank you message with donation receipt link.
- **Google Sheets & Apps Script Bridge**:
  - Single-click Sync with Google Sheets database.
  - One-click copy for the Google Apps Script (`Code.gs`) source code ready to paste into `script.google.com` to deploy the webhook and automated Gmail/Google Calendar triggers.
  - Test webhook connectivity button with real-time payload tester.

---

## 2. Entity Relationship Diagram (ERD) & Google Sheets Schema

The application uses Google Sheets as the relational database, organized into four dedicated sheets:

```
┌────────────────────────────────────────────────────────┐
│                   BOOKINGS SHEET                       │
├────────────────────────────────────────────────────────┤
│ id (PK)                 : String (e.g. RANS-2026-001)  │
│ created_at              : ISO8601 Timestamp            │
│ visitor_name            : String                       │
│ email                   : String                       │
│ whatsapp                : String (+62...)              │
│ organization            : String (optional)            │
│ visit_date              : YYYY-MM-DD                   │
│ time_slot_start         : HH:mm (e.g. 10:00)           │
│ time_slot_end           : HH:mm (e.g. 11:00)           │
│ visitor_count           : Integer                      │
│ purpose                 : String (Enum)                │
│ donation_notes          : Text                         │
│ status                  : Pending | Approved |         │
│                           Declined | Completed         │
│ admin_notes             : Text                         │
│ confirmation_code       : String (unique)              │
│ reminder_sent           : Boolean (TRUE/FALSE)         │
│ thank_you_sent          : Boolean (TRUE/FALSE)         │
└───────────────────────────┬────────────────────────────┘
                            │
               1:N          │ References
                            ▼
┌────────────────────────────────────────────────────────┐
│                   SETTINGS SHEET                       │
├────────────────────────────────────────────────────────┤
│ key (PK)                : String                       │
│ value                   : String (JSON / String)       │
│ description             : String                       │
│ updated_at              : ISO8601 Timestamp            │
└────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────┐
│               BLOCKED_DATES_SLOTS                      │
├────────────────────────────────────────────────────────┤
│ id (PK)                 : String                       │
│ date                    : YYYY-MM-DD                   │
│ time_slot               : HH:mm (or "ALL_DAY")         │
│ reason                  : String (e.g. Sanitization)   │
│ created_by              : String                       │
└────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────┐
│                   ACTIVITY_LOGS                        │
├────────────────────────────────────────────────────────┤
│ id (PK)                 : String                       │
│ timestamp               : ISO8601 Timestamp            │
│ action                  : CREATE | APPROVE | DECLINE   │
│ target_booking_id       : String                       │
│ actor                   : Public | Admin               │
│ details                 : Text                         │
└────────────────────────────────────────────────────────┘
```

---

## 3. Technical Architecture & Data Strategy

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                            CLIENT VIEWPORT (React)                           │
│                                                                              │
│  ┌───────────────────────────────┐       ┌────────────────────────────────┐  │
│  │   Public Booking Wizard       │       │    Admin Portal Dashboard      │  │
│  │   - Step 1: Contact Info      │       │    - Pending Bookings Queue    │  │
│  │   - Step 2: Purpose & Donasi  │       │    - Calendar Density View     │  │
│  │   - Step 3: Slot & Etika RAnS │       │    - Slot & Capacity Config    │  │
│  │   - Step 4: Review & Conf.    │       │    - Sheets & Apps Script Sync │  │
│  └───────────────┬───────────────┘       └────────────────┬───────────────┘  │
└──────────────────┼────────────────────────────────────────┼──────────────────┘
                   ▼                                        ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                    NODE.JS / EXPRESS APPLET BACKEND ENGINE                   │
│                                                                              │
│  ┌────────────────────────┐  ┌───────────────────────┐  ┌─────────────────┐  │
│  │ /api/bookings (CRUD)   │  │ /api/config (Store)   │  │ /api/sync/sheet │  │
│  │ - Validation & Dedupe  │  │ - Dynamic Slot Math   │  │ - Direct Webhook│  │
│  │ - Status state machine │  │ - Blackout management │  │ - Google Auth   │  │
│  └───────────┬────────────┘  └───────────┬───────────┘  └────────┬────────┘  │
└──────────────┼───────────────────────────┼───────────────────────┼───────────┘
               │                           │                       │
               ▼                           ▼                       ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                    GOOGLE WORKSPACE & APPS SCRIPT BRIDGE                     │
│                                                                              │
│  ┌────────────────────────┐  ┌───────────────────────┐  ┌─────────────────┐  │
│  │ Google Spreadsheets    │  │ Gmail Service         │  │ Google Calendar │  │
│  │ - 4-Table DB Engine    │  │ - Visitor Notification│  │ - Automated Cal │  │
│  │ - Real-time auto sync  │  │ - Admin Alert email   │  │   Event Invite  │  │
│  └────────────────────────┘  └───────────────────────┘  └─────────────────┘  │
└──────────────────────────────────────────────────────────────────────────────┘
```

### 3.1 Apps Script Bridge (`Code.gs`)
The applet includes the exact ready-to-deploy Google Apps Script (`Code.gs`) code:
1. `doPost(e)`: Accepts booking creation, updates, and cancellations; appends to the Google Sheet and dispatches formatted HTML emails via `GmailApp.sendEmail`.
2. `doGet(e)`: Returns currently booked slots and blocked dates to keep the public wizard synchronized without exposing sensitive donor phone numbers.
3. `triggerPreVisitReminders()`: A scheduled Apps Script time-driven trigger (running every morning) that queries upcoming bookings within 24 hours and sends friendly visit reminders with location maps and toddler care guidelines.
4. `triggerPostVisitThankYou()`: Evening trigger that sends heartfelt thank-you notes to completed visitors with details on ongoing nursery needs.

---

## 4. Visual Identity & Design System

- **Aesthetic Direction**: Respectful, compassionate, transparent Indonesian non-profit design tailored for children's care and donor trust. Clean, warm, non-cluttered editorial feel.
- **Brand Colors**:
  - **Primary**: Deep Magenta (`#C2185B` / `#D81B60`), representing the warmth and love of Rumah Anak Surga.
  - **Primary Light & Accent**: Soft Rose (`#FCE4EC` / `#F8BBD0`) for focused states and subtle badge highlights.
  - **Neutral Surfaces**: Clean milk-white (`#FFFFFF`), warm off-white canvas (`#FAFAFA`), and subtle borders (`#E5E7EB`).
  - **Status Indicators**: Emerald Green for approved visits, Warm Amber for pending review, Crimson for declined/blocked slots.
- **Typography**: `Plus Jakarta Sans` for welcoming headlines and clean navigation, paired with high-legibility body prose and `tabular-nums` for calendar dates and visitor tallies.
- **Mobile First**: Optimized touch controls with min $44\text{px}$ targets, sticky review button, and instant WhatsApp link generator.

---

## 5. Execution Roadmap

1. **Backend & Data Foundation**:
   - Seed in-memory and file-backed configuration and sample bookings reflecting Semarang orphanage visit schedules.
   - Implement `/api/bookings`, `/api/config`, `/api/auth`, and `/api/sheets-bridge` Express endpoints.
   - Bundle production-ready `google-apps-script/Code.gs` and complete deployment instructions.
2. **Public Booking Wizard**:
   - Implement the 4-step interactive wizard with field validation (Indonesian phone format, email, date range checks).
   - Dynamic real-time slot generator respecting admin-configured intervals and booked capacities.
   - Booking confirmation view with instant Google Calendar invite generator (`.ics` and web link) and WhatsApp confirmation receipt.
3. **Admin Console & Dashboard**:
   - Staff login with session token authentication.
   - Overview KPI strip: Pending Requests, Today's Visitors, Week Capacity, Next Visit.
   - Interactive Calendar View with daily visitor density counters.
   - Triage table for instant Approval / Reschedule / Rejection with notification preview.
   - Configuration panel for slot duration, operating hours, capacity limits, and notification templates.
4. **Google Sheets / Apps Script Integration Hub**:
   - Webhook URL input and sync tester in the Admin Settings.
   - Full copy-paste Apps Script code generator with setup guide for non-technical orphanage staff.
5. **Compilation & Verification**:
   - Strict TypeScript validation, lint check, and comprehensive end-to-end testing of public and admin flows.
