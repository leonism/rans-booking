import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

/**
 * Mobile bottom-sheet gesture: slides up on mount and can be dragged down to
 * dismiss (distance or flick velocity), snapping back when it does not pass the
 * threshold.
 *
 * The track phase writes `transform` straight to the panel — no React state per
 * pointermove, no easing — so the sheet is the finger. Release hands over to a
 * CSS transition, which (unlike a keyframe) can be retargeted mid-flight and so
 * stays interruptible. Desktop keeps the centred dialog: the gesture is disabled
 * above the `sm` breakpoint and the caller's pop animation applies instead.
 */

/** Matches Tailwind's `sm` breakpoint — above it the dialog is a centred card. */
const MOBILE_QUERY = '(max-width: 639px)';

const ENTER_MS = 320;
const EXIT_MS_MOBILE = 200;
const EXIT_MS_DESKTOP = 150;
const SNAP_BACK_MS = 240;

/** Dismiss past this fraction of the sheet's height... */
const DISMISS_RATIO = 0.3;
/** ...or when flicked faster than this (px/s), which is what a flick feels like. */
const DISMISS_VELOCITY = 600;
/** Never require more than this much travel, whatever the sheet height. */
const DISMISS_MAX_PX = 160;
/** Upward drag resists instead of moving the sheet off its anchor. */
const UPWARD_ELASTIC = 0.12;

const DEFAULT_OVERLAY_RGB = '15, 23, 42';
const DEFAULT_OVERLAY_ALPHA = 0.5;

function getOverlayTokens(): { rgb: string; alpha: number } {
  if (typeof document === 'undefined') {
    return { rgb: DEFAULT_OVERLAY_RGB, alpha: DEFAULT_OVERLAY_ALPHA };
  }
  const styles = getComputedStyle(document.documentElement);
  const rgb = styles.getPropertyValue('--overlay-scrim-rgb').trim() || DEFAULT_OVERLAY_RGB;
  const alphaRaw = styles.getPropertyValue('--overlay-scrim-alpha').trim();
  const alpha = alphaRaw ? Number.parseFloat(alphaRaw) : DEFAULT_OVERLAY_ALPHA;
  return {
    rgb,
    alpha: Number.isFinite(alpha) ? alpha : DEFAULT_OVERLAY_ALPHA
  };
}

interface UseBottomSheetOptions {
  onClose: () => void;
  /** Set false to render as a plain dialog with no gesture (e.g. desktop-only). */
  enabled?: boolean;
}

function isMobileViewport() {
  return typeof window !== 'undefined' && window.matchMedia(MOBILE_QUERY).matches;
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useBottomSheet({ onClose, enabled = true }: UseBottomSheetOptions) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [closing, setClosing] = useState(false);

  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  const closingRef = useRef(false);
  const exitTimer = useRef<number | null>(null);
  const gesture = useRef({
    active: false,
    pointerId: -1,
    startY: 0,
    offset: 0,
    lastY: 0,
    lastAt: 0,
    velocity: 0,
    height: 0
  });

  useEffect(
    () => () => {
      if (exitTimer.current) window.clearTimeout(exitTimer.current);
    },
    []
  );

  // Enter: start fully below the fold, then transition in on the next frame.
  // Layout effect so the first paint is already off-screen (no flash at 0).
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel || !enabled || !isMobileViewport() || prefersReducedMotion()) return;

    panel.style.transition = 'none';
    panel.style.transform = 'translateY(100%)';

    const frame = requestAnimationFrame(() => {
      panel.style.transition = `transform ${ENTER_MS}ms cubic-bezier(0.32, 0.72, 0, 1)`;
      panel.style.transform = 'translateY(0px)';
    });

    return () => cancelAnimationFrame(frame);
  }, [enabled]);

  const dismiss = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    setDragging(false);

    if (prefersReducedMotion()) {
      closeRef.current();
      return;
    }

    const mobile = isMobileViewport();
    const panel = panelRef.current;
    const overlay = overlayRef.current;

    if (mobile) {
      if (panel) {
        panel.style.transition = `transform ${EXIT_MS_MOBILE}ms cubic-bezier(0.4, 0, 1, 1)`;
        panel.style.transform = 'translateY(100%)';
      }
      if (overlay) {
        const { rgb } = getOverlayTokens();
        overlay.style.transition = 'background-color 180ms linear';
        overlay.style.backgroundColor = `rgba(${rgb}, 0)`;
      }
    }

    exitTimer.current = window.setTimeout(
      () => closeRef.current(),
      mobile ? EXIT_MS_MOBILE : EXIT_MS_DESKTOP
    );
  }, []);

  const snapBack = useCallback(() => {
    const panel = panelRef.current;
    const overlay = overlayRef.current;
    const easing = `cubic-bezier(0.22, 1, 0.36, 1)`;

    if (panel) {
      panel.style.transition = `transform ${SNAP_BACK_MS}ms ${easing}`;
      panel.style.transform = 'translateY(0px)';
    }
    if (overlay) {
      const { rgb, alpha } = getOverlayTokens();
      overlay.style.transition = `background-color ${SNAP_BACK_MS}ms ${easing}`;
      overlay.style.backgroundColor = `rgba(${rgb}, ${alpha})`;
    }
    gesture.current.offset = 0;
  }, []);

  const onPointerDown = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (!enabled || closingRef.current || !isMobileViewport()) return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;

      const panel = panelRef.current;
      if (!panel) return;

      const state = gesture.current;
      state.active = true;
      state.pointerId = event.pointerId;
      state.startY = event.clientY;
      state.offset = 0;
      state.lastY = event.clientY;
      state.lastAt = event.timeStamp;
      state.velocity = 0;
      state.height = panel.getBoundingClientRect().height || 1;

      // Tracking must be 1:1, so any in-flight transition is cancelled.
      panel.style.transition = 'none';
      if (overlayRef.current) overlayRef.current.style.transition = 'none';

      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Pointer already released (synthetic events in tests); tracking still works.
      }
      setDragging(true);
    },
    [enabled]
  );

  const onPointerMove = useCallback((event: React.PointerEvent<HTMLElement>) => {
    const state = gesture.current;
    if (!state.active || event.pointerId !== state.pointerId) return;

    const delta = event.clientY - state.startY;
    const offset = delta >= 0 ? delta : delta * UPWARD_ELASTIC;
    state.offset = offset;

    const elapsed = event.timeStamp - state.lastAt;
    if (elapsed > 0) state.velocity = ((event.clientY - state.lastY) / elapsed) * 1000;
    state.lastY = event.clientY;
    state.lastAt = event.timeStamp;

    const panel = panelRef.current;
    if (panel) panel.style.transform = `translateY(${offset}px)`;

    // The overlay fades in step with the drag: one source of truth, so it is
    // always exactly as dismissed as the sheet is.
    const overlay = overlayRef.current;
    if (overlay) {
      const { rgb, alpha } = getOverlayTokens();
      const progress = Math.min(Math.max(offset / state.height, 0), 1);
      overlay.style.backgroundColor = `rgba(${rgb}, ${(alpha * (1 - progress)).toFixed(3)})`;
    }
  }, []);

  const endGesture = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      const state = gesture.current;
      if (!state.active) return;

      state.active = false;
      setDragging(false);

      try {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Nothing to release.
      }

      const distanceDismiss =
        state.offset > Math.min(state.height * DISMISS_RATIO, DISMISS_MAX_PX);
      // A short, fast flick dismisses too — a distance-only threshold ignores it.
      const flickDismiss = state.velocity > DISMISS_VELOCITY && state.offset > 12;

      if (distanceDismiss || flickDismiss) dismiss();
      else snapBack();
    },
    [dismiss, snapBack]
  );

  const cancelGesture = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (!gesture.current.active) return;
      gesture.current.active = false;
      setDragging(false);
      try {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Nothing to release.
      }
      snapBack();
    },
    [snapBack]
  );

  return {
    panelRef,
    overlayRef,
    dragging,
    closing,
    dismiss,
    dragHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: endGesture,
      onPointerCancel: cancelGesture
    }
  };
}
