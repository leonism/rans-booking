import { useCallback, useEffect, useRef, useState } from 'react';
import posthog from 'posthog-js';
import type { AdminRole, AdminSession, Booking, SystemConfig } from '@/src/types/booking';
import { STORAGE_KEYS } from '@/src/utils/appConstants';
import {
  loadInitialState,
  persistBookings,
  persistCachedAvatar,
  persistConfig,
  persistDataMode,
  persistSession,
  readCachedAvatar,
  readStoredSession
} from '@/src/utils/appPersistence';
import { useAppView } from '@/src/hooks/rans/useAppView';
import { usePublicFeed } from '@/src/hooks/rans/usePublicFeed';
import { useAdminSync } from '@/src/hooks/rans/useAdminSync';
import { useInitialRansLoad } from '@/src/hooks/rans/useInitialRansLoad';
import { useLocalAutoCompletion } from '@/src/hooks/rans/useLocalAutoCompletion';
import { useAdminSessionActions } from '@/src/hooks/rans/useAdminSessionActions';
import { useConfigActions } from '@/src/hooks/rans/useConfigActions';
import { useBookingActions } from '@/src/hooks/rans/useBookingActions';
import { useEmailActions } from '@/src/hooks/rans/useEmailActions';
import { usePublicBookingActions } from '@/src/hooks/rans/usePublicBookingActions';
import { useCapacitySummary } from '@/src/hooks/rans/useCapacitySummary';
import { useActivityLogs } from '@/src/hooks/rans/useActivityLogs';
import { useAdminAccess } from '@/src/hooks/rans/useAdminAccess';
import { isDemoSession, sessionCan } from '@/src/utils/rbac';
import { fetchJson } from '@/src/utils/apiClient';

/**
 * Root application state. Each concern lives in `hooks/rans/*`, while this
 * hook owns the shared state and assembles the public `useRansApp()` shape.
 */
export function useRansApp() {
  const initialStateRef = useRef<ReturnType<typeof loadInitialState> | null>(null);
  if (!initialStateRef.current) initialStateRef.current = loadInitialState();
  const initialState = initialStateRef.current;

  const view = useAppView();

  const [config, setConfig] = useState<SystemConfig>(initialState.config);
  const configRef = useRef(config);
  useEffect(() => {
    configRef.current = config;
  }, [config]);

  // Full admin data. Never populated from the sanitized public feed.
  const [bookings, setBookings] = useState<Booking[]>(initialState.bookings);
  const [session, setSession] = useState<AdminSession | null>(initialState.session);
  const [syncError, setSyncError] = useState<string>('');
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const [adminDataReady, setAdminDataReady] = useState<boolean>(false);

  const getWebhookUrl = useCallback(() => {
    return configRef.current.googleSheetWebhookUrl || '';
  }, []);

  /**
   * Applies the authoritative identity/permissions returned by the server to
   * the active session. Called after every admin sync so role changes and
   * revocations take effect without a re-login.
   */
  const handleAuthUser = useCallback((user: AdminSession['user']) => {
    if (!user) return;
    if (user.id) {
      try {
        posthog.identify(user.id, {
          email: user.email || undefined,
          name: user.displayName || undefined,
          role: user.roleId || undefined,
          role_name: user.roleName || undefined,
          status: user.status || undefined
        });
      } catch {
        // ignore
      }
    }
    setSession((previous) => {
      if (!previous) return previous;
      const nextRole = user.roleId === 'role_super_admin' || (user.permissions || []).some((p) => !p.endsWith('.view'))
        ? 'owner'
        : 'viewer';
      const prevUser = previous.user;
      const mergedUser = { ...(prevUser || {}), ...user } as NonNullable<AdminSession['user']>;
      // Preserve known fields when a partial/stale auth payload omits them.
      if (!mergedUser.username && prevUser?.username) mergedUser.username = prevUser.username;
      if (!mergedUser.displayName && prevUser?.displayName) mergedUser.displayName = prevUser.displayName;
      if (!mergedUser.avatarUrl && prevUser?.avatarUrl) mergedUser.avatarUrl = prevUser.avatarUrl;
      // A server payload can omit or fail to resolve the avatar (Drive hiccup),
      // so fall back to the per-user local cache instead of blanking the menu.
      if (!mergedUser.avatarUrl) mergedUser.avatarUrl = readCachedAvatar(mergedUser.id);
      persistCachedAvatar(mergedUser.id, mergedUser.avatarUrl);
      if ((!mergedUser.preferences || Object.keys(mergedUser.preferences).length === 0) && prevUser?.preferences) {
        mergedUser.preferences = prevUser.preferences;
      }
      const sameUser =
        prevUser?.id === mergedUser.id &&
        prevUser?.email === mergedUser.email &&
        prevUser?.displayName === mergedUser.displayName &&
        prevUser?.username === mergedUser.username &&
        prevUser?.roleId === mergedUser.roleId &&
        prevUser?.roleName === mergedUser.roleName &&
        prevUser?.status === mergedUser.status &&
        prevUser?.avatarUrl === mergedUser.avatarUrl &&
        JSON.stringify(prevUser?.preferences || null) === JSON.stringify(mergedUser.preferences || null) &&
        previous.role === nextRole &&
        Array.isArray(prevUser?.permissions) &&
        Array.isArray(mergedUser.permissions) &&
        prevUser.permissions.length === mergedUser.permissions.length &&
        prevUser.permissions.every((p, i) => p === mergedUser.permissions![i]);
      if (sameUser) return previous;
      const next: AdminSession = {
        ...previous,
        user: mergedUser,
        role: nextRole
      };
      persistSession(next);
      return next;
    });
  }, []);

  // Keep PostHog identity in sync for restored/local sessions.
  useEffect(() => {
    const user = session?.user;
    if (!user?.id) return;
    try {
      posthog.identify(user.id, {
        email: user.email || undefined,
        name: user.displayName || undefined,
        role: user.roleId || undefined,
        role_name: user.roleName || undefined,
        status: user.status || undefined
      });
    } catch {
      // ignore
    }
  }, [session?.user?.id, session?.user?.email, session?.user?.displayName, session?.user?.roleId, session?.user?.roleName, session?.user?.status]);

  // Persist config locally so the form survives reloads/offline use.
  useEffect(() => {
    persistConfig(config);
  }, [config]);

  const feed = usePublicFeed({ configRef, getWebhookUrl, setConfig, setLastSyncedAt });

  // Full booking PII is persisted only in explicit browser-local demo mode.
  // A remote API/webhook session must never create a local booking cache.
  useEffect(() => {
    persistDataMode(feed.dataMode);
    if (feed.dataMode === 'local') persistBookings(bookings);
  }, [bookings, feed.dataMode]);

  useLocalAutoCompletion({
    dataMode: feed.dataMode,
    sessionMode: session?.mode,
    completionMode: config.completionMode,
    thankYouDelayHours: config.thankYouDelayHours ?? 0,
    configRef,
    setBookings,
    setPublicBookings: feed.setPublicBookings
  });

  const { refreshAdminData } = useAdminSync({
    getWebhookUrl,
    setConfig,
    setBookings,
    setPublicBookings: feed.setPublicBookings,
    setLastSyncedAt,
    setAdminDataReady,
    setSyncError,
    onAuthUser: handleAuthUser
  });



  const clearAdminState = useCallback(() => {
    setSession(null);
    persistSession(null);
    setBookings([]);
    setAdminDataReady(false);
    try {
      posthog.reset();
    } catch {
      // ignore
    }
    try {
      localStorage.removeItem(STORAGE_KEYS.bookings);
      sessionStorage.removeItem('rans_admin_auth');
    } catch {
      // ignore
    }
  }, []);

  const handleAuthFailure = useCallback(() => {
    clearAdminState();
    setSyncError('Sesi admin sudah berakhir. Silakan masuk kembali.');
  }, [clearAdminState]);

  const apiCookieRestoreAttemptedRef = useRef(false);

  useEffect(() => {
    if (feed.dataMode !== 'api' || session || apiCookieRestoreAttemptedRef.current) return;
    apiCookieRestoreAttemptedRef.current = true;
    let cancelled = false;
    void fetchJson('/api/admin/me').then(async (data) => {
      if (cancelled || !data?.authenticated || !data?.user) return;
      const user = data.user;
      // Restore the cached avatar before the first paint so the menu never
      // flashes a blank image while the authoritative refresh runs.
      if (!user.avatarUrl) user.avatarUrl = readCachedAvatar(user.id);
      const role = user.roleId === 'role_super_admin' ||
        (Array.isArray(user.permissions) && user.permissions.some((p: string) => !p.endsWith('.view')))
        ? 'owner' : 'viewer';
      const restored: AdminSession = { token: '', mode: 'api', role, user };
      setSession(restored);
      const result = await refreshAdminData(restored, { authoritative: true });
      if (!cancelled && result === 'auth-failed') clearAdminState();
    }).catch(() => {
      // No API cookie exists or it has expired. The login screen remains visible.
    });
    return () => { cancelled = true; };
  }, [feed.dataMode, session, refreshAdminData, clearAdminState, setSession]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEYS.logoutBroadcast) {
        if (!session) return;
        clearAdminState();
        setSyncError('Sesi admin telah diakhiri di tab lain. Silakan masuk kembali.');
        return;
      }

      if (event.key !== STORAGE_KEYS.session) return;

      // Session was cleared in another tab.
      if (!event.newValue) {
        if (!session) return;
        clearAdminState();
        setSyncError('Sesi admin telah diakhiri di tab lain. Silakan masuk kembali.');
        return;
      }

      // Session was created/updated in another tab - sync into this tab.
      const nextSession = readStoredSession();
      if (!nextSession) return;
      if (session?.token === nextSession.token && session?.mode === nextSession.mode) return;
      setSession(nextSession);
      setSyncError('');
      void refreshAdminData(nextSession, { authoritative: true }).then((result) => {
        if (result === 'auth-failed') {
          clearAdminState();
          setSyncError('Sesi admin sudah berakhir. Silakan masuk kembali.');
        }
      });
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [session, clearAdminState, refreshAdminData, setSession]);

  // Initial data load + session restore + periodic refresh.
  useInitialRansLoad({
    loadPublicData: feed.loadPublicData,
    refreshAdminData,
    clearAdminState
  });

  const { handleAdminLogin, handleAdminGoogleLogin, handleAdminLogout, refreshAdmin } = useAdminSessionActions({
    session,
    dataMode: feed.dataMode,
    loadPublicData: feed.loadPublicData,
    getWebhookUrl,
    refreshAdminData,
    clearAdminState,
    handleAuthFailure,
    setSession,
    setBookings,
    setAdminDataReady,
    setSyncError
  });

  const handleLogoutToLogin = () => {
    handleAdminLogout();
    view.handleNavigate('admin');
  };

  const { handleSetWebhookUrl, handleUpdateConfig } = useConfigActions({
    configRef,
    session,
    setConfig,
    setSyncError,
    getWebhookUrl,
    loadPublicData: feed.loadPublicData,
    resetPublicLoad: feed.resetPublicLoad,
    handleAuthFailure
  });

  const {
    handleUpdateBookingStatus,
    handleUpdateBookingSchedule,
    handleSubmitBooking,
    handleAdminCreateBooking,
    handleSyncBookingCalendar
  } = useBookingActions({
    bookings,
    session,
    dataMode: feed.dataMode,
    configRef,
    setBookings,
    setPublicBookings: feed.setPublicBookings,
    setSyncError,
    getWebhookUrl,
    loadPublicData: feed.loadPublicData,
    handleAuthFailure
  });

  const { handleSendTestEmail, handleTestCalendarConnection } = useEmailActions({
    session,
    getWebhookUrl,
    setSyncError,
    handleAuthFailure
  });

  const { lookupPublicBooking, publicCancelBooking, publicRescheduleBooking } = usePublicBookingActions({
    dataMode: feed.dataMode,
    configRef,
    bookings,
    setBookings,
    setPublicBookings: feed.setPublicBookings,
    getWebhookUrl,
    loadPublicData: feed.loadPublicData
  });

  const { capacityBookings, pendingCount, whatsappNumber } = useCapacitySummary({
    bookings,
    publicBookings: feed.publicBookings,
    config
  });

  const { fetchActivityLogs, fetchBookingStatusHistory } = useActivityLogs({
    session,
    getWebhookUrl,
    handleAuthFailure
  });

  const accessApi = useAdminAccess({
    session,
    getWebhookUrl,
    handleAuthFailure
  });

  const isAuthenticated = !!session;
  const adminRole: AdminRole = session?.role === 'viewer' ? 'viewer' : 'owner';
  const sessionUser = session?.user ?? null;
  const hasPermission = useCallback(
    (permission: string) => sessionCan(session, permission),
    [session]
  );

  return {
    // view & UI state
    activeView: view.activeView,
    handleNavigate: view.handleNavigate,
    isGuidelinesOpen: view.isGuidelinesOpen,
    setIsGuidelinesOpen: view.setIsGuidelinesOpen,
    isLocationOpen: view.isLocationOpen,
    setIsLocationOpen: view.setIsLocationOpen,
    // data
    config,
    bookings,
    capacityBookings,
    publicAvailability: feed.publicAvailability,
    session,
    dataMode: feed.dataMode,
    syncError,
    setSyncError,
    lastSyncedAt,
    adminDataReady,
    publicDataReady: feed.publicDataReady,
    isAuthenticated,
    adminRole,
    sessionUser,
    hasPermission,
    isDemo: isDemoSession(session),
    accessApi,
    updateSessionUser: handleAuthUser,
    pendingCount,
    whatsappNumber,
    // actions
    fetchActivityLogs,
    fetchBookingStatusHistory,
    handleAdminLogin,
    handleAdminGoogleLogin,
    handleAdminLogout: handleLogoutToLogin,
    handleSetWebhookUrl,
    handleUpdateConfig,
    handleUpdateBookingStatus,
    handleUpdateBookingSchedule,
    handleSubmitBooking,
    handleAdminCreateBooking,
    handleSyncBookingCalendar,
    handleSendTestEmail,
    handleTestCalendarConnection,
    lookupPublicBooking,
    publicCancelBooking,
    publicRescheduleBooking,
    refreshAdmin
  };
}
