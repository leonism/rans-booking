import type { Dispatch, SetStateAction } from 'react';
import type { AdminLoginResult, AdminSession, Booking, DataMode } from '../../types/booking';
import { LOCAL_ADMIN_KEY } from '../../utils/appConstants';
import { authHeader, callWebhook, fetchJson } from '../../utils/apiClient';
import { persistSession, readStoredBookings } from '../../utils/appPersistence';

interface UseAdminSessionActionsArgs {
  session: AdminSession | null;
  dataMode: DataMode | null;
  loadPublicData: () => Promise<DataMode>;
  getWebhookUrl: () => string;
  refreshAdminData: (
    session: AdminSession,
    options?: { authoritative?: boolean }
  ) => Promise<Booking[] | 'auth-failed' | null>;
  clearAdminState: () => void;
  handleAuthFailure: () => void;
  setSession: Dispatch<SetStateAction<AdminSession | null>>;
  setBookings: Dispatch<SetStateAction<Booking[]>>;
  setAdminDataReady: Dispatch<SetStateAction<boolean>>;
  setSyncError: Dispatch<SetStateAction<string>>;
}

/**
 * Login, logout, and explicit refresh actions for the admin dashboard.
 */
export function useAdminSessionActions({
  session,
  dataMode,
  loadPublicData,
  getWebhookUrl,
  refreshAdminData,
  clearAdminState,
  handleAuthFailure,
  setSession,
  setBookings,
  setAdminDataReady,
  setSyncError
}: UseAdminSessionActionsArgs) {
  const handleAdminLogin = async (key: string): Promise<AdminLoginResult> => {
    setSyncError('');
    const url = getWebhookUrl();
    let mode = dataMode;
    if (!mode) mode = await loadPublicData();

    try {
      if (mode === 'webhook' || url) {
        if (!url) return { ok: false, message: 'URL webhook Google Apps Script belum dikonfigurasi.' };
        const data = await callWebhook(url, { action: 'admin_login', key });
        if (!data.token) return { ok: false, message: 'Server tidak mengembalikan sesi admin.' };
        const activeSession: AdminSession = {
          token: String(data.token),
          mode: 'webhook',
          role: data.role === 'viewer' ? 'viewer' : 'owner'
        };
        setSession(activeSession);
        persistSession(activeSession);
        const result = await refreshAdminData(activeSession, { authoritative: true });
        if (result === 'auth-failed') {
          clearAdminState();
          return { ok: false, message: 'Sesi admin tidak valid.' };
        }
        return { ok: true };
      }

      if (mode === 'api') {
        const data = await fetchJson('/api/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key })
        });
        if (!data?.token) return { ok: false, message: 'Server tidak mengembalikan sesi admin.' };
        const activeSession: AdminSession = {
          token: String(data.token),
          mode: 'api',
          role: data.role === 'viewer' ? 'viewer' : 'owner'
        };
        setSession(activeSession);
        persistSession(activeSession);
        const result = await refreshAdminData(activeSession, { authoritative: true });
        if (result === 'auth-failed') {
          clearAdminState();
          return { ok: false, message: 'Sesi admin tidak valid.' };
        }
        return { ok: true };
      }

      // Fully local mode: the data never leaves this browser.
      if (key === LOCAL_ADMIN_KEY) {
        const activeSession: AdminSession = { token: 'local', mode: 'local', role: 'owner' };
        setSession(activeSession);
        persistSession(activeSession);
        setBookings(readStoredBookings());
        setAdminDataReady(true);
        return { ok: true };
      }
      return { ok: false, message: 'Kunci akses admin lokal salah.' };
    } catch (error) {
      return {
        ok: false,
        message: error instanceof Error ? error.message : 'Gagal masuk ke dashboard.'
      };
    }
  };

  const handleAdminLogout = () => {
    const current = session;
    clearAdminState();
    setSyncError('');

    if (current?.mode === 'webhook') {
      const url = getWebhookUrl();
      if (url) {
        callWebhook(url, { action: 'admin_logout', token: current.token }).catch(() => {});
      }
    } else if (current?.mode === 'api') {
      fetch('/api/admin/logout', {
        method: 'POST',
        headers: authHeader(current.token)
      }).catch(() => {});
    }

    void loadPublicData();
  };

  const refreshAdmin = async () => {
    if (!session) return;
    // Explicit "Segarkan" click: the server snapshot is the source of truth.
    const result = await refreshAdminData(session, { authoritative: true });
    if (result === 'auth-failed') handleAuthFailure();
  };

  return { handleAdminLogin, handleAdminLogout, refreshAdmin };
}
