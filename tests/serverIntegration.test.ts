import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import request from 'supertest';
import { registerPublicRoutes } from '@/server/routes/publicRoutes.ts';
import { registerAdminBookingRoutes } from '@/server/routes/adminBookingRoutes.ts';
import { activityLogs, bookings, sessions, setSystemConfig } from '@/server/state.ts';
import { DEFAULT_CONFIG } from '@/src/data/mockDatabase.ts';

function makeApp() {
  const app = express();
  app.use(express.json());
  registerPublicRoutes(app);
  registerAdminBookingRoutes(app);
  return app;
}

/** Visit dates must stay in the future or validation rejects the booking. */
const FUTURE_DATE = (() => {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toISOString().slice(0, 10);
})();

function resetState() {
  bookings.length = 0;
  activityLogs.length = 0;
  sessions.clear();
  setSystemConfig({
    ...DEFAULT_CONFIG,
    operatingDays: [0,1,2,3,4,5,6],
    leadTimeHours: 0,
    maxVisitorsPerSlot: 10,
    maxVisitorsPerDay: 25,
    maxBookingAdvanceDays: 365,
    breakStartTime: '',
    breakEndTime: '',
    blockedDates: [],
    timeSlotBlockers: [],
    dateSpecificTimeSlotBlockers: [],
    recurringBlockedDates: [],
    specialEventDays: [],
    allowPendingScheduleEdit: true,
  } as any);
}

function seedOwnerSession(token = 'test-owner') {
  sessions.set(token, { role: 'owner', expiresAt: Date.now() + 60_000, type: 'legacy' } as any);
  return token;
}

test('GET /api/health returns api mode', async () => {
  resetState();
  const app = makeApp();
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.mode, 'api');
});

test('GET /api/config returns sanitized public config', async () => {
  resetState();
  const app = makeApp();
  const res = await request(app).get('/api/config');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.config.googleSheetWebhookUrl, undefined);
  assert.equal(res.body.config.emailTemplates, undefined);
  assert.equal(typeof res.body.config.organizationName, 'string');
});

test('GET /api/slots validates date param', async () => {
  resetState();
  const app = makeApp();
  const bad = await request(app).get('/api/slots?date=bad');
  assert.equal(bad.status, 400);
  const ok = await request(app).get('/api/slots?date=2099-01-05');
  assert.equal(ok.status, 200);
  assert.equal(ok.body.success, true);
  assert.ok(Array.isArray(ok.body.slots));
});

test('POST /api/bookings creates booking and public feed stays sanitized', async () => {
  resetState();
  const app = makeApp();
  const payload = {
    visitorName: 'Budi Santoso',
    email: 'budi@example.com',
    whatsapp: '081234567890',
    visitDate: FUTURE_DATE,
    timeSlotStart: '09:00',
    visitorCount: 2,
    purpose: 'family_visit',
    donationNotes: '',
  };
  const res = await request(app).post('/api/bookings').send(payload);
  assert.equal(res.status, 201);
  assert.equal(res.body.success, true);
  assert.equal(res.body.booking.status, 'pending');
  assert.ok(res.body.booking.confirmationCode);

  const feed = await request(app).get('/api/public/bookings');
  assert.equal(feed.status, 200);
  assert.equal(feed.body.bookings.length, 1);
  assert.equal(feed.body.bookings[0].visitorName, undefined);
  assert.equal(feed.body.bookings[0].email, undefined);
  assert.equal(feed.body.bookings[0].id, undefined);
  assert.equal(feed.body.bookings[0].visitDate, FUTURE_DATE);
});

test('POST /api/bookings rejects invalid payload', async () => {
  resetState();
  const app = makeApp();
  const res = await request(app).post('/api/bookings').send({ visitorName: 'x' });
  assert.equal(res.status, 400);
  assert.equal(res.body.success, false);
});

test('admin booking routes require auth and enforce status permissions', async () => {
  resetState();
  const app = makeApp();
  const noAuth = await request(app).get('/api/bookings');
  assert.equal(noAuth.status, 401);

  const token = seedOwnerSession();
  const empty = await request(app).get('/api/bookings').set('Authorization', `Bearer ${token}`);
  assert.equal(empty.status, 200);
  assert.deepEqual(empty.body.bookings, []);
});

test('admin can create and transition booking status; invalid status rejected', async () => {
  resetState();
  const app = makeApp();
  const token = seedOwnerSession();

  const create = await request(app)
    .post('/api/admin/bookings')
    .set('Authorization', `Bearer ${token}`)
    .send({
      visitorName: 'Admin Created',
      email: 'admin-created@example.com',
      whatsapp: '081234567890',
      visitDate: FUTURE_DATE,
      timeSlotStart: '10:00',
      visitorCount: 1,
      purpose: 'family_visit'
    });
  assert.equal(create.status, 201);
  const id = create.body.booking.id;

  const approve = await request(app)
    .patch(`/api/bookings/${id}/status`)
    .set('Authorization', `Bearer ${token}`)
    .send({ status: 'approved' });
  assert.equal(approve.status, 200);
  assert.equal(approve.body.booking.status, 'approved');

  const bad = await request(app)
    .patch(`/api/bookings/${id}/status`)
    .set('Authorization', `Bearer ${token}`)
    .send({ status: 'not_a_status' });
  assert.equal(bad.status, 400);
});

test('booking status history returns create and status-change audit entries', async () => {
  resetState();
  const app = makeApp();
  const token = seedOwnerSession();
  const created = await request(app).post('/api/bookings').send({
    visitorName: 'History Visitor',
    email: 'history@example.com',
    whatsapp: '081234567890',
    visitDate: FUTURE_DATE,
    timeSlotStart: '09:00',
    visitorCount: 1,
    purpose: 'family_visit',
    donationNotes: '',
  });
  assert.equal(created.status, 201);
  const id = created.body.booking.id;
  const approved = await request(app)
    .patch(`/api/bookings/${id}/status`)
    .set('Authorization', `Bearer ${token}`)
    .send({ status: 'approved' });
  assert.equal(approved.status, 200);

  const res = await request(app)
    .get(`/api/bookings/${id}/status-history`)
    .set('Authorization', `Bearer ${token}`);
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.history.length, 2);
  assert.equal(res.body.history[0].action, 'BOOKING_CREATE');
  assert.equal(res.body.history[0].status, 'pending');
  assert.equal(res.body.history[0].how, 'public_submit');
  assert.equal(res.body.history[1].action, 'STATUS_CHANGE');
  assert.equal(res.body.history[1].status, 'approved');
  assert.equal(res.body.history[1].previousStatus, 'pending');
  assert.equal(res.body.history[1].how, 'manual');
  assert.equal(res.body.history[1].source, 'admin_dashboard');
});

test('final-slot capacity enforced at authoritative validation boundary', async () => {
  resetState();
  const app = makeApp();
  bookings.push({
    id: 'B1', createdAt: '2026-12-01T00:00:00.000Z', visitorName: 'A', email: 'a@example.com', whatsapp: '081200000001',
    visitDate: FUTURE_DATE, timeSlotStart: '09:00', timeSlotEnd: '10:00', visitorCount: 9, purpose: 'family_visit', status: 'approved'
  } as any);

  const mk = (email: string, visitorCount: number) => ({
    visitorName: 'Visitor',
    email,
    whatsapp: '081234567890',
    visitDate: FUTURE_DATE,
    timeSlotStart: '09:00',
    visitorCount,
    purpose: 'family_visit'
  });

  const over = await request(app).post('/api/bookings').send(mk('v1@example.com', 2));
  assert.equal(over.status, 400);
  assert.match(String(over.body.error), /Sisa kapasitas slot/i);

  const ok = await request(app).post('/api/bookings').send(mk('v2@example.com', 1));
  assert.equal(ok.status, 201);

  const full = await request(app).post('/api/bookings').send(mk('v3@example.com', 1));
  assert.equal(full.status, 400);

  const accepted = bookings.filter(b => b.visitDate === FUTURE_DATE && b.timeSlotStart === '09:00' && (b.status === 'approved' || b.status === 'pending'));
  const total = accepted.reduce((s,b)=>s + (Number(b.visitorCount)||0), 0);
  assert.equal(total, 10);
});
