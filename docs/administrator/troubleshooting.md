---
title: Troubleshooting & Reference
description: Shared checks, permission notes, and operational reference for administrators.
---

# Troubleshooting & Reference

Use this page for common checks across the administrator tabs.

## Start with these checks

1. Confirm that you are signed in with the intended Google account.
2. Check whether the portal is in demo/local mode or connected to the configured backend.
3. Review the sync or connection indicator before repeating a write action.
4. Clear search and date filters when expected records are missing.
5. Check the relevant permission when a tab, button, or export action is unavailable.
6. Reopen the affected record or configuration section after saving to verify the persisted state.

## Common symptoms

| Symptom | Checks |
|---|---|
| Cannot sign in | Confirm the Google account is provisioned, active, and authorized for the admin portal. |
| Admin tab is missing | Check the permissions assigned to the account. Tabs are permission-filtered. |
| Save reports offline/error | Check connectivity and sync status. Reopen the section before retrying to avoid duplicate changes. |
| Reservation is not visible | Clear filters, widen the date range, and refresh the list. |
| Date/time looks incorrect | Check timezone, display format, operating hours, and date-specific rules. |
| Calendar date is unavailable | Review operating days, breaks, blocked dates, recurring rules, special events, and capacity. |
| Email was not received | Check notification settings, recipient configuration, template variables, and the downstream email integration. |
| Audit export is unavailable | Check the `audit.export` permission. |

## Permission reference

These are key permission names referenced by the admin interface and guide:

| Permission | Purpose |
|---|---|
| `bookings.view` | View reservations |
| `bookings.create` | Create manual reservations |
| `bookings.export` | Export reservations |
| `calendar.view` | View the calendar |
| `calendar.manage` | Manage calendar actions |
| `config.edit` | Save configuration changes |
| `emails.send_test` | Send a test email |
| `audit.view` | View activity logs |
| `audit.export` | Export audit records |
| `users.*` | User-account operations, according to the assigned permission |
| `roles.*` | Role and permission operations, according to the assigned permission |
| `system.manage_sessions` | Manage administrator sessions |

The effective access is determined by assigned permissions, not only by the role label.

## Operational cautions

- Check existing reservations before changing availability or blocking dates.
- Do not assume that changing a configuration value retroactively updates existing bookings.
- Verify the public booking flow after changing availability, quotas, or reservation policies.
- Treat audit exports, visitor details, and integration configuration as sensitive operational information.
- Never disclose webhook secrets, API credentials, or other secret values.

## Related guides

Return to the [Administrator overview](./) and open the tab-specific guide for the workflow you are performing.
