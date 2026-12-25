---
title: Settings
description: Manage public content, organization details, security, display formats, and integrations.
---

# Settings

The **Settings** tab has seven visible configuration sections.

- **Public Content:** public banners, success messages, and informational copy. Verify the visitor-facing result after saving.
- **WhatsApp:** public WhatsApp message template. Check content, links, and supported variables.
- **Public Links & Contact:** map, donation information, response hours, and public booking URL. Verify URLs and contact details.
- **Profile & Contact:** organization profile and manager contact information.
- **Session & Consent:** administrator session, consent, and audit-retention settings. Treat these as security/governance settings.
- **Display Format:** date, time, and timezone presentation. Confirm timezone before changing it.
- **Google Sheets & Script:** spreadsheet and Apps Script integration, webhook configuration, spreadsheet identity, setup guidance, and troubleshooting.

## Integration safeguards

Confirm the intended spreadsheet and environment before changing connection settings. Never expose webhook secrets or credentials in screenshots, documentation, or support requests. Do not replace production endpoints or credentials without authorization. After an authorized change, use the supported connection/synchronization check and review operational logs.

## Save and permissions

Most settings changes require `config.edit`; session-related operations may have additional permission requirements. Read-only accounts can inspect supported settings but cannot save. Use Save, wait for the result, reopen the section to verify persistence, and check the public site or integration where relevant.

See [Troubleshooting](../TROUBLESHOOTING), [Notifications](./notifications), and [Reservations](./reservation-setup).
