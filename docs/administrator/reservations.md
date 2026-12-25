---
title: Home
description: Monitor daily booking activity and manage visitor reservations.
---

# Home

The first administrator tab is **Home**. The code still uses the internal tab ID `bookings`, but the visible label is Home. This workspace combines dashboard summaries with the reservation list and actions.

## Table of Contents

<details>
<summary>Show / hide</summary>

- [Dashboard](#dashboard)
- [Find a reservation](#find-a-reservation)
- [Create manually](#create-manually)
- [Manage reservations](#manage-reservations)
- [Export and permissions](#export-and-permissions)

</details>

## Dashboard

[**↑ Back to TOC**](#table-of-contents)



Four KPI cards may appear: **Status** (counts by reservation status), **Upcoming** (upcoming load against daily capacity), **Purpose** (visit-purpose breakdown), and **Trend** (registration trend). Cards can be rearranged; this changes your dashboard preference, not booking data. Selecting the pending status summary opens pending reservations.

## Find a reservation

[**↑ Back to TOC**](#table-of-contents)



1. Open **Home** and choose a status filter.
2. Search for the visitor or reservation. On desktop, global search opens with `Ctrl+K` or `⌘K`.
3. Change the sort order if needed.
4. Open a result to review visitor details, schedule, purpose, notes, status, and available actions.

The list adapts to screen size, using a table on larger screens and cards on smaller screens. Clear search and status filters if a reservation is missing.

## Create manually

[**↑ Back to TOC**](#table-of-contents)



1. Select the create-reservation action. On mobile it may appear as the plus action in bottom navigation; on desktop use the floating create action.
2. Complete visitor contact and reservation details.
3. Select an available date and time, review, then submit.
4. Return to Home and verify the reservation and status.

The action is permission-gated. The form applies configured availability, capacity, and reservation policies.

## Manage reservations

[**↑ Back to TOC**](#table-of-contents)



Open the detail view first. Depending on status, policy, and permissions, actions can include approve, decline, reschedule, cancel, complete, or mark no-show. Details may also expose status history and calendar synchronization. Some actions require confirmation. Supported status/schedule changes may provide an undo window, but external email or calendar effects may not be reversible.

## Export and permissions

[**↑ Back to TOC**](#table-of-contents)



**Export CSV** exports filtered results when available and permitted. It is disabled when no matching records exist. Viewing, creating, exporting, approving, declining, cancelling, completing, and rescheduling are separately permission-controlled. View access does not imply write access.

If an action's result is unclear, reopen the record before retrying to avoid duplicate operations. See [Troubleshooting](../TROUBLESHOOTING).


