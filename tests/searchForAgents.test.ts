import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequestGet } from '../functions/.well-known/search.ts';

const searchIndex = {
  version: 1,
  entries: [
    {
      title: 'API Reference',
      path: '/docs/API',
      locale: 'en',
      source: 'documentation',
      content: 'The public API exposes availability, booking creation, lookup, cancellation, and rescheduling endpoints.',
    },
    {
      title: 'Panduan Ketersediaan',
      path: '/docs/id/USERGUIDE',
      locale: 'id',
      source: 'documentation',
      content: 'Pengunjung dapat memeriksa ketersediaan jadwal kunjungan dan mengirim reservasi.',
    },
    {
      title: 'RAnS Booking',
      path: '/',
      locale: 'id',
      source: 'website',
      content: 'Rumah Anak Surga visit booking system.',
    },
  ],
};

function makeContext(
  url: string,
  body: unknown = searchIndex,
  contentType = 'application/json',
  status = 200,
  hasAssets = true,
) {
  const fetch = async () => new Response(
    typeof body === 'string' ? body : JSON.stringify(body),
    { status, headers: { 'content-type': contentType } },
  );

  return {
    request: new Request(url),
    env: hasAssets ? { ASSETS: { fetch } } : {},
  } as any;
}

test('agent search requires a non-empty query and responds in Markdown', async () => {
  const response = await onRequestGet(makeContext('https://example.pages.dev/.well-known/search'));
  const body = await response.text();

  assert.equal(response.status, 400);
  assert.match(response.headers.get('content-type') || '', /^text\/markdown/i);
  assert.equal(response.headers.get('accept-query'), 'q');
  assert.match(body, /^# Search results/);
  assert.match(body, /non-empty q query parameter/);
});

test('agent search finds English and Indonesian documentation', async () => {
  const english = await onRequestGet(makeContext('https://example.pages.dev/.well-known/search?q=availability'));
  const englishBody = await english.text();

  assert.equal(english.status, 200);
  assert.match(english.headers.get('content-type') || '', /^text\/markdown/i);
  assert.match(englishBody, /^# Search results/);
  assert.match(englishBody, /\[API Reference\]\(https:\/\/example\.pages\.dev\/docs\/API\)/);

  const indonesian = await onRequestGet(makeContext('https://example.pages.dev/.well-known/search?q=ketersediaan'));
  const indonesianBody = await indonesian.text();

  assert.equal(indonesian.status, 200);
  assert.match(indonesianBody, /Panduan Ketersediaan/);
  assert.match(indonesianBody, /Bahasa Indonesia/);
});

test('agent search returns 503 Markdown and Retry-After when the index is missing', async () => {
  const response = await onRequestGet(makeContext(
    'https://example.pages.dev/.well-known/search?q=booking',
    '<!doctype html><html><body>SPA fallback</body></html>',
    'text/html',
  ));
  const body = await response.text();

  assert.equal(response.status, 503);
  assert.equal(response.headers.get('retry-after'), '60');
  assert.match(response.headers.get('content-type') || '', /^text\/markdown/i);
  assert.match(body, /^# Search results/);
  assert.doesNotMatch(body, /<html/i);
});

test('agent search returns 503 when the Pages asset binding is unavailable', async () => {
  const response = await onRequestGet(makeContext(
    'https://example.pages.dev/.well-known/search?q=booking',
    searchIndex,
    'application/json',
    200,
    false,
  ));

  assert.equal(response.status, 503);
  assert.equal(response.headers.get('retry-after'), '60');
});

test('agent search rejects excessively long queries', async () => {
  const response = await onRequestGet(makeContext(
    'https://example.pages.dev/.well-known/search?q=' + 'a'.repeat(201),
  ));

  assert.equal(response.status, 400);
  assert.match(await response.text(), /200 characters or fewer/);
});
