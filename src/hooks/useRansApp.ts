import { useCallback, useEffect, useRef, useState } from 'react';
import type { AdminRole, AdminSession, Booking, SystemConfig } from '@/src/types/booking';
import { STORAGE_KEYS } from '@/src/utils/appConstants';
import {
  loadInitialState,
  persistBookings,
  persistConfig,
  persistSession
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

  // Persist config locally so the form survives reloads/offline use.
  useEffect(() => {
    persistConfig(config);
  }, [config]);

  // Full booking rows (which contain personal data) are only cached while an
  // admin session is active, or when the app runs in fully local mode.
  useEffect(() => {
    const canKeepLocalBookings = !!session || !config.googleSheetWebhookUrl;
    if (canKeepLocalBookings) {
      persistBookings(bookings);
    } else {
      try {
        localStorage.removeItem(STORAGE_KEYS.bookings);
      } catch {
        // ignore
      }
    }
  }, [bookings, session, config.googleSheetWebhookUrl]);

  const feed = usePublicFeed({ configRef, getWebhookUrl, setConfig, setLastSyncedAt });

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
    setSyncError
  });

  const clearAdminState = useCallback(() => {
    setSession(null);
    persistSession(null);
    setBookings([]);
    setAdminDataReady(false);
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

  // Initial data load + session restore + periodic refresh.
  useInitialRansLoad({
    loadPublicData: feed.loadPublicData,
    refreshAdminData,
    clearAdminState
  });

  const { handleAdminLogin, handleAdminLogout, refreshAdmin } = useAdminSessionActions({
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

  const { fetchActivityLogs } = useActivityLogs({
    session,
    getWebhookUrl,
    handleAuthFailure
  });

  const isAuthenticated = !!session;
  const adminRole: AdminRole = session?.role === 'viewer' ? 'viewer' : 'owner';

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
    pendingCount,
    whatsappNumber,
    // actions
    fetchActivityLogs,
    handleAdminLogin,
    handleAdminLogout,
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
