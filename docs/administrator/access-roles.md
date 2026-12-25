---
title: Access & Roles
description: Manage administrator accounts, roles, permissions, and sessions.
---

# Access & Roles

This tab manages administrator accounts and role permissions. The backend enforces permissions independently of what the interface displays. It has two visible sections: **Users** and **Roles & Permissions**. A section may be hidden if your account cannot view it; when only one is available, the sub-navigation may not appear.

## Users

Users are displayed in a desktop table or mobile cards. Depending on permissions, you may add an administrator using Google email, display name, username, and initial role; review identity, role, status, and last successful Google sign-in; edit account details or role; disable an account; revoke sessions; or delete an account.

Verify the person's Google email and assign the least-privileged suitable role. Confirm the target identity before disabling, revoking sessions, or deleting. Destructive actions use confirmation dialogs.

## Roles & Permissions

The role list shows each role and its permission count. Select a role to view or edit its name, description, and grouped permission assignments. Depending on permissions, you may create a role, edit its details, assign permissions, save changes, or delete a role.

The built-in Super Admin role is protected from ordinary editing and deletion. A role may also be protected from deletion while assigned to users. Read-only inspection may be available without edit permission.

## Safe administration

User and role operations use separate permission families. Viewing, creating, editing, deleting, assigning permissions, and managing sessions can be gated independently. Do not infer effective access from the role name alone.

Do not share administrator accounts. Grant minimum access, verify the target before changes, review the effect of role changes on visible tabs/actions, and revoke sessions when access must be withdrawn.

Access management is unavailable in local demo mode. Use Google Sign-In and the configured backend for real account management. See [Troubleshooting](../TROUBLESHOOTING) and [Authentication & Access](../AUTHENTICATION).
