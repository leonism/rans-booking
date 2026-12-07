import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import request from 'supertest';
import { registerAdminUserRoutes } from '@/server/routes/adminUserRoutes.ts';
import { registerAdminConfigRoutes } from '@/server/routes/adminConfigRoutes.ts';
import { activityLogs, sessions, setSystemConfig } from '@/server/state.ts';
import { DEFAULT_CONFIG } from '@/src/data/mockDatabase.ts';
import { buildDefaultRoles, SUPER_ADMIN_ROLE_ID } from '@/src/data/rbac.ts';
import { adminUsers, roles } from '@/server/rbac.ts';

function makeApp() {
  const app = express();
  app.use(express.json());
  registerAdminUserRoutes(app);
  registerAdminConfigRoutes(app);
  return app;
}

function reset() {
  activityLogs.length = 0;
  sessions.clear();
  setSystemConfig({ ...DEFAULT_CONFIG } as any);
  roles.clear();
  for (const r of buildDefaultRoles()) roles.set(r.id, r);
  adminUsers.clear();
}

function seedOwner(token = 'owner') {
  sessions.set(token, { role: 'owner', type: 'legacy', expiresAt: Date.now() + 60_000 } as any);
  return token;
}

function seedSuperAdminUser(id = 'usr-sa1', email = 'sa1@example.com') {
  const now = new Date().toISOString();
  adminUsers.set(id, {
    id, googleSubjectId: '', email, displayName: 'SA1', username: id, roleId: SUPER_ADMIN_ROLE_ID,
    status: 'active', createdAt: now, createdBy: 'test', updatedAt: now, updatedBy: 'test', lastLoginAt: '', notes: ''
  } as any);
  return adminUsers.get(id)!;
}

test('admin users list requires auth and returns users', async () => {
  reset();
  const app = makeApp();
  seedSuperAdminUser();
  const no = await request(app).get('/api/admin/users');
  assert.equal(no.status, 401);
  const token = seedOwner();
  const ok = await request(app).get('/api/admin/users').set('Authorization', `Bearer ${token}`);
  assert.equal(ok.status, 200);
  assert.equal(ok.body.success, true);
  assert.equal(ok.body.users.length, 1);
});

test('create/list/delete role; protected role cannot be deleted', async () => {
  reset();
  const app = makeApp();
  const token = seedOwner();
  seedSuperAdminUser();

  const create = await request(app)
    .post('/api/admin/roles')
    .set('Authorization', `Bearer ${token}`)
    .send({ name: 'Ops', description: 'ops', permissions: ['bookings.view'] });
  assert.equal(create.status, 201);
  const roleId = create.body.role.id;

  const list = await request(app).get('/api/admin/roles').set('Authorization', `Bearer ${token}`);
  assert.equal(list.status, 200);
  assert.ok(list.body.roles.some((r: any) => r.id === roleId));

  const delProtected = await request(app).delete(`/api/admin/roles/${SUPER_ADMIN_ROLE_ID}`).set('Authorization', `Bearer ${token}`);
  assert.equal(delProtected.status, 409);

  const del = await request(app).delete(`/api/admin/roles/${roleId}`).set('Authorization', `Bearer ${token}`);
  assert.equal(del.status, 200);
});

test('cannot delete role in use', async () => {
  reset();
  const app = makeApp();
  const token = seedOwner();
  seedSuperAdminUser('usr-sa1', 'sa1@example.com');
  const roleId = 'role_administrator';
  // ensure a user uses role_admin
  const now = new Date().toISOString();
  adminUsers.set('usr-u2', { id:'usr-u2', email:'u2@example.com', displayName:'U2', username:'u2', roleId, status:'active', createdAt:now, createdBy:'t', updatedAt:now, updatedBy:'t' } as any);

  const del = await request(app).delete(`/api/admin/roles/${roleId}`).set('Authorization', `Bearer ${token}`);
  assert.equal(del.status, 409);
});

test('cannot demote/suspend/delete last active super admin', async () => {
  reset();
  const app = makeApp();
  const token = seedOwner();
  seedSuperAdminUser('usr-sa1', 'sa1@example.com');

  const demote = await request(app)
    .patch('/api/admin/users/usr-sa1')
    .set('Authorization', `Bearer ${token}`)
    .send({ roleId: 'role_administrator' });
  assert.equal(demote.status, 409);

  const suspend = await request(app)
    .patch('/api/admin/users/usr-sa1')
    .set('Authorization', `Bearer ${token}`)
    .send({ status: 'suspended' });
  assert.equal(suspend.status, 409);

  const del = await request(app)
    .delete('/api/admin/users/usr-sa1')
    .set('Authorization', `Bearer ${token}`);
  assert.equal(del.status, 409);
});

test('can demote one super admin when another active super admin remains', async () => {
  reset();
  const app = makeApp();
  const token = seedOwner();
  seedSuperAdminUser('usr-sa1', 'sa1@example.com');
  seedSuperAdminUser('usr-sa2', 'sa2@example.com');

  const demote = await request(app)
    .patch('/api/admin/users/usr-sa1')
    .set('Authorization', `Bearer ${token}`)
    .send({ roleId: 'role_administrator' });
  assert.equal(demote.status, 200);
  assert.equal(demote.body.user.roleId, 'role_administrator');
});
