import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import request from 'supertest';
import { registerPublicRoutes } from '@/server/routes/publicRoutes.ts';
import { activityLogs, bookings, sessions, setSystemConfig } from '@/server/state.ts';
import { DEFAULT_CONFIG } from '@/src/data/mockDatabase.ts';

function makeApp() {
  const app = express();
  app.use(express.json());
  registerPublicRoutes(app);
  return app;
}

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
    approvalWorkflow: {
      ...(DEFAULT_CONFIG as any).approvalWorkflow,
      publicSelfServiceEnabled: true,
      publicCancelEnabled: true,
      publicRescheduleEnabled: true,
      allowCancelApproved: true,
      requireCancelReason: false
    }
  } as any);
}

let seq = 0;
function bookingPayload(overrides: Record<string, unknown> = {}) {
  seq += 1;
  return {
    visitorName: 'Agent User',
    whatsapp: '081234567890',
    email: `agent${seq}@example.com`,
    organization: 'AI Org',
    visitorCount: 1,
    visitDate: FUTURE_DATE,
    timeSlotStart: '10:00',
    timeSlotEnd: '11:00',
    purpose: 'donation',
    donationNotes: 'test',
    _hp: '',
    _formTs: Date.now() - 5000,
    ...overrides
  };
}

test('public agent API: create + lookup + cancel (capability auth)', async () => {
  resetState();
  const app = makeApp();
  const create = await request(app).post('/api/bookings').send(bookingPayload());
  assert.equal(create.status, 201);
  assert.equal(create.body.success, true);
  assert.ok(create.body.booking?.id);
  assert.ok(create.body.booking?.confirmationCode);

  const lookup = await request(app).post('/api/public/bookings/lookup').send({ bookingId: create.body.booking.id, confirmationCode: create.body.booking.confirmationCode });
  assert.equal(lookup.status, 200);
  assert.equal(lookup.body.success, true);
  assert.equal(lookup.body.booking.id, create.body.booking.id);

  const bad = await request(app).post('/api/public/bookings/lookup').send({ bookingId: create.body.booking.id, confirmationCode: 'WRONG' });
  assert.equal(bad.status, 404);
  assert.equal(bad.body.code, 'NOT_FOUND');

  const cancel = await request(app).post('/api/public/bookings/cancel').send({ bookingId: create.body.booking.id, confirmationCode: create.body.booking.confirmationCode, reason: 'changed' });
  assert.equal(cancel.status, 200);
  assert.equal(cancel.body.success, true);
  assert.equal(cancel.body.booking.status, 'cancelled');
});

test('public agent API: dryRun create/cancel does not mutate', async () => {
  resetState();
  const app = makeApp();
  const dryCreate = await request(app).post('/api/bookings').send({ ...bookingPayload(), dryRun: true });
  assert.equal(dryCreate.status, 200);
  assert.equal(dryCreate.body.dryRun, true);
  assert.equal(bookings.length, 0);

  const create = await request(app).post('/api/bookings').send(bookingPayload());
  const id = create.body.booking.id;
  const code = create.body.booking.confirmationCode;
  const dryCancel = await request(app).post('/api/public/bookings/cancel').send({ bookingId: id, confirmationCode: code, dryRun: true });
  assert.equal(dryCancel.status, 200);
  assert.equal(dryCancel.body.dryRun, true);
  const stored = bookings.find(b => b.id === id) as any;
  assert.equal(stored.status, 'pending');
});

test('public agent API: idempotency replays and conflicts', async () => {
  resetState();
  const app = makeApp();
  const key = 'idem-1';
  const payload = { ...bookingPayload(), idempotencyKey: key };
  const first = await request(app).post('/api/bookings').send(payload);
  assert.equal(first.status, 201);
  const second = await request(app).post('/api/bookings').send(payload);
  assert.equal(second.status, 201);
  assert.equal(second.body.booking.id, first.body.booking.id);
  assert.equal(bookings.length, 1);

  const conflict = await request(app).post('/api/bookings').send({ ...payload, visitorName: 'Different' });
  assert.equal(conflict.status, 409);
  assert.equal(conflict.body.code, 'IDEMPOTENCY_CONFLICT');
});

test('public agent API: reschedule by capability code', async () => {
  resetState();
  const app = makeApp();
  const create = await request(app).post('/api/bookings').send(bookingPayload());
  const id = create.body.booking.id;
  const code = create.body.booking.confirmationCode;

  const bad = await request(app).post('/api/public/bookings/reschedule').send({ bookingId: id, confirmationCode: code, visitDate: FUTURE_DATE, timeSlotStart: '99:99' });
  assert.equal(bad.status, 400);

  const ok = await request(app).post('/api/public/bookings/reschedule').send({ bookingId: id, confirmationCode: code, visitDate: FUTURE_DATE, timeSlotStart: '11:00' });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.success, true);
  assert.equal(ok.body.booking.timeSlotStart, '11:00');
  const stored = bookings.find(b => b.id === id) as any;
  assert.equal(stored.timeSlotStart, '11:00');
});
