import { DEFAULT_CONFIG } from '@/src/data/mockDatabase';
import type { AdminSession, Booking, DataMode, SystemConfig } from '@/src/types/booking';
import { STORAGE_KEYS } from '@/src/utils/appConstants';
import { normalizeBooking, normalizeConfig } from '@/src/utils/bookingTransforms';

const ENV_WEBHOOK_URL = String(import.meta.env.VITE_WEBHOOK_URL || '').trim();
const LOCAL_DATA_MODE_KEY = 'rans-data-mode';

export function readStoredConfig(): SystemConfig {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.config);
    if (saved) {
      const config = normalizeConfig(JSON.parse(saved));
      if (!config.googleSheetWebhookUrl && ENV_WEBHOOK_URL) {
        return { ...config, googleSheetWebhookUrl: ENV_WEBHOOK_URL };
      }
      return config;
    }
  } catch {
    // ignore malformed local data
  }
  if (ENV_WEBHOOK_URL) {
    return normalizeConfig({ ...DEFAULT_CONFIG, googleSheetWebhookUrl: ENV_WEBHOOK_URL });
  }
  return DEFAULT_CONFIG;
}

function parseStoredSession(raw: string): AdminSession | null {
  try {
    const parsed = JSON.parse(raw);
    // Only the browser-local demo identity is eligible for tab-scoped storage.
    // Remote API/webhook credentials must never survive in Web Storage.
    if (parsed && parsed.mode === 'local' && parsed.demo === true && parsed.token === 'local') {
      const user =
        parsed.user && typeof parsed.user === 'object' && typeof parsed.user.roleId === 'string'
          ? {
              id: String(parsed.user.id || ''),
              email: String(parsed.user.email || ''),
              displayName: String(parsed.user.displayName || ''),
              username: parsed.user.username ? String(parsed.user.username) : undefined,
              roleId: String(parsed.user.roleId || ''),
              roleName: String(parsed.user.roleName || ''),
              status: (parsed.user.status === 'suspended' ? 'suspended' : 'active') as 'active' | 'suspended',
              permissions: Array.isArray(parsed.user.permissions)
                ? parsed.user.permissions.map((p: unknown) => String(p))
                : [],
              avatarUrl: parsed.user.avatarUrl ? String(parsed.user.avatarUrl) : undefined,
              preferences: parsed.user.preferences && typeof parsed.user.preferences === 'object'
                ? parsed.user.preferences
                : undefined,
            }
          : undefined;
      return {
        token: parsed.token,
        mode: parsed.mode as DataMode,
        role: parsed.role === 'viewer' ? 'viewer' : 'owner',
        user,
        expiresInSeconds: Number(parsed.expiresInSeconds) || undefined,
        demo: parsed.demo === true
      };
    }
  } catch {
    // ignore
  }
  return null;
}

export function readStoredSession(): AdminSession | null {
  // Remove remote bearer credentials written by older releases to localStorage.
  try { localStorage.removeItem(STORAGE_KEYS.session); } catch { /* ignore */ }
  try {
    const raw = sessionStorage.getItem(STORAGE_KEYS.session);
    if (!raw) return null;
    const session = parseStoredSession(raw);
    if (session?.mode === 'local' && session.demo === true) return session;
    sessionStorage.removeItem(STORAGE_KEYS.session);
  } catch {
    // ignore malformed or unavailable session storage
  }
  return null;
}

export function readStoredBookings(): Booking[] {
  try {
    if (localStorage.getItem(LOCAL_DATA_MODE_KEY) !== 'local') return [];
    const saved = localStorage.getItem(STORAGE_KEYS.bookings);
    const parsed = saved ? JSON.parse(saved) : null;
    if (Array.isArray(parsed)) return parsed.map(item => normalizeBooking(item));
  } catch {
    // ignore
  }
  return [];
}

/** Cached avatar for a user id, mirrored locally so a partial server payload never blanks it. */
export function readCachedAvatar(userId: string | undefined): string {
  if (!userId) return '';
  try {
    return localStorage.getItem(`${STORAGE_KEYS.avatar}:${userId}`) || '';
  } catch {
    return '';
  }
}

export function persistCachedAvatar(userId: string | undefined, avatarUrl: string | undefined): void {
  if (!userId) return;
  try {
    const key = `${STORAGE_KEYS.avatar}:${userId}`;
    if (avatarUrl) localStorage.setItem(key, avatarUrl);
    else localStorage.removeItem(key);
  } catch {
    // ignore unavailable storage or quota errors
  }
}

export function persistSession(session: AdminSession | null) {
  try {
    // Remote sessions stay in application memory. Express uses an HttpOnly
    // same-origin cookie; Apps Script credentials are sent only from memory.
    localStorage.removeItem(STORAGE_KEYS.session);
    if (session?.mode === 'local' && session.demo === true) {
      sessionStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
    } else {
      sessionStorage.removeItem(STORAGE_KEYS.session);
    }
  } catch {
    // ignore unavailable browser storage
  }
}

export function persistDataMode(mode: DataMode | null) {
  if (!mode) return;
  try {
    localStorage.setItem(LOCAL_DATA_MODE_KEY, mode);
    if (mode !== 'local') localStorage.removeItem(STORAGE_KEYS.bookings);
  } catch {
    // ignore unavailable browser storage
  }
}

export function persistConfig(config: SystemConfig) {
  try {
    localStorage.setItem(STORAGE_KEYS.config, JSON.stringify(config));
  } catch {
    // ignore
  }
}

export function persistBookings(bookings: Booking[]) {
  try {
    if (localStorage.getItem(LOCAL_DATA_MODE_KEY) !== 'local') {
      localStorage.removeItem(STORAGE_KEYS.bookings);
      return;
    }
    localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(bookings));
  } catch {
    // ignore
  }
}

export function loadInitialState() {
  const config = readStoredConfig();
  const session = readStoredSession();
  return {
    config,
    session,
    bookings: session?.mode === 'local' ? readStoredBookings() : []
  };
}
