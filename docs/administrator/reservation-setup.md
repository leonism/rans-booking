---
title: Reservations
description: Configure availability, operating schedules, date exceptions, quotas, forms, and booking flow.
---

# Reservations

The **Reservations** tab has 11 visible configuration sections.

## Table of Contents

<details>
<summary>Show / hide</summary>

- [Availability and operating schedule](#availability-and-operating-schedule)
- [Date exceptions](#date-exceptions)
- [Reservation behavior and limits](#reservation-behavior-and-limits)
- [Visitor form](#visitor-form)
- [Suggested sequence](#suggested-sequence)
- [Save and safeguards](#save-and-safeguards)

</details>

## Availability and operating schedule

[**↑ Back to TOC**](#table-of-contents)



- **Availability:** default slot interval and baseline operating-hour availability.
- **Operating Days:** open days and day-specific operating hours.
- **Break Hours:** recurring blocked time ranges on open days. Check for overlap with visitor sessions.

## Date exceptions

[**↑ Back to TOC**](#table-of-contents)



- **Special Events:** event dates, event-specific slot restrictions, and related visit-purpose rules.
- **Blocked Days/Times:** holidays, date exceptions, full-day closures, and date-specific blocked hours/slots. Review existing reservations first.
- **Recurring Blocked Dates:** repeating closure rules. Verify recurrence to avoid blocking unintended dates.
- **Blocked Time Policy:** override behavior for slots intersecting blocked periods. Understand permitted overrides before changing it.

## Reservation behavior and limits

[**↑ Back to TOC**](#table-of-contents)



- **Booking Flow:** approval, rescheduling, public self-service, status transitions, conditional auto-approval, and completion behavior.
- **Quota & Limits:** booking lead time, daily/per-slot capacity, administrator exceptions, and reservation-code settings.

## Visitor form

[**↑ Back to TOC**](#table-of-contents)



- **Form:** visit purposes offered to visitors. Keep names/descriptions clear.
- **Form Policy:** required fields and duplicate-reservation prevention. Test the public form after changing these rules.

## Suggested sequence

[**↑ Back to TOC**](#table-of-contents)



1. Set Availability and Operating Days.
2. Add Break Hours.
3. Configure Special Events, Blocked Days/Times, and Recurring Blocked Dates.
4. Review Blocked Time Policy.
5. Configure Booking Flow and Quota & Limits.
6. Review Form and Form Policy.
7. Test the public journey with representative dates, purposes, and visitor details.

## Save and safeguards

[**↑ Back to TOC**](#table-of-contents)



Select a section, edit only required values, review related settings, then use **Save** and wait for the result. Use **Cancel** to discard unsaved edits. Read-only accounts cannot save. Offline, slow, and error states may appear; reopen the section to verify persistence.

Check existing reservations before changing hours, dates, or quotas. A blocked date does not cancel existing reservations. Test high-impact changes in the public booking flow.

The source contains a reservation-automation component, but it is not included in the visible Reservations sub-navigation, so it is not documented as a selectable tab. See [Calendar](./calendar), [Notifications](./notifications), and [Troubleshooting](../TROUBLESHOOTING).


