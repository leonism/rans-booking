import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { MoreVertical, type LucideIcon } from 'lucide-react';
import { IconButton } from '../../ui/icon-button';

export interface BookingOverflowMenuItem {
  id: string;
  label: string;
  icon: LucideIcon;
  onSelect: () => void;
  destructive?: boolean;
}

interface BookingOverflowMenuProps {
  /** Describes the booking the menu belongs to (e.g. the visitor name). */
  contextLabel: string;
  items: BookingOverflowMenuItem[];
}

const MENU_WIDTH = 232;
const VIEWPORT_MARGIN = 8;
const ITEM_HEIGHT = 44;
const EXIT_MS = 150;

function prefersReducedMotion() {
  return typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Small contextual action menu for a booking card.
 *
 * Rendered in a portal so the card list's clipping/stacking contexts cannot cut
 * it off, and positioned against the trigger rect (flips up near the bottom).
 * Closes on outside pointer down, scroll, resize, Escape, or selection.
 */
export const BookingOverflowMenu: React.FC<BookingOverflowMenuProps> = ({
  contextLabel,
  items
}) => {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearCloseTimer(), [clearCloseTimer]);

  const finishClose = useCallback((restoreFocus = false) => {
    clearCloseTimer();
    setClosing(false);
    setOpen(false);
    setPosition(null);
    if (restoreFocus) triggerRef.current?.focus();
  }, [clearCloseTimer]);

  const close = useCallback((restoreFocus = false) => {
    if (!open || closing) return;
    if (prefersReducedMotion()) {
      finishClose(restoreFocus);
      return;
    }
    setOpen(false);
    setClosing(true);
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => finishClose(restoreFocus), EXIT_MS);
  }, [open, closing, finishClose, clearCloseTimer]);

  const place = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const menuHeight = items.length * ITEM_HEIGHT + VIEWPORT_MARGIN;
    const maxLeft = window.innerWidth - MENU_WIDTH - VIEWPORT_MARGIN;
    const left = Math.min(Math.max(rect.right - MENU_WIDTH, VIEWPORT_MARGIN), Math.max(maxLeft, VIEWPORT_MARGIN));
    const opensUp = rect.bottom + VIEWPORT_MARGIN + menuHeight > window.innerHeight - VIEWPORT_MARGIN;
    const top = opensUp
      ? Math.max(VIEWPORT_MARGIN, rect.top - VIEWPORT_MARGIN - menuHeight)
      : rect.bottom + VIEWPORT_MARGIN;
    setPosition({ top, left });
  }, [items.length]);

  const openMenu = useCallback(() => {
    clearCloseTimer();
    setClosing(false);
    place();
    setOpen(true);
  }, [clearCloseTimer, place]);

  const toggle = () => {
    if (open) {
      close();
      return;
    }
    if (closing) {
      openMenu();
      return;
    }
    openMenu();
  };

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (menuRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close(true);
      }
    };
    const onViewportChange = () => close();

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onViewportChange);
    window.addEventListener('scroll', onViewportChange, true);

    // Move focus into the menu without trapping it (it is not a modal dialog).
    const frame = window.requestAnimationFrame(() => {
      menuRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus();
    });

    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('scroll', onViewportChange, true);
    };
  }, [open, close]);

  const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const nodes = Array.from(
      menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? []
    );
    if (nodes.length === 0) return;
    const index = nodes.indexOf(document.activeElement as HTMLButtonElement);

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      nodes[(index + 1 + nodes.length) % nodes.length].focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      nodes[(index - 1 + nodes.length) % nodes.length].focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      nodes[0].focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      nodes[nodes.length - 1].focus();
    } else if (event.key === 'Tab') {
      close();
    }
  };

  const rendered = open || closing;

  return (
    <>
      <IconButton
        ref={triggerRef}
        label={`Aksi lain untuk ${contextLabel}`}
        size="sm"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={toggle}
        className="h-11 w-11 !rounded-full bg-transparent text-slate-500 hover:bg-slate-100 hover:text-slate-700"
      >
        <MoreVertical className="h-[18px] w-[18px]" aria-hidden="true" />
      </IconButton>

      {rendered &&
        position &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-label={`Aksi lain untuk ${contextLabel}`}
            onKeyDown={handleMenuKeyDown}
            style={{ top: position.top, left: position.left, width: MENU_WIDTH }}
            className={`fixed z-[var(--z-menu)] origin-top-right rounded-xl border border-slate-200/90 bg-white p-1 shadow-xl motion-reduce:animate-none ${
              closing ? 'animate-pop-out' : 'animate-pop'
            }`}
          >
            {items.map(item => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    close();
                    item.onSelect();
                  }}
                  className={`flex min-h-11 w-full items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-left text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] motion-reduce:transition-none ${
                    item.destructive
                      ? 'text-red-700 hover:bg-red-50 focus-visible:outline-red-500'
                      : 'text-slate-700 hover:bg-slate-100 focus-visible:outline-brand-primary'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </>
  );
};
