import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

test('frontend source has no direct Apps Script webhook POST calls', () => {
  const src = path.resolve('src');
  const files = walk(src).filter((f) => /\.(ts|tsx)$/.test(f));
  const offenders: string[] = [];

  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    if (/https:\/\/script\.google\.com\/macros\/s\//.test(text) && !/placeholder|example/i.test(text)) {
      offenders.push(`${file}: literal GAS URL`);
    }
    // direct fetch to configured webhook URL
    if (/fetchJson\(\s*(url|getWebhookUrl\(\)|webhookUrl)\s*,\s*\{[\s\S]{0,120}method:\s*['"]POST['"]/m.test(text)) {
      offenders.push(`${file}: direct POST to webhook URL`);
    }
  }

  assert.deepEqual(offenders, []);
});

test('callWebhook routes through same-origin proxy and strips secrets', () => {
  const text = fs.readFileSync(path.resolve('src/utils/apiClient.ts'), 'utf8');
  assert.match(text, /\/api\/webhook\/proxy/);
  assert.match(text, /delete \(requestPayload as any\)\.webhookSecret/);
  assert.doesNotMatch(text, /fetchJson\(\s*url\s*,/);
});
