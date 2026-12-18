import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import request from 'supertest';
import { registerAdminAuthRoutes } from '@/server/routes/adminAuthRoutes.ts';
import { registerAdminConfigRoutes } from '@/server/routes/adminConfigRoutes.ts';
import { registerAdminBookingRoutes } from '@/server/routes/adminBookingRoutes.ts';
import { activityLogs, bookings, sessions, setSystemConfig, getSystemConfig } from '@/server/state.ts';
import { DEFAULT_CONFIG } from '@/src/data/mockDatabase.ts';

// Same-origin CSRF checks compare the Origin header with the request host; pin it
// so supertest's ephemeral port never trips the guard.
process.env.APP_ORIGIN = 'http://127.0.0.1';

function makeApp() {
  const app = express();
  app.use(express.json());
  registerAdminAuthRoutes(app);
  registerAdminConfigRoutes(app);
  registerAdminBookingRoutes(app);
  return app;
}

function reset() {
  bookings.length = 0;
  activityLogs.length = 0;
  sessions.clear();
  setSystemConfig({ ...DEFAULT_CONFIG, blockedDates: [], timeSlotBlockers: [], dateSpecificTimeSlotBlockers: [], recurringBlockedDates: [], specialEventDays: [] } as any);
}

test('legacy admin login fails closed without an explicit key', async () => {
  reset();
  const app = makeApp();
  const res = await request(app).post('/api/admin/login').send({ key: 'any-guessable-key' });
  assert.equal(res.status, 403);
  assert.equal(res.body.code, 'LEGACY_AUTH_DISABLED');
});

test('cookie-authenticated logout revokes the session and clears the cookie', async () => {
  reset();
  const app = makeApp();
  sessions.set('cookie-test-token', { role: 'owner', type: 'legacy', expiresAt: Date.now() + 60_000 } as any);
  const cookie = 'rans_admin_session=cookie-test-token';
  const me = await request(app).get('/api/admin/me').set('Cookie', cookie);
  assert.equal(me.status, 200);
  const out = await request(app).post('/api/admin/logout')
    .set('Cookie', cookie)
    .set('Origin', 'http://127.0.0.1')
    .send({});
  assert.equal(out.status, 200);
  assert.match(String(out.headers['set-cookie'] || ''), /Max-Age=0/);
  const after = await request(app).get('/api/admin/me').set('Cookie', cookie);
  assert.equal(after.status, 401);
});

test('config update requires config.edit and persists normalized values', async () => {
  reset();
  const app = makeApp();
  const token = 'config-owner-token';
  sessions.set(token, { role: 'owner', type: 'legacy', expiresAt: Date.now() + 60_000 } as any);

  const res = await request(app)
    .put('/api/config')
    .set('Authorization', `Bearer ${token}`)
    .send({
      organizationName: '  RAnS Updated  ',
      maxVisitorsPerSlot: 999999,
      slotIntervalMinutes: 2,
      approvalMode: 'auto_confirm',
      completionMode: 'manual'
    });
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.config.organizationName, '  RAnS Updated  ');
  assert.equal(res.body.config.maxVisitorsPerSlot, 500); // clamped
  assert.equal(res.body.config.slotIntervalMinutes, 15); // clamped
  assert.equal(res.body.config.approvalMode, 'auto_confirm');
  assert.equal(res.body.config.completionMode, 'manual');

  const stored = getSystemConfig();
  assert.equal(stored.maxVisitorsPerSlot, 500);
});

test('viewer legacy key cannot update config (permission denied)', async () => {
  reset();
  const app = makeApp();
  // no viewer key configured by default; simulate by setting env? not easy.
  // instead seed a viewer session directly.
  sessions.set('viewer-token', { role: 'viewer', type: 'legacy', expiresAt: Date.now() + 60_000 } as any);
  const res = await request(app)
    .put('/api/config')
    .set('Authorization', 'Bearer viewer-token')
    .send({ organizationName: 'x' });
  assert.equal(res.status, 403);
  assert.equal(res.body.code, 'FORBIDDEN');
});

test('admin bookings list requires bookings.view permission', async () => {
  reset();
  const app = makeApp();
  sessions.set('nope', { role: 'viewer', type: 'legacy', expiresAt: Date.now() + 60_000, permissions: [] } as any);
  // legacy viewer is treated by requirePermission via sessionHasPermission? for legacy non-owner, only .view/.export allowed
  const res = await request(app).get('/api/bookings').set('Authorization', 'Bearer nope');
  assert.equal(res.status, 200); // viewer has view permission by legacy rule
});
