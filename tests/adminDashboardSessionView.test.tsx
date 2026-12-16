import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost/buna/' });
(globalThis as any).window = dom.window;
(globalThis as any).document = dom.window.document;
(globalThis as any).localStorage = dom.window.localStorage;

const { toSessionViewUser } = await import('@/src/components/admin/AdminDashboard');

test('profile session view keeps username and avatar from shell session', () => {
  const out = toSessionViewUser({
    id: 'u1', email: 'a@b.com', displayName: 'Admin', username: 'gerry',
    avatarUrl: 'data:image/jpeg;base64,AAA', roleId: 'role_admin', roleName: 'Admin', permissions: ['bookings.view'],
  });
  assert.equal(out?.username, 'gerry');
  assert.equal(out?.avatarUrl, 'data:image/jpeg;base64,AAA');
  assert.deepEqual(out?.permissions, ['bookings.view']);
  assert.equal(toSessionViewUser(null), undefined);
});
