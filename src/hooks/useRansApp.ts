import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  AdminLoginResult,
  AdminSession,
  Booking,
  BookingStatus,
  DataMode,
  NewBookingInput,
  SubmitBookingResult,
  SystemConfig
} from '../types/booking';
import { ApiError, authHeader, callWebhook, fetchJson, isAuthError } from '../utils/apiClient';
import { LOCAL_ADMIN_KEY, STORAGE_KEYS } from '../utils/appConstants';
import {
  loadInitialState,
  persistBookings,
  persistConfig,
  persistSession,
  readStoredBookings,
  readStoredSession
} from '../utils/appPersistence';
import {
  buildLocalBooking,
  isBunaRoute,
  mergeRemoteConfig,
  normalizeBooking,
  normalizeConfig
} from '../utils/bookingTransforms';
import { generateTimeSlots, isActiveBookingStatus, normalizeOperationPolicies } from '../data/mockDatabase';
import { isBookingDueForAutoCompletion } from '../utils/bookingCompletion';
import { toWhatsAppNumber } from '../utils/date';

export function useRansApp() {
  const initialStateRef = useRef<ReturnType<typeof loadInitialState> | null>(null);
  if (!initialStateRef.current) initialStateRef.current = loadInitialState();
  const initialState = initialStateRef.current;

  const [activeView, setActiveView] = useState<'public' | 'admin'>(() =>
    isBunaRoute() ? 'admin' : 'public'
  );
  const [isGuidelinesOpen, setIsGuidelinesOpen] = useState<boolean>(false);
  const [isLocationOpen, setIsLocationOpen] = useState<boolean>(false);

  const [config, setConfig] = useState<SystemConfig>(initialState.config);
  const configRef = useRef(config);
  useEffect(() => {
    configRef.current = config;
  }, [config]);

  // Full admin data. Never populated from the sanitized public feed.
  const [bookings, setBookings] = useState<Booking[]>(initialState.bookings);
  // Sanitized rows used only to calculate remaining capacity for the public wizard.
  const [publicBookings, setPublicBookings] = useState<Booking[]>([]);
  const [publicAvailability, setPublicAvailability] = useState<Record<string, Array<{
    start: string;
    end: string;
    remainingCapacity: number;
    isAvailable: boolean;
    reason?: string;
    warning?: string;
  }>>>({});
  const [session, setSession] = useState<AdminSession | null>(initialState.session);
  const [dataMode, setDataMode] = useState<DataMode | null>(null);
  const [syncError, setSyncError] = useState<string>('');
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const [adminDataReady, setAdminDataReady] = useState<boolean>(false);
  const [publicDataReady, setPublicDataReady] = useState<boolean>(false);

  const publicLoadRef = useRef<Promise<DataMode> | null>(null);

  const getWebhookUrl = useCallback(() => {
    return configRef.current.googleSheetWebhookUrl || '';
  }, []);

  // Sync route with browser history
  useEffect(() => {
    const handlePopState = () => setActiveView(isBunaRoute() ? 'admin' : 'public');
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleNavigate = (view: 'public' | 'admin') => {
    setActiveView(view);
    if (typeof window === 'undefined') return;
    if (view === 'admin') {
      if (!isBunaRoute()) window.history.pushState({}, '', '/buna/');
    } else if (isBunaRoute()) {
      window.history.pushState({}, '', '/');
    }
  };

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

  // Local mode has no server automation: auto-complete eligible approved bookings in-browser.
  useEffect(() => {
    const local = dataMode === 'local' || session?.mode === 'local';
    if (!local) return;
    if (config.completionMode !== 'automatic') return;

    const tick = () => {
      const now = new Date();
      const delayHours = configRef.current.thankYouDelayHours ?? 0;
      setBookings((prev) => {
        let changed = false;
        const next = prev.map((booking) => {
          if (!isBookingDueForAutoCompletion(booking, delayHours, now)) return booking;
          changed = true;
          return { ...booking, status: 'completed' as const };
        });
        return changed ? next : prev;
      });
      // Keep public capacity view in sync for the in-browser wizard when applicable.
      setPublicBookings((prev) => {
        let changed = false;
        const next = prev.map((booking) => {
          if (!isBookingDueForAutoCompletion(booking, delayHours, now)) return booking;
          changed = true;
          return { ...booking, status: 'completed' as const };
        });
        return changed ? next : prev;
      });
    };

    tick();
    const intervalId = window.setInterval(tick, 60_000);
    return () => window.clearInterval(intervalId);
  }, [dataMode, session?.mode, config.completionMode, config.thankYouDelayHours]);

  const refreshAdminData = useCallback(
    async (
      activeSession: AdminSession,
      options: { authoritative?: boolean } = {}
    ): Promise<Booking[] | 'auth-failed' | null> => {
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
          const [data, configData] = await Promise.all([
            fetchJson('/api/bookings', { headers: authHeader(activeSession.token) }),
            fetchJson('/api/config')
          ]);
          if (configData?.config) {
            setConfig(previous => mergeRemoteConfig(previous, configData.config, options));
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
    },
    [getWebhookUrl]
  );

  /**
   * Loads public availability + remote config. Prefers the Apps Script webhook
   * whenever it is configured; falls back to the local Express API, then to
   * browser-only local mode.
   */
  const loadPublicData = useCallback((): Promise<DataMode> => {
    if (publicLoadRef.current) return publicLoadRef.current;

    const run = async (): Promise<DataMode> => {
      const url = getWebhookUrl();
      let mode: DataMode = url ? 'webhook' : 'local';
      let remoteConfig: any = null;
      let remoteBookings: Booking[] | null = null;
      let remoteAvailability: Record<string, Array<{
        start: string;
        end: string;
        remainingCapacity: number;
        isAvailable: boolean;
        reason?: string;
        warning?: string;
      }>> | null = null;

      if (url) {
        try {
          const data = await fetchJson(url, { method: 'GET', redirect: 'follow' }, 20000);
          if (data?.success) {
            if (data.config) remoteConfig = data.config;
            if (Array.isArray(data.bookings)) {
              remoteBookings = data.bookings.map((item: any) => normalizeBooking(item));
            }
            if (data.availability && typeof data.availability === 'object' && !Array.isArray(data.availability)) {
              remoteAvailability = data.availability as typeof remoteAvailability;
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
              remoteBookings = publicData.bookings.map((item: any) => normalizeBooking(item));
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
  }, [getWebhookUrl]);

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
  useEffect(() => {
    void loadPublicData();

    const storedSession = readStoredSession();
    if (storedSession) {
      setSession(storedSession);
      refreshAdminData(storedSession, { authoritative: true }).then(result => {
        if (result === 'auth-failed') clearAdminState();
      });
    }

    const refresh = () => {
      if (document.hidden) return;
      void loadPublicData();
      if (readStoredSession()) {
        refreshAdminData(readStoredSession()!).then(result => {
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
        const activeSession: AdminSession = { token: String(data.token), mode: 'webhook' };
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
        const activeSession: AdminSession = { token: String(data.token), mode: 'api' };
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
        const activeSession: AdminSession = { token: 'local', mode: 'local' };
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
    setDataMode(null);
    publicLoadRef.current = null;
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

    // Local/browser-only mode has no server to call.
    if (!session || session.mode === 'local') {
      setConfig(stamped);
      persistConfig(stamped);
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

  const handleUpdateBookingStatus = async (
    id: string,
    status: BookingStatus,
    adminNotes?: string
  ): Promise<boolean> => {
    const previous = bookings;
    const optimistic = bookings.map(b =>
      b.id === id ? { ...b, status, adminNotes: adminNotes ?? b.adminNotes } : b
    );
    setBookings(optimistic);
    setPublicBookings(prev =>
      prev.map(b => (b.id === id ? { ...b, status, adminNotes: adminNotes ?? b.adminNotes } : b))
    );

    if (!session) {
      setBookings(previous);
      return false;
    }

    try {
      if (session.mode === 'webhook') {
        const data = await callWebhook(getWebhookUrl(), {
          action: 'update_status',
          token: session.token,
          bookingId: id,
          status,
          adminNotes
        });
        if (data.booking) {
          setBookings(prev =>
            prev.map(b => (b.id === id ? normalizeBooking(data.booking, b) : b))
          );
        }
        return true;
      }

      if (session.mode === 'api') {
        const data = await fetchJson(`/api/bookings/${encodeURIComponent(id)}/status`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', ...authHeader(session.token) },
          body: JSON.stringify({ status, adminNotes })
        });
        if (data.booking) {
          setBookings(prev =>
            prev.map(b => (b.id === id ? normalizeBooking(data.booking, b) : b))
          );
        }
        return true;
      }

      return true;
    } catch (error) {
      setBookings(previous);
      if (isAuthError(error)) {
        handleAuthFailure();
      } else {
        setSyncError(error instanceof Error ? error.message : 'Gagal memperbarui status booking.');
      }
      return false;
    }
  };

  const handleUpdateBookingSchedule = async (
    id: string,
    visitDate: string,
    timeSlotStart: string
  ): Promise<SubmitBookingResult> => {
    if (!session) {
      return { ok: false, error: 'Sesi admin tidak ditemukan. Silakan masuk kembali.' };
    }

    try {
      if (session.mode === 'webhook') {
        const data = await callWebhook(getWebhookUrl(), {
          action: 'update_booking_schedule',
          token: session.token,
          bookingId: id,
          visitDate,
          timeSlotStart
        });
        if (data.booking) {
          const updated = normalizeBooking(data.booking);
          setBookings(prev => prev.map(b => (b.id === id ? normalizeBooking(data.booking, b) : b)));
          setPublicBookings(prev => prev.map(b => (b.id === id ? normalizeBooking(data.booking, b) : b)));
          return { ok: true, booking: updated };
        }
        return { ok: true };
      }

      if (session.mode === 'api') {
        const data = await fetchJson(`/api/bookings/${encodeURIComponent(id)}/schedule`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', ...authHeader(session.token) },
          body: JSON.stringify({ visitDate, timeSlotStart })
        });
        if (data.booking) {
          const updated = normalizeBooking(data.booking);
          setBookings(prev => prev.map(b => (b.id === id ? normalizeBooking(data.booking, b) : b)));
          setPublicBookings(prev => prev.map(b => (b.id === id ? normalizeBooking(data.booking, b) : b)));
          return { ok: true, booking: updated };
        }
        return { ok: true };
      }

      // Local mode: update in-browser state (admin context).
      const current = bookings.find(b => b.id === id);
      if (!current) return { ok: false, error: 'Reservasi tidak ditemukan.' };
      if (current.status !== 'pending') {
        return { ok: false, error: 'Hanya reservasi berstatus Menunggu yang dapat diubah jadwalnya.' };
      }
      const currentConfig = configRef.current;
      if (!currentConfig.allowPendingScheduleEdit) {
        return { ok: false, error: 'Pengubahan jadwal reservasi menunggu tidak diaktifkan.' };
      }
      const bookingsExcluding = bookings.filter(b => b.id !== id);
      const slots = generateTimeSlots(visitDate, currentConfig, bookingsExcluding, new Date(), { actor: 'admin' });
      const slot = slots.find(s => s.start === timeSlotStart);
      if (!slot) return { ok: false, error: 'Slot waktu yang dipilih tidak tersedia pada tanggal tersebut.' };
      if (!slot.isAvailable) return { ok: false, error: slot.reason || 'Slot waktu yang dipilih tidak tersedia.' };

      const visitorCount = Number(current.visitorCount) || 1;
      const policies = normalizeOperationPolicies(currentConfig.operationPolicies);
      const blockedSlotApplied = slot.overridesApplied?.blockedSlot === true;
      const maxPerSlot = Number(currentConfig.maxVisitorsPerSlot) || 10;
      const maxPerDay = Number(currentConfig.maxVisitorsPerDay) || 25;
      const slotUsed = Number(slot.currentBookedVisitors) || 0;
      const dayUsed = bookingsExcluding
        .filter(b => b.visitDate === visitDate && isActiveBookingStatus(b.status))
        .reduce((sum, b) => sum + (Number(b.visitorCount) || 0), 0);

      const slotCapAllowed =
        (slotUsed + visitorCount <= maxPerSlot) ||
        (blockedSlotApplied && policies.blockedSlotOverride.enforceSlotCapacity === false) ||
        policies.slotCapacityOverride.allowAdmin;
      if (!slotCapAllowed) {
        const remaining = Math.max(0, maxPerSlot - slotUsed);
        return { ok: false, error: `Sisa kapasitas slot ini hanya ${remaining} orang.` };
      }

      const dayCapAllowed =
        (dayUsed + visitorCount <= maxPerDay) ||
        (blockedSlotApplied && policies.blockedSlotOverride.enforceDailyCapacity === false) ||
        policies.dailyCapacityOverride.allowAdmin;
      if (!dayCapAllowed) {
        return { ok: false, error: 'Kapasitas harian pada tanggal tersebut sudah terpenuhi.' };
      }

      const updatedBooking: Booking = {
        ...current,
        visitDate,
        timeSlotStart: slot.start,
        timeSlotEnd: slot.end
      };
      setBookings(prev => prev.map(b => (b.id === id ? updatedBooking : b)));
      setPublicBookings(prev => prev.map(b => (b.id === id ? { ...b, visitDate, timeSlotStart: slot.start, timeSlotEnd: slot.end } : b)));
      return { ok: true, booking: updatedBooking };
    } catch (error) {
      if (isAuthError(error)) {
        handleAuthFailure();
        return { ok: false, error: 'Sesi admin sudah berakhir. Silakan masuk kembali.' };
      }
      return {
        ok: false,
        error: error instanceof Error ? error.message : 'Gagal memperbarui jadwal reservasi.'
      };
    }
  };

  const handleSubmitBooking = async (data: NewBookingInput): Promise<SubmitBookingResult> => {
    let mode = dataMode;
    if (!mode) mode = await loadPublicData();

    const url = getWebhookUrl();

    try {
      let booking: Booking;

      if (mode === 'webhook') {
        const payload = buildLocalBooking(data, configRef.current);
        const response = await callWebhook(url, { action: 'create_booking', booking: payload }, 30000);
        booking = response.booking
          ? normalizeBooking(response.booking, payload)
          : payload;
      } else if (mode === 'api') {
        const response = await fetchJson('/api/bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        if (!response.booking) {
          throw new ApiError('Server tidak mengembalikan data reservasi.');
        }
        booking = normalizeBooking(response.booking);
      } else {
        booking = buildLocalBooking(data, configRef.current);
      }

      setPublicBookings(prev => [booking, ...prev.filter(b => b.id !== booking.id)]);
      if (session || mode === 'local') {
        setBookings(prev => [booking, ...prev.filter(b => b.id !== booking.id)]);
      }
      return { ok: true, booking };
    } catch (error) {
      return {
        ok: false,
        error: error instanceof Error
          ? error.message
          : 'Reservasi gagal dikirim. Silakan periksa koneksi Anda dan coba lagi.'
      };
    }
  };

  const handleAdminCreateBooking = async (data: NewBookingInput): Promise<SubmitBookingResult> => {
    if (!session) {
      return { ok: false, error: 'Sesi admin tidak ditemukan. Silakan masuk kembali.' };
    }

    const currentConfig = configRef.current;
    const mode = session.mode;
    const url = getWebhookUrl();

    try {
      let booking: Booking;

      if (mode === 'webhook') {
        const payload = buildLocalBooking(data, currentConfig);
        const response = await callWebhook(
          url,
          { action: 'admin_create_booking', token: session.token, booking: payload },
          30000
        );
        booking = response.booking ? normalizeBooking(response.booking, payload) : payload;
      } else if (mode === 'api') {
        const response = await fetchJson('/api/admin/bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...authHeader(session.token) },
          body: JSON.stringify(data)
        });
        if (!response.booking) {
          throw new ApiError('Server tidak mengembalikan data reservasi.');
        }
        booking = normalizeBooking(response.booking);
      } else {
        // Local mode: validate with admin context and operation policies.
        const visitDate = String(data.visitDate || '').trim();
        const timeSlotStart = String(data.timeSlotStart || '').trim();
        const visitorCount = Math.floor(Number(data.visitorCount) || 0);
        const slots = generateTimeSlots(visitDate, currentConfig, bookings, new Date(), { actor: 'admin' });
        const slot = slots.find((s) => s.start === timeSlotStart);
        if (!slot) return { ok: false, error: 'Slot waktu yang dipilih tidak tersedia pada tanggal tersebut.' };
        if (!slot.isAvailable) return { ok: false, error: slot.reason || 'Slot waktu yang dipilih tidak tersedia.' };

        const policies = normalizeOperationPolicies(currentConfig.operationPolicies);
        const blockedSlotApplied = slot.overridesApplied?.blockedSlot === true;
        const maxPerSlot = Number(currentConfig.maxVisitorsPerSlot) || 10;
        const maxPerDay = Number(currentConfig.maxVisitorsPerDay) || 25;
        const slotUsed = Number(slot.currentBookedVisitors) || 0;
        const dayUsed = bookings
          .filter((b) => b.visitDate === visitDate && isActiveBookingStatus(b.status))
          .reduce((sum, b) => sum + (Number(b.visitorCount) || 0), 0);

        const slotCapAllowed =
          (slotUsed + visitorCount <= maxPerSlot) ||
          (blockedSlotApplied && policies.blockedSlotOverride.enforceSlotCapacity === false) ||
          policies.slotCapacityOverride.allowAdmin;
        if (!slotCapAllowed) {
          const remaining = Math.max(0, maxPerSlot - slotUsed);
          return { ok: false, error: `Sisa kapasitas slot ini hanya ${remaining} orang.` };
        }

        const dayCapAllowed =
          (dayUsed + visitorCount <= maxPerDay) ||
          (blockedSlotApplied && policies.blockedSlotOverride.enforceDailyCapacity === false) ||
          policies.dailyCapacityOverride.allowAdmin;
        if (!dayCapAllowed) {
          return { ok: false, error: 'Kapasitas harian pada tanggal tersebut sudah terpenuhi.' };
        }

        booking = buildLocalBooking(data, currentConfig);
      }

      setPublicBookings((prev) => [booking, ...prev.filter((b) => b.id !== booking.id)]);
      setBookings((prev) => [booking, ...prev.filter((b) => b.id !== booking.id)]);
      return { ok: true, booking };
    } catch (error) {
      if (isAuthError(error)) {
        handleAuthFailure();
        return { ok: false, error: 'Sesi admin sudah berakhir. Silakan masuk kembali.' };
      }
      return {
        ok: false,
        error: error instanceof Error ? error.message : 'Gagal menambahkan reservasi. Silakan coba lagi.'
      };
    }
  };

  const handleSendTestEmail = async (subject: string, body: string): Promise<{ ok: boolean; message: string }> => {
    if (!session) {
      return { ok: false, message: 'Sesi admin tidak ditemukan. Silakan masuk kembali.' };
    }

    try {
      if (session.mode === 'webhook') {
        const url = getWebhookUrl();
        if (!url) return { ok: false, message: 'URL webhook Google Apps Script belum dikonfigurasi.' };
        const data = await callWebhook(url, {
          action: 'send_test_email',
          token: session.token,
          subject,
          body
        });
        return { ok: true, message: data?.message || 'Email uji coba berhasil dikirim.' };
      }

      if (session.mode === 'api') {
        const data = await fetchJson('/api/admin/email/test', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...authHeader(session.token) },
          body: JSON.stringify({ subject, body })
        });
        return { ok: true, message: data?.message || 'Email uji coba berhasil dikirim.' };
      }

      return {
        ok: false,
        message: 'Pengiriman email uji coba tidak tersedia di mode lokal browser. Gunakan mode Google Apps Script webhook.'
      };
    } catch (error) {
      if (isAuthError(error)) {
        handleAuthFailure();
        return { ok: false, message: 'Sesi admin sudah berakhir. Silakan masuk kembali.' };
      }
      return {
        ok: false,
        message: error instanceof Error ? error.message : 'Gagal mengirim email uji coba.'
      };
    }
  };

  // Capacity calculations combine sanitized public rows with the full admin
  // rows (full rows win because they contain the same ids).
  const capacityBookings = useMemo(() => {
    const map = new Map<string, Booking>();
    publicBookings.forEach(b => map.set(b.id, b));
    bookings.forEach(b => map.set(b.id, b));
    return Array.from(map.values());
  }, [bookings, publicBookings]);

  const pendingCount = bookings.filter(b => b.status === 'pending').length;
  const whatsappNumber = toWhatsAppNumber(config.contactPhone);
  const isAuthenticated = !!session;

  return {
    // view & UI state
    activeView,
    handleNavigate,
    isGuidelinesOpen,
    setIsGuidelinesOpen,
    isLocationOpen,
    setIsLocationOpen,
    // data
    config,
    bookings,
    capacityBookings,
    publicAvailability,
    session,
    dataMode,
    syncError,
    setSyncError,
    lastSyncedAt,
    adminDataReady,
    publicDataReady,
    isAuthenticated,
    pendingCount,
    whatsappNumber,
    // actions
    handleAdminLogin,
    handleAdminLogout,
    handleSetWebhookUrl,
    handleUpdateConfig,
    handleUpdateBookingStatus,
    handleUpdateBookingSchedule,
    handleSubmitBooking,
    handleAdminCreateBooking,
    handleSendTestEmail,
    refreshAdmin
  };
}
