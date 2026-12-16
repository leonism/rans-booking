import { useEffect, useState } from 'react';
import type { AdminTabId } from '@/src/components/admin/types';

type ShortcutHandlers = {
  onFocusSearch?: () => void;
  onToggleGlobalSearch?: () => void;
  onCreateBooking?: () => void;
  onRefresh?: () => void;
  onSelectTab?: (tab: AdminTabId) => void;
};

const TABS: AdminTabId[] = ['bookings', 'calendar', 'reservation', 'notifications', 'logs', 'access', 'settings', 'profile'];

function isTypingTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName.toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
  if (el.isContentEditable) return true;
  return !!el.closest('[role="textbox"], [contenteditable="true"]');
}

export function useAdminKeyboardShortcuts(handlers: ShortcutHandlers) {
  const [helpOpen, setHelpOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const key = (e.key ?? '').toLowerCase();
      if (!key) return;
      const metaOrCtrl = e.metaKey || e.ctrlKey;

      if (metaOrCtrl && !e.altKey && key === 'k') {
        e.preventDefault();
        handlers.onToggleGlobalSearch?.();
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (isTypingTarget(e.target)) return;

      if (key === '?' || (e.shiftKey && key === '/')) {
        e.preventDefault();
        setHelpOpen(v => !v);
        return;
      }
      if (key === 'escape') {
        if (helpOpen) {
          e.preventDefault();
          setHelpOpen(false);
        }
        return;
      }
      if (helpOpen) return;
      if (e.defaultPrevented) return;

      if (!e.shiftKey && (key === '/' || key === 'f')) {
        if (handlers.onFocusSearch) {
          e.preventDefault();
          handlers.onFocusSearch();
        }
        return;
      }
      if (!e.shiftKey && key === 'n') {
        if (handlers.onCreateBooking) {
          e.preventDefault();
          handlers.onCreateBooking();
        }
        return;
      }
      if (!e.shiftKey && key === 'r') {
        if (handlers.onRefresh) {
          e.preventDefault();
          handlers.onRefresh();
        }
        return;
      }
      if (!e.shiftKey && /^[1-7]$/.test(key)) {
        const tab = TABS[Number(key) - 1];
        if (tab && handlers.onSelectTab) {
          e.preventDefault();
          handlers.onSelectTab(tab);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlers, helpOpen]);

  return { helpOpen, setHelpOpen };
}

export const ADMIN_SHORTCUTS: Array<{ keys: string; description: string }> = [
  { keys: 'Ctrl/⌘ + K', description: 'Buka pencarian global / Open global search' },
  { keys: '/ atau F', description: 'Buka pencarian global / Open global search' },
  { keys: 'N', description: 'Buat reservasi baru / New booking' },
  { keys: 'R', description: 'Muat ulang data / Refresh data' },
  { keys: '1–7', description: 'Pindah tab admin / Switch admin tab' },
  { keys: '?', description: 'Tampilkan/sembunyikan pintasan / Toggle shortcuts' },
  { keys: 'Esc', description: 'Tutup dialog/pintasan / Close dialog' }
];
