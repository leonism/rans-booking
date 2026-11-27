import test from 'node:test';
import assert from 'node:assert/strict';

import { buildDefaultRoles, PERMISSION_CATALOG, SUPER_ADMIN_ROLE_ID } from '../src/data/rbac.ts';
import {
  canDeleteRole,
  canMutateSuperAdmin,
  isReadOnlyPermissions,
  sessionCan
} from '../src/utils/rbac.ts';
import type { AdminSession } from '../src/types/booking.ts';

test('permission catalog includes required RBAC and audit permissions', () => {
  const ids = new Set(PERMISSION_CATALOG.map((p) => p.id));
  for (const required of [
    'bookings.view',
    'bookings.create',
    'bookings.approve',
    'bookings.decline',
    'bookings.cancel',
    'bookings.complete',
    'bookings.reschedule',
    'config.edit',
    'audit.view',
    'audit.export',
    'users.view',
    'users.create',
    'users.edit',
    'users.suspend',
    'users.delete',
    'users.assign_roles',
    'roles.view',
    'roles.create',
    'roles.edit',
    'roles.delete',
    'roles.assign_permissions',
    'system.manage_sessions'
  ]) {
    assert.ok(ids.has(required as any), `missing permission ${required}`);
  }
});

test('default roles include Super Admin with full permissions', () => {
  const roles = buildDefaultRoles();
  const superAdmin = roles.find((r) => r.id === SUPER_ADMIN_ROLE_ID);
  assert.ok(superAdmin, 'Super Admin role missing');
  assert.equal(superAdmin?.protected, true);
  assert.equal(superAdmin?.permissions.length, PERMISSION_CATALOG.length);
});

test('isReadOnlyPermissions treats export/view-only sets as read-only', () => {
  assert.equal(isReadOnlyPermissions(['bookings.view', 'audit.view', 'audit.export']), true);
  assert.equal(isReadOnlyPermissions(['bookings.view', 'bookings.create']), false);
  assert.equal(isReadOnlyPermissions([]), true);
});

test('sessionCan allows owner wildcard and denies missing permission', () => {
  const owner: AdminSession = { token: 't', mode: 'api', role: 'owner' };
  const viewer: AdminSession = { token: 't', mode: 'api', role: 'viewer' };
  assert.equal(sessionCan(owner, 'users.delete'), true);
  assert.equal(sessionCan(viewer, 'bookings.view'), true);
  assert.equal(sessionCan(viewer, 'config.edit'), false);
});

test('canMutateSuperAdmin blocks demoting or suspending the last active Super Admin', () => {
  const users = [
    { id: 'u1', roleId: SUPER_ADMIN_ROLE_ID, status: 'active' as const },
    { id: 'u2', roleId: 'role_administrator', status: 'active' as const }
  ];
  assert.equal(canMutateSuperAdmin({ users, targetId: 'u1', nextStatus: 'suspended' }).ok, false);
  assert.equal(canMutateSuperAdmin({ users, targetId: 'u1', nextRoleId: 'role_administrator' }).ok, false);
  assert.equal(canMutateSuperAdmin({ users, targetId: 'u2', nextStatus: 'suspended' }).ok, true);
});

test('canMutateSuperAdmin allows change when another active Super Admin remains', () => {
  const users = [
    { id: 'u1', roleId: SUPER_ADMIN_ROLE_ID, status: 'active' as const },
    { id: 'u2', roleId: SUPER_ADMIN_ROLE_ID, status: 'active' as const }
  ];
  assert.equal(canMutateSuperAdmin({ users, targetId: 'u1', nextStatus: 'suspended' }).ok, true);
});

test('canDeleteRole blocks protected roles and roles in use', () => {
  const roles = buildDefaultRoles();
  const superAdmin = roles.find((r) => r.id === SUPER_ADMIN_ROLE_ID);
  const custom = { ...roles[1], id: 'role_custom', name: 'Custom', protected: false, isSystem: false };
  assert.equal(canDeleteRole(superAdmin, []).ok, false);
  assert.equal(canDeleteRole(custom, [{ roleId: 'role_custom' }]).ok, false);
  assert.equal(canDeleteRole(custom, []).ok, true);
});
