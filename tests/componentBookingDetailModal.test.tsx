import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

test('desktop booking detail modal portals above the admin application shell', async () => {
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
  const { BookingDetailModal } = await import('@/src/components/admin/bookings/modals/BookingDetailModal.tsx');
  const { LanguageProvider } = await import('@/src/i18n/LanguageContext.tsx');

  const root = document.getElementById('root')!;
  render(
    React.createElement(
      LanguageProvider,
      null,
      React.createElement(BookingDetailModal, {
        booking: {
          id: 'RANS-TEST-001',
          status: 'cancelled',
          createdAt: '2026-12-28T08:00:00.000Z',
          visitDate: '2027-01-06',
          timeSlotStart: '14:00',
          timeSlotEnd: '15:00',
          visitorCount: 1,
          purpose: 'visit'
        } as any,
        config: { dateFormat: 'DD-MM-YYYY', timeFormat: '24h', timezone: 'Asia/Jakarta', visitPurposes: [] } as any,
        onClose: () => {}
      })
    )
  );

  const dialog = screen.getByRole('dialog');
  assert.equal(dialog.closest('#root'), null, 'the desktop dialog must not inherit the admin shell stacking context');
  assert.equal(dialog.parentElement?.parentElement?.parentElement, document.body);
  assert.match(dialog.parentElement?.parentElement?.className || '', /z-\[var\(--z-modal\)\]/);
  cleanup();
  dom.window.close();
});
