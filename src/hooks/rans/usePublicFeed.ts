import { useCallback, useRef, useState } from 'react';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import type { Booking, DataMode, SystemConfig } from '@/src/types/booking';
import { fetchJson } from '@/src/utils/apiClient';
import { mergeRemoteConfig, normalizeBooking } from '@/src/utils/bookingTransforms';
import type { PublicAvailabilityMap } from '@/src/hooks/rans/types';

interface UsePublicFeedArgs {
  configRef: MutableRefObject<SystemConfig>;
  getWebhookUrl: () => string;
  setConfig: Dispatch<SetStateAction<SystemConfig>>;
  setLastSyncedAt: Dispatch<SetStateAction<number | null>>;
}

/**
 * Public (sanitized) booking feed and remote config bootstrap. Prefers the Apps
 * Script webhook whenever configured, then the local Express API, then local
 * browser-only mode.
 */
export function usePublicFeed({ configRef, getWebhookUrl, setConfig, setLastSyncedAt }: UsePublicFeedArgs) {
  const [publicBookings, setPublicBookings] = useState<Booking[]>([]);
  const [publicAvailability, setPublicAvailability] = useState<PublicAvailabilityMap>({});
  const [dataMode, setDataMode] = useState<DataMode | null>(null);
  const [publicDataReady, setPublicDataReady] = useState<boolean>(false);

  const publicLoadRef = useRef<Promise<DataMode> | null>(null);

  const loadPublicData = useCallback((): Promise<DataMode> => {
    if (publicLoadRef.current) return publicLoadRef.current;

    const run = async (): Promise<DataMode> => {
      const url = getWebhookUrl();
      let mode: DataMode = url ? 'webhook' : 'local';
      let remoteConfig: any = null;
      let remoteBookings: Booking[] | null = null;
      let remoteAvailability: PublicAvailabilityMap | null = null;

      if (url) {
        try {
          const data = await fetchJson(url, { method: 'GET', redirect: 'follow' }, 20000);
          if (data?.success) {
            if (data.config) remoteConfig = data.config;
            if (Array.isArray(data.bookings)) {
              // The public feed intentionally omits booking ids. Give each row
              // a stable, non-secret key for client-side grouping only.
              remoteBookings = data.bookings.map((item: any, index: number) =>
                normalizeBooking({ ...item, id: item?.id || `public-${index}` })
              );
            }
            if (data.availability && typeof data.availability === 'object' && !Array.isArray(data.availability)) {
              remoteAvailability = data.availability as PublicAvailabilityMap;
            }
          }
        } catch (error) {
          console.warn('Google Sheets webhook tidak dapat dihubungi:', error);
        }
      } else {
        try {
          const health = await fetchJson('/api/health', undefined, 3000);
          if (health?.success) {
            mode = 'api';
            const [configData, publicData] = await Promise.all([
              fetchJson('/api/config'),
              fetchJson('/api/public/bookings')
            ]);
            if (configData?.config) remoteConfig = configData.config;
            if (Array.isArray(publicData?.bookings)) {
              remoteBookings = publicData.bookings.map((item: any, index: number) =>
                normalizeBooking({ ...item, id: item?.id || `public-${index}` })
              );
            }
          }
        } catch {
          // No local API: fully local mode.
        }
      }

      if (remoteConfig) {
        setConfig(previous => mergeRemoteConfig(previous, remoteConfig));
      }
      if (remoteBookings) {
        setPublicBookings(remoteBookings);
      }
      if (remoteAvailability) {
        setPublicAvailability(remoteAvailability);
      }
      setDataMode(mode);
      if (remoteConfig || remoteBookings || remoteAvailability) {
        setLastSyncedAt(Date.now());
      }
      return mode;
    };

    const promise = run()
      .catch((error): DataMode => {
        console.warn('Gagal memuat data publik:', error);
        return (configRef.current.googleSheetWebhookUrl ? 'webhook' : 'local') as DataMode;
      })
      .finally(() => {
        setPublicDataReady(true);
        if (publicLoadRef.current === promise) publicLoadRef.current = null;
      });
    publicLoadRef.current = promise;
    return promise;
  }, [configRef, getWebhookUrl, setConfig, setLastSyncedAt]);

  /** Force the next loadPublicData() call to re-detect the deployment. */
  const resetPublicLoad = useCallback(() => {
    setDataMode(null);
    publicLoadRef.current = null;
  }, []);

  return {
    publicBookings,
    setPublicBookings,
    publicAvailability,
    dataMode,
    publicDataReady,
    loadPublicData,
    resetPublicLoad
  };
}
