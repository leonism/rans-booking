---
title: Reservation Setup
description: Configure operating hours, availability, quotas, and reservation policies.
---

# Reservation Setup

The Reservation tab (`reservation`) groups the rules that determine when visitors can book and what information or workflow applies to a reservation.

## Configuration areas

The configuration interface organizes settings into focused sections. The current source defines sections for:

- **Availability:** default slot interval and operating-hour defaults.
- **Operating days:** open days and day-specific operating hours.
- **Breaks / time blockers:** recurring blocked time ranges during operating days.
- **Special events:** event dates, slot restrictions, and related visit purposes.
- **Blocked dates:** holidays, exceptions, and date-specific blocked hours.
- **Recurring blocked dates:** repeating closure rules.
- **Blocked-slot policy:** override behavior for slots that intersect blocked periods.
- **Reservation flow:** approval, rescheduling, public self-service, status rules, auto-approval, and completion behavior.
- **Quota & limits:** booking lead time, slot/daily limits, admin exceptions, and reservation-code settings.
- **Visit purposes and form policies:** available visit purposes, required fields, and duplicate-reservation prevention.

Some configuration sections may be exposed through a scoped configuration view rather than one single long page.

## Recommended configuration order

1. Set the default availability interval and operating hours.
2. Define operating days and any day-specific hours.
3. Configure breaks and recurring time blockers.
4. Add holidays, blocked dates, and special-event exceptions.
5. Review blocked-slot override behavior.
6. Configure reservation approval, rescheduling, and completion rules.
7. Set booking lead time and quotas.
8. Review visit purposes and form requirements.

This order reduces conflicting rules and makes testing easier.

## Save and verify changes

1. Open **Reservation** and choose the relevant configuration section.
2. Change only the values required for the intended operational policy.
3. Review the full set of edited values before saving.
4. Use the save control and wait for its result.
5. A successful save is shown in the interface. Offline and error states are also handled by the save flow.
6. Test the public booking experience with a representative date and visit purpose.

The configuration save process normalizes several related settings, including time blockers, operation policies, notifications, calendar settings, public content, automation settings, security settings, and email templates. Avoid assuming that a field is saved independently of related configuration.

## Important safeguards

- Check existing reservations before changing hours, blocked dates, or quotas.
- Do not use a blocked date as a substitute for cancelling an existing reservation.
- Confirm timezone and date-format settings before diagnosing a date mismatch.
- Record the previous value before making a high-impact policy change.
- If the save reports offline or error, do not assume the change was applied. Reopen the section and verify.

## Related guides

- [Calendar & Availability](./calendar)
- [Notifications & Email](./notifications)
- [System Settings & Integrations](./system-settings)
