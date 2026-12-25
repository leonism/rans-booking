# Phase 5: Initialize the System

Sign in as the bootstrap Super Admin, review the organization settings, and verify the core booking system.

## Before you begin

Complete Phase 4. The Pages website and its `/buna/` administrator route must be deployed, and the Apps Script bootstrap properties must match the Google account you will use.

## 9. First administrator login and hardening

1. Open the deployed `/buna/` route.
2. Sign in with the exact Google account configured as `BOOTSTRAP_SUPERADMIN_EMAIL`.
3. Confirm the account is provisioned as Super Admin and can open **Access & Roles**.
4. Create at least one additional trusted administrator with least privilege and document a Super Admin recovery path.
5. Review organization name, contact details, timezone, operating hours, capacity, visit purposes, approval workflow, email templates and Calendar settings.
6. Confirm the correct accounts own the Spreadsheet, Apps Script project, Cloudflare project and deployment credentials.
7. Keep `LEGACY_KEY_AUTH_ENABLED=false` and enable MFA/2FA on administrator Google accounts.
8. Back up the Spreadsheet and document account and secret ownership.

## 13. Final verification checklist

- [ ] Apps Script GET `/exec` returns sanitized JSON.
- [ ] Apps Script Script Properties contain matching webhook secret, OAuth Client ID and Super Admin email.
- [ ] `initialSetup` completed and required scopes authorized.
- [ ] Worker health reports webhook mode.
- [ ] Worker MCP server card is reachable and `tools/list` returns six tools.
- [ ] Pages `RANS_BOOKING_GATEWAY_ORIGIN` points to the correct Worker origin.
- [ ] Pages `/api/health` and `/api/config` return valid JSON.
- [ ] Public feed contains no visitor names, emails, phone numbers, confirmation codes or admin-only data.
- [ ] Admin can sign in with the bootstrap Google account.
- [ ] AI client connects, lists tools, and runs read-only config/slot calls.
- [ ] Spreadsheet backup and account ownership are documented.

## Complete when

You have completed the instructions in this phase and verified the expected result.

## Next step

The core installation is complete. Continue to [Phase 6: Automation and Maintenance](/installation/06-automation) to configure optional deployment automation and operational ownership.
