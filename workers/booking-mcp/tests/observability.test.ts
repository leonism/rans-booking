import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index';

type JsonRecord = Record<string, unknown>;

test('uses server-generated request id for GAS and response, retaining client id only as separate redacted metadata', async () => {
  const originalFetch = globalThis.fetch;
  const originalLog = console.log;
  let seenHeader = '';
  let seenBody: JsonRecord | null = null;
  const logLines: string[] = [];
  console.log = (...args: unknown[]) => { logLines.push(args.map(String).join(' ')); };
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
      headers: { origin: 'https://rans-booking.pages.dev', 'x-request-id': 'client-spoofed-123' }
    }), env as any, { waitUntil() {} } as any);
    const text = await res.text();
    const body = JSON.parse(text) as JsonRecord;
    const canonicalId = String(body.requestId || '');
    assert.equal(res.status, 200);
    assert.match(canonicalId, /^[0-9a-f-]{36}$/i);
    assert.notEqual(canonicalId, 'client-spoofed-123');
    assert.equal(res.headers.get('x-request-id'), canonicalId);
    assert.equal(seenHeader, canonicalId);
    assert.equal(seenBody?.requestId, canonicalId);
    assert.equal(seenBody?.action, 'get_booking_config');
    assert.equal(seenBody?.webhookSecret, 'top-secret');
    assert.equal(text.includes('top-secret'), false);
    const receivedLog = logLines.find((line) => line.includes('"event":"request_received"')) || '';
    assert.match(receivedLog, /"clientRequestIdHash":"[a-f0-9]{16}"/);
    assert.ok(logLines.every((line) => !line.includes('client-spoofed-123')));
    assert.ok(logLines.every((line) => !line.includes('top-secret')));
    assert.ok(logLines.every((line) => !line.includes('bookingCodePrefix')));

    const malformedIdResponse = await worker.fetch(new Request('https://worker.example.test/api/health', {
      headers: { origin: 'https://rans-booking.pages.dev', 'x-request-id': 'invalid request id with spaces' }
    }), env as any, { waitUntil() {} } as any);
    const malformedIdBody = await malformedIdResponse.json() as JsonRecord;
    assert.match(malformedIdResponse.headers.get('x-request-id') || '', /^[0-9a-f-]{36}$/i);
    assert.notEqual(malformedIdBody.requestId, 'invalid request id with spaces');
  } finally {
    globalThis.fetch = originalFetch;
    console.log = originalLog;
  }
});


test('webhook proxy logs upstream failures with allowlisted fields only', async () => {
  const originalFetch = globalThis.fetch;
  const originalLog = console.error;
  const lines: string[] = [];
  console.error = (...args: unknown[]) => { lines.push(args.map(String).join(' ')); };
  globalThis.fetch = (async () => { throw new Error('sensitive upstream detail'); }) as any;
  try {
    const env = {
      RANS_BOOKING_WEBHOOK_URL: 'https://script.example.test/exec',
      RANS_BOOKING_WEBHOOK_SECRET: 'proxy-secret',
      RANS_BOOKING_ALLOWED_ORIGINS: '*'
    };
    const res = await worker.fetch(new Request('https://worker.example.test/api/webhook/proxy', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action: 'get_slots', date: '2099-01-05', visitorName: 'Private Visitor' })
    }), env as any, { waitUntil() {} } as any);
    const body = await res.json() as JsonRecord;
    assert.equal(res.status, 503);
    assert.equal(body.code, 'SERVICE_UNAVAILABLE');
    assert.ok(lines.some((line) => line.includes('"event":"api_result"') && line.includes('"code":"SERVICE_UNAVAILABLE"')));
    assert.ok(lines.every((line) => !line.includes('sensitive upstream detail')));
    assert.ok(lines.every((line) => !line.includes('proxy-secret')));
    assert.ok(lines.every((line) => !line.includes('Private Visitor')));
  } finally {
    globalThis.fetch = originalFetch;
    console.error = originalLog;
  }
});
