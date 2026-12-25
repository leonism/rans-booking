---
title: Notifications & Email
description: Configure visitor and administrator notifications and email templates.
---

# Notifications & Email

The Notifications tab (`notifications`) contains notification-related configuration, including visitor email notifications, administrator recipients, automation behavior, calendar settings, and email templates.

## Configuration areas

The current configuration model includes:

- **Visitor notifications:** email notifications sent to visitors.
- **Administrator notifications:** administrator email recipients and service-level settings.
- **Automation:** reminders, thank-you messages, and other automated notification behavior.
- **Calendar settings:** synchronization and Google Calendar event details.
- **Email templates:** templates for pending registration, approval, schedule change, cancellation, rejection, visit reminder, and thank-you messages.

The exact fields and controls shown depend on the selected notification section and the permissions assigned to your account.

## Edit an email template

1. Open **Notifications**.
2. Select **Email Templates**.
3. Choose the relevant message type.
4. Review the subject and message content.
5. Preserve supported template variables. Do not rename or remove a variable unless you have confirmed that the template renderer supports the change.
6. Save the configuration and wait for the save result.
7. Review the resulting message through the application's supported notification flow.

Template changes require `config.edit`. Sending a test email, where the control is available, requires `emails.send_test`. Do not assume that permission to edit a template also grants permission to send a test message.

## Configure administrator recipients

Open the administrator-notification section and review the recipient addresses and notification policy. Confirm that recipients are current and authorized to receive visitor or operational information before saving.

## Reminders and automated messages

Review automation settings before enabling or changing reminders and follow-up messages. Check the timing and trigger conditions, then verify behavior using a controlled test booking where possible.

## Calendar notifications

Calendar synchronization and event details are configured in the calendar settings section. If a calendar event is missing or incorrect, check the integration settings and the booking's current state before changing the email template.

## Troubleshooting

- If a message is not sent, check notification enablement, recipient configuration, template content, and the relevant backend integration.
- If a template does not render as expected, restore required variables and test with a representative booking.
- If a test-email control is hidden, check `emails.send_test`.
- If changes do not persist, check `config.edit` and the configuration save status.
