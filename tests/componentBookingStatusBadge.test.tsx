import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

function setupDom() {
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { url: 'http://localhost/' });
  const g = globalThis as any;
  g.window = dom.window;
  g.document = dom.window.document;
  Object.defineProperty(g, 'navigator', { value: dom.window.navigator, configurable: true });
  g.HTMLElement = dom.window.HTMLElement;
  g.Node = dom.window.Node;
  g.getComputedStyle = dom.window.getComputedStyle.bind(dom.window);
  g.requestAnimationFrame = (cb: any) => setTimeout(cb, 0);
  g.cancelAnimationFrame = (id: any) => clearTimeout(id);
  g.IS_REACT_ACT_ENVIRONMENT = true;
  return dom;
}

test('BookingStatusBadge renders label for each known status', async () => {
  setupDom();
  const React = await import('react');
  const { render, screen, cleanup } = await import('@testing-library/react');
  const { BookingStatusBadge } = await import('@/src/components/admin/shared/BookingStatusBadge.tsx');
  const { LanguageProvider } = await import('@/src/i18n/LanguageContext.tsx');

  const cases: Array<[any, string]> = [
    ['pending', 'Menunggu'],
    ['approved', 'Disetujui'],
    ['completed', 'Selesai'],
    ['declined', 'Ditolak'],
    ['cancelled', 'Dibatalkan'],
    ['no_show', 'Tidak Hadir'],
  ];

  for (const [status, label] of cases) {
    render(React.createElement(LanguageProvider, null, React.createElement(BookingStatusBadge, { status })));
    assert.ok(screen.getByText(label));
    cleanup();
  }
});

test('BookingStatusBadge completed badge uses the completed status tokens', async () => {
  setupDom();
  const React = await import('react');
  const { render, cleanup } = await import('@testing-library/react');
  const { BookingStatusBadge } = await import('@/src/components/admin/shared/BookingStatusBadge.tsx');
  const { LanguageProvider } = await import('@/src/i18n/LanguageContext.tsx');

  const { container } = render(React.createElement(LanguageProvider, null, React.createElement(BookingStatusBadge, { status: 'completed' })));
  assert.match(container.firstElementChild?.className || '', /bg-\[var\(--status-completed-bg\)\]/);
  assert.match(container.firstElementChild?.className || '', /text-\[var\(--status-completed-text\)\]/);
  cleanup();
});

test('BookingStatusBadge returns nothing for unknown status', async () => {
  setupDom();
  const React = await import('react');
  const { render, cleanup } = await import('@testing-library/react');
  const { BookingStatusBadge } = await import('@/src/components/admin/shared/BookingStatusBadge.tsx');
  const { LanguageProvider } = await import('@/src/i18n/LanguageContext.tsx');
  const { container } = render(React.createElement(LanguageProvider, null, React.createElement(BookingStatusBadge, { status: 'bogus' as any })));
  assert.equal(container.textContent, '');
  cleanup();
});
