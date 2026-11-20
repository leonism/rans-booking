import test from 'node:test';
import assert from 'node:assert/strict';

import { buildWhatsAppLink, normalizeWhatsAppNumber, toWhatsAppNumber } from '../src/utils/phone.ts';

test('normalizeWhatsAppNumber canonicalizes Indonesian formats and repairs mangled numbers', () => {
  assert.equal(normalizeWhatsAppNumber('08123456789'), '628123456789');
  assert.equal(normalizeWhatsAppNumber('+62 812-3456-789'), '628123456789');
  assert.equal(normalizeWhatsAppNumber('628123456789'), '628123456789');
  assert.equal(normalizeWhatsAppNumber('8123456789'), '628123456789');
  assert.equal(toWhatsAppNumber('0812 3456 789'), '628123456789');
});

test('normalizeWhatsAppNumber preserves other international numbers and handles empty values', () => {
  assert.equal(normalizeWhatsAppNumber('14155552671'), '14155552671');
  assert.equal(normalizeWhatsAppNumber(''), '');
  assert.equal(normalizeWhatsAppNumber(null), '');
  assert.equal(normalizeWhatsAppNumber(undefined), '');
});

test('buildWhatsAppLink returns wa.me links for valid numbers', () => {
  assert.equal(buildWhatsAppLink('08123456789'), 'https://wa.me/628123456789');
  assert.equal(buildWhatsAppLink('8123456789'), 'https://wa.me/628123456789');
  assert.equal(buildWhatsAppLink(''), null);
});
