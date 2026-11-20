import { useEffect } from 'react';
import type { AdminSession, Booking, DataMode } from '../../types/booking';
import { readStoredSession } from '../../utils/appPersistence';

interface UseInitialRansLoadArgs {
  loadPublicData: () => Promise<DataMode>;
  refreshAdminData: (session: AdminSession, options?: { authoritative?: boolean }) => Promise<Booking[] | 'auth-failed' | null>;
  clearAdminState: () => void;
}

/**
 * Initial public/admin load, session restore, and the 60s/focus/visibility
 * refresh loop.
 */
export function useInitialRansLoad({ loadPublicData, refreshAdminData, clearAdminState }: UseInitialRansLoadArgs) {
  useEffect(() => {
    void loadPublicData();

    const storedSession = readStoredSession();
    if (storedSession) {
      refreshAdminData(storedSession, { authoritative: true }).then(result => {
        if (result === 'auth-failed') clearAdminState();
      });
    }

    const refresh = () => {
      if (document.hidden) return;
      void loadPublicData();
      const session = readStoredSession();
      if (session) {
        refreshAdminData(session).then(result => {
          if (result === 'auth-failed') clearAdminState();
        });
      }
    };

    const interval = window.setInterval(refresh, 60_000);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [loadPublicData, refreshAdminData, clearAdminState]);
}
