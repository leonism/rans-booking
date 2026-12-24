import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index';

type JsonRecord = Record<string, unknown>;
function responseJson(response: Response): Promise<JsonRecord> { return response.json() as Promise<JsonRecord>; }

test('propagates x-request-id to GAS webhook and response (no secret leak)', async () => {
  const originalFetch = globalThis.fetch;
  let seenHeader = '';
  let seenBody: JsonRecord | null = null;
  globalThis.fetch = (async (_input: any, init?: any) => {
    seenHeader = String(init?.headers?.['x-request-id'] || '');
    seenBody = JSON.parse(String(init?.body || '{}')) as JsonRecord;
    return new Response(JSON.stringify({ success: true, config: { bookingCodePrefix: 'RANS' } }), {
      status: 200,
      headers: { 'content-type': 'application/json' }
    });
  }) as any;
  try {
    const env = {
      RANS_BOOKING_WEBHOOK_URL: 'https://script.example.test/exec',
      RANS_BOOKING_WEBHOOK_SECRET: 'top-secret',
      RANS_BOOKING_ALLOWED_ORIGINS: 'https://rans-booking.pages.dev'
    };
    const res = await worker.fetch(new Request('https://worker.example.test/api/config', {
      headers: { origin: 'https://rans-booking.pages.dev', 'x-request-id': 'req-fixed-1' }
    }), env as any, { waitUntil() {} } as any);
    const text = await res.text();
    const body = JSON.parse(text) as JsonRecord;
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('x-request-id'), 'req-fixed-1');
    assert.equal(body.requestId, 'req-fixed-1');
    assert.equal(seenHeader, 'req-fixed-1');
    assert.equal(seenBody?.requestId, 'req-fixed-1');
    assert.equal(seenBody?.action, 'get_booking_config');
    assert.equal(seenBody?.webhookSecret, 'top-secret'); // injected server-side to GAS
    assert.equal(text.includes('top-secret'), false); // never exposed to client
  } finally {
    globalThis.fetch = originalFetch;
  }
});
