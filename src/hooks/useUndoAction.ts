import { useCallback, useEffect, useRef, useState } from 'react';

export interface UndoAction {
  message: string;
  run: () => void | Promise<void>;
}

export function useUndoAction(timeoutMs = 8000) {
  const [undoAction, setUndoAction] = useState<UndoAction | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const dismissUndoAction = useCallback(() => {
    clearTimer();
    setUndoAction(null);
  }, [clearTimer]);

  const showUndoAction = useCallback((message: string, run: () => void | Promise<void>) => {
    clearTimer();
    setUndoAction({ message, run });
    timerRef.current = setTimeout(() => {
      setUndoAction(null);
      timerRef.current = null;
    }, timeoutMs);
  }, [clearTimer, timeoutMs]);

  const handleUndoAction = useCallback(async () => {
    const action = undoAction;
    if (!action) return;
    dismissUndoAction();
    await action.run();
  }, [undoAction, dismissUndoAction]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  return { undoAction, showUndoAction, dismissUndoAction, handleUndoAction };
}