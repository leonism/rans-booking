import test from 'node:test';
import assert from 'node:assert/strict';
import gateway from '../src/index.ts';
import { executionContext, makeBookingInput, makeEnv, startBackend } from './helpers.ts';

function postJson(path: string, body: unknown, headers: Record<string, string> = {}): Request {
  return new Request(`https://gateway.test${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body)
  });
}

test('concurrency: simultaneous creates cannot oversubscribe slot capacity', async () => {
  const backend = await startBackend();
  try {
    const env = makeEnv(backend.url);
    backend.slotCapacity = 2;
    backend.createDelayMs = 40;
    const requests = Array.from({ length: 5 }, (_, index) =>
      postJson(
        '/api/bookings',
        makeBookingInput({
          email: `capacity-${index}@example.com`,
          visitorName: `Visitor ${index}`,
          visitDate: '2099-02-01',
          timeSlotStart: '10:00',
          timeSlotEnd: '11:00',
          visitorCount: 1
        })
      )
    );
    const responses = await Promise.all(
      requests.map((request) => gateway.fetch(request, env as any, executionContext()))
    );
    const statuses = responses.map((response) => response.status).sort();
    assert.deepEqual(statuses, [201, 201, 400, 400, 400]);
    const failures = await Promise.all(
      responses
        .filter((response) => response.status === 400)
        .map((response) => response.json())
    );
    for (const failure of failures) {
      assert.equal(failure.success, false);
      assert.equal(failure.code, 'CAPACITY_EXCEEDED');
      assert.equal(JSON.stringify(failure).includes('stack'), false);
    }
    assert.equal(backend.bookings.size, 2);
    assert.equal(backend.createCalls, 5);
  } finally {
    await backend.close();
  }
});

test('concurrency: parallel retries with same idempotency key create exactly one booking', async () => {
  const backend = await startBackend();
  try {
    const env = makeEnv(backend.url);
    backend.createDelayMs = 40;
    const key = 'parallel-idem-key';
    const payload = makeBookingInput({
      email: 'parallel@example.com',
      visitDate: '2099-02-02',
      timeSlotStart: '10:00',
      timeSlotEnd: '11:00'
    });
    const attempts = Array.from({ length: 4 }, () =>
      postJson('/api/bookings', payload, { 'Idempotency-Key': key })
    );
    const responses = await Promise.all(
      attempts.map((request) => gateway.fetch(request, env as any, executionContext()))
    );
    assert.deepEqual(responses.map((response) => response.status), [201, 201, 201, 201]);
    const bodies = await Promise.all(responses.map((response) => response.json()));
    const ids = new Set(bodies.map((body) => body.booking.id));
    const codes = new Set(bodies.map((body) => body.booking.confirmationCode));
    assert.equal(ids.size, 1);
    assert.equal(codes.size, 1);
    assert.equal(backend.createCalls, 1);
    assert.equal(backend.bookings.size, 1);

    const conflictRes = await gateway.fetch(
      postJson('/api/bookings', { ...payload, visitorName: 'Other Person' }, { 'Idempotency-Key': key }),
      env as any,
      executionContext()
    );
    assert.equal(conflictRes.status, 409);
    const conflict = await conflictRes.json();
    assert.equal(conflict.code, 'IDEMPOTENCY_CONFLICT');
    assert.equal(backend.createCalls, 1);
    assert.equal(backend.bookings.size, 1);
  } finally {
    await backend.close();
  }
});

test('concurrency: parallel reschedule retries apply once and failed calls release idempotency key', async () => {
  const backend = await startBackend();
  try {
    const env = makeEnv(backend.url);
    const createRes = await gateway.fetch(
      postJson('/api/bookings', makeBookingInput({ email: 'resched-race@example.com' })),
      env as any,
      executionContext()
    );
    const created = await createRes.json();
    const bookingId = created.booking.id;
    const confirmationCode = created.booking.confirmationCode;
    const rescheduleBody = {
      bookingId,
      confirmationCode,
      visitDate: '2099-01-06',
      timeSlotStart: '13:00',
      idempotencyKey: 'resched-parallel'
    };
    const responses = await Promise.all(
      Array.from({ length: 4 }, () =>
        gateway.fetch(
          postJson('/api/public/bookings/reschedule', rescheduleBody),
          env as any,
          executionContext()
        )
      )
    );
    assert.deepEqual(responses.map((response) => response.status), [200, 200, 200, 200]);
    const bodies = await Promise.all(responses.map((response) => response.json()));
    for (const body of bodies) {
      assert.equal(body.booking.id, bookingId);
      assert.equal(body.booking.timeSlotStart, '13:00');
    }
    assert.equal(backend.calls.public_reschedule_booking, 1);
    assert.equal(backend.bookings.get(bookingId).timeSlotStart, '13:00');

    const failedRes = await gateway.fetch(
      postJson('/api/public/bookings/reschedule', {
        bookingId,
        confirmationCode,
        visitDate: '2026-02-30',
        timeSlotStart: '10:00',
        idempotencyKey: 'resched-parallel'
      }),
      env as any,
      executionContext()
    );
    assert.equal(failedRes.status, 400);
    assert.equal((await failedRes.json()).code, 'VALIDATION_ERROR');
  } finally {
    await backend.close();
  }
});
