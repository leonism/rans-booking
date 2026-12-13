import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost/buna/' });
(globalThis as any).window = dom.window;
(globalThis as any).document = dom.window.document;
Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
(globalThis as any).HTMLElement = dom.window.HTMLElement;
(globalThis as any).Node = dom.window.Node;
(globalThis as any).getComputedStyle = dom.window.getComputedStyle.bind(dom.window);
(globalThis as any).localStorage = dom.window.localStorage;
(globalThis as any).MutationObserver = dom.window.MutationObserver;
(globalThis as any).CustomEvent = dom.window.CustomEvent;
(globalThis as any).Event = dom.window.Event;
(globalThis as any).KeyboardEvent = dom.window.KeyboardEvent;
(globalThis as any).MouseEvent = dom.window.MouseEvent;
(globalThis as any).FocusEvent = dom.window.FocusEvent;
const mm = () => ({ matches: false, media: '', addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent() { return false; } });
Object.defineProperty(globalThis, 'matchMedia', { value: mm, configurable: true });
(dom.window as any).matchMedia = mm;
(globalThis as any).ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
(globalThis as any).requestAnimationFrame = (cb: any) => setTimeout(() => cb(Date.now()), 0);
(globalThis as any).cancelAnimationFrame = (id: any) => clearTimeout(id);
(globalThis as any).CSS = { escape: (v: string) => String(v) };
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

const React = await import('react');
const { cleanup, fireEvent, render, waitFor } = await import('@testing-library/react');
const { LanguageProvider } = await import('@/src/i18n/LanguageContext');
const { ThemeProvider } = await import('@/src/components/theme-provider');
const { ProfileTab } = await import('@/src/components/admin/profile/ProfileTab');

function renderProfile(opts?: { username?: string; displayName?: string }) {
  const calls: any[] = [];
  const accessApi: any = {
    updateUser: async (_id: string, patch: any) => {
      calls.push(patch);
      return {
        id: 'u1', email: 'a@b.com', displayName: patch.displayName, username: patch.username,
        roleId: 'role_admin', roleName: 'Admin', status: 'active', permissions: [],
        preferences: patch.preferences,
      };
    },
    uploadAvatar: async () => ({ url: '' }),
  };
  const session: any = {
    user: {
      id: 'u1', email: 'a@b.com', displayName: opts?.displayName ?? 'Admin User', username: opts?.username ?? '',
      roleId: 'role_admin', roleName: 'Admin', status: 'active', permissions: [],
      preferences: { language: 'id', theme: 'system', notifications: {} },
    },
  };
  const ui = render(
    React.createElement(LanguageProvider, null,
      React.createElement(ThemeProvider, { enabled: true, children:
        React.createElement(ProfileTab, { session, accessApi, onProfileUpdated: () => {} }),
      }),
    ),
  );
  return { ...ui, calls };
}

test('username persists when switching language then saving', async () => {
  cleanup();
  const { calls, getByLabelText, getByRole, queryByText } = renderProfile({ username: '', displayName: 'Admin' });
  const usernameInput = getByLabelText(/username/i) as HTMLInputElement;
  fireEvent.change(usernameInput, { target: { value: 'gerryleonardo' } });
  assert.equal(usernameInput.value, 'gerryleonardo');

  fireEvent.click(getByRole('tab', { name: /preferensi|preferences/i }));
  fireEvent.click(getByRole('button', { name: /english/i }));
  fireEvent.click(getByRole('tab', { name: /profil|profile/i }));
  const usernameAfter = getByLabelText(/username/i) as HTMLInputElement;
  assert.equal(usernameAfter.value, 'gerryleonardo', 'username should persist');

  fireEvent.click(getByRole('button', { name: /simpan|save/i }));
  await waitFor(() => { assert.equal(calls.length, 1); });
  assert.equal(calls[0].username, 'gerryleonardo');
});

test('partial session refresh does not wipe typed username', async () => {
  cleanup();
  const calls: any[] = [];
  const accessApi: any = {
    updateUser: async (_id: string, patch: any) => {
      calls.push(patch);
      return { id: 'u1', email: 'a@b.com', displayName: patch.displayName, username: patch.username, roleId: 'role_admin', roleName: 'Admin', status: 'active', permissions: [], preferences: patch.preferences };
    },
    uploadAvatar: async () => ({ url: '' }),
  };
  const session: any = {
    user: { id: 'u1', email: 'a@b.com', displayName: 'Admin', username: '', roleId: 'role_admin', roleName: 'Admin', status: 'active', permissions: [], preferences: { language: 'id', theme: 'system', notifications: {} } },
  };
  const ui = render(
    React.createElement(LanguageProvider, null,
      React.createElement(ThemeProvider, { enabled: true, children:
        React.createElement(ProfileTab, { session, accessApi, onProfileUpdated: () => {} }),
      }),
    ),
  );
  const usernameInput = ui.getByLabelText(/username/i) as HTMLInputElement;
  fireEvent.change(usernameInput, { target: { value: 'gerryleonardo' } });
  assert.equal(usernameInput.value, 'gerryleonardo');

  // Simulate sync refresh: same user but missing username field (partial auth payload)
  const refreshedSession: any = { ...session, user: { ...session.user, username: '', preferences: { ...session.user.preferences } } };
  ui.rerender(
    React.createElement(LanguageProvider, null,
      React.createElement(ThemeProvider, { enabled: true, children:
        React.createElement(ProfileTab, { session: refreshedSession, accessApi, onProfileUpdated: () => {} }),
      }),
    ),
  );

  const usernameAfter = ui.getByLabelText(/username/i) as HTMLInputElement;
  assert.equal(usernameAfter.value, 'gerryleonardo', 'username must survive partial session refresh');

  fireEvent.click(ui.getByRole('button', { name: /simpan|save/i }));
  await waitFor(() => { assert.equal(calls.length, 1); });
  assert.equal(calls[0].username, 'gerryleonardo');
});
