import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import type { AdminSession, DataMode, SystemConfig } from '@/src/types/booking';
import { authHeader, callWebhook, fetchJson, isAuthError } from '@/src/utils/apiClient';
import { persistConfig } from '@/src/utils/appPersistence';
import { mergeRemoteConfig, normalizeConfig } from '@/src/utils/bookingTransforms';
import posthog, { isPostHogConfigured } from '@/src/lib/posthog';

interface UseConfigActionsArgs {
  configRef: MutableRefObject<SystemConfig>;
  session: AdminSession | null;
  setConfig: Dispatch<SetStateAction<SystemConfig>>;
  setSyncError: Dispatch<SetStateAction<string>>;
  getWebhookUrl: () => string;
  loadPublicData: () => Promise<DataMode>;
  resetPublicLoad: () => void;
  handleAuthFailure: () => void;
}

/**
 * Deployment-pointer (webhook URL) and system-configuration saves.
 */
export function useConfigActions({
  configRef,
  session,
  setConfig,
  setSyncError,
  getWebhookUrl,
  loadPublicData,
  resetPublicLoad,
  handleAuthFailure
}: UseConfigActionsArgs) {
  /**
   * Lets an admin set the Apps Script webhook before logging in. Without this
   * a stale deployment URL locks everyone out of the dashboard, because the
   * configuration tab itself requires a working webhook session.
   *
   * The URL is a per-browser deployment pointer, NOT a server config change, so
   * it must not bump `updatedAt`. Doing that used to make the local config look
   * newer than the Settings row forever, which hid every saved setting on a
   * fresh browser.
   */
  const handleSetWebhookUrl = (url: string) => {
    const next = normalizeConfig({
      ...configRef.current,
      googleSheetWebhookUrl: url.trim()
    });
    configRef.current = next;
    setConfig(next);
    persistConfig(next);
    resetPublicLoad();
    setSyncError('');
    void loadPublicData();
  };

  // A failed save must not leave the browser pointing at an unreachable or
  // unverified deployment; restore the pointer that is known to work.
  const revertWebhookPointer = (previous: SystemConfig) => {
    configRef.current = previous;
    setConfig(previous);
    persistConfig(previous);
  };

  const handleUpdateConfig = async (newConfig: SystemConfig): Promise<SystemConfig | null> => {
    const previous = configRef.current;
    const stamped: SystemConfig = { ...newConfig, updatedAt: new Date().toISOString() };

    // The webhook URL is a per-browser deployment pointer. When the admin points
    // the app at a new deployment, the save request must go to that new URL.
    // Using the previously stored URL kept writing to (and reporting errors from)
    // the old deployment no matter how often the code was redeployed.
    const nextUrl = (newConfig.googleSheetWebhookUrl || '').trim();
    const previousUrl = (previous.googleSheetWebhookUrl || '').trim();
    const urlChanged = !!nextUrl && nextUrl !== previousUrl;
    if (urlChanged) {
      const pointed = normalizeConfig({ ...previous, googleSheetWebhookUrl: nextUrl });
      configRef.current = pointed;
      setConfig(pointed);
      persistConfig(pointed);
    }

    const trackConfigurationSaved = (dataMode: string) => {
      if (isPostHogConfigured) {
        posthog.capture('configuration_saved', { data_mode: dataMode, webhook_url_changed: urlChanged });
      }
    };

    // Local/browser-only mode has no server to call.
    if (!session || session.mode === 'local') {
      setConfig(stamped);
      persistConfig(stamped);
      trackConfigurationSaved('local');
      return stamped;
    }

    try {
      if (session.mode === 'webhook') {
        const url = nextUrl || previousUrl || getWebhookUrl();
        if (!url) {
          setSyncError('URL webhook Google Apps Script belum dikonfigurasi.');
          return null;
        }
        const data = await callWebhook(url, {
          action: 'save_config',
          token: session.token,
          config: stamped
        });
        // The dashboard may only claim "saved to the spreadsheet" when the
        // server echoed the value it actually read back from the Settings row.
        if (!data.config || typeof data.config !== 'object') {
          if (urlChanged) revertWebhookPointer(previous);
          setSyncError(
            'Konfigurasi terkirim, tetapi server tidak mengonfirmasi isi yang tersimpan. Periksa apakah deployment Apps Script sudah versi terbaru (aksi save_config harus mengembalikan config), lalu simpan lagi.'
          );
          return null;
        }
        // Authoritative merge: prefer server read-back, but deep-merge templates
        // per key so a partially-updated/older server cannot revert a template.
        const canonical = mergeRemoteConfig(stamped, data.config, { authoritative: true });
        setConfig(canonical);
        persistConfig(canonical);
        setSyncError('');
        trackConfigurationSaved(session.mode);
        return canonical;
      }

      const data = await fetchJson('/api/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeader(session.token) },
        body: JSON.stringify(stamped)
      });
      if (!data.config || typeof data.config !== 'object') {
        setSyncError('Konfigurasi terkirim, tetapi server lokal tidak mengonfirmasi isi yang tersimpan.');
        return null;
      }
      const canonical = mergeRemoteConfig(stamped, data.config, { authoritative: true });
      setConfig(canonical);
      persistConfig(canonical);
      setSyncError('');
      trackConfigurationSaved(session.mode);
      return canonical;
    } catch (error) {
      if (isAuthError(error)) {
        handleAuthFailure();
        if (urlChanged) {
          setSyncError(
            'URL webhook baru sudah disimpan di browser ini, tetapi sesi admin berasal dari deployment sebelumnya. Silakan masuk kembali memakai kunci akses deployment baru.'
          );
        }
      } else {
        if (urlChanged) revertWebhookPointer(previous);
        const message = error instanceof Error ? error.message : 'Gagal menyimpan konfigurasi.';
        setSyncError(
          /unknown action|action tidak dikenal/i.test(message)
            ? 'Konfigurasi tidak tersimpan karena deployment Apps Script masih versi lama (belum punya aksi save_config). Buka Apps Script > Deploy > Kelola deployment > edit > Versi: Versi baru > Deploy, lalu simpan lagi.'
            : message
        );
      }
      return null;
    }
  };

  return { handleSetWebhookUrl, handleUpdateConfig };
}
