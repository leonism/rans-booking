import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, ChevronRight, Loader2 } from 'lucide-react';

interface SlideToConfirmProps {
  onConfirm: () => void;
  label?: string;
  busyLabel?: string;
  successLabel?: string;
  ariaLabel?: string;
  disabled?: boolean;
  busy?: boolean;
  className?: string;
}

const THRESHOLD = 0.88;

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export const SlideToConfirm: React.FC<SlideToConfirmProps> = ({
  onConfirm,
  label = 'Geser',
  busyLabel = 'Memproses…',
  successLabel = 'Berhasil',
  ariaLabel,
  disabled = false,
  busy = false,
  className = ''
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<HTMLDivElement | null>(null);
  const fillRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);

  const [dragging, setDragging] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const draggingRef = useRef(false);
  const startXRef = useRef(0);
  const startOffsetRef = useRef(0);
  const offsetRef = useRef(0);
  const maxXRef = useRef(0);
  const pointerIdRef = useRef<number | null>(null);
  const submittedRef = useRef(false);
  const wasBusyRef = useRef(false);
  const completeTimerRef = useRef<number | null>(null);

  const isInactive = disabled || busy || submitted;

  const getMetrics = useCallback(() => {
    const track = trackRef.current;
    const handle = handleRef.current;
    if (!track || !handle) return { maxX: 0, handleW: 0 };
    const trackW = track.clientWidth;
    const handleW = handle.offsetWidth;
    const styles = window.getComputedStyle(track);
    const padL = parseFloat(styles.paddingLeft || '0') || 0;
    const padR = parseFloat(styles.paddingRight || '0') || 0;
    const maxX = Math.max(0, trackW - padL - padR - handleW);
    return { maxX, handleW };
  }, []);

  const applyOffset = useCallback((x: number, animate: boolean) => {
    const handle = handleRef.current;
    const fill = fillRef.current;
    const labelEl = labelRef.current;
    if (!handle) return;
    const duration = animate && !prefersReducedMotion() ? '220ms' : '0ms';
    const ease = 'cubic-bezier(0.22, 1, 0.36, 1)';
    handle.style.transition = animate ? `transform ${duration} ${ease}` : 'none';
    handle.style.transform = `translateX(${x}px)`;
    if (fill) {
      fill.style.transition = animate ? `width ${duration} ${ease}, opacity ${duration} ${ease}` : 'none';
      fill.style.width = `${x + (handle.offsetWidth || 0)}px`;
      fill.style.opacity = x > 0 ? '1' : '0.9';
    }
    if (labelEl) {
      const maxX = maxXRef.current || 1;
      const progress = Math.min(1, Math.max(0, x / maxX));
      labelEl.style.transition = animate ? `opacity ${duration} ${ease}` : 'none';
      labelEl.style.opacity = String(Math.max(0, 1 - progress * 1.25));
    }
  }, []);

  const reset = useCallback((animate = true) => {
    if (completeTimerRef.current) {
      window.clearTimeout(completeTimerRef.current);
      completeTimerRef.current = null;
    }
    submittedRef.current = false;
    setSubmitted(false);
    setCompleted(false);
    setDragging(false);
    draggingRef.current = false;
    offsetRef.current = 0;
    startOffsetRef.current = 0;
    pointerIdRef.current = null;
    applyOffset(0, animate);
  }, [applyOffset]);

  // If triggered externally (e.g. form submit), reflect busy state and allow reset on failure.
  useEffect(() => {
    if (busy && !submittedRef.current) {
      submittedRef.current = true;
      setSubmitted(true);
      setCompleted(true);
      const { maxX } = getMetrics();
      maxXRef.current = maxX;
      offsetRef.current = maxX;
      if (maxX > 0) applyOffset(maxX, true);
      else if (labelRef.current) labelRef.current.style.opacity = '1';
    }
  }, [busy, applyOffset, getMetrics]);

  // Reset after a failed attempt (busy went true -> false while still submitted).
  useEffect(() => {
    if (wasBusyRef.current && !busy && submittedRef.current) {
      reset(true);
    }
    wasBusyRef.current = busy;
  }, [busy, reset]);

  useEffect(() => {
    return () => {
      if (completeTimerRef.current) window.clearTimeout(completeTimerRef.current);
    };
  }, []);

  const triggerComplete = useCallback(() => {
    if (submittedRef.current || disabled || busy) return;
    const { maxX } = getMetrics();
    maxXRef.current = maxX;
    submittedRef.current = true;
    setSubmitted(true);
    setCompleted(true);
    setDragging(false);
    draggingRef.current = false;
    offsetRef.current = maxX;
    applyOffset(maxX, true);

    const delay = prefersReducedMotion() ? 0 : 420;
    completeTimerRef.current = window.setTimeout(() => {
      onConfirm();
    }, delay);
  }, [applyOffset, busy, disabled, getMetrics, onConfirm]);

  const onPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (isInactive) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const { maxX } = getMetrics();
    if (maxX <= 0) return;
    maxXRef.current = maxX;
    draggingRef.current = true;
    setDragging(true);
    pointerIdRef.current = e.pointerId;
    startXRef.current = e.clientX;
    startOffsetRef.current = offsetRef.current;
    try {
      (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  }, [getMetrics, isInactive]);

  const onPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || pointerIdRef.current !== e.pointerId) return;
    const maxX = maxXRef.current;
    const dx = e.clientX - startXRef.current;
    const next = Math.max(0, Math.min(maxX, startOffsetRef.current + dx));
    offsetRef.current = next;
    applyOffset(next, false);
  }, [applyOffset]);

  const finishDrag = useCallback((e?: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    if (e && pointerIdRef.current !== null) {
      try {
        (e.currentTarget as HTMLDivElement).releasePointerCapture(pointerIdRef.current);
      } catch {
        // ignore
      }
    }
    draggingRef.current = false;
    setDragging(false);
    pointerIdRef.current = null;

    const maxX = maxXRef.current || 1;
    if (offsetRef.current >= maxX * THRESHOLD) {
      triggerComplete();
    } else {
      offsetRef.current = 0;
      applyOffset(0, true);
    }
  }, [applyOffset, triggerComplete]);

  const onPointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    finishDrag(e);
  }, [finishDrag]);

  const onPointerCancel = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    if (pointerIdRef.current !== null) {
      try {
        (e.currentTarget as HTMLDivElement).releasePointerCapture(pointerIdRef.current);
      } catch {
        // ignore
      }
    }
    draggingRef.current = false;
    setDragging(false);
    pointerIdRef.current = null;
    offsetRef.current = 0;
    applyOffset(0, true);
  }, [applyOffset]);

  const onKeyDown = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    if (isInactive) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerComplete();
    }
  }, [isInactive, triggerComplete]);

  const showBusy = busy;
  const showSuccessState = !busy && (completed || submitted);
  const showActive = showBusy || showSuccessState;
  const statusLabel = showBusy ? busyLabel : showSuccessState ? successLabel : label;
  const resolvedAriaLabel = ariaLabel ?? label;

  return (
    <div
      ref={trackRef}
      role="button"
      tabIndex={isInactive ? -1 : 0}
      aria-label={resolvedAriaLabel}
      aria-disabled={isInactive}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onKeyDown={onKeyDown}
      className={`relative flex h-11 min-h-11 w-full min-w-0 select-none items-center overflow-hidden rounded-xl p-1 outline-none ring-1 ring-inset ring-brand-primary transition-colors focus:outline-none sm:h-12 ${
        showActive ? 'bg-brand-primary' : 'bg-brand-primary'
      } ${isInactive && !busy ? 'opacity-70' : ''} ${dragging ? 'cursor-grabbing' : isInactive ? 'cursor-default' : 'cursor-grab'} touch-pan-y focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary ${className}`}
    >
      <div
        ref={fillRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 rounded-xl bg-white/15"
        style={{ width: 0, opacity: 0.9 }}
      />
      <span
        ref={labelRef}
        className="pointer-events-none absolute inset-0 flex items-center justify-center px-14 text-center text-[length:var(--text-13)] font-semibold text-white sm:text-sm"
      >
        {statusLabel}
      </span>
      <div
        ref={handleRef}
        aria-hidden="true"
        className={`relative z-[1] flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white shadow-sm ring-1 ring-brand-primary sm:h-10 sm:w-10 ${
          showActive ? 'text-brand-primary' : 'text-brand-primary'
        } ${showActive && !showBusy && !prefersReducedMotion() ? 'animate-pop' : ''}`}
      >
        {showBusy ? (
          <Loader2 className="h-4 w-4 animate-spin sm:h-5 sm:w-5" />
        ) : showSuccessState ? (
          <Check className="h-4 w-4 sm:h-5 sm:w-5" />
        ) : (
          <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
        )}
      </div>
    </div>
  );
};

export default SlideToConfirm;
