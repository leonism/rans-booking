---
title: Access & Roles
description: Manage administrator accounts, roles, permissions, and sessions.
---

# Access & Roles

This tab manages administrator accounts and role permissions. The backend enforces permissions independently of the interface.

There are two visible sections. The account-management section is labelled **Access & Roles** in the current English interface. The second section is **Roles & Permissions**. A section may be hidden if your account cannot view it; if only one is available, the sub-navigation may not appear.

## Table of Contents

<details>
<summary>Show / hide</summary>

- [Access & Roles: administrator accounts](#access-roles-administrator-accounts)
- [Roles & Permissions](#roles-permissions)
- [Safe administration](#safe-administration)

</details>

## Access & Roles: administrator accounts

[**↑ Back to TOC**](#table-of-contents)



Accounts appear in a desktop table or mobile cards. Depending on permissions, you may add an administrator using Google email, display name, username, and initial role; review identity, role, status, and last successful Google sign-in; edit account details or role; disable an account; revoke sessions; or delete an account.

Verify the person's Google email and assign the least-privileged suitable role. Confirm the target identity before disabling, revoking sessions, or deleting. Destructive actions use confirmation dialogs.

## Roles & Permissions

[**↑ Back to TOC**](#table-of-contents)



The role list shows each role and its permission count. Select a role to view or edit its name, description, and grouped permission assignments. Depending on permissions, you may create a role, edit its details, assign permissions, save changes, or delete a role.

The built-in Super Admin role is protected from ordinary editing and deletion. A role may also be protected from deletion while assigned to users. Read-only inspection may be available without edit permission.

## Safe administration

[**↑ Back to TOC**](#table-of-contents)



User and role operations use separate permission families: `users.view/create/edit/suspend/delete/assign_roles` and `roles.view/create/edit/delete/assign_permissions`. Session management uses `system.manage_sessions`. Viewing, creating, editing, deleting, assigning permissions, and managing sessions can be gated independently.

Do not share administrator accounts. Grant minimum access, verify the target before changes, review the effect of role changes on visible tabs/actions, and revoke sessions when access must be withdrawn.

Access management is unavailable in local demo mode. Use Google Sign-In and the configured backend for real account management. See [Troubleshooting](../TROUBLESHOOTING) and [Authentication & Access](../AUTHENTICATION).


