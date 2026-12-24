import test from 'node:test';
import assert from 'node:assert/strict';

// @ts-ignore - pages function module
import { onRequest as apiOnRequest } from '../functions/api/[[path]].ts';
// @ts-ignore
import { onRequest as mcpOnRequest } from '../functions/mcp.ts';

function ctx(url: string, env: any = {}) {
  return { request: new Request(url, { method: 'POST', body: '{}' }), env } as any;
}

test('pages api gateway rejects missing binding/origin', async () => {
  const res = await apiOnRequest(ctx('https://example.pages.dev/api/health', {}));
  assert.equal(res.status, 503);
  const body = await res.json();
  assert.equal(body.code, 'SERVICE_UNAVAILABLE');
});

test('pages api gateway rejects loopback origin config', async () => {
  const res = await apiOnRequest(ctx('https://example.pages.dev/api/health', { RANS_BOOKING_GATEWAY_ORIGIN: 'https://example.pages.dev' }));
  assert.equal(res.status, 500);
  const body = await res.json();
  assert.equal(body.code, 'CONFIG_ERROR');
});

test('pages mcp gateway rejects loopback origin config', async () => {
  const res = await mcpOnRequest(ctx('https://example.pages.dev/mcp', { RANS_BOOKING_GATEWAY_ORIGIN: 'https://example.pages.dev/' }));
  assert.equal(res.status, 500);
  const body = await res.json();
  assert.equal(body.code, 'CONFIG_ERROR');
});

test('pages api gateway rejects invalid binding shape', async () => {
  const res = await apiOnRequest(ctx('https://example.pages.dev/api/health', { BOOKING_MCP: {} }));
  assert.equal(res.status, 503);
  const body = await res.json();
  assert.equal(body.code, 'SERVICE_UNAVAILABLE');
});
