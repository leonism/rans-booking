import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

test('activity log detail modal portals above admin navigation and locks background scrolling', async () => {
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
  dom.window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false
  })) as any;

  const React = await import('react');
  const { render, screen, cleanup } = await import('@testing-library/react');
  const { ActivityLogDetailModal } = await import('@/src/components/admin/logs/ActivityLogDetailModal.tsx');
  const { LanguageProvider } = await import('@/src/i18n/LanguageContext.tsx');

  render(
    React.createElement(
      LanguageProvider,
      null,
      React.createElement(ActivityLogDetailModal, {
        log: {
          id: 'audit-test-001',
          timestamp: '2026-12-28T08:00:00.000Z',
          action: 'BOOKING_STATUS_CHANGE',
          outcome: 'success',
          actor: 'Test Admin',
          targetType: 'booking',
          targetId: 'RANS-TEST-001'
        } as any,
        onClose: () => {}
      })
    )
  );

  const dialog = screen.getByRole('dialog');
  const overlay = dialog.parentElement;
  assert.equal(dialog.closest('#root'), null, 'the dialog must be portaled outside the admin shell');
  assert.match(overlay?.className || '', /z-\[var\(--z-modal\)\]/);
  assert.equal(document.body.style.overflow, 'hidden', 'background body scrolling must be locked');
  assert.equal(document.documentElement.style.overflow, 'hidden', 'document scrolling must be locked');

  cleanup();
  assert.equal(document.body.style.overflow, '', 'body scrolling must be restored after close');
  assert.equal(document.documentElement.style.overflow, '', 'document scrolling must be restored after close');
  dom.window.close();
});
