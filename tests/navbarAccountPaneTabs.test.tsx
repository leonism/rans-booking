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
const { fireEvent, render } = await import('@testing-library/react');
const { LanguageProvider } = await import('@/src/i18n/LanguageContext');
const { ThemeProvider, useTheme } = await import('@/src/components/theme-provider');
const { Navbar } = await import('@/src/components/Navbar');

let themeRef: ReturnType<typeof useTheme>;
function Probe() { themeRef = useTheme(); return null; }

test('account pane theme and language tabs switch, show selected state and keep unique DOM ids', () => {
  const ui = render(
    React.createElement(LanguageProvider, null,
      React.createElement(ThemeProvider, { enabled: true, children:
        React.createElement(React.Fragment, null,
          React.createElement(Probe),
          React.createElement(Navbar, {
            activeView: 'admin',
            setActiveView: () => {},
            onOpenGuidelines: () => {},
            onOpenLocation: () => {},
            isAuthenticated: true,
            sessionUser: { displayName: 'Admin User', email: 'a@b.com' },
          }),
        ),
      }),
    ),
  );

  const dark = ui.container.querySelector('#tab-menu-dark') as HTMLButtonElement;
  const en = ui.container.querySelector('#tab-menu-en') as HTMLButtonElement;
  assert.ok(dark && en);

  fireEvent.click(dark);
  assert.equal(themeRef!.theme, 'dark');
  assert.equal(dark.getAttribute('aria-selected'), 'true');
  assert.match(dark.className, /text-brand-dark/);

  fireEvent.click(en);
  assert.equal(en.getAttribute('aria-selected'), 'true');
  assert.match(en.className, /text-brand-dark/);

  const ids = Array.from(ui.container.querySelectorAll('[role="tab"]')).map(el => el.id);
  assert.equal(new Set(ids).size, ids.length);
});
