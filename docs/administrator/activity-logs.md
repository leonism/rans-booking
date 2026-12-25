---
title: Activity Logs
description: Review the administrative audit trail and investigate changes.
---

# Activity Logs

The Activity Logs tab (`logs`) is the audit-oriented view for reviewing recorded administrative activity.

## Review the activity list

1. Open **Activity Logs**.
2. Set the available date, actor, action, or search filters to narrow the results.
3. Open or inspect a record to review the information provided by the interface.
4. Compare the recorded action with the affected reservation or configuration when investigating a change.

Available filters and record details depend on the current implementation and your permissions.

## What to look for

When investigating an issue, identify:

- The action recorded.
- The actor associated with the action, when available.
- The affected booking or configuration area.
- The timestamp and sequence of related events.
- Whether a subsequent action changed or reversed the original state.

Use the booking record and current configuration as supporting context. An audit entry is evidence of a recorded event, not necessarily proof that an external email or calendar operation succeeded.

## Export and permissions

Viewing the log requires `audit.view`. CSV export, when available, requires `audit.export`.

Handle exported audit data as operationally sensitive information. Share it only with people who need it for an authorized review.

## Troubleshooting

- If the list is empty, clear filters and widen the date range.
- If an action is missing, verify the selected time range and whether the relevant event is recorded by the application.
- If export is unavailable, check `audit.export`.
- If an event appears inconsistent, compare it with the current booking/configuration state and related records.
