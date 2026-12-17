import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost/buna/' });
(globalThis as any).window = dom.window;
(globalThis as any).document = dom.window.document;
(globalThis as any).HTMLElement = dom.window.HTMLElement;
(globalThis as any).Node = dom.window.Node;
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

const React = await import('react');
const { cleanup, render } = await import('@testing-library/react');
const { AccessUserAvatar } = await import('@/src/components/admin/access/AccessUserAvatar');

test('AccessUserAvatar renders uploaded image and updates when avatar changes', () => {
  cleanup();
  const ui = render(React.createElement(AccessUserAvatar, {
    name: 'Admin User', email: 'a@b.com', avatarUrl: 'data:image/jpeg;base64,OLD',
  }));
  const img = ui.container.querySelector('img');
  assert.equal(img?.getAttribute('src'), 'data:image/jpeg;base64,OLD');

  ui.rerender(React.createElement(AccessUserAvatar, {
    name: 'Admin User', email: 'a@b.com', avatarUrl: 'data:image/jpeg;base64,NEW',
  }));
  assert.equal(ui.container.querySelector('img')?.getAttribute('src'), 'data:image/jpeg;base64,NEW');
  cleanup();
});

test('AccessUserAvatar falls back to initials when avatar is absent', () => {
  cleanup();
  const ui = render(React.createElement(AccessUserAvatar, {
    name: 'Admin User', email: 'a@b.com', avatarUrl: '',
  }));
  assert.equal(ui.container.querySelector('img'), null);
  assert.equal(ui.container.textContent, 'AU');
  cleanup();
});
