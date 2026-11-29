import { useCallback } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { AdminSession, Booking, SystemConfig } from '@/src/types/booking';
import { authHeader, callWebhook, fetchJson, isAuthError } from '@/src/utils/apiClient';
import { mergeRemoteConfig, normalizeBooking } from '@/src/utils/bookingTransforms';
import { readStoredBookings } from '@/src/utils/appPersistence';

interface UseAdminSyncArgs {
  getWebhookUrl: () => string;
  setConfig: Dispatch<SetStateAction<SystemConfig>>;
  setBookings: Dispatch<SetStateAction<Booking[]>>;
  setPublicBookings: Dispatch<SetStateAction<Booking[]>>;
  setLastSyncedAt: Dispatch<SetStateAction<number | null>>;
  setAdminDataReady: Dispatch<SetStateAction<boolean>>;
  setSyncError: Dispatch<SetStateAction<string>>;
  /** Applies refreshed identity/permissions from the server to the active session. */
  onAuthUser?: (user: AdminSession['user']) => void;
}

/**
 * Fetches the authoritative admin dataset for the active session mode.
 */
export function useAdminSync({
  getWebhookUrl,
  setConfig,
  setBookings,
  setPublicBookings,
  setLastSyncedAt,
  setAdminDataReady,
  setSyncError,
  onAuthUser
}: UseAdminSyncArgs) {
  const refreshAdminData = useCallback(
    async (
      activeSession: AdminSession,
      options: { authoritative?: boolean } = {}
    ): Promise<Booking[] | 'auth-failed' | null> => {
      const run = async (): Promise<Booking[] | 'auth-failed' | null> => {
        try {
          if (activeSession.mode === 'webhook') {
            const url = getWebhookUrl();
            const data = await callWebhook(url, {
              action: 'get_admin_data',
              token: activeSession.token
            });
            if (data.config) {
              setConfig(previous => mergeRemoteConfig(previous, data.config, options));
            }
            if (onAuthUser && data.auth && data.auth.user) {
              onAuthUser(data.auth.user);
            }
            const list = Array.isArray(data.bookings)
              ? data.bookings.map((item: any) => normalizeBooking(item))
              : [];
            setBookings(list);
            setPublicBookings([]);
            setLastSyncedAt(Date.now());
            setAdminDataReady(true);
            return list;
          }

          if (activeSession.mode === 'api') {
            const [data, configData, meData] = await Promise.all([
              fetchJson('/api/bookings', { headers: authHeader(activeSession.token) }),
              fetchJson('/api/config'),
              fetchJson('/api/admin/me', { headers: authHeader(activeSession.token) }).catch(() => null)
            ]);
            if (configData?.config) {
              setConfig(previous => mergeRemoteConfig(previous, configData.config, options));
            }
            if (onAuthUser && meData?.user) {
              onAuthUser(meData.user);
            }
            const list = Array.isArray(data.bookings)
              ? data.bookings.map((item: any) => normalizeBooking(item))
              : [];
            setBookings(list);
            setPublicBookings([]);
            setLastSyncedAt(Date.now());
            setAdminDataReady(true);
            return list;
          }

          const local = readStoredBookings();
          setBookings(local);
          setLastSyncedAt(Date.now());
          setAdminDataReady(true);
          return local;
        } catch (error) {
          if (isAuthError(error)) return 'auth-failed';
          // Keep existing data visible but mark as ready so the UI doesn't hang on a skeleton.
          setAdminDataReady(true);
          setSyncError(
            error instanceof Error
              ? error.message
              : 'Tidak dapat memuat data terbaru dari server.'
          );
          return null;
        }
      };

      const result = await run();
      if (result !== 'auth-failed') return result;

      // Transient auth failures (CacheService eviction, temporary sheet hiccups)
      // should not immediately kill a valid session. Retry once before logging out.
      await new Promise(resolve => setTimeout(resolve, 800));
      return run();
    },
    [getWebhookUrl, setAdminDataReady, setBookings, setConfig, setLastSyncedAt, setPublicBookings, setSyncError, onAuthUser]
  );

  return { refreshAdminData };
}
