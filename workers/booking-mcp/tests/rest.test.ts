import test from 'node:test';
import assert from 'node:assert/strict';
import gateway from '../src/index.ts';
import { executionContext, makeBookingInput, makeEnv, startBackend } from './helpers.ts';

async function call(
  env: Record<string, string>,
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  return gateway.fetch(new Request(`https://gateway.test${path}`, init), env as any, executionContext());
}

function postJson(body: unknown, headers: Record<string, string> = {}): RequestInit {
  return {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body)
  };
}

test('REST gateway: health, config sanitization, slots, request ids and CORS', async () => {
  const backend = await startBackend();
  try {
    const env = makeEnv(backend.url);

    const healthRes = await call(env, '/api/health', { headers: { 'x-request-id': 'req-health-1' } });
    assert.equal(healthRes.status, 200);
    assert.match(healthRes.headers.get('x-request-id') || '', /^[0-9a-f-]{36}$/i);
    assert.notEqual(healthRes.headers.get('x-request-id'), 'req-health-1');
    assert.equal(healthRes.headers.get('access-control-allow-origin'), '*');
    const health = await healthRes.json();
    assert.equal(health.success, true);
    assert.equal(health.status, 'ok');
    assert.equal(health.requestId, healthRes.headers.get('x-request-id'));

    const configRes = await call(env, '/api/config');
    assert.equal(configRes.status, 200);
    const config = await configRes.json();
    assert.equal(config.success, true);
    assert.ok(config.requestId);
    assert.equal(config.requestId, configRes.headers.get('x-request-id'));
    assert.ok(backend.requestIds.includes(String(config.requestId)));
    assert.ok(backend.requestHeaderIds.includes(String(config.requestId)));
    assert.equal(backend.requestIds.includes('req-health-1'), false);
    assert.equal(config.config.googleSheetId, undefined);
    assert.equal(config.config.googleSheetWebhookUrl, undefined);
    assert.equal(config.config.emailTemplates, undefined);
    assert.equal(config.config.notificationSettings, undefined);
    assert.equal(config.config.automationSettings, undefined);
    assert.equal(config.config.calendarSettings.calendarId, undefined);
    assert.equal(config.config.securitySettings.turnstileSecret, undefined);
    assert.deepEqual(config.config.securitySettings, { consentVersion: 'v1' });
    assert.equal(config.config.specialEventDays.length, 1);
    assert.equal(JSON.stringify(config).includes('secret'), false);

    const slotsRes = await call(env, '/api/slots?date=2099-01-05');
    assert.equal(slotsRes.status, 200);
    const slots = await slotsRes.json();
    assert.equal(slots.success, true);
    assert.equal(slots.date, '2099-01-05');
    assert.ok(Array.isArray(slots.slots));
    assert.ok(slots.slots.length >= 2);
    assert.equal(slots.slots[0].start, '10:00');

    const badDate = await call(env, '/api/slots?date=2026-02-30');
    assert.equal(badDate.status, 400);
    const badDateBody = await badDate.json();
    assert.equal(badDateBody.code, 'VALIDATION_ERROR');

    const preflight = await call(env, '/api/config', { method: 'OPTIONS' });
    assert.equal(preflight.status, 204);
    assert.match(preflight.headers.get('access-control-allow-methods') || '', /POST/);
  } finally {
    await backend.close();
  }
});

test('REST gateway: public feed returns occupancy-only booking data and availability', async () => {
  const backend = await startBackend();
  try {
    const env = makeEnv(backend.url);
    backend.bookings.set('private-booking-id', {
      id: 'private-booking-id',
      visitorName: 'Private Visitor',
      email: 'private@example.com',
      whatsapp: '081234567890',
      confirmationCode: 'SECRET-CODE',
      visitDate: '2099-01-05',
      timeSlotStart: '10:00',
      timeSlotEnd: '11:00',
      visitorCount: 3,
      status: 'pending'
    });
    const response = await call(env, '/api/public/bookings');
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.success, true);
    assert.equal(body.bookings.length, 1);
    assert.deepEqual(body.bookings[0], {
      visitDate: '2099-01-05',
      timeSlotStart: '10:00',
      timeSlotEnd: '11:00',
      visitorCount: 3,
      status: 'pending'
    });
    assert.deepEqual(body.availability, {});
    const serialized = JSON.stringify(body);
    for (const secret of ['private-booking-id', 'Private Visitor', 'private@example.com', '081234567890', 'SECRET-CODE']) {
      assert.equal(serialized.includes(secret), false);
    }
  } finally {
    await backend.close();
  }
});

test('REST gateway: create, lookup, dryRun reschedule/cancel, capability boundaries', async () => {
  const backend = await startBackend();
  try {
    const env = makeEnv(backend.url);
    const input = makeBookingInput();
    const createRes = await call(env, '/api/bookings', postJson(input));
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    assert.equal(created.success, true);
    assert.ok(created.booking.id);
    assert.ok(created.booking.confirmationCode);
    assert.equal(created.requestId, createRes.headers.get('x-request-id'));
    assert.deepEqual(created.sideEffects, {
      committed: true,
      notification: { visitor: 'failed', admin: 'ok' },
      calendar: 'skipped'
    });
    assert.deepEqual(created.warnings, ['NOTIFICATION_FAILED']);

    const lookupRes = await call(
      env,
      '/api/public/bookings/lookup',
      postJson({ bookingId: created.booking.id, confirmationCode: created.booking.confirmationCode })
    );
    assert.equal(lookupRes.status, 200);
    const lookup = await lookupRes.json();
    assert.equal(lookup.success, true);
    assert.equal(lookup.booking.id, created.booking.id);
    assert.equal(lookup.permissions.canCancel, true);
    assert.equal(lookup.permissions.canReschedule, true);
    const lookupText = JSON.stringify(lookup);
    assert.equal(lookupText.includes(created.booking.confirmationCode), false);
    assert.equal(lookupText.includes(input.email), false);
    assert.equal(lookupText.includes(input.whatsapp), false);
    assert.equal('adminNotes' in lookup.booking, false);

    const wrongLookupRes = await call(
      env,
      '/api/public/bookings/lookup',
      postJson({ bookingId: created.booking.id, confirmationCode: 'WRONG' })
    );
    assert.equal(wrongLookupRes.status, 404);
    const wrongLookup = await wrongLookupRes.json();
    assert.equal(wrongLookup.code, 'NOT_FOUND');
    assert.equal(JSON.stringify(wrongLookup).includes('stack'), false);

    const reschedulePreviewRes = await call(
      env,
      '/api/public/bookings/reschedule',
      postJson({
        bookingId: created.booking.id,
        confirmationCode: created.booking.confirmationCode,
        visitDate: '2099-01-05',
        timeSlotStart: '11:00',
        dryRun: true
      })
    );
    assert.equal(reschedulePreviewRes.status, 200);
    const preview = await reschedulePreviewRes.json();
    assert.equal(preview.dryRun, true);
    assert.equal(preview.valid, true);
    assert.equal(preview.timeSlotStart, '11:00');
    assert.equal(backend.bookings.get(created.booking.id).timeSlotStart, '10:00');

    const rescheduleRes = await call(
      env,
      '/api/public/bookings/reschedule',
      postJson({
        bookingId: created.booking.id,
        confirmationCode: created.booking.confirmationCode,
        visitDate: '2099-01-05',
        timeSlotStart: '11:00'
      })
    );
    assert.equal(rescheduleRes.status, 200);
    const rescheduled = await rescheduleRes.json();
    assert.equal(rescheduled.booking.timeSlotStart, '11:00');
    assert.equal(rescheduled.booking.timeSlotEnd, '12:00');
    assert.deepEqual(rescheduled.sideEffects, { committed: true, notification: 'ok', calendar: 'skipped' });

    const cancelPreviewRes = await call(
      env,
      '/api/public/bookings/cancel',
      postJson({
        bookingId: created.booking.id,
        confirmationCode: created.booking.confirmationCode,
        dryRun: true
      })
    );
    assert.equal(cancelPreviewRes.status, 200);
    const cancelPreview = await cancelPreviewRes.json();
    assert.equal(cancelPreview.dryRun, true);
    assert.equal(backend.bookings.get(created.booking.id).status, 'pending');

    const cancelRes = await call(
      env,
      '/api/public/bookings/cancel',
      postJson({
        bookingId: created.booking.id,
        confirmationCode: created.booking.confirmationCode,
        reason: 'changed plans'
      })
    );
    assert.equal(cancelRes.status, 200);
    const cancelled = await cancelRes.json();
    assert.equal(cancelled.booking.status, 'cancelled');
    assert.deepEqual(cancelled.sideEffects, { committed: true, notification: 'ok', calendar: 'skipped' });
  } finally {
    await backend.close();
  }
});

test('REST gateway: media, JSON, size, method, unknown route and validation errors', async () => {
  const backend = await startBackend();
  try {
    const env = makeEnv(backend.url);

    const noJson = await call(env, '/api/bookings', {
      method: 'POST',
      headers: { 'content-type': 'text/plain' },
      body: '{}'
    });
    assert.equal(noJson.status, 415);
    assert.equal((await noJson.json()).code, 'UNSUPPORTED_MEDIA_TYPE');

    const malformed = await call(env, '/api/bookings', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{'
    });
    assert.equal(malformed.status, 400);
    assert.equal((await malformed.json()).code, 'INVALID_JSON');

    const arrayBody = await call(env, '/api/bookings', postJson([]));
    assert.equal(arrayBody.status, 400);
    assert.equal((await arrayBody.json()).code, 'VALIDATION_ERROR');

    const tooLarge = await call(env, '/api/bookings', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...makeBookingInput(), donationNotes: 'x'.repeat(40_000) })
    });
    assert.equal(tooLarge.status, 413);
    assert.equal((await tooLarge.json()).code, 'PAYLOAD_TOO_LARGE');

    const wrongMethod = await call(env, '/api/bookings', { method: 'GET' });
    assert.equal(wrongMethod.status, 405);
    assert.equal((await wrongMethod.json()).code, 'METHOD_NOT_ALLOWED');

    const unknown = await call(env, '/api/nope');
    assert.equal(unknown.status, 404);
    assert.equal((await unknown.json()).code, 'NOT_FOUND');

    const invalid = await call(
      env,
      '/api/bookings',
      postJson(makeBookingInput({ _hp: 'bot', email: 'valid@example.com' }))
    );
    assert.equal(invalid.status, 400);
    assert.equal((await invalid.json()).code, 'VALIDATION_ERROR');

    const tooFast = await call(
      env,
      '/api/bookings',
      postJson(makeBookingInput({ _formTs: Date.now() - 100 }))
    );
    assert.equal(tooFast.status, 400);
    assert.equal((await tooFast.json()).code, 'VALIDATION_ERROR');

    const badDate = await call(
      env,
      '/api/bookings',
      postJson(makeBookingInput({ visitDate: '2026-02-30' }))
    );
    assert.equal(badDate.status, 400);
    assert.equal((await badDate.json()).code, 'VALIDATION_ERROR');

    const badEmail = await call(
      env,
      '/api/bookings',
      postJson(makeBookingInput({ email: 'not-an-email' }))
    );
    assert.equal(badEmail.status, 400);
    assert.equal((await badEmail.json()).code, 'VALIDATION_ERROR');

    const unknownRouteMethod = await call(env, '/api/public/bookings/lookup', { method: 'GET' });
    assert.equal(unknownRouteMethod.status, 405);
    assert.equal((await unknownRouteMethod.json()).code, 'METHOD_NOT_ALLOWED');

    const backendCallsBefore = backend.createCalls;
    assert.equal(backendCallsBefore, 0);
  } finally {
    await backend.close();
  }
});

test('REST gateway: idempotency key header replay/conflict and email rate limit', async () => {
  const backend = await startBackend();
  try {
    const env = makeEnv(backend.url);
    const key = `idem-${Date.now()}`;
    const payload = makeBookingInput({ email: `idem${Date.now()}@example.com` });
    const first = await call(env, '/api/bookings', postJson(payload, { 'Idempotency-Key': key }));
    assert.equal(first.status, 201);
    const firstBody = await first.json();
    const second = await call(env, '/api/bookings', postJson(payload, { 'Idempotency-Key': key }));
    assert.equal(second.status, 201);
    const secondBody = await second.json();
    assert.equal(secondBody.booking.id, firstBody.booking.id);
    assert.equal(secondBody.booking.confirmationCode, firstBody.booking.confirmationCode);
    assert.equal(backend.createCalls, 1);

    const conflict = await call(
      env,
      '/api/bookings',
      postJson({ ...payload, visitorName: 'Different Person' }, { 'Idempotency-Key': key })
    );
    assert.equal(conflict.status, 409);
    assert.equal((await conflict.json()).code, 'IDEMPOTENCY_CONFLICT');

    const headerBodyConflict = await call(
      env,
      '/api/bookings',
      postJson({ ...payload, idempotencyKey: 'different-key' }, { 'Idempotency-Key': key })
    );
    assert.equal(headerBodyConflict.status, 400);
    assert.equal((await headerBodyConflict.json()).code, 'VALIDATION_ERROR');

    const fresh = makeEnv(backend.url);
    const rateEmail = `rate${Date.now()}@example.com`;
    for (let i = 0; i < 5; i += 1) {
      const res = await call(
        fresh,
        '/api/bookings',
        postJson(makeBookingInput({ email: rateEmail, visitorName: 'x' }), {
          'cf-connecting-ip': '203.0.113.10'
        })
      );
      assert.equal(res.status, 400);
    }
    const limited = await call(
      fresh,
      '/api/bookings',
      postJson(makeBookingInput({ email: rateEmail }), { 'cf-connecting-ip': '203.0.113.10' })
    );
    assert.equal(limited.status, 429);
    const limitedBody = await limited.json();
    assert.equal(limitedBody.code, 'RATE_LIMITED');
    assert.ok(Number(limited.headers.get('retry-after')) > 0);
  } finally {
    await backend.close();
  }
});

test('REST gateway: webhook secret is required for all webhook-backed operations', async () => {
  const backend = await startBackend();
  try {
    const missing = { RANS_BOOKING_WEBHOOK_URL: backend.url } as any; // no secret
    const bad = { RANS_BOOKING_WEBHOOK_URL: backend.url, RANS_BOOKING_WEBHOOK_SECRET: 'wrong' } as any;
    const good = makeEnv(backend.url);

    const missingConfig = await call(missing, '/api/config');
    assert.equal(missingConfig.status, 503);
    assert.equal((await missingConfig.json()).code, 'SERVICE_UNAVAILABLE');

    const badConfig = await call(bad, '/api/config');
    assert.equal(badConfig.status, 502);
    assert.equal((await badConfig.json()).code, 'UPSTREAM_ERROR'); // mapped generic

    const badSlots = await call(bad, '/api/slots?date=2099-01-05');
    assert.equal((await badSlots.json()).success, false);

    const goodConfig = await call(good, '/api/config');
    assert.equal(goodConfig.status, 200);

    const goodSlots = await call(good, '/api/slots?date=2099-01-05');
    assert.equal(goodSlots.status, 200);

    const created = await call(good, '/api/bookings', postJson(makeBookingInput({ email: 'auth@example.com' })));
    assert.equal(created.status, 201);
    const body = await created.json();

    const badLookup = await call(bad, '/api/public/bookings/lookup', postJson({ bookingId: body.booking.id, confirmationCode: body.booking.confirmationCode }));
    assert.equal((await badLookup.json()).success, false);

    const goodLookup = await call(good, '/api/public/bookings/lookup', postJson({ bookingId: body.booking.id, confirmationCode: body.booking.confirmationCode }));
    assert.equal(goodLookup.status, 200);

    const goodReschedule = await call(good, '/api/public/bookings/reschedule', postJson({ bookingId: body.booking.id, confirmationCode: body.booking.confirmationCode, visitDate: '2099-01-05', timeSlotStart: '11:00', idempotencyKey: 'r1' }));
    assert.equal(goodReschedule.status, 200);

    const badCancel = await call(bad, '/api/public/bookings/cancel', postJson({ bookingId: body.booking.id, confirmationCode: body.booking.confirmationCode, reason: 'x', idempotencyKey: 'c1' }));
    assert.equal((await badCancel.json()).success, false);

    const goodCancel = await call(good, '/api/public/bookings/cancel', postJson({ bookingId: body.booking.id, confirmationCode: body.booking.confirmationCode, reason: 'x', idempotencyKey: 'c1' }));
    assert.equal(goodCancel.status, 200);
  } finally {
    await backend.close();
  }
});

test('REST gateway: rate limits are per-isolate (independent in-memory buckets)', async () => {
  const backend = await startBackend();
  try {
    const env1 = { ...makeEnv(backend.url), __TEST_ISOLATE__: 'rl-a' } as any;
    const env2 = { ...makeEnv(backend.url), __TEST_ISOLATE__: 'rl-b' } as any;
    const rateEmail = `isolate${Date.now()}@example.com`;
    for (let i = 0; i < 5; i += 1) {
      await call(env1, '/api/bookings', postJson(makeBookingInput({ email: rateEmail, visitorName: 'x' }), { 'cf-connecting-ip': '203.0.113.10' }));
    }
    const limited = await call(env1, '/api/bookings', postJson(makeBookingInput({ email: rateEmail }), { 'cf-connecting-ip': '203.0.113.10' }));
    assert.equal(limited.status, 429);

    const otherIsolate = await call(env2, '/api/bookings', postJson(makeBookingInput({ email: rateEmail }), { 'cf-connecting-ip': '203.0.113.10' }));
    assert.notEqual(otherIsolate.status, 429, 'different isolate has independent bucket; global Worker rate limit is not enforced across isolates');
  } finally {
    await backend.close();
  }
});
