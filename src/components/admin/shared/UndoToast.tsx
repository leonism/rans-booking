import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, X } from 'lucide-react';
import { useI18n } from '@/src/i18n/LanguageContext';

interface UndoToastProps {
  message: string;
  onUndo: () => void | Promise<void>;
  onDismiss: () => void;
  /** Called when the countdown expires (action committed). Defaults to onDismiss. */
  onExpire?: () => void;
  disabled?: boolean;
  /** Countdown duration in ms. Defaults to 8000. */
  durationMs?: number;
}

const FUSE_KEYFRAMES = `
@keyframes undo-fuse-burn {
  from { stroke-dashoffset: 0; }
  to { stroke-dashoffset: -1.02; }
}
`;

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export const UndoToast: React.FC<UndoToastProps> = ({
  message,
  onUndo,
  onDismiss,
  onExpire,
  disabled = false,
  durationMs = 8000,
}) => {
  const { t } = useI18n();
  const [paused, setPaused] = useState(false);
  const [closing, setClosing] = useState(false);
  const remainingRef = useRef(durationMs);
  const startedAtRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const expiredRef = useRef(false);
  const closingRef = useRef(false);
  const onDismissRef = useRef(onDismiss);
  const onExpireRef = useRef(onExpire);

  onDismissRef.current = onDismiss;
  onExpireRef.current = onExpire;

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const requestDismiss = useCallback((afterClose?: () => void) => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    clearTimer();
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    const done = afterClose ?? onDismissRef.current;
    if (prefersReducedMotion()) {
      done();
      return;
    }
    closeTimerRef.current = setTimeout(() => {
      done();
    }, 150);
  }, [clearTimer]);

  const startTimer = useCallback(() => {
    clearTimer();
    if (expiredRef.current || remainingRef.current <= 0 || closingRef.current) return;
    startedAtRef.current = Date.now();
    timerRef.current = setTimeout(() => {
      expiredRef.current = true;
      timerRef.current = null;
      requestDismiss(onExpireRef.current ?? onDismissRef.current);
    }, remainingRef.current);
  }, [clearTimer, requestDismiss]);

  const pauseTimer = useCallback(() => {
    if (expiredRef.current || closingRef.current) return;
    if (startedAtRef.current !== null) {
      const elapsed = Date.now() - startedAtRef.current;
      remainingRef.current = Math.max(0, remainingRef.current - elapsed);
      startedAtRef.current = null;
    }
    clearTimer();
    setPaused(true);
  }, [clearTimer]);

  const resumeTimer = useCallback(() => {
    if (expiredRef.current || closingRef.current) return;
    setPaused(false);
    startTimer();
  }, [startTimer]);

  useEffect(() => {
    remainingRef.current = durationMs;
    expiredRef.current = false;
    closingRef.current = false;
    setClosing(false);
    setPaused(false);
    startTimer();
    return () => {
      clearTimer();
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, [durationMs, startTimer, clearTimer]);

  return (
    <div
      role="status"
      aria-live="polite"
      className={`group fixed bottom-24 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-2xl border border-slate-200 bg-white p-3 shadow-lg sm:bottom-6 motion-reduce:animate-none ${
        closing ? 'animate-toast-exit' : 'animate-toast-enter'
      }`}
      data-paused={paused ? 'true' : 'false'}
      onMouseEnter={pauseTimer}
      onMouseLeave={resumeTimer}
      onFocusCapture={pauseTimer}
      onBlurCapture={(e) => {
        const next = e.relatedTarget as Node | null;
        if (next && e.currentTarget.contains(next)) return;
        resumeTimer();
      }}
    >
      <style>{FUSE_KEYFRAMES}</style>
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          rx="16"
          ry="16"
          fill="none"
          stroke="var(--color-brand-primary, #BD428D)"
          strokeWidth="1"
          strokeLinecap="round"
          pathLength="1"
          strokeDasharray="1 2"
          className="motion-reduce:hidden [animation-name:undo-fuse-burn] [animation-duration:8s] [animation-timing-function:linear] [animation-fill-mode:forwards] group-data-[paused=true]:[animation-play-state:paused] group-data-[paused=false]:[animation-play-state:running]"
          style={{ animationDuration: `${durationMs}ms` }}
        />
      </svg>
      <button
        type="button"
        onClick={() => requestDismiss()}
        aria-label={String(t('admin.a11y.dismissToast'))}
        className="absolute -right-1.5 -top-1.5 z-10 inline-flex h-5 w-5 items-center justify-center rounded-full bg-white text-brand-primary shadow-sm ring-1 ring-brand-primary transition-colors hover:bg-rose-50 hover:text-brand-dark focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary dark:border dark:border-brand-primary"
      >
        <X className="h-3 w-3" aria-hidden="true" />
      </button>
      <div className="relative flex items-center gap-3 pr-2">
        <p className="min-w-0 flex-1 text-sm text-slate-700">{message}</p>
        <button
          type="button"
          onClick={() => void onUndo()}
          disabled={disabled}
          className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-xl bg-brand-primary px-3 text-xs font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Urungkan
        </button>
      </div>
    </div>
  );
};
