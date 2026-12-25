---
title: Reservations & Dashboard
description: Monitor booking activity and manage reservations from the admin dashboard.
---

# Reservations & Dashboard

The Reservations tab (`bookings`) is the main daily operations workspace. It combines the dashboard summary and reservation list.

## Interface overview

The page may include KPI summary cards, booking filters, a reservation table or list, and booking detail views. The available controls depend on the permissions assigned to your account.

Use the KPI cards as a quick overview, then use the list and filters to locate the individual reservation that needs attention. On mobile, the create-booking action may appear as a central plus button in the bottom navigation.

## Find and review a reservation

1. Open the admin portal at `/buna/` and select **Reservations**.
2. Review the summary cards for a high-level view of current booking activity.
3. Use the available search and filters to narrow the reservation list.
4. Open the relevant reservation to inspect its details before taking action.
5. Confirm the visitor, requested date/time, visit purpose, and current status.

## Create a manual reservation

1. Select the create/manual booking action, if it is available to your role.
2. Complete the required visitor and visit details.
3. Select an available date and time.
4. Review the information for accuracy and submit.
5. Confirm that the new reservation appears in the list with the expected status.

Manual creation requires `bookings.create`. If the action is unavailable, ask an administrator with the appropriate permission.

## Manage a reservation

Depending on the current status and your permissions, the interface may allow you to approve, decline, cancel, complete, or reschedule a reservation.

1. Open the reservation details.
2. Choose the relevant action.
3. Read the confirmation prompt and check the booking details again.
4. Confirm only when the intended change is correct.
5. Verify the resulting status or schedule in the reservation view.

The application uses a confirmation and undo flow for supported status and schedule actions. The existing admin interface provides an eight-second undo window. An undo before finalization cancels the pending action; after an action has committed, undo restores the prior booking state through a compensating update. Do not assume an email or external side effect can always be recalled.

## Export and permissions

Reservation export is permission-gated by `bookings.export`. Other actions have their own booking permissions, including `bookings.view`, `bookings.create`, and the relevant status-change or reschedule permission. A user who can view a reservation is not automatically allowed to change it.

## Common checks

- If a reservation is missing, clear restrictive filters and verify the date range.
- If an action is unavailable, check your role and the reservation's current status.
- If a newly created booking is not visible, refresh the list and check the sync indicator.
- If a change appears delayed, wait for the action to finish and then reopen the reservation.
