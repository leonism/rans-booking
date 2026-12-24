import test from 'node:test';
import assert from 'node:assert/strict';
import gateway from '../src/index.ts';
import { executionContext, makeEnv, startBackend } from './helpers.ts';

async function call(env: Record<string, string>, path: string, init: RequestInit = {}): Promise<Response> {
  return gateway.fetch(new Request(`https://gateway.test${path}`, init), env as any, executionContext());
}
function postJson(body: unknown, extraHeaders: Record<string, string> = {}): RequestInit {
  return { method: 'POST', headers: { 'content-type': 'application/json', ...extraHeaders }, body: JSON.stringify(body) };
}

test('webhook proxy: rejects bad method/payload/action and missing config', async () => {
  const env = makeEnv('https://example.test/exec');
  const get = await call(env, '/api/webhook/proxy');
  assert.equal(get.status, 405);

  const bad = await call(env, '/api/webhook/proxy', postJson({ nope: true }));
  assert.equal(bad.status, 400);

  const unknown = await call(env, '/api/webhook/proxy', postJson({ action: 'delete_everything' }));
  assert.equal(unknown.status, 400);

  const missing = await call({ RANS_BOOKING_WEBHOOK_URL: 'https://example.test/exec' } as any, '/api/webhook/proxy', postJson({ action: 'get_slots', date: '2099-01-05' }));
  const missingBody = await missing.json();
  assert.equal(missing.status, 503);
  assert.equal(missingBody.code, 'SERVICE_UNAVAILABLE');
});

test('webhook proxy: injects server secret, strips client secret, forwards to GAS', async () => {
  const backend = await startBackend();
  try {
    const env = makeEnv(backend.url);
    const res = await call(
      env,
      '/api/webhook/proxy',
      postJson(
        { action: 'get_slots', date: '2099-01-05', webhookSecret: 'client-supplied-leak' },
        { 'x-request-id': 'client-proxy-id' }
      )
    );
    assert.equal(res.status, 200);
    const body = await res.json();
    const canonicalId = res.headers.get('x-request-id') || '';
    assert.match(canonicalId, /^[0-9a-f-]{36}$/i);
    assert.notEqual(canonicalId, 'client-proxy-id');
    assert.equal(body.requestId, canonicalId);
    assert.ok(backend.requestIds.includes(canonicalId));
    assert.ok(backend.requestHeaderIds.includes(canonicalId));
    assert.equal(body.success, true);
    assert.ok(Array.isArray(body.slots));
  } finally {
    await backend.close();
  }
});

test('webhook proxy: rejects admin action without valid session token', async () => {
  const backend = await startBackend();
  try {
    const env = makeEnv(backend.url);
    const noToken = await call(env, '/api/webhook/proxy', postJson({ action: 'get_admin_data' }));
    assert.equal(noToken.status, 401);

    const badToken = await call(env, '/api/webhook/proxy', postJson({ action: 'get_admin_data', token: 'bad' }));
    const badBody = await badToken.json();
    assert.equal(badToken.status, 401);
    assert.equal(badBody.code, 'AUTH_REQUIRED');
  } finally {
    await backend.close();
  }
});

test('webhook proxy: does not expose secret on upstream failure', async () => {
  const env = makeEnv('http://127.0.0.1:9');
  const res = await call(env, '/api/webhook/proxy', postJson({ action: 'get_slots', date: '2099-01-05' }));
  const body = await res.json();
  assert.equal(res.status, 503);
  assert.equal(body.code, 'SERVICE_UNAVAILABLE');
  assert.equal(JSON.stringify(body).includes('test-webhook-secret'), false);
});
