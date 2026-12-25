---
title: Activity Logs
description: Filter, review, and export recorded administrative activity.
---

# Activity Logs

The **Activity Logs** tab records administrative activity related to authentication, access, reservations, configuration, and automation.

## Filter records

The filter panel supports free-text search, action type, actor, start/end dates, outcome, and target type. Select **Apply filter** to run the query or **Reset** to clear filters. The result count appears with the list.

## Review a record

1. Apply filters to narrow the list.
2. Expand a row or open its detail view.
3. Review timestamp, action, actor, target, outcome, and available details.
4. Compare the event with the current reservation or configuration when investigating a change.

Details may include actor identity and role, target, request ID, IP/user-agent, and previous/new values when recorded. Not every event contains every field.

## Refresh, pagination, and export

Use **Refresh** to reload the query and **Previous/Next** to move through result pages. **Export CSV** is available only when permitted and matching records exist. Local browser-only demo mode does not provide server audit history and displays an unavailable-state explanation.

An audit record confirms that an event was recorded; it does not prove a downstream email or external calendar operation succeeded. Viewing requires the relevant audit-view permission; export requires `audit.export`. Treat exports as sensitive operational information. See [Troubleshooting](../TROUBLESHOOTING).
