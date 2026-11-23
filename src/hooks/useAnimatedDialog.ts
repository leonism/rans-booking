import { useCallback, useEffect, useRef, useState } from 'react';
import { useDialogA11y } from '@/src/hooks/useDialogA11y';

const EXIT_MS = 150;

function prefersReducedMotion() {
  return typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Keeps a dialog mounted long enough to play its exit animation.
 * - `mounted`: render the dialog while true.
 * - `closing`: apply exit classes while true.
 * - `requestClose`: animate out, then invoke the parent's onClose.
 *
 * Pass `controlled=false` for dialogs that are mounted/unmounted by a parent
 * condition (e.g. `{selected && <Modal/>}`); `onClose` is called after the
 * exit animation so the parent can unmount.
 */
export function useAnimatedDialog<T extends HTMLElement>(
  isOpen: boolean,
  onClose: () => void,
  options?: { controlled?: boolean }
) {
  const controlled = options?.controlled ?? true;
  const [mounted, setMounted] = useState(isOpen);
  const [closing, setClosing] = useState(false);
  const timerRef = useRef<number | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const wasOpen = useRef(isOpen);

  useEffect(() => {
    const opened = isOpen && !wasOpen.current;
    wasOpen.current = isOpen;

    if (opened) {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      setMounted(true);
      setClosing(false);
      return;
    }

    if (isOpen) {
      // Stay mounted; don't clobber an in-progress exit animation.
      setMounted(true);
      return;
    }

    if (controlled && mounted && !closing) {
      // Parent closed without going through requestClose: snap closed.
      setMounted(false);
    }
  }, [isOpen, controlled, mounted, closing]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const finishClose = useCallback((after?: () => void) => {
    setMounted(false);
    setClosing(false);
    (after ?? onCloseRef.current)();
  }, []);

  const requestClose = useCallback((after?: unknown) => {
    if (closing) return;
    const cb = typeof after === 'function' ? (after as () => void) : undefined;
    if (prefersReducedMotion()) {
      finishClose(cb);
      return;
    }
    setClosing(true);
    timerRef.current = window.setTimeout(() => finishClose(cb), EXIT_MS);
  }, [closing, finishClose]);

  // Hook only wires listeners while "open" (mounted and not closing).
  const dialogRef = useDialogA11y<T>(mounted && !closing, requestClose);

  return { dialogRef, mounted, closing, requestClose };
}