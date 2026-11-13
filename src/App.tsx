import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { BookingWizard } from './components/wizard/BookingWizard';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { GuidelinesModal } from './components/GuidelinesModal';
import { LocationModal } from './components/LocationModal';
import {
  AdminLoginResult,
  AdminSession,
  Booking,
  BookingStatus,
  DataMode,
  NewBookingInput,
  SubmitBookingResult,
  SystemConfig
} from './types/booking';
import { DEFAULT_CONFIG, normalizeOperatingDays } from './data/mockDatabase';
import { normalizeDateFormat, toWhatsAppNumber } from './utils/date';
import { Heart, MapPin, Phone, HelpCircle } from 'lucide-react';

const STORAGE_KEYS = {
  config: 'rans_system_config',
  bookings: 'rans_bookings_db',
  session: 'rans_admin_session'
};

/** Only used in offline/local mode, where the data never leaves this browser. */
const LOCAL_ADMIN_KEY = 'rans2026';

class ApiError extends Error {
  code?: string;
  status?: number;

  constructor(message: string, code?: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

function isAuthError(error: unknown): boolean {
  return error instanceof ApiError && (error.code === 'AUTH_REQUIRED' || error.status === 401);
}

async function fetchJson(
  url: string,
  init?: RequestInit,
  timeoutMs: number = 12000
): Promise<any> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { ...init, signal: controller.signal });
    const text = await response.text();
    let data: any;
    try {
      data = JSON.parse(text);
    } catch {
      throw new ApiError(
        'Respons server tidak valid (bukan JSON). Periksa URL deployment Apps Script dan pastikan versi terbaru sudah dideploy.',
        'INVALID_RESPONSE',
        response.status
      );
    }

    if (!response.ok) {
      throw new ApiError(
        data?.error || `Permintaan gagal (HTTP ${response.status}).`,
        data?.code,
        response.status
      );
    }
    return data;
  } finally {
    clearTimeout(timeout);
  }
}

async function callWebhook(url: string, payload: unknown, timeoutMs: number = 25000): Promise<any> {
  if (!url) throw new ApiError('URL webhook Google Apps Script belum dikonfigurasi.', 'CONFIG');
  const data = await fetchJson(
    url,
    {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      redirect: 'follow',
      body: JSON.stringify(payload)
    },
    timeoutMs
  );
  if (!data || data.success !== true) {
    throw new ApiError(data?.error || 'Webhook menolak permintaan.', data?.code);
  }
  return data;
}

function authHeader(token: string): Record<string, string> {
  return { Authorization: `Bearer ${token}` };
}

function isBunaRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase().replace(/\/+$/, '');
  return path === '/buna' || path.startsWith('/buna/');
}

function readStoredConfig(): SystemConfig {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.config);
    if (saved) return normalizeConfig(JSON.parse(saved));
  } catch {
    // ignore malformed local data
  }
  return DEFAULT_CONFIG;
}

function readStoredSession(): AdminSession | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEYS.session);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.token === 'string' && parsed.mode) {
      return { token: parsed.token, mode: parsed.mode as DataMode };
    }
  } catch {
    // ignore
  }
  return null;
}

function readStoredBookings(): Booking[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.bookings);
    const parsed = saved ? JSON.parse(saved) : null;
    if (Array.isArray(parsed)) return parsed.map(item => normalizeBooking(item));
  } catch {
    // ignore
  }
  return [];
}

function persistSession(session: AdminSession | null) {
  try {
    if (session) sessionStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
    else sessionStorage.removeItem(STORAGE_KEYS.session);
  } catch {
    // ignore
  }
}

function persistConfig(config: SystemConfig) {
  try {
    localStorage.setItem(STORAGE_KEYS.config, JSON.stringify(config));
  } catch {
    // ignore
  }
}

function persistBookings(bookings: Booking[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(bookings));
  } catch {
    // ignore
  }
}

const normalizeConfig = (raw: any): SystemConfig => {
  const safe = raw && typeof raw === 'object' ? raw : {};
  const rawTpl = safe.emailTemplates && typeof safe.emailTemplates === 'object' ? safe.emailTemplates : {};
  const defTpl = DEFAULT_CONFIG.emailTemplates!;
  return {
    ...DEFAULT_CONFIG,
    ...safe,
    operatingHoursStart: safe.operatingHoursStart || DEFAULT_CONFIG.operatingHoursStart,
    operatingHoursEnd: safe.operatingHoursEnd || DEFAULT_CONFIG.operatingHoursEnd,
    dateFormat: normalizeDateFormat(safe.dateFormat),
    breakStartTime: safe.breakStartTime || DEFAULT_CONFIG.breakStartTime,
    breakEndTime: safe.breakEndTime || DEFAULT_CONFIG.breakEndTime,
    operatingDays: Array.isArray(safe.operatingDays)
      ? normalizeOperatingDays(safe.operatingDays)
      : DEFAULT_CONFIG.operatingDays,
    blockedDates: Array.isArray(safe.blockedDates) ? safe.blockedDates : DEFAULT_CONFIG.blockedDates,
    googleSheetWebhookUrl: typeof safe.googleSheetWebhookUrl === 'string'
      ? safe.googleSheetWebhookUrl
      : DEFAULT_CONFIG.googleSheetWebhookUrl,
    emailTemplates: {
      pendingRegistration: { ...defTpl.pendingRegistration, ...(rawTpl.pendingRegistration || {}) },
      approvalNotification: { ...defTpl.approvalNotification, ...(rawTpl.approvalNotification || {}) },
      thankYouNote: { ...defTpl.thankYouNote, ...(rawTpl.thankYouNote || {}) }
    }
  };
};

/** Extracts HH:mm from Google Sheets time values, including legacy Date strings. */
function normalizeTimeValue(value: unknown): string {
  const text = String(value ?? '').trim();
  const match = text.match(/(\d{1,2}):(\d{2})/);
  if (!match) return text;
  return `${match[1].padStart(2, '0')}:${match[2]}`;
}

const normalizeBooking = (raw: any, existing?: Partial<Booking>): Booking => {
  const b = raw && typeof raw === 'object' ? raw : {};
  return {
    id: String(b.id || existing?.id || `RANS-LOCAL-${Date.now()}`),
    createdAt: String(b.createdAt || existing?.createdAt || new Date().toISOString()),
    visitorName: String(b.visitorName || existing?.visitorName || 'Pengunjung'),
    email: String(b.email ?? existing?.email ?? ''),
    whatsapp: String(b.whatsapp ?? existing?.whatsapp ?? ''),
    organization: b.organization ?? existing?.organization ?? '',
    visitDate: String(b.visitDate || existing?.visitDate || ''),
    timeSlotStart: normalizeTimeValue(b.timeSlotStart ?? existing?.timeSlotStart),
    timeSlotEnd: normalizeTimeValue(b.timeSlotEnd ?? existing?.timeSlotEnd),
    visitorCount: Number(b.visitorCount) || existing?.visitorCount || 1,
    purpose: (b.purpose || existing?.purpose || 'silaturahmi') as Booking['purpose'],
    donationNotes: String(b.donationNotes ?? existing?.donationNotes ?? ''),
    status: (b.status || existing?.status || 'pending') as BookingStatus,
    adminNotes: String(b.adminNotes ?? existing?.adminNotes ?? ''),
    reminderSent: Boolean(b.reminderSent ?? existing?.reminderSent),
    thankYouSent: Boolean(b.thankYouSent ?? existing?.thankYouSent),
    confirmationCode: String(b.confirmationCode ?? existing?.confirmationCode ?? '')
  };
};

/**
 * Remote config wins only when it carries a newer `updatedAt`. Skipping
 * legacy/default configs prevents the 60s refresh from resetting the admin's
 * unsaved form edits.
 */
function mergeRemoteConfig(previous: SystemConfig, remote: any): SystemConfig {
  if (!remote || typeof remote !== 'object' || !remote.updatedAt) return previous;

  const previousTime = previous.updatedAt ? Date.parse(previous.updatedAt) : 0;
  const remoteTime = Date.parse(remote.updatedAt);
  if (!Number.isFinite(remoteTime)) return previous;
  if (previousTime && remoteTime <= previousTime) return previous;

  const merged = normalizeConfig({ ...previous, ...remote });
  if (!merged.googleSheetWebhookUrl) {
    merged.googleSheetWebhookUrl = previous.googleSheetWebhookUrl;
  }
  return merged;
}

function buildLocalBooking(data: NewBookingInput, config: SystemConfig): Booking {
  const now = new Date();
  const monthPrefix = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;
  const randomSuffix = Math.floor(100 + Math.random() * 900);
  return {
    id: `RANS-${monthPrefix}-${randomSuffix}-${String(Date.now()).slice(-3)}`,
    createdAt: now.toISOString(),
    visitorName: data.visitorName.trim(),
    email: data.email.trim().toLowerCase(),
    whatsapp: data.whatsapp.trim(),
    organization: data.organization?.trim() || undefined,
    visitDate: data.visitDate,
    timeSlotStart: data.timeSlotStart,
    timeSlotEnd: data.timeSlotEnd,
    visitorCount: data.visitorCount,
    purpose: data.purpose,
    donationNotes: data.donationNotes.trim(),
    status: config.approvalMode === 'auto_confirm' ? 'approved' : 'pending',
    adminNotes: '',
    reminderSent: false,
    thankYouSent: false,
    confirmationCode: `KNF-${Math.floor(10000 + Math.random() * 90000)}`
  };
}

function loadInitialState() {
  const config = readStoredConfig();
  const session = readStoredSession();
  const canKeepLocalBookings = !!session || !config.googleSheetWebhookUrl;
  return {
    config,
    session,
    bookings: canKeepLocalBookings ? readStoredBookings() : []
  };
}

export default function App() {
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
  const [session, setSession] = useState<AdminSession | null>(initialState.session);
  const [dataMode, setDataMode] = useState<DataMode | null>(null);
  const [syncError, setSyncError] = useState<string>('');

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

  const refreshAdminData = useCallback(
    async (activeSession: AdminSession): Promise<Booking[] | 'auth-failed' | null> => {
      try {
        if (activeSession.mode === 'webhook') {
          const url = getWebhookUrl();
          const data = await callWebhook(url, {
            action: 'get_admin_data',
            token: activeSession.token
          });
          if (data.config) setConfig(previous => mergeRemoteConfig(previous, data.config));
          const list = Array.isArray(data.bookings)
            ? data.bookings.map((item: any) => normalizeBooking(item))
            : [];
          setBookings(list);
          setPublicBookings([]);
          return list;
        }

        if (activeSession.mode === 'api') {
          const [data, configData] = await Promise.all([
            fetchJson('/api/bookings', { headers: authHeader(activeSession.token) }),
            fetchJson('/api/config')
          ]);
          if (configData?.config) {
            setConfig(previous => mergeRemoteConfig(previous, configData.config));
          }
          const list = Array.isArray(data.bookings)
            ? data.bookings.map((item: any) => normalizeBooking(item))
            : [];
          setBookings(list);
          setPublicBookings([]);
          return list;
        }

        const local = readStoredBookings();
        setBookings(local);
        return local;
      } catch (error) {
        if (isAuthError(error)) return 'auth-failed';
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

      if (url) {
        try {
          const data = await fetchJson(url, { method: 'GET', redirect: 'follow' }, 20000);
          if (data?.success) {
            if (data.config) remoteConfig = data.config;
            if (Array.isArray(data.bookings)) {
              remoteBookings = data.bookings.map((item: any) => normalizeBooking(item));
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
      setDataMode(mode);
      return mode;
    };

    const promise = run().finally(() => {
      if (publicLoadRef.current === promise) publicLoadRef.current = null;
    });
    publicLoadRef.current = promise;
    return promise;
  }, [getWebhookUrl]);

  const clearAdminState = useCallback(() => {
    setSession(null);
    persistSession(null);
    setBookings([]);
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
      refreshAdminData(storedSession).then(result => {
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
        const result = await refreshAdminData(activeSession);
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
        const result = await refreshAdminData(activeSession);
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
    const result = await refreshAdminData(session);
    if (result === 'auth-failed') handleAuthFailure();
  };

  /**
   * Lets an admin set the Apps Script webhook before logging in. Without this
   * a stale deployment URL locks everyone out of the dashboard, because the
   * configuration tab itself requires a working webhook session.
   */
  const handleSetWebhookUrl = (url: string) => {
    const next = normalizeConfig({
      ...configRef.current,
      googleSheetWebhookUrl: url.trim(),
      updatedAt: new Date().toISOString()
    });
    configRef.current = next;
    setConfig(next);
    persistConfig(next);
    setDataMode(null);
    publicLoadRef.current = null;
    setSyncError('');
    void loadPublicData();
  };

  const handleUpdateConfig = async (newConfig: SystemConfig): Promise<boolean> => {
    const previous = configRef.current;
    const stamped: SystemConfig = { ...newConfig, updatedAt: new Date().toISOString() };

    // Local/browser-only mode has no server to call.
    if (!session || session.mode === 'local') {
      setConfig(stamped);
      persistConfig(stamped);
      return true;
    }

    try {
      if (session.mode === 'webhook') {
        const url = previous.googleSheetWebhookUrl || getWebhookUrl();
        if (!url) {
          setSyncError('URL webhook Google Apps Script belum dikonfigurasi.');
          return false;
        }
        const data = await callWebhook(url, {
          action: 'save_config',
          token: session.token,
          config: stamped
        });
        const canonical = data.config
          ? normalizeConfig({ ...stamped, ...data.config })
          : stamped;
        setConfig(canonical);
        persistConfig(canonical);
        setSyncError('');
        return true;
      }

      const data = await fetchJson('/api/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeader(session.token) },
        body: JSON.stringify(stamped)
      });
      const canonical = data.config ? normalizeConfig(data.config) : stamped;
      setConfig(canonical);
      persistConfig(canonical);
      setSyncError('');
      return true;
    } catch (error) {
      if (isAuthError(error)) {
        handleAuthFailure();
      } else {
        const message = error instanceof Error ? error.message : 'Gagal menyimpan konfigurasi.';
        setSyncError(
          /unknown action|action tidak dikenal/i.test(message)
            ? 'Konfigurasi tidak tersimpan karena deployment Apps Script masih versi lama (belum punya aksi save_config). Buka Apps Script > Deploy > Kelola deployment > edit > Versi: Versi baru > Deploy, lalu simpan lagi.'
            : message
        );
      }
      return false;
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

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-rose-100 selection:text-[#C2185B]">
      <Navbar
        activeView={activeView}
        setActiveView={handleNavigate}
        onOpenGuidelines={() => setIsGuidelinesOpen(true)}
        onOpenLocation={() => setIsLocationOpen(true)}
        pendingCount={pendingCount}
      />

      <main className="flex-1">
        {activeView === 'public' ? (
          <div>
            <BookingWizard
              config={config}
              existingBookings={capacityBookings}
              onSubmitBooking={handleSubmitBooking}
              onOpenGuidelines={() => setIsGuidelinesOpen(true)}
            />

            <div className="max-w-4xl mx-auto px-4 sm:px-6 pb-12 mt-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div
                  onClick={() => setIsLocationOpen(true)}
                  className="p-4 bg-white rounded-2xl border border-slate-200 hover:border-slate-300 transition-all cursor-pointer shadow-2xs group"
                >
                  <div className="w-8 h-8 rounded-xl bg-rose-50 text-[#C2185B] flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 mb-1">
                    Lokasi di Genuk, Semarang
                  </h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    {config.location}
                  </p>
                </div>

                <div
                  onClick={() => setIsGuidelinesOpen(true)}
                  className="p-4 bg-white rounded-2xl border border-slate-200 hover:border-slate-300 transition-all cursor-pointer shadow-2xs group"
                >
                  <div className="w-8 h-8 rounded-xl bg-rose-50 text-[#C2185B] flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
                    <HelpCircle className="w-4 h-4" />
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 mb-1">
                    Donasi Susu & Pampers
                  </h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Prioritas kebutuhan popok size S/M, susu formula 0-6 bln, serta perlengkapan mandi balita.
                  </p>
                </div>

                <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs">
                  <div className="w-8 h-8 rounded-xl bg-rose-50 text-[#C2185B] flex items-center justify-center mb-2.5">
                    <Phone className="w-4 h-4" />
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 mb-1">
                    WhatsApp Kunjungan Resmi
                  </h4>
                  {whatsappNumber ? (
                    <a
                      href={`https://wa.me/${whatsappNumber}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] font-mono text-emerald-700 hover:underline block font-semibold"
                    >
                      {config.contactPhone}
                    </a>
                  ) : (
                    <span className="text-[11px] text-slate-400 block">Belum diatur</span>
                  )}
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    Konfirmasi cepat jadwal mendesak
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <AdminDashboard
            config={config}
            bookings={bookings}
            dataMode={dataMode}
            onUpdateConfig={handleUpdateConfig}
            onUpdateBookingStatus={handleUpdateBookingStatus}
            isAuthenticated={isAuthenticated}
            onLogin={handleAdminLogin}
            onLogout={handleAdminLogout}
            onSetWebhookUrl={handleSetWebhookUrl}
            onRefresh={refreshAdmin}
            syncError={syncError}
            onClearSyncError={() => setSyncError('')}
          />
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-500">
          <div className="flex items-center justify-center gap-2 mb-1.5 text-slate-700 font-medium">
            <img
              src="/assets/aistudio/rumahanaksurga_09862866.jpg"
              alt="Logo"
              className="w-5 h-5 object-contain rounded"
            />
            <span>{config.organizationName || 'Yayasan Rumah Anak Surga Semarang (RAnS)'}</span>
          </div>
          <p className="text-[11px] text-slate-400 max-w-md mx-auto">
            Panti asuhan dan tempat tinggal khusus bayi & balita terlantar di Kota Semarang, Jawa Tengah.
          </p>
        </div>
      </footer>

      <GuidelinesModal
        isOpen={isGuidelinesOpen}
        onClose={() => setIsGuidelinesOpen(false)}
      />
      <LocationModal
        isOpen={isLocationOpen}
        onClose={() => setIsLocationOpen(false)}
      />
    </div>
  );
}
