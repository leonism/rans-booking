import test from 'node:test';
import assert from 'node:assert/strict';
import { ApiError, callWebhook, fetchJson, isAuthError } from '@/src/utils/apiClient.ts';

test('fetchJson returns parsed json on success', async () => {
  const orig = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ ok: true, value: 1 }), { status: 200 });
  try {
    const data = await fetchJson('https://example.test');
    assert.deepEqual(data, { ok: true, value: 1 });
  } finally {
    globalThis.fetch = orig;
  }
});

test('fetchJson throws ApiError for invalid json', async () => {
  const orig = globalThis.fetch;
  globalThis.fetch = async () => new Response('<html>oops</html>', { status: 200, headers: { 'content-type': 'text/html' } });
  try {
    await assert.rejects(() => fetchJson('https://example.test'), (e: any) => e instanceof ApiError && e.code === 'INVALID_RESPONSE');
  } finally {
    globalThis.fetch = orig;
  }
});

test('fetchJson maps HTTP error payload', async () => {
  const orig = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ error: 'Nope', code: 'AUTH_REQUIRED' }), { status: 401 });
  try {
    await assert.rejects(() => fetchJson('https://example.test'), (e: any) => e instanceof ApiError && e.status === 401 && e.code === 'AUTH_REQUIRED');
  } finally {
    globalThis.fetch = orig;
  }
});

test('fetchJson maps network failure', async () => {
  const orig = globalThis.fetch;
  globalThis.fetch = async () => { throw new TypeError('Failed to fetch'); };
  try {
    await assert.rejects(() => fetchJson('https://example.test'), (e: any) => e instanceof ApiError && e.code === 'NETWORK_ERROR');
  } finally {
    globalThis.fetch = orig;
  }
});

test('callWebhook requires URL and wraps webhook failure', async () => {
  await assert.rejects(() => callWebhook('', {}), (e: any) => e instanceof ApiError && e.code === 'CONFIG');
  const orig = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ success: false, error: 'bad', code: 'X' }), { status: 200 });
  try {
    await assert.rejects(() => callWebhook('https://script.test/exec', { action: 'ping_test' }), (e: any) => e instanceof ApiError && e.code === 'X');
  } finally {
    globalThis.fetch = orig;
  }
});

test('isAuthError detects auth failures', () => {
  assert.equal(isAuthError(new ApiError('x', 'AUTH_REQUIRED', 401)), true);
  assert.equal(isAuthError(new ApiError('x', 'OTHER', 403)), false);
  assert.equal(isAuthError(new Error('x')), false);
});
