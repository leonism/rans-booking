---
title: System Settings & Integrations
description: Manage organization details, public information, display settings, and data integrations.
---

# System Settings & Integrations

The Settings tab (`settings`) groups organization-wide settings and external integration configuration.

## Configuration areas

The current configuration model includes:

- **Public content:** public banners, success messages, links, and informational content.
- **WhatsApp:** public WhatsApp message template.
- **Public links and contact:** map, donation, response-hours, and public booking URLs.
- **Organization profile and contact:** organization details and administrator contact information.
- **Security and display:** administrator sessions, consent, and audit-log retention settings.
- **Display format:** date, time, and timezone formats.
- **Google Sheets & Script:** spreadsheet, Apps Script webhook, and data-integration connection settings.

## Update public information

1. Open **Settings** and select the relevant public-content or contact section.
2. Review the current organization name, contact details, public links, and message content.
3. Change only the fields that need updating.
4. Check URLs and contact information carefully.
5. Save and verify the public-facing result on the visitor site.

## Date, time, and timezone

Review display-format settings when dates or times appear different between the admin portal, visitor flow, and connected calendar. Confirm the configured timezone before diagnosing a scheduling issue.

## Google Sheets and Apps Script

The Sheets/Script section contains integration configuration for the spreadsheet and Apps Script webhook. Treat these values as infrastructure settings.

- Do not paste secrets into documentation, screenshots, chat, or support tickets.
- Do not change webhook endpoints or credentials unless the integration owner has authorized the change.
- After an authorized change, verify the connection using the supported health or synchronization workflow.
- If synchronization fails, inspect the integration status and operational logs before changing booking data.

## Permissions and safeguards

Settings changes generally require `config.edit`; sensitive session operations require `system.manage_sessions`. The exact permission gate depends on the control.

Do not change production integration endpoints, credentials, or data connections as part of routine profile or content maintenance.
