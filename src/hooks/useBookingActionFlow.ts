import { useCallback, useEffect, useRef, useState } from 'react';

export type PendingBookingAction = {
  id: number;
  message: string;
  /** Finalize: perform the real API call. */
  commit: () => Promise<void>;
  /** Cancel/undo: no API call before commit; revert after commit. */
  cancel: () => Promise<void>;
};

/**
 * Delayed-commit action flow: confirm happens outside; this owns the undo window.
 * Commit runs only on timer/dismiss. Undo cancels without API before commit.
 * Starting a new action finalizes the previous pending one first.
 */
export function useBookingActionFlow(timeoutMs = 8000) {
  const [pending, setPending] = useState<PendingBookingAction | null>(null);
  const pendingRef = useRef<PendingBookingAction | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const committingRef = useRef(false);
  const inFlightCancelRef = useRef<null | (() => Promise<void>)>(null);
  const queuedUndoRef = useRef<null | (() => Promise<void>)>(null);
  const nextIdRef = useRef(0);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const commitPending = useCallback(async (actionId?: number) => {
    const action = pendingRef.current;
    if (!action) return;
    if (actionId !== undefined && action.id !== actionId) return;
    if (committingRef.current) return;
    clearTimer();
    pendingRef.current = null;
    setPending(null);
    committingRef.current = true;
    inFlightCancelRef.current = action.cancel;
    try {
      await action.commit();
    } finally {
      committingRef.current = false;
      inFlightCancelRef.current = null;
      const queued = queuedUndoRef.current;
      queuedUndoRef.current = null;
      if (queued) await queued();
    }
  }, [clearTimer]);

  const dismissPending = useCallback(() => {
    // visual dismiss without forcing commit here; caller decides (we use commit on dismiss/expire)
    clearTimer();
  }, [clearTimer]);

  const schedule = useCallback((action: PendingBookingAction) => {
    clearTimer();
    pendingRef.current = action;
    setPending(action);
    timerRef.current = setTimeout(() => {
      void commitPending(action.id);
    }, timeoutMs);
  }, [clearTimer, commitPending, timeoutMs]);

  const startPending = useCallback(async (message: string, commit: () => Promise<void>, cancel: () => Promise<void>) => {
    // Finalize previous action first (N-th actions must work).
    if (pendingRef.current) {
      await commitPending(pendingRef.current.id);
    }
    nextIdRef.current += 1;
    schedule({ id: nextIdRef.current, message, commit, cancel });
    return nextIdRef.current;
  }, [commitPending, schedule]);

  const undoPending = useCallback(async (actionId?: number) => {
    const action = pendingRef.current;
    if (!action) {
      // Commit in flight: queue revert once.
      if (committingRef.current && inFlightCancelRef.current && !queuedUndoRef.current) {
        queuedUndoRef.current = inFlightCancelRef.current;
      }
      return;
    }
    if (actionId !== undefined && action.id !== actionId) return;
    clearTimer();
    pendingRef.current = null;
    setPending(null);
    await action.cancel();
  }, [clearTimer]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  return {
    pending,
    pendingRef,
    committingRef,
    startPending,
    commitPending,
    undoPending,
    dismissPending,
  };
}
