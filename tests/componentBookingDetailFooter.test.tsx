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

test('BookingDetailFooter uses English labels and right-aligns actions', async () => {
  const dom = setupDom();
  dom.window.localStorage.setItem('rans_lang', 'en');
  const React = await import('react');
  const { render, screen, cleanup } = await import('@testing-library/react');
  const { BookingDetailFooter } = await import('@/src/components/admin/bookings/modals/BookingDetailFooter.tsx');
  const { LanguageProvider } = await import('@/src/i18n/LanguageContext.tsx');

  const { container } = render(
    React.createElement(
      LanguageProvider,
      null,
      React.createElement(BookingDetailFooter, {
        booking: { id: 'BK-1', status: 'approved' } as any,
        isBusy: false,
        onComplete: () => {},
        onCancel: () => {},
        onMarkNoShow: () => {}
      })
    )
  );

  assert.ok(screen.getByRole('button', { name: 'Complete' }));
  assert.ok(screen.getByRole('button', { name: 'No-show' }));
  assert.ok(screen.getByRole('button', { name: 'Cancel' }));
  assert.match(container.firstElementChild?.className || '', /\bjustify-end\b/);
  cleanup();
});
