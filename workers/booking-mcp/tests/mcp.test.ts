import test from 'node:test';
import assert from 'node:assert/strict';
import gateway from '../src/index.ts';
import { executionContext, makeBookingInput, makeEnv, startBackend } from './helpers.ts';

type Json = Record<string, any>;

async function rpc(
  env: Record<string, string>,
  method: string,
  params: Json = {},
  id: number = 1
): Promise<{ res: Response; body: Json }> {
  const res = await gateway.fetch(
    new Request('https://gateway.test/mcp', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json, text/event-stream',
        'x-request-id': `mcp-test-${id}`
      },
      body: JSON.stringify({ jsonrpc: '2.0', id, method, params })
    }),
    env as any,
    executionContext()
  );
  const body = (await res.json()) as Json;
  return { res, body };
}

async function callTool(env: Record<string, string>, name: string, args: Json, id = 2): Promise<Json> {
  const { body } = await rpc(env, 'tools/call', { name, arguments: args }, id);
  return body;
}

function toolPayload(rpcBody: Json): Json {
  if (rpcBody.error) {
    return { success: false, code: 'RPC_ERROR', error: rpcBody.error.message, data: rpcBody.error.data };
  }
  if (rpcBody.result?.structuredContent) return rpcBody.result.structuredContent;
  const text = String(rpcBody.result?.content?.[0]?.text || '{}');
  try {
    return JSON.parse(text);
  } catch {
    return { success: false, code: 'TOOL_ERROR', error: text, isError: rpcBody.result?.isError === true };
  }
}

test('MCP: exactly six tools with annotations, server card and discovery remain public', async () => {
  const backend = await startBackend();
  try {
    const env = makeEnv(backend.url);
    const { res, body } = await rpc(env, 'tools/list', {}, 1);
    assert.equal(res.status, 200);
    assert.match(res.headers.get('x-request-id') || '', /^[0-9a-f-]{36}$/i);
    assert.notEqual(res.headers.get('x-request-id'), 'mcp-test-1');
    assert.equal(res.headers.get('access-control-allow-origin'), '*');
    assert.ok(Array.isArray(body.result.tools));
    const names = body.result.tools.map((tool: Json) => tool.name).sort();
    assert.deepEqual(names, [
      'cancel_booking',
      'create_booking',
      'get_available_slots',
      'get_booking_config',
      'lookup_booking',
      'reschedule_booking'
    ]);
    const byName = Object.fromEntries(body.result.tools.map((tool: Json) => [tool.name, tool]));
    assert.equal(byName.get_booking_config.annotations.readOnlyHint, true);
    assert.equal(byName.get_available_slots.annotations.readOnlyHint, true);
    assert.equal(byName.lookup_booking.annotations.readOnlyHint, true);
    assert.equal(byName.create_booking.annotations.readOnlyHint, false);
    assert.equal(byName.create_booking.annotations.destructiveHint, false);
    assert.equal(byName.reschedule_booking.annotations.destructiveHint, true);
    assert.equal(byName.cancel_booking.annotations.destructiveHint, true);
    for (const legacy of ['booking_get_rules', 'booking_list_slots', 'booking_create', 'booking_get', 'booking_reschedule', 'booking_cancel']) {
      assert.equal(names.includes(legacy), false);
    }

    const cardRes = await gateway.fetch(new Request('https://gateway.test/server-card'), env as any, executionContext());
    assert.equal(cardRes.status, 200);
    assert.match(cardRes.headers.get('content-type') || '', /application\/mcp-server-card\+json/);
    const card = await cardRes.json();
    assert.equal(card.name, 'dev.rans-booking/booking-mcp');
    assert.equal(card.remotes[0].url.endsWith('/mcp'), true);

    const legacy = await callTool(env, 'booking_create', {}, 3);
    assert.equal(Boolean(legacy.error || legacy.result?.isError), true);
  } finally {
    await backend.close();
  }
});

test('MCP: read tools validate arguments and sanitize config', async () => {
  const backend = await startBackend();
  try {
    const env = makeEnv(backend.url);
    const originalLog = console.log;
    const logLines: string[] = [];
    console.log = (...args: unknown[]) => { logLines.push(args.map(String).join(' ')); };
    const { res: configResponse, body: configRpc } = await rpc(env, 'tools/call', { name: 'get_booking_config', arguments: {} }, 10);
    console.log = originalLog;
    const config = toolPayload(configRpc);
    const canonicalRequestId = configResponse.headers.get('x-request-id') || '';
    assert.equal(config.success, true);
    assert.ok(logLines.some((line) => line.includes('"event":"mcp_tool_result"') && line.includes('"action":"get_booking_config"') && line.includes(canonicalRequestId)));
    assert.equal(backend.requestIds.length > 0, true);
    assert.ok(backend.requestIds.every((id) => /^[0-9a-f-]{36}$/i.test(id)));
    assert.ok(backend.requestIds.every((id) => id !== 'mcp-test-10'));
    assert.ok(backend.requestHeaderIds.includes(backend.requestIds[0]));
    assert.equal(config.config.googleSheetId, undefined);
    assert.equal(config.config.googleSheetWebhookUrl, undefined);
    assert.equal(config.config.emailTemplates, undefined);
    assert.equal(JSON.stringify(config).includes('secret'), false);

    const extraArg = await callTool(env, 'get_booking_config', { unexpected: true }, 11);
    assert.equal(Boolean(extraArg.error || extraArg.result?.isError), true);

    const slots = toolPayload(await callTool(env, 'get_available_slots', { date: '2099-01-05' }, 12));
    assert.equal(slots.success, true);
    assert.equal(slots.date, '2099-01-05');

    const callsBefore = backend.calls.get_slots;
    const badDate = await callTool(env, 'get_available_slots', { date: '2026-02-30' }, 13);
    assert.equal(Boolean(badDate.error || badDate.result?.isError), true);
    assert.equal(backend.calls.get_slots, callsBefore);

    const missingDate = await callTool(env, 'get_available_slots', {}, 14);
    assert.equal(Boolean(missingDate.error || missingDate.result?.isError), true);
  } finally {
    await backend.close();
  }
});

test('MCP: create requires preview confirmation token bound to exact payload', async () => {
  const backend = await startBackend();
  try {
    const env = makeEnv(backend.url);
    const args = { ...makeBookingInput({ email: 'mcp-create@example.com' }), idempotencyKey: 'mcp-idem-1' };

    const previewRpc = await callTool(env, 'create_booking', args, 20);
    const preview = toolPayload(previewRpc);
    assert.equal(previewRpc.result.isError, false);
    assert.equal(preview.dryRun, true);
    assert.equal(preview.valid, true);
    assert.equal(preview.requiresConfirmation, true);
    assert.ok(preview.confirmationToken);
    assert.ok(preview.confirmationExpiresAt);
    assert.equal(backend.bookings.size, 0);

    const noToken = toolPayload(await callTool(env, 'create_booking', { ...args, confirm: true }, 21));
    assert.equal(noToken.success, false);
    assert.equal(noToken.code, 'CONFIRMATION_REQUIRED');

    const invalidToken = toolPayload(
      await callTool(env, 'create_booking', { ...args, confirm: true, confirmationToken: 'bad.token' }, 22)
    );
    assert.equal(invalidToken.code, 'CONFIRMATION_INVALID');

    const tampered = toolPayload(
      await callTool(
        env,
        'create_booking',
        { ...args, visitorName: 'Different Person', confirm: true, confirmationToken: preview.confirmationToken },
        23
      )
    );
    assert.equal(tampered.code, 'CONFIRMATION_MISMATCH');
    assert.equal(backend.bookings.size, 0);

    const created = toolPayload(
      await callTool(
        env,
        'create_booking',
        { ...args, confirm: true, confirmationToken: preview.confirmationToken },
        24
      )
    );
    assert.equal(created.success, true);
    assert.ok(created.booking.id);
    assert.ok(created.booking.confirmationCode);
    assert.equal(backend.bookings.size, 1);

    const replay = toolPayload(
      await callTool(
        env,
        'create_booking',
        { ...args, confirm: true, confirmationToken: preview.confirmationToken },
        25
      )
    );
    assert.equal(replay.success, false);
    assert.equal(replay.code, 'CONFIRMATION_INVALID');
    assert.equal(backend.bookings.size, 1);

    const retryPreview = toolPayload(await callTool(env, 'create_booking', args, 26));
    const replayCreate = toolPayload(
      await callTool(
        env,
        'create_booking',
        { ...args, confirm: true, confirmationToken: retryPreview.confirmationToken },
        27
      )
    );
    assert.equal(replayCreate.success, true);
    assert.equal(replayCreate.booking.id, created.booking.id);
    assert.equal(replayCreate.booking.confirmationCode, created.booking.confirmationCode);
    assert.equal(backend.bookings.size, 1);

    const lookup = toolPayload(
      await callTool(
        env,
        'lookup_booking',
        { bookingId: created.booking.id, confirmationCode: created.booking.confirmationCode },
        28
      )
    );
    assert.equal(lookup.success, true);
    assert.equal(lookup.booking.id, created.booking.id);
    assert.equal(lookup.permissions.canCancel, true);
    assert.equal(JSON.stringify(lookup).includes(created.booking.confirmationCode), false);
    assert.equal(JSON.stringify(lookup).includes('mcp-create@example.com'), false);

    const wrongCapability = toolPayload(
      await callTool(env, 'lookup_booking', { bookingId: created.booking.id, confirmationCode: 'WRONG' }, 29)
    );
    assert.equal(wrongCapability.code, 'NOT_FOUND');
  } finally {
    await backend.close();
  }
});

test('MCP: reschedule and cancel previews, confirmation, idempotency and cross-interface state', async () => {
  const backend = await startBackend();
  try {
    const env = makeEnv(backend.url);
    const bookingInput = makeBookingInput({ email: 'mcp-manage@example.com' });
    const createRes = await gateway.fetch(
      new Request('https://gateway.test/api/bookings', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(bookingInput)
      }),
      env as any,
      executionContext()
    );
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    const bookingId = created.booking.id;
    const confirmationCode = created.booking.confirmationCode;

    const rescheduleArgs = {
      bookingId,
      confirmationCode,
      visitDate: '2099-01-05',
      timeSlotStart: '11:00',
      idempotencyKey: 'mcp-resched-1'
    };
    const reschedulePreview = toolPayload(await callTool(env, 'reschedule_booking', rescheduleArgs, 30));
    assert.equal(reschedulePreview.dryRun, true);
    assert.equal(reschedulePreview.timeSlotStart, '11:00');
    assert.equal(reschedulePreview.timeSlotEnd, '12:00');
    assert.equal(reschedulePreview.requiresConfirmation, true);
    assert.equal(backend.bookings.get(bookingId).timeSlotStart, '10:00');

    const unconfirmed = toolPayload(
      await callTool(env, 'reschedule_booking', { ...rescheduleArgs, confirm: true }, 31)
    );
    assert.equal(unconfirmed.code, 'CONFIRMATION_REQUIRED');

    const rescheduled = toolPayload(
      await callTool(
        env,
        'reschedule_booking',
        { ...rescheduleArgs, confirm: true, confirmationToken: reschedulePreview.confirmationToken },
        32
      )
    );
    assert.equal(rescheduled.success, true);
    assert.equal(rescheduled.booking.timeSlotStart, '11:00');
    assert.equal(backend.bookings.get(bookingId).timeSlotStart, '11:00');

    const restLookupRes = await gateway.fetch(
      new Request('https://gateway.test/api/public/bookings/lookup', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ bookingId, confirmationCode })
      }),
      env as any,
      executionContext()
    );
    const restLookup = await restLookupRes.json();
    assert.equal(restLookup.booking.timeSlotStart, '11:00');

    const retryPreview = toolPayload(await callTool(env, 'reschedule_booking', rescheduleArgs, 33));
    const retried = toolPayload(
      await callTool(
        env,
        'reschedule_booking',
        { ...rescheduleArgs, confirm: true, confirmationToken: retryPreview.confirmationToken },
        34
      )
    );
    assert.equal(retried.success, true);
    assert.equal(backend.calls.public_reschedule_booking, 1);

    const cancelArgs = { bookingId, confirmationCode, reason: 'trip cancelled', idempotencyKey: 'mcp-cancel-1' };
    const cancelPreview = toolPayload(await callTool(env, 'cancel_booking', cancelArgs, 35));
    assert.equal(cancelPreview.requiresConfirmation, true);
    assert.equal(backend.bookings.get(bookingId).status, 'pending');

    const cancelPreview2 = toolPayload(await callTool(env, 'cancel_booking', cancelArgs, 36));
    const cancelled = toolPayload(
      await callTool(
        env,
        'cancel_booking',
        { ...cancelArgs, confirm: true, confirmationToken: cancelPreview2.confirmationToken },
        37
      )
    );
    assert.equal(cancelled.success, true);
    assert.equal(cancelled.booking.status, 'cancelled');
    const cancelTrace = backend.requestIdActions.filter((item) => item.action === 'public_cancel_booking');
    assert.ok(cancelTrace.length > 0);
    assert.ok(cancelTrace.every((item) => /^[0-9a-f-]{36}$/i.test(item.requestId)));
    // Two dry-run previews and one real mutation reached the backend.
    assert.equal(backend.calls.public_cancel_booking, 3);
    assert.equal(backend.bookings.get(bookingId).status, 'cancelled');

    const lookupAfter = toolPayload(
      await callTool(env, 'lookup_booking', { bookingId, confirmationCode }, 38)
    );
    assert.equal(lookupAfter.booking.status, 'cancelled');
    assert.equal(lookupAfter.permissions.canCancel, false);
    assert.equal(lookupAfter.permissions.canReschedule, false);

    const invalidReschedule = toolPayload(
      await callTool(
        env,
        'reschedule_booking',
        { bookingId, confirmationCode, visitDate: '2026-02-30', timeSlotStart: '11:00' },
        39
      )
    );
    assert.equal(Boolean(invalidReschedule.error || invalidReschedule.isError), true);
  } finally {
    await backend.close();
  }
});

function b64url(bytes: Uint8Array): string {
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}
function b64urlDecode(value: string): Uint8Array {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (value.length % 4)) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
}
async function signToken(payload: Json, secret: string): Promise<string> {
  const payloadPart = b64url(new TextEncoder().encode(JSON.stringify(payload)));
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payloadPart));
  return `${payloadPart}.${b64url(new Uint8Array(sig))}`;
}

test('MCP: confirmation token rejects expired/malformed/wrong-action payloads', async () => {
  const backend = await startBackend();
  try {
    const env = makeEnv(backend.url);
    const args = makeBookingInput({ email: 'mcp-expired@example.com' });
    const preview = toolPayload(await callTool(env, 'create_booking', args, 60));
    assert.equal(preview.requiresConfirmation, true);

    const payloadPart = preview.confirmationToken.split('.')[0];
    const payload = JSON.parse(new TextDecoder().decode(b64urlDecode(payloadPart)));
    const expiredToken = await signToken({ ...payload, exp: Date.now() - 1000 }, env.MCP_CONFIRMATION_SECRET!);
    const expired = toolPayload(await callTool(env, 'create_booking', { ...args, confirm: true, confirmationToken: expiredToken }, 61));
    assert.equal(expired.code, 'CONFIRMATION_EXPIRED');
    assert.equal(backend.bookings.size, 0);

    const malformed = toolPayload(await callTool(env, 'create_booking', { ...args, confirm: true, confirmationToken: 'not-a-token' }, 62));
    assert.equal(malformed.code, 'CONFIRMATION_INVALID');

    const wrongAction = toolPayload(await callTool(env, 'cancel_booking', { bookingId: 'RANS-1', confirmationCode: 'CF-000001', confirm: true, confirmationToken: preview.confirmationToken }, 63));
    assert.equal(wrongAction.code, 'CONFIRMATION_INVALID');
  } finally {
    await backend.close();
  }
});

test('MCP: confirmation token is single-use within one isolate and failed execution consumes it', async () => {
  const backend = await startBackend();
  try {
    const env = makeEnv(backend.url);
    const args = makeBookingInput({ email: 'mcp-once@example.com' });
    const preview = toolPayload(await callTool(env, 'create_booking', args, 70));
    const token = preview.confirmationToken;

    const [a, b] = await Promise.all([
      toolPayload(await callTool(env, 'create_booking', { ...args, confirm: true, confirmationToken: token }, 71)),
      toolPayload(await callTool(env, 'create_booking', { ...args, confirm: true, confirmationToken: token }, 72))
    ]);
    const outcomes = [a, b].map((x) => (x.success ? 'ok' : x.code)).sort();
    assert.deepEqual(outcomes, ['CONFIRMATION_INVALID', 'ok']);
    assert.equal(backend.bookings.size, 1);

    const failArgs = makeBookingInput({ email: 'mcp-fail@example.com', visitDate: '2099-01-05' });
    const failPreview = toolPayload(await callTool(env, 'create_booking', failArgs, 73));
    backend.failCreateOnce = 'Simulated backend failure';
    const failed = toolPayload(await callTool(env, 'create_booking', { ...failArgs, confirm: true, confirmationToken: failPreview.confirmationToken }, 74));
    assert.equal(failed.success, false);
    const replayAfterFail = toolPayload(await callTool(env, 'create_booking', { ...failArgs, confirm: true, confirmationToken: failPreview.confirmationToken }, 75));
    assert.equal(replayAfterFail.code, 'CONFIRMATION_INVALID');
    assert.equal(backend.bookings.size, 1);
  } finally {
    await backend.close();
  }
});

test('MCP: configured secret allows cross-isolate token verification but durable idempotency key dedupes mutation', async () => {
  const backend = await startBackend();
  try {
    const env1 = { ...makeEnv(backend.url), __TEST_ISOLATE__: 'a' } as any;
    const env2 = { ...makeEnv(backend.url), __TEST_ISOLATE__: 'b' } as any; // same configured secret, different Worker isolate state
    const args = makeBookingInput({ email: 'mcp-cross@example.com' });
    const preview = toolPayload(await callTool(env1, 'create_booking', args, 80));
    assert.equal(preview.requiresConfirmation, true);

    const first = toolPayload(await callTool(env1, 'create_booking', { ...args, confirm: true, confirmationToken: preview.confirmationToken }, 81));
    assert.equal(first.success, true);
    const replayDifferentIsolate = toolPayload(await callTool(env2, 'create_booking', { ...args, confirm: true, confirmationToken: preview.confirmationToken }, 82));
    assert.equal(replayDifferentIsolate.success, true);
    assert.equal(replayDifferentIsolate.booking.id, first.booking.id);
    // Both confirmations reached backend (preview+2 confirms = 3 create_booking calls total), but durable key deduped mutation.
    assert.equal(backend.bookings.size, 1);
    assert.equal(backend.createCalls, 3);
  } finally {
    await backend.close();
  }
});

test('MCP: missing secret is per-isolate random so cross-isolate confirmation cannot replay', async () => {
  const backend = await startBackend();
  try {
    const env1 = { RANS_BOOKING_WEBHOOK_URL: backend.url, RANS_BOOKING_WEBHOOK_SECRET: 'test-webhook-secret', __TEST_ISOLATE__: 'a' } as any;
    const env2 = { RANS_BOOKING_WEBHOOK_URL: backend.url, RANS_BOOKING_WEBHOOK_SECRET: 'test-webhook-secret', __TEST_ISOLATE__: 'b' } as any;
    const args = makeBookingInput({ email: 'mcp-nosecret@example.com' });
    const preview = toolPayload(await callTool(env1, 'create_booking', args, 90));
    assert.equal(preview.requiresConfirmation, true);

    const cross = toolPayload(await callTool(env2, 'create_booking', { ...args, confirm: true, confirmationToken: preview.confirmationToken }, 91));
    assert.equal(cross.code, 'CONFIRMATION_INVALID');
    assert.equal(backend.bookings.size, 0);

    const same = toolPayload(await callTool(env1, 'create_booking', { ...args, confirm: true, confirmationToken: preview.confirmationToken }, 92));
    assert.equal(same.success, true);
    assert.equal(backend.bookings.size, 1);
  } finally {
    await backend.close();
  }
});

