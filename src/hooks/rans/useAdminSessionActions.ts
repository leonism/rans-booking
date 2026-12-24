import type { Dispatch, SetStateAction } from 'react';
import type { AdminLoginResult, AdminSession, Booking, DataMode } from '@/src/types/booking';
import { LOCAL_ADMIN_KEY, STORAGE_KEYS } from '@/src/utils/appConstants';
import {
  LOCAL_DEMO_PERMISSIONS,
  LOCAL_DEMO_ROLE_ID,
  LOCAL_DEMO_ROLE_NAME
} from '@/src/data/rbac';
import { authHeader, callWebhook, fetchJson } from '@/src/utils/apiClient';
import { persistSession, readStoredBookings } from '@/src/utils/appPersistence';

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
      // Prefer same-origin API (Express/Worker gateway) to keep webhook secret server-side.
      if (mode === 'api') {
        const data = await fetchJson('/api/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key })
        });
        if (!data?.success) return { ok: false, message: 'Server tidak mengembalikan sesi admin.' };
        const activeSession: AdminSession = {
          token: '',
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

      // Legacy direct-GAS mode (self-hosted/explicit). Breaks when PR #18 webhook secret is configured.
      if (mode === 'webhook' || url) {
        if (!url) return { ok: false, message: 'URL webhook Google Apps Script belum dikonfigurasi.' };
        const data = await callWebhook(url, { action: 'admin_login', key });
        if (!data.token) return { ok: false, message: 'Server tidak mengembalikan sesi admin.' };
        const activeSession: AdminSession = {
          token: String(data.token),
          mode: 'webhook',
          role: data.role === 'viewer' ? 'viewer' : 'owner',
          user: data.user,
          expiresInSeconds: Number(data.expiresInSeconds) || undefined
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

      // Fully local mode: the data never leaves this browser. This is an
      // explicit demo identity, not a provisioned Super Admin account.
      if (key === LOCAL_ADMIN_KEY) {
        const activeSession: AdminSession = {
          token: 'local',
          mode: 'local',
          role: 'owner',
          demo: true,
          user: {
            id: 'local-demo',
            email: '',
            displayName: 'Demo Lokal',
            username: 'demo',
            roleId: LOCAL_DEMO_ROLE_ID,
            roleName: LOCAL_DEMO_ROLE_NAME,
            status: 'active',
            permissions: [...LOCAL_DEMO_PERMISSIONS]
          }
        };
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

  const handleAdminGoogleLogin = async (credential: string): Promise<AdminLoginResult> => {
    setSyncError('');
    const url = getWebhookUrl();
    let mode = dataMode;
    if (!mode) mode = await loadPublicData();

    try {
      if (mode === 'api') {
        const data = await fetchJson('/api/admin/google-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ credential })
        });
        if (!data?.success) return { ok: false, message: 'Server tidak mengembalikan sesi admin.' };
        const activeSession: AdminSession = {
          token: '',
          mode: 'api',
          role: data.user?.roleId === 'role_super_admin' || (data.user?.permissions || []).some((p: string) => !p.endsWith('.view')) ? 'owner' : 'viewer',
          user: data.user,
          expiresInSeconds: Number(data.expiresInSeconds) || undefined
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

      // Legacy direct-GAS mode (self-hosted/explicit). Breaks when PR #18 webhook secret is configured.
      if (mode === 'webhook' || url) {
        if (!url) return { ok: false, message: 'URL webhook Google Apps Script belum dikonfigurasi.' };
        const data = await callWebhook(url, { action: 'admin_google_login', credential });
        if (!data.token) return { ok: false, message: 'Server tidak mengembalikan sesi admin.' };
        const activeSession: AdminSession = {
          token: String(data.token),
          mode: 'webhook',
          role: data.user?.roleId === 'role_super_admin' || (data.user?.permissions || []).some((p: string) => !p.endsWith('.view')) ? 'owner' : 'viewer',
          user: data.user,
          expiresInSeconds: Number(data.expiresInSeconds) || undefined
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

      return { ok: false, message: 'Google login membutuhkan mode webhook atau API.' };
    } catch (error) {
      return {
        ok: false,
        message: error instanceof Error ? error.message : 'Gagal masuk dengan Google.'
      };
    }
  };

  const handleAdminLogout = () => {
    const current = session;
    clearAdminState();
    setSyncError('');
    try {
      localStorage.setItem(STORAGE_KEYS.logoutBroadcast, String(Date.now()));
    } catch {
      // ignore
    }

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

  return { handleAdminLogin, handleAdminGoogleLogin, handleAdminLogout, refreshAdmin };
}
