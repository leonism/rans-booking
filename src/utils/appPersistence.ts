import { DEFAULT_CONFIG } from '@/src/data/mockDatabase';
import type { AdminSession, Booking, DataMode, SystemConfig } from '@/src/types/booking';
import { STORAGE_KEYS } from '@/src/utils/appConstants';
import { normalizeBooking, normalizeConfig } from '@/src/utils/bookingTransforms';

const ENV_WEBHOOK_URL = String(import.meta.env.VITE_WEBHOOK_URL || '').trim();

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
    if (parsed && typeof parsed.token === 'string' && parsed.mode) {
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
    const raw = localStorage.getItem(STORAGE_KEYS.session);
    if (raw) {
      const session = parseStoredSession(raw);
      if (session) return session;
    }
  } catch {
    // ignore
  }
  // Migrate legacy tab-scoped session so existing logged-in tabs/upgrades don't force logout.
  try {
    const legacyRaw = sessionStorage.getItem(STORAGE_KEYS.session);
    if (!legacyRaw) return null;
    const legacySession = parseStoredSession(legacyRaw);
    if (!legacySession) return null;
    localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(legacySession));
    sessionStorage.removeItem(STORAGE_KEYS.session);
    return legacySession;
  } catch {
    // ignore
  }
  return null;
}

export function readStoredBookings(): Booking[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.bookings);
    const parsed = saved ? JSON.parse(saved) : null;
    if (Array.isArray(parsed)) return parsed.map(item => normalizeBooking(item));
  } catch {
    // ignore
  }
  return [];
}

export function persistSession(session: AdminSession | null) {
  try {
    if (session) {
      localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
    } else {
      localStorage.removeItem(STORAGE_KEYS.session);
    }
    // Clean up legacy tab-scoped storage.
    sessionStorage.removeItem(STORAGE_KEYS.session);
  } catch {
    // ignore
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
    localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(bookings));
  } catch {
    // ignore
  }
}

export function loadInitialState() {
  const config = readStoredConfig();
  const session = readStoredSession();
  const canKeepLocalBookings = !!session || !config.googleSheetWebhookUrl;
  return {
    config,
    session,
    bookings: canKeepLocalBookings ? readStoredBookings() : []
  };
}
