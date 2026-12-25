# FAQ & Troubleshooting — RAnS Booking

Common questions and troubleshooting guidance for **RAnS Booking** users (public visitors and admins/operators).

> **Related:** visitors can follow [`USERGUIDE.md`](./USERGUIDE.md); staff and administrators should use [`ADMIN-GUIDE.md`](./ADMIN-GUIDE.md). See [documentation home](./index.md) for project overview and [`DESIGN.md`](./DESIGN.md) for UI/accessibility rules.

## Table of Contents

<details>
<summary>Show / hide</summary>

- [1. For visitors](#1-for-visitors)
- [2. For admins/operators](#2-for-adminsoperators)
- [3. Configuration, email, calendar, and integrations](#3-configuration-email-calendar-and-integrations)
- [4. Security, access, and privacy](#4-security-access-and-privacy)
- [5. Global search, shortcuts, and accessibility](#5-global-search-shortcuts-and-accessibility)

</details>


---

> **Note:** Answers below reflect current application behavior. If your experience differs, check the [backend](./GLOSSARY.md#backend) mode (webhook/API/local), active configuration, and deployed [Apps Script](./GLOSSARY.md#apps-script-gas) version.

 > [!TIP]
> Fast triage: check Pages `GET /api/health`, confirm `RANS_BOOKING_GATEWAY_ORIGIN` points to the intended Worker, then check the Worker upstream mode and Apps Script `ping_test`/`version`. Many issues are stale deployments or incorrect environment variables.

## 1. For visitors

[↑ Back to TOC](#table-of-contents)

```mermaid
flowchart TD
  A[Visitor issue] --> B{Type}
  B -->|Cannot select slot| C[Check closed/blocked dates<br/>capacity, lead time, breaks/event day]
  B -->|No email received| D[Check spam, email address<br/>notification toggles, logs]
  B -->|Want to change/cancel| E{Self-service active & eligible?}
  E -- Yes --> F[Use Manage Booking<br/>Booking ID + Confirmation Code]
  E -- No --> G[Contact RAnS operator<br/>with Booking ID]
  B -->|Lost confirmation code| H[Check email/screenshot<br/>or manual verification via operator]
```

**Q: Why can't I select a date or time slot?**  
A: A [slot](./GLOSSARY.md#slot) may be unavailable because the date is in the past, the day is closed, the date is blocked (explicit/recurring), slot/daily capacity is full, the time falls in a break/rest/blocked window, the lead-time requirement is not met, or the date/slot conflicts with a **Special Event Day** rule. For `full_day` events the whole date is reserved for the event purpose; for `time_window` events only the event window is reserved and normal purposes can book outside it. Try another date/time.

**Q: Why did a slot that looked available suddenly become unavailable when I submitted?**  
A: Availability is revalidated on submit/reschedule. Another visitor may have just taken the slot, or rules/capacity may have changed. Choose another available slot; your entered data usually remains.

**Q: I submitted the form — what does my status mean?**  
A: If manual approval mode is active, requests usually start as *pending* (`pending`) until reviewed by an operator. If auto-confirm is active or auto-approve conditions are met, the booking may become `approved` immediately. Check the success screen and configured email/notifications.

**Q: Why was my booking immediately “Approved” when I expected to wait?**  
A: Initial status depends on approval mode and auto-approve rules. `auto_confirm` mode or satisfied auto-approve conditions can approve a booking immediately; otherwise it enters `pending`.

**Q: I didn't receive an email.**  
A: Confirm your email address is correct, check spam/promotions, and wait a moment. Email delivery depends on backend/notification event configuration, Gmail/Apps Script permissions, and the active [deployment](./GLOSSARY.md#deploy--deployment) mode.

**Q: Can I change my schedule after submitting?**  
A: Yes, **if public self-service is enabled and policy allows it**. Open **Manage Booking** on `/` or the success screen, then enter your **[Booking ID](./GLOSSARY.md#booking-id)** and **[Confirmation Code](./GLOSSARY.md#confirmation-code)**.

- **`pending` or `approved` status:** can be rescheduled through self-service if admin enables **Public Self-Service** (`publicSelfServiceEnabled`) and **public reschedule** (`publicRescheduleEnabled`).
- **`completed` / `declined` / `cancelled` / `no_show` status:** cannot be rescheduled through self-service. For completed bookings, the system shows a CTA to create a new reservation.
- **Still validated:** the new slot must be available and pass capacity/public rule validation.

> **Default:** Public Self-Service is off by default. If the feature is unavailable, contact RAnS operators (WhatsApp/official contact) with your Booking ID.

**Q: Does rescheduling change my Booking ID or Confirmation Code?**  
A: No. Rescheduling updates the visit date/slot, but the Booking ID and Confirmation Code remain the same.

**Q: What's the difference between Booking ID and Confirmation Code?**  
A: **Booking ID** is the reservation identifier (for reference/communication). **Confirmation Code** is the verification code for public self-service; use both when opening **Manage Booking**. Save both from the success screen.

**Q: I lost my Confirmation Code. How can I manage my reservation?**  
A: Check your confirmation email, screenshot, or personal notes from the success screen. If unavailable, contact RAnS operators with your Booking ID and matching identity for manual verification.

**Q: Why can't I cancel/reschedule through Manage Booking?**  
A: Common causes: public self-service is disabled; the action is disabled by admin policy (`publicCancelEnabled` / `publicRescheduleEnabled`); booking status is not eligible (e.g. `completed`, `declined`, `cancelled`, or `no_show`); or the Booking ID + Confirmation Code combination does not match. For reschedule, the target slot must also be available and pass capacity validation.

**Q: Can I make more than one visit booking?**  
A: Yes. Each submission creates a new reservation with a different Booking ID and Confirmation Code. Save each reservation's codes to manage them separately.

**Q: Can I create a new reservation from a completed booking?**  
A: Yes. If you open a `completed` booking in Manage Booking (when self-service is active), the system shows a CTA to create a new reservation. You can also create a new reservation directly from `/`.

**Q: I entered the wrong name/email/WhatsApp/group size. What should I do?**  
A: Public self-service currently focuses on lookup/cancel/reschedule (per policy). For identity/detail corrections not available in self-service, contact RAnS operators with your Booking ID and the correct information.

**Q: Can I still come if I haven't received an approval email?**  
A: Follow your reservation's official status. If status is still `pending`, wait for the operator's decision. Check the success screen, spam folder, and contact operators with your Booking ID if clarification is needed.

**Q: What is a Special Event Day?**  
A: A Special Event Day is a date configured for a specific festive/event purpose (e.g. RAnS anniversary, Maulid Nabi, Eid). It supports two coverage modes: `full_day` closes normal visit purposes for the whole date and locks the wizard to the event purpose; `time_window` reserves only the configured start-end period for the event purpose, while normal purposes can still book outside that period. Admins manage event days in **System Configuration > Availability > Special Event Days**.

## 2. For admins/operators

[↑ Back to TOC](#table-of-contents)

```mermaid
flowchart TD
  A[Admin issue] --> B{Category}
  B -->|Login/access| C{Symptom}
  C -->|Cannot sign in with Google| C1[Check provisioned/active account<br/>Check OAuth Client ID & origin]
  C -->|403/permission denied| C2[Check role/permission<br/>Contact Super Admin]
  B -->|Booking operations| D{Symptom}
  D -->|Cannot approve/edit| D1[Check status, permission,<br/>slot/capacity/rule]
  D -->|Need to reverse action| D2[Use Undo<br/>if toast available]
  B -->|Data/config| E{Symptom}
  E -->|Config not saved| E1[Check verified save message<br/>Check webhook/connection]
  E -->|Different data across devices| E2[Check same webhook URL<br/>not local mode]
```

**Q: I can't log in / my [session](./GLOSSARY.md#session) keeps expiring.**  
A: Make sure you sign in with a Google account that is provisioned in **Access & Roles** and active. Check `VITE_GOOGLE_CLIENT_ID`/`GOOGLE_OAUTH_CLIENT_ID`, authorized JavaScript origins, webhook/backend connection, and deployed Apps Script version. Sessions can end due to expiry (`securitySettings.sessionTimeoutHours`), logout, suspension, role/permission changes, or admin session revocation. For valid sessions, CacheService eviction/the 6-hour cache cap should be handled automatically by `AdminSessions` rehydration; if you are still logged out early, deploy the latest Apps Script version, then check `AdminSessions`/`ErrorLogs`. If using the legacy key bridge, ensure it is intentionally enabled temporarily.

**Q: Data is out of [sync](./GLOSSARY.md#sync--synchronize) or I see sync errors.**  
A: Click **Refresh**. In webhook mode, check the [`/exec` URL](./GLOSSARY.md#web-app-exec-url), Apps Script deployment status, script permissions, and connectivity. [Webhook](./GLOSSARY.md#webhook) mode does not automatically fall back to local mode to prevent stale data.

**Q: I saved configuration but changes don't appear on other devices.**  
A: Make sure the save message confirms it was saved to the correct destination (e.g. Google Spreadsheet) and not a "not verified" warning. Save again after fixing connection/deploy issues. Remember, Apps Script code changes require deploying a new version.

**Q: The calendar shows numbers on past dates — is that available quota?**  
A: For past operational days, the calendar shows **historical occupancy records** (`x/y`) with a muted style for performance review, not slots that can still be booked.

**Q: Certain buttons/actions don't appear on a reservation.**  
A: Actions depend on booking status, role, and configuration. Example: approve/decline only for `pending`; rescheduling `pending` requires `allowPendingScheduleEdit`; rescheduling `approved` requires `allowApprovedScheduleEdit`; **viewer** accounts cannot perform write actions. Open booking details for full context.

**Q: Can admins reschedule an already approved (`approved`) booking?**  
A: Yes, **if** the **Allow reschedule when Approved** toggle (`allowApprovedScheduleEdit`) is active in **System Configuration → Reservation Flow**. It is off by default. During reschedule, the system still validates slot/capacity; if date/time is unchanged, it returns `unchanged` without rewriting/emailing/logging. If changed, schedule-change email and calendar sync may run per configuration.

**Q: Why does rescheduling `pending` or `approved` fail?**  
A: Check the relevant toggle (`allowPendingScheduleEdit` / `allowApprovedScheduleEdit`), role/permission, booking status, and target slot validation (slot/daily capacity, lead time, closed day, blocked date, time blocker, or policy rule). If no date/time changed, UI/backend may treat it as unchanged.

**Q: Does rescheduling change the booking status?**  
A: No. Rescheduling changes the date/slot (and may trigger schedule-change email/calendar sync), but the booking status remains the same as long as the action is valid.

**Q: Does Undo resend email to the visitor?**  
A: No. Admin status/reschedule actions use confirm first, then an 8-second undo window. During the window no status/schedule/email is finalized. If you click **Undo** before finalization, nothing is sent. If you let the timer expire or close the toast (**X**), the action finalizes and the related email/calendar side effect runs once (if enabled/eligible). If undo happens after commit already started/completed, the system restores the previous status/notes/schedule with `skipNotification`, so notification emails are not resent. Calendar sync still runs so calendar state matches the restored booking.

**Q: What's the difference between `declined`, `cancelled`, and `no_show`?**  
A: `declined` = request rejected during review; `cancelled` = reservation cancelled (by admin/visitor per policy); `no_show` = approved guest did not attend. All three close the reservation without a completed visit, but their operational context and reporting differ.

**Q: When should I mark `completed` vs `no_show`?**  
A: Use `completed` if the visit happened. Use `no_show` if the guest did not attend the approved schedule. Avoid marking `cancelled` for no-shows to keep reports accurate.

**Q: Do existing bookings get cancelled when a date is closed/blocked?**  
A: No. Closing/blocking a date prevents new reservations on that date, but existing bookings are not automatically cancelled. Follow up on existing bookings manually if needed.

**Q: Can admins create bookings outside public rules?**  
A: Depends on admin exception configuration (e.g. lead time/slot/day override, blocked-slot override) and rules still in effect. Backend still validates; exceptions only apply when explicitly allowed by configuration.

**Q: Why can't I press save/change status/add account buttons?**  
A: Your account may not have the required [RBAC](./GLOSSARY.md#rbac-role-based-access-control) [permission](./GLOSSARY.md#permission) (e.g. Viewer role or limited custom role). The UI hides/disables actions based on permissions, but the backend remains the authority and will reject requests without permission. Contact a Super Admin for role/permission adjustments.

**Q: Can I change my own display name/username?**  
A: Yes. In **Access & Roles → Admin Accounts**, find your **Your account** row and click **Edit profile**. You can change **Display name** and **Username** without `users.edit` permission. Username must be 3–32 characters, only letters/numbers/dots (`.`)/underscores (`_`)/hyphens (`-`), no spaces, and unique. Changes to other users' roles/status remain permission-gated.

**Q: When is "Block This Date" / "Close This Date" useful?**  
A: Use it for ad-hoc closure on a specific date while reviewing that day in **Calendar & Density → Daily Detail**. Examples: sudden internal activity, maintenance, operational emergency, or need to hold new reservations for a specific date. This adds an explicit date block so the date cannot be selected for new reservations; existing reservations are not automatically cancelled and can be reopened anytime.

**Q: What's the difference between "Block This Date" and "Closures & Date Blocks" in System Configuration?**  
A: Both relate to explicit date blocking, but the workflow differs. **Block This Date** in Daily Detail is a quick operational shortcut for the currently selected date (capacity/active reservation context visible). **Closures & Date Blocks** in **System Configuration → Availability** is a combined module for managing: (1) full-day closed dates (saved immediately, can undo), and (2) time-range blocks on specific dates (draft, saved when saving configuration). Recurring closure patterns are managed separately as recurring context/patterns.

**Q: Why does a Log Aktivitas entry show `Automation` as the actor?**  
A: `Aktor` records who or what triggered the action. A signed-in admin identity appears when an admin performs the action from the UI (the log also includes actor email/role, request ID, and user agent when available). `Automation` appears when a scheduled GAS job performs it, such as auto-completing an approved booking after the grace period or sending a daily thank-you catch-up for a completed booking where `thankYouSent` is still false. The same action, like `EMAIL_THANK_YOU`, can have either actor depending on the trigger. See [Email: Terima kasih](./EMAIL.md#8-terima-kasih-post-visit) and [Architecture §7.5 Side effects](./ARCHITECTURE.md#75-side-effects).

**Q: Where can I see booking status progress/history?**  
A: Open booking detail in admin **Reservasi**. The **Status Progress** section shows timeline events (registration + each status change) with timestamp, actor, and how it happened (`Manual`, `Otomatis/Automated`, or `Publik/Public submit`). The same events are also recorded in **Log Aktivitas** (audit trail). Old records created before this feature may show limited metadata.

### Why does `npm run dev` show/edit real Google Sheet data?

Because data mode is chosen at **runtime**, not by `npm run dev`. If `VITE_WEBHOOK_URL` or the stored webhook URL in `rans-config` points to a real Apps Script `/exec`, frontend requests use the configured webhook backend. In production, the browser calls the same-origin Pages Function, which proxies to the Worker; the Worker authenticates with the Apps Script webhook secret before forwarding to GAS. A live configuration can therefore read/write the real Sheet.

To run an isolated sandbox:
- blank `VITE_WEBHOOK_URL` and restart dev;
- clear stored webhook URL in `/buna` (or clear `rans-config`);
- confirm requests go to `/api/*` (Local API, in-memory/ephemeral) or browser-local mode;
- for safe webhook testing, use a separate staging Apps Script deployment + test Sheet.

See Data modes in root `README.md` (section 5) and [Architecture](./ARCHITECTURE.md#3-runtime-topology-the-three-data-modes).

## 3. Configuration, email, calendar, and integrations

[↑ Back to TOC](#table-of-contents)

```mermaid
flowchart TD
  A[Config/integration issue] --> B{Type}
  B -->|Config save| C[Check saved & verified message<br/>Don't close tab while saving]
  B -->|Email| D{Symptom}
  D -->|Email not sent| D1[Check notification/event toggles<br/>Template & Gmail permission<br/>ErrorLogs/Execution log]
  D -->|Undo resends email| D2[Undo uses skipNotification<br/>email not resent]
  B -->|Calendar| E[Check calendar sync active<br/>Use Resync Calendar<br/>Check Calendar ID/permissions]
  B -->|Webhook/Sheets| F[Use /exec URL<br/>Deploy New version after Code.gs update]
```

**Q: Why does a new feature still show “Unknown action” after updating `Code.gs`?**  
A: Pasting code into the Apps Script editor is not enough. You must **Deploy → Manage deployments → Edit → New version → Deploy** so the `/exec` URL runs the latest version. After that, run a test ping/refresh admin.

**Q: What's the difference between Webhook, Local API, and Browser-local modes?**  
A: **Webhook** = persistent data in Google Sheets/Apps Script (recommended for production). **Local API** = local Express server, in-memory data (lost on restart). **Browser-local** = data in the device browser; not suitable for multi-device [production](./GLOSSARY.md#production) and has no server audit trail.

**Q: Why is Activity Log empty or says unsupported?**  
A: Server activity logs are available in webhook/API modes. Browser-local mode does not store server audits. In webhook/API mode, clear filters, expand the date range, and check audit retention (`securitySettings.auditRetentionDays`).

**Q: Test email fails.**  
A: Ensure the email backend (Apps Script/Gmail) is configured and has required permissions. In non-Apps Script local server mode, test email sending may be unsupported. Also check error messages, Apps Script execution logs, and admin recipient configuration.

**Q: Is a thank-you email always sent when a booking is completed?**  
A: Not always. Thank-you depends on notification/automation configuration, eligibility, and the `thankYouSent` flag to prevent duplicates. Undo triggering `skipNotification` also does not resend notification emails.

**Q: Are status emails always sent when status changes?**  
A: Not always. Depends on event/configuration: approval/decline/schedule change can send emails per template/toggle; `no_show` and `cancelled` do not send status emails; completed sends thank-you only if eligible and not already sent; undo uses `skipNotification`.

**Q: Are reminders sent at the exact minute?**  
A: Reminders are processed by the hourly automation trigger according to lead-time configuration and execution window. Treat this as operational automation, not second-precision guarantee.

**Q: What is `{{bookingURL}}` in email templates?**  
A: A variable to insert the configured public booking URL. If empty, the system may use a default [fallback](./GLOSSARY.md#fallback) per implementation. Make sure the production URL is correct before sending emails to visitors.

**Q: What happens to calendar events when booking status changes?**  
A: Generally: `approved`/reschedule can create or update an event; `declined`/`cancelled`/`no_show` can remove the event; `completed` usually keeps the event. Final behavior follows calendar configuration and backend mode.

**Q: Why is “Resync Calendar” needed?**  
A: Use it if booking status and calendar event appear out of sync (e.g. after network, permission, or deployment issues). Resync reruns the calendar lifecycle for that booking (webhook/GAS mode).

**Q: Do `maxVisitorsPerDay` or other quota changes affect existing bookings?**  
A: Configuration changes affect validation/availability for new bookings or future schedule changes. Existing bookings are not automatically cancelled just because quotas change.

## 4. Security, access, and privacy

[↑ Back to TOC](#table-of-contents)

```mermaid
flowchart TD
  A[Access/security issue] --> B{Symptom}
  B -->|Cannot sign in| C[Check provisioned/active account<br/>OAuth Client ID & origin<br/>Webhook/backend]
  B -->|Session expires quickly| D[Check sessionTimeoutHours<br/>logout/suspend/role change<br/>session revocation<br/>deploy latest GAS for rehydration fix]
  B -->|Action denied 403| E[Check role permission<br/>Backend enforcement is source of truth]
  B -->|Data privacy concern| F[Public PII sanitized<br/>Export CSV only to trusted locations<br/>Audit retention per config]
```

**Q: How does admin login work?**  
A: Admins sign in using **[Google Sign-In](./GLOSSARY.md#oauth--google-sign-in)**. The backend verifies the Google ID [token](./GLOSSARY.md#token) and maps the email to an active `AdminUsers` account. The browser stores the app session token (not the Google password); sessions expire per `securitySettings.sessionTimeoutHours` and are revoked on logout/suspension/role/permission changes. Server-side rehydration from `AdminSessions` covers CacheService eviction; the UI retries a transient auth failure once before forcing re-login.

**Q: What's the difference between Super Admin, Administrator, Booking Manager, and Viewer?**  
A: These are default RBAC roles. **Super Admin** has full access including access management. **Administrator** manages operations/config but Roles & Permissions is read-only. **Booking Manager** focuses on booking operations. **Viewer** is read-only. Final permissions are enforced by the backend; UI only hides/disables actions.

**Q: Is visitor data visible on the public page?**  
A: Public data is [sanitized](./GLOSSARY.md#sanitized-data) for public availability/operational needs. Full [PII](./GLOSSARY.md#pii-personal-data) (contact details/full admin notes, etc.) is only available through authenticated admin access.

**Q: How long are audit logs kept?**  
A: Depends on `securitySettings.auditRetentionDays`. `0` means keep forever; values > 0 allow automatic pruning by the [scheduled trigger](./GLOSSARY.md#cron--scheduled-trigger).

**Q: Should I be careful when exporting CSV?**  
A: Yes. Booking/log CSVs may contain operational data or PII. Store only in trusted locations, limit access, and delete according to your organization's internal policy.

## 5. Global search, shortcuts, and accessibility

[↑ Back to TOC](#table-of-contents)

```mermaid
flowchart TD
  A[Need fast search/navigation] --> B{Need}
  B -->|Find booking/entity| C[Ctrl/Cmd+K or / or F<br/>Use filters: status:, email:, wa:, id:]
  B -->|Shortcut not working| D[Ensure focus not in input/textarea/select<br/>Check dialog/palette open]
  B -->|Keyboard accessibility| E[Tab/Shift+Tab, Esc, Enter/Space<br/>Dialog focus trap, skip link, aria labels]
```

**Q: How do I quickly search bookings without scrolling the table?**  
A: Use `Ctrl/⌘+K` or `/`/`F` to open global search. You can search name, email, WhatsApp, ID, or use filters like `leo status:completed`, `email:budi`, `wa:0812`.

**Q: Why don't letter shortcuts work while I'm typing?**  
A: This is intentional. Single-letter shortcuts are disabled when focus is in input/textarea/select/contenteditable so they don't interfere with typing.

**Q: Can the dashboard be used with keyboard?**  
A: Many core functions support keyboard: focus navigation, admin shortcuts, dialogs with focus trap/Escape, and controls with labels/`aria-keyshortcuts`. If you find a hard-to-access control, record it as an accessibility gap to fix.

**Q: Are statuses distinguished by color only?**  
A: No. Statuses are displayed with text labels and color/badges. This helps accessibility and reduces ambiguity when scanning quickly.
