# Phase 5: Initialize the System

The website is online. Now sign in as the first administrator, enter your organization's details, and make sure the booking process works as expected.

## Table of Contents

<details>
<summary>Show / hide</summary>

- [What you are doing in this phase](#what-you-are-doing-in-this-phase)
- [Before you begin](#before-you-begin)
- [First administrator login and hardening](#first-administrator-login-and-hardening)
- [Final checks before inviting visitors](#final-checks-before-inviting-visitors)
- [Installation is ready when](#installation-is-ready-when)
- [Next step](#next-step)

</details>

## What you are doing in this phase

[**↑ Back to TOC**](#table-of-contents)



The website is published, but it is not ready for visitors until an administrator has signed in and checked the organization's booking rules. This phase confirms that the right person has administrator access and that the public booking page shows the correct information.

## Before you begin

[**↑ Back to TOC**](#table-of-contents)



Complete Phase 4. The Pages website and its `/buna/` administrator route must be deployed, and the Apps Script bootstrap properties must match the Google account you will use.

## First administrator login and hardening

[**↑ Back to TOC**](#table-of-contents)



1. Open the deployed `/buna/` route.
2. Sign in with the exact Google account whose email address you entered in Apps Script as `BOOTSTRAP_SUPERADMIN_EMAIL` during Phase 2. This identifies the first account that receives full administrator access.
3. Confirm the account can open **Access & Roles** and has the Super Admin role. If you do not see this, stop and check the email address saved in Apps Script before proceeding.
4. Create at least one additional trusted administrator with least privilege and document a Super Admin recovery path.
5. Open **Settings** and review the organization name, contact details, timezone, operating hours, capacity, visit purposes, approval process, email templates, and Calendar settings. These details are shown to visitors or used when processing bookings.
6. Confirm the correct accounts own the Spreadsheet, Apps Script project, Cloudflare project and deployment credentials.
7. Keep `LEGACY_KEY_AUTH_ENABLED=false` and enable MFA/2FA on administrator Google accounts.
8. Back up the Spreadsheet and document account and secret ownership.

## Final checks before inviting visitors

[**↑ Back to TOC**](#table-of-contents)



Use this checklist with your technical administrator. It checks that the website, Cloudflare service, and Google backend are connected correctly.

- [ ] Apps Script GET `/exec` returns sanitized JSON.
- [ ] Apps Script Script Properties contain matching webhook secret, OAuth Client ID and Super Admin email.
- [ ] `initialSetup` completed and required scopes authorized.
- [ ] Worker health reports webhook mode.
- [ ] Worker MCP server card is reachable and `tools/list` returns six tools.
- [ ] Pages `RANS_BOOKING_GATEWAY_ORIGIN` points to the correct Worker origin.
- [ ] Pages `/api/health` and `/api/config` return valid JSON.
- [ ] Public feed contains no visitor names, emails, phone numbers, confirmation codes or admin-only data.
- [ ] Admin can sign in with the bootstrap Google account.
- [ ] Optional AI integration has been tested, if your organization plans to use it.
- [ ] Spreadsheet backup and account ownership are documented.

## Installation is ready when

[**↑ Back to TOC**](#table-of-contents)



The administrator can sign in, the organization settings are correct, the public booking page loads, and your technical administrator has confirmed every item in the checklist. Run a controlled test with your team before announcing the booking website to visitors.

## Next step

[**↑ Back to TOC**](#table-of-contents)



The core installation is complete. Continue to [Phase 6: Automation and Maintenance](/installation/06-automation) to configure optional deployment automation and operational ownership.


