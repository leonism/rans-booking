# Troubleshooting

Use this page to identify the right next check. Start with the guide for your role, confirm the current status, and avoid repeating an action that may already have succeeded.

Do not share passwords, confirmation codes, API tokens, webhook URLs containing credentials, or secret values when asking for help.

<details>
<summary>Table of Contents</summary>

- [Before you troubleshoot](#before-you-troubleshoot)
- [Visitor issues](#visitor-issues)
  - [No visit dates or time slots are available](#no-visit-dates-or-time-slots-are-available)
  - [The booking was submitted but is still pending](#the-booking-was-submitted-but-is-still-pending)
  - [I cannot find or manage an existing booking](#i-cannot-find-or-manage-an-existing-booking)
  - [I did not receive an email](#i-did-not-receive-an-email)
- [Administrator issues](#administrator-issues)
  - [Google Sign-In does not allow me into the admin portal](#google-sign-in-does-not-allow-me-into-the-admin-portal)
  - [A tab or action is missing](#a-tab-or-action-is-missing)
  - [A booking action is unavailable](#a-booking-action-is-unavailable)
  - [A configuration change does not appear](#a-configuration-change-does-not-appear)
  - [Notification email or calendar event is missing](#notification-email-or-calendar-event-is-missing)
- [Developer and deployment issues](#developer-and-deployment-issues)
  - [Local development appears to use live data](#local-development-appears-to-use-live-data)
  - [Pages cannot reach the Worker gateway](#pages-cannot-reach-the-worker-gateway)
  - [Worker reports webhook authentication errors](#worker-reports-webhook-authentication-errors)
  - [MCP confirmation fails](#mcp-confirmation-fails)
  - [API requests are rate-limited](#api-requests-are-rate-limited)
- [What to include when asking for help](#what-to-include-when-asking-for-help)

</details>

## Before you troubleshoot

1. Identify whether the issue affects a visitor, an administrator, a developer, or an integration.
2. Note the page or endpoint, the approximate time, and the exact non-sensitive error message.
3. If an API response includes `X-Request-Id`, keep that value for the system operator.
4. Do not retry a create, cancel, or reschedule action repeatedly if the result is unclear. First check whether the original request completed.

## Visitor issues

### No visit dates or time slots are available

- Check that the selected date is within the booking window shown on the public page.
- Availability can be affected by operating hours, lead time, capacity, blocked dates, rest periods, and special event rules.
- If the date should be available, contact the RAnS operator. Do not assume a full slot can be overridden.

See the [Visitor Guide](./USERGUIDE.md) and [FAQ](./FAQ.md).

### The booking was submitted but is still pending

A submitted request is not necessarily approved immediately. Its status follows the approval policy configured by RAnS. Check the status shown after submission and wait for the relevant follow-up communication. Do not submit the same request again just because it is pending.

### I cannot find or manage an existing booking

- Use the Booking ID and Confirmation Code shown after the original submission.
- Check that both values are entered correctly.
- Public lookup, cancellation, and rescheduling are available only when the service is enabled and the booking status/policy allows the action.
- If the action is unavailable, contact the RAnS operator using the contact details shown on the public page.

Keep the Confirmation Code private. See the [User Guide](./USERGUIDE.md).

### I did not receive an email

Email delivery depends on the notification settings and the configured delivery service. Check the email address supplied with the booking and the spam/junk folder. If the message is still missing, contact the RAnS operator.

## Administrator issues

### Google Sign-In does not allow me into the admin portal

- Confirm that you are opening the admin portal at `/buna/`.
- Sign in with the Google account provisioned by a Super Admin.
- RAnS Booking does not use an internal application password.
- If the account is not provisioned or the role is inactive, ask a Super Admin to review Access & Roles.

See [Authentication & Access](./AUTHENTICATION.md) and the [Administrator Guide](./ADMIN-GUIDE.md).

### A tab or action is missing

The available tabs and actions depend on the permissions assigned to the signed-in account. Ask a Super Admin to review the role and permissions. Do not try to bypass a missing control with a direct API request.

### A booking action is unavailable

The action may be disabled by the booking's current status, system policy, or the account's permissions. Open the booking details and check the displayed status. For rescheduling and public self-service, review the relevant policy settings.

### A configuration change does not appear

- Confirm that the save operation completed and showed its verification/read-back result.
- Check that the correct environment and connection mode are active.
- Refresh only after the save is confirmed. If the value still differs, ask an administrator to verify the backend configuration and permissions.

### Notification email or calendar event is missing

- Check the relevant notification or calendar setting and whether the event is enabled.
- Confirm the configured contact email or calendar destination.
- For Apps Script deployments, an operator may need to review Apps Script execution history, authorization, triggers, and the active deployed version.
- Do not paste email templates containing visitor data or credentials into a support request.

See [Email & Notifications](./EMAIL.md) and the [Administrator Guide](./ADMIN-GUIDE.md).

## Developer and deployment issues

### Local development appears to use live data

Stop before creating or changing a booking. Set `VITE_WEBHOOK_URL=""` in local `.env`, remove stale `rans-config` connection settings from the local browser profile, restart the server, and verify `GET /api/health` reports `mode: "api"`.

See [Developer Quickstart](./DEVELOPMENT.md).

### Pages cannot reach the Worker gateway

Check that the Pages runtime variable `RANS_BOOKING_GATEWAY_ORIGIN` points to the Worker origin, without an `/api` or `/mcp` path. Then check the Worker `GET /api/health` response. Do not change production variables without authorization.

### Worker reports webhook authentication errors

The Worker secret `RANS_BOOKING_WEBHOOK_SECRET` must match the Apps Script Script Property with the same name. Verify that both are configured in their intended secret stores. Never reveal or copy the values into logs, screenshots, source control, or chat.

### MCP confirmation fails

- Obtain a fresh preview before confirming a state-changing tool.
- Confirm using the exact same arguments and the returned `confirmationToken`.
- Tokens expire after five minutes. A changed payload requires a new preview.
- A preview does not perform the mutation.

See [Remote MCP Server](./integrations/MCP_SERVER.md).

### API requests are rate-limited

For HTTP 429, respect the `Retry-After` header or `retryAfter` value. Worker in-memory limits are per isolate; operators may also need to review Cloudflare edge rate-limiting rules.

See [REST API Integration](./integrations/REST_API.md) and [Integration Security](./integrations/SECURITY.md).

## What to include when asking for help

Provide only the minimum non-sensitive diagnostic information:

- Which role and page/endpoint are affected.
- Approximate date/time and timezone.
- Exact error code and sanitized message.
- HTTP status and `X-Request-Id`, if available.
- Whether the issue affects one user or multiple users.

Never include passwords, confirmation codes, full visitor records, access tokens, webhook secrets, or screenshots that expose personal data.


## Administrator reference

The visible administrator tabs are **Home**, **Calendar**, **Reservations**, **Notifications**, **Activity Logs**, **Access & Roles**, **Profile**, and **Settings**. Available tabs/actions depend on assigned permissions.

| Permission | Purpose |
|---|---|
| `bookings.view` | Home tab visibility and reservation viewing |
| `bookings.create`, `bookings.edit`, `bookings.approve`, `bookings.decline`, `bookings.cancel`, `bookings.complete`, `bookings.reschedule`, `bookings.export` | Reservation creation, changes, lifecycle actions, and export |
| `calendar.view`, `calendar.manage` | Calendar visibility and management |
| `config.view`, `config.edit`, `config.manage_integrations` | Configuration visibility, edits, and integration management |
| `emails.view`, `emails.send_test` | Notification settings visibility and test email |
| `audit.view`, `audit.export` | Activity log visibility and export |
| `users.view`, `users.create`, `users.edit`, `users.suspend`, `users.delete`, `users.assign_roles` | Administrator account operations |
| `roles.view`, `roles.create`, `roles.edit`, `roles.delete`, `roles.assign_permissions` | Role and permission operations |
| `system.view`, `system.manage_sessions` | System settings and session management |

Effective access depends on assigned permissions, not only the role label. Viewing, creating, editing, deleting, assigning permissions, and exporting may be checked separately. Check existing reservations before changing availability, quotas, or policies. A date closure does not cancel existing reservations. Treat visitor details, audit exports, and integration settings as sensitive. Never share passwords, confirmation codes, API tokens, webhook secrets, or credential-bearing URLs.

### Additional administrator checks

| Symptom | Checks |
|---|---|
| Save reports offline or an error | Check the connection/data mode and sync indicator. Reopen the section and verify the saved value before retrying. |
| A reservation is missing | Clear Home search/status filters, refresh, and check the selected date or status. |
| Date or time looks incorrect | Check the configured timezone and display format, then compare the booking's stored visit date/time. |
| A calendar date is unexpectedly unavailable | Review operating days/hours, break hours, blocked dates, recurring closures, special events, and quota/capacity. |
| Audit export is unavailable | Confirm that audit records are available and the account has `audit.export`. |
| A user or role section is missing | Confirm `users.view` or `roles.view`; each section can be permission-filtered independently. |
| Integration settings cannot be changed | Confirm `config.manage_integrations` and the relevant configuration access. Do not bypass the UI or expose credentials. |

Main-tab visibility is also permission-filtered: Home uses `bookings.view`; Calendar uses `calendar.view`; Reservations and Settings use `config.view`; Notifications uses `config.view` or `emails.view`; Activity Logs uses `audit.view`; Access & Roles uses `users.view` or `roles.view`. Profile is available to signed-in administrators.

For task instructions, see the [Administrator guide](./administrator/).
