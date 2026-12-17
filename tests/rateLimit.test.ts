import test from 'node:test';
import assert from 'node:assert/strict';
import { consumeRateLimit } from '@/server/rateLimit.ts';

test('rate limiter preserves active buckets and rejects new keys when capacity is exhausted', () => {
  let accepted = 0;
  for (let i = 0; i < 5100; i++) {
    const result = consumeRateLimit(`capacity-test:${i}`, 1, 60_000);
    if (!result.ok) break;
    accepted++;
  }

  assert.ok(accepted >= 4998 && accepted <= 5000, `accepted ${accepted} new buckets before capacity`);
  const existing = consumeRateLimit('capacity-test:0', 1, 60_000);
  assert.equal(existing.ok, false, 'an existing bucket must keep enforcing its limit');

  const overflow = consumeRateLimit('capacity-test:new-client', 1, 60_000);
  assert.equal(overflow.ok, false, 'a full map must reject a new key rather than clear active limits');
  assert.ok(overflow.retryAfter > 0);
});
