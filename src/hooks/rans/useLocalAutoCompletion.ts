import { useEffect } from 'react';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import type { Booking, DataMode, SystemConfig } from '@/src/types/booking';
import { isBookingDueForAutoCompletion } from '@/src/utils/bookingCompletion';

interface UseLocalAutoCompletionArgs {
  dataMode: DataMode | null;
  sessionMode?: 'webhook' | 'api' | 'local';
  completionMode: SystemConfig['completionMode'];
  thankYouDelayHours: number;
  configRef: MutableRefObject<SystemConfig>;
  setBookings: Dispatch<SetStateAction<Booking[]>>;
  setPublicBookings: Dispatch<SetStateAction<Booking[]>>;
}

/**
 * Local mode has no server automation, so eligible approved bookings are
 * completed in-browser. Webhook/api deployments complete server-side.
 */
export function useLocalAutoCompletion({
  dataMode,
  sessionMode,
  completionMode,
  thankYouDelayHours,
  configRef,
  setBookings,
  setPublicBookings
}: UseLocalAutoCompletionArgs) {
  useEffect(() => {
    const local = dataMode === 'local' || sessionMode === 'local';
    if (!local) return;
    if (completionMode !== 'automatic') return;

    const completeDue = (prev: Booking[], delayHours: number, now: Date) => {
      let changed = false;
      const next = prev.map((booking) => {
        if (!isBookingDueForAutoCompletion(booking, delayHours, now)) return booking;
        changed = true;
        return { ...booking, status: 'completed' as const };
      });
      return changed ? next : prev;
    };

    const tick = () => {
      const now = new Date();
      const cfg = configRef.current as any;
      const delayHours =
        cfg?.automationSettings?.autoCompleteGraceHours ??
        cfg?.thankYouDelayHours ??
        0;
      setBookings((prev) => completeDue(prev, Number(delayHours) || 0, now));
      // Keep public capacity view in sync for the in-browser wizard when applicable.
      setPublicBookings((prev) => completeDue(prev, Number(delayHours) || 0, now));
    };

    tick();
    const intervalId = window.setInterval(tick, 60_000);
    return () => window.clearInterval(intervalId);
  }, [dataMode, sessionMode, completionMode, thankYouDelayHours, configRef, setBookings, setPublicBookings]);
}
