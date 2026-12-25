---
title: Notifications
description: Configure visitor and admin notifications, automation, calendar settings, and email templates.
---

# Notifications

The **Notifications** tab has five visible configuration sections.

- **Visitor Notifications:** email notifications sent to visitors. Check event enablement and the visitor address on the reservation.
- **Admin Notifications:** administrator recipients and service-level settings. Confirm recipients are authorized to receive visitor and operational information.
- **Automation Behavior:** automated reminders, thank-you messages, and related behavior. Review triggers and timing before enabling changes.
- **Calendar Settings:** Google Calendar synchronization and event details. Use the connection test when available.
- **Notification Email Templates:** template selection, subject/body editing, formatting, variable insertion, preview, and reset.

## Table of Contents

<details>
<summary>Show / hide</summary>

- [Edit an email template](#edit-an-email-template)
- [Save and permissions](#save-and-permissions)

</details>

## Edit an email template

[**↑ Back to TOC**](#table-of-contents)



1. Open Notification Email Templates and choose a message type.
2. Review subject and body.
3. Preserve supported template variables. Do not remove or rename variables without confirming renderer support.
4. Review the preview where available.
5. Save and wait for the result.
6. Send a test email only when the control is available and your account has the required permission.

Reset replaces the selected template with its default content and requires confirmation. The editor may also provide copy and undo actions.

## Save and permissions

[**↑ Back to TOC**](#table-of-contents)



Configuration edits generally require `config.edit`; test email sending requires `emails.send_test`. These permissions are separate. Some settings may remain visible in read-only mode. Use Save/Cancel and reopen the section to verify persistence.

If visitor mail is missing, check Visitor Notifications, the reservation email, and delivery integration. If admin mail is missing, check recipients. If reminders are unexpected, review Automation Behavior. If calendar events are missing, check Calendar Settings. For template rendering, preserve required variables and inspect the preview. See [Troubleshooting](../TROUBLESHOOTING).


