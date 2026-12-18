import { DEFAULT_CONFIG } from '@/src/data/mockDatabase';
import type { AdminSession, Booking, DataMode, SystemConfig } from '@/src/types/booking';
import { STORAGE_KEYS } from '@/src/utils/appConstants';
import { normalizeBooking, normalizeConfig } from '@/src/utils/bookingTransforms';

const ENV_WEBHOOK_URL = String(import.meta.env?.VITE_WEBHOOK_URL || '').trim();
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

/** Fallback lifetime when the login response omits `expiresInSeconds`. */
const FALLBACK_SESSION_HOURS = 12;

/** Existing absolute expiry for a stored webhook token, so refreshes never extend it. */
function readStoredWebhookExpiry(token: string): number | null {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEYS.session) || 'null');
    const expiresAt = Number(parsed?.expiresAt);
    if (!parsed || parsed.mode !== 'webhook' || parsed.token !== token) return null;
    if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) return null;
    return expiresAt;
  } catch {
    return null;
  }
}

function parseStoredSession(raw: string): AdminSession | null {
  try {
    const parsed = JSON.parse(raw);
    // The browser-local demo identity is tab-scoped; Apps Script webhook
    // sessions are device-scoped in localStorage with an expiry (it is the
    // only credential carrier available: GAS cannot set a cookie).
    if (parsed && parsed.mode === 'webhook' && typeof parsed.token === 'string' && parsed.token) {
      const expiresAt = Number(parsed.expiresAt);
      if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) return null;
      return {
        token: parsed.token,
        mode: 'webhook',
        role: parsed.role === 'viewer' ? 'viewer' : 'owner',
        user: parsed.user && typeof parsed.user === 'object' ? parsed.user : undefined,
        expiresInSeconds: Math.max(1, Math.floor((expiresAt - Date.now()) / 1000))
      };
    }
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
  try {
    const localRaw = localStorage.getItem(STORAGE_KEYS.session);
    if (localRaw) {
      const session = parseStoredSession(localRaw);
      if (session?.mode === 'webhook') return session;
      // Truly legacy or expired record: drop it so it cannot be replayed.
      localStorage.removeItem(STORAGE_KEYS.session);
    }
  } catch {
    // ignore malformed or unavailable local storage
  }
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
    // Read the existing expiry before clearing; a refresh must never extend a
    // session, so the original absolute deadline wins.
    const existingExpiry = session?.mode === 'webhook' && session.token
      ? readStoredWebhookExpiry(session.token)
      : null;
    localStorage.removeItem(STORAGE_KEYS.session);
    sessionStorage.removeItem(STORAGE_KEYS.session);
    if (!session) return;

    if (session.mode === 'local' && session.demo === true) {
      sessionStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
      return;
    }

    // Apps Script webhook has no cookie channel, so the token is the only way
    // to survive a reload.
    if (session.mode === 'webhook' && session.token) {
      const ttlMs =
        Number.isFinite(session.expiresInSeconds) && Number(session.expiresInSeconds) > 0
          ? Number(session.expiresInSeconds) * 1000
          : FALLBACK_SESSION_HOURS * 60 * 60 * 1000;
      localStorage.setItem(
        STORAGE_KEYS.session,
        JSON.stringify({
          token: session.token,
          mode: 'webhook',
          role: session.role === 'viewer' ? 'viewer' : 'owner',
          user: session.user,
          expiresAt: existingExpiry ?? Date.now() + ttlMs
        })
      );
    }
    // Express `api` sessions ride on the HttpOnly cookie; store nothing.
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
