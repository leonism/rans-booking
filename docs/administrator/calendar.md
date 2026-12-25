---
title: Calendar & Availability
description: Review reservations by date and manage calendar availability.
---

# Calendar & Availability

The Calendar tab (`calendar`) provides a date-oriented view of reservations and capacity. It complements the Reservations list; it does not replace the reservation record as the source for reviewing booking details.

## Calendar views

Use the available month, week, or agenda controls to change the date range and level of detail. Select a date to inspect the reservations and capacity information associated with that day.

The exact controls visible to you depend on the current application version and your permissions.

## Review a day

1. Open **Calendar**.
2. Navigate to the date you want to inspect.
3. Select the date or its capacity summary.
4. Review the listed reservations and remaining capacity.
5. Open a reservation when you need to inspect or manage the booking itself.

## Block or reopen availability

Calendar date-blocking changes reservation configuration. The write action requires both `calendar.manage` and `config.edit`.

1. Select the target date.
2. Review existing reservations and any existing date rules.
3. Choose the available block or reopen action.
4. Check the confirmation and the date being changed.
5. Save/confirm, then revisit the date to verify the result.

Before blocking a date, check whether confirmed reservations already exist. A date rule may affect new booking availability but does not mean existing reservations have automatically been cancelled or rescheduled.

## Calendar synchronization

Calendar-related settings are maintained in Reservation Setup / Notifications settings, depending on the control. Review the [Notifications & Email](./notifications) and [Reservation Setup](./reservation-setup) guides for configuration details.

## Permissions and troubleshooting

The Calendar tab requires `calendar.view`. Calendar management requires `calendar.manage` together with `config.edit` for configuration-backed date changes.

If a date appears unexpectedly unavailable, check operating days, operating hours, breaks, blocked dates, recurring rules, special events, and capacity rules in [Reservation Setup](./reservation-setup).
