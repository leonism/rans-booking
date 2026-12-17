import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import request from 'supertest';
import { registerAdminAuthRoutes } from '@/server/routes/adminAuthRoutes.ts';
import { registerAdminConfigRoutes } from '@/server/routes/adminConfigRoutes.ts';
import { registerAdminUserRoutes } from '@/server/routes/adminUserRoutes.ts';
import { registerPublicRoutes } from '@/server/routes/publicRoutes.ts';
import { activityLogs, bookings, sessions, setSystemConfig, loginAttempts, getSystemConfig } from '@/server/state.ts';
import { DEFAULT_CONFIG } from '@/src/data/mockDatabase.ts';
import { buildDefaultRoles, SUPER_ADMIN_ROLE_ID } from '@/src/data/rbac.ts';
import { adminUsers, roles } from '@/server/rbac.ts';

function makeApp() {
  const app = express();
  app.use(express.json());
  registerPublicRoutes(app);
  registerAdminAuthRoutes(app);
  registerAdminConfigRoutes(app);
  registerAdminUserRoutes(app);
  return app;
}

function reset() {
  bookings.length = 0;
  activityLogs.length = 0;
  sessions.clear();
  loginAttempts.clear();
  setSystemConfig({ ...DEFAULT_CONFIG, blockedDates: [], timeSlotBlockers: [], dateSpecificTimeSlotBlockers: [], recurringBlockedDates: [], specialEventDays: [] } as any);
  roles.clear();
  for (const r of buildDefaultRoles()) roles.set(r.id, r);
  adminUsers.clear();
}

function seedOwner(token='owner') {
  sessions.set(token, { role:'owner', type:'legacy', expiresAt: Date.now()+60_000 } as any);
  return token;
}

test('expired session is rejected', async () => {
  reset();
  const app = makeApp();
  sessions.set('expired', { role:'owner', type:'legacy', expiresAt: Date.now()-1000 } as any);
  const res = await request(app).get('/api/admin/me').set('Authorization', 'Bearer expired');
  assert.equal(res.status, 401);
  assert.equal(res.body.code, 'AUTH_REQUIRED');
});

test('logs endpoint returns filtered audit rows for authorized admin', async () => {
  reset();
  const app = makeApp();
  const token = seedOwner();
  activityLogs.unshift(
    { id:'l1', timestamp:'2026-12-07T00:00:00.000Z', action:'CONFIG_UPDATE', actor:'A', details:'x', status:'success' } as any,
    { id:'l2', timestamp:'2026-12-07T00:00:00.000Z', action:'AUTH_LOGIN_SUCCESS', actor:'B', details:'y', status:'success' } as any,
  );
  const res = await request(app).get('/api/logs?action=CONFIG_UPDATE&limit=10').set('Authorization', `Bearer ${token}`);
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.total, 1);
  assert.equal(res.body.logs[0].action, 'CONFIG_UPDATE');
});

test('legacy login remains disabled in production even with the development flag', async () => {
  reset();
  const previousAuthFlag = process.env.RANS_DEV_AUTH;
  const previousNodeEnv = process.env.NODE_ENV;
  process.env.RANS_DEV_AUTH = 'true';
  process.env.NODE_ENV = 'production';
  try {
    const app = makeApp();
    for (let i = 0; i < 9; i++) {
      const res = await request(app).post('/api/admin/login').send({ key: 'wrong' });
      assert.equal(res.status, 403);
      assert.equal(res.body.code, 'LEGACY_AUTH_DISABLED');
    }
  } finally {
    if (previousAuthFlag === undefined) delete process.env.RANS_DEV_AUTH;
    else process.env.RANS_DEV_AUTH = previousAuthFlag;
    if (previousNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previousNodeEnv;
  }
});

test('public booking rejects invalid JSON payload shape', async () => {
  reset();
  const app = makeApp();
  const res = await request(app).post('/api/bookings').send('not-object');
  assert.equal(res.status, 400);
});

test('admin user create/suspend/revoke sessions flow', async () => {
  reset();
  const app = makeApp();
  const token = seedOwner();
  // seed super admin in store so routes have baseline
  const now = new Date().toISOString();
  adminUsers.set('usr-sa1',{id:'usr-sa1',googleSubjectId:'',email:'sa@example.com',displayName:'SA',username:'superadmin',roleId:SUPER_ADMIN_ROLE_ID,status:'active',createdAt:now,createdBy:'t',updatedAt:now,updatedBy:'t',lastLoginAt:'',notes:''} as any);

  const create = await request(app).post('/api/admin/users').set('Authorization', `Bearer ${token}`).send({
    email: 'viewer@example.com', displayName: 'Viewer', username: 'viewer1', roleId: 'role_viewer', status: 'active'
  });
  assert.equal(create.status, 201);
  const id = create.body.user.id;

  // create a session for that user then revoke
  sessions.set('usession', { role:'viewer', type:'user', userId:id, roleId:'role_viewer', expiresAt: Date.now()+60_000, permissions:[] } as any);
  const revoke = await request(app).post(`/api/admin/users/${id}/revoke-sessions`).set('Authorization', `Bearer ${token}`);
  assert.equal(revoke.status, 200);
  assert.equal(revoke.body.revoked >= 1, true);
  assert.equal(sessions.has('usession'), false);

  const suspend = await request(app).patch(`/api/admin/users/${id}`).set('Authorization', `Bearer ${token}`).send({ status:'suspended' });
  assert.equal(suspend.status, 200);
  assert.equal(suspend.body.user.status, 'suspended');
});
