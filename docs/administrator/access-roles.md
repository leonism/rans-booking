---
title: Access & Roles
description: Manage administrator accounts, role assignments, permissions, and sessions.
---

# Access & Roles

The Access tab (`access`) manages who can enter the administration portal and which actions they may perform.

## Access model

RAnS Booking uses permission-based access. The interface can hide tabs and controls that are not available to your account, and the backend independently enforces permissions when requests are made.

The application includes standard roles such as Super Admin, Administrator, Booking Manager, and Viewer. The actual permissions assigned to a role determine its effective access.

## Manage administrator accounts

Depending on your permissions, the account-management area may allow you to:

- Review administrator accounts.
- Add or provision an administrator.
- Edit account details or role assignments.
- Activate or suspend an account.
- Review account status.

Before changing an account, verify the identity and intended role of the person. Grant only the access needed for their responsibilities.

## Manage roles and permissions

1. Open **Access**.
2. Review the available roles and permission assignments.
3. Select the role that needs to change.
4. Confirm which modules and actions the role should access.
5. Save the change and verify the resulting access with the intended account.

Role and permission changes require the relevant `roles.*` permissions. User-account operations require the relevant `users.*` permissions. Do not infer access from a role's display name alone.

## Sessions

Session-management controls are restricted to authorized administrators and use the `system.manage_sessions` permission. Use session revocation when access must be withdrawn, such as after an account is suspended or a device is no longer trusted.

## Safe administration

- Never share a Google account or administrator login.
- Avoid assigning Super Admin access for routine operational work.
- Review role permissions before assigning a role to a new staff member.
- Re-check access after changing a role or account status.
- Keep a record of the reason for significant access changes.

## Common issues

If an administrator cannot sign in, confirm that the Google account is provisioned and active. If a tab or button is missing, check the account's assigned permissions and role configuration.
