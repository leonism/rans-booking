import type { ActivityLogEntry, AdminRole, Booking, SystemConfig } from '@/src/types/booking.js';
import { DEFAULT_CONFIG } from '@/src/data/mockDatabase.js';

/**
 * In-memory state for local/self-hosted mode. Google Sheets is the durable
 * store; this module is the single owner of the mutable server state.
 */
let systemConfig: SystemConfig = { ...DEFAULT_CONFIG, blockedDates: [] };
export const bookings: Booking[] = [];
export interface ServerSession {
  expiresAt: number;
  role: AdminRole;
  /** New RBAC sessions carry a user id and the permissions resolved at login. */
  type?: 'legacy' | 'user';
  userId?: string;
  roleId?: string;
  permissions?: string[];
  email?: string;
  displayName?: string;
  username?: string;
  ip?: string;
  userAgent?: string;
}
export const sessions = new Map<string, ServerSession>();
export const loginAttempts = new Map<string, { count: number; resetAt: number }>();

/**
 * This Express server is the "self-hosted / local" data mode. The production
 * deployment uses the static frontend + Google Apps Script webhook instead.
 *
 * Set a strong ADMIN_KEY explicitly only when temporarily enabling the
 * development-only legacy bridge. There is no built-in credential.
 */
export const ADMIN_KEY = String(process.env.ADMIN_KEY || '').trim();
/** Optional read-only key. When unset, only the owner key can log in. */
export const ADMIN_VIEWER_KEY = String(process.env.ADMIN_VIEWER_KEY || '').trim();
export const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

/** Session lifetime honors `securitySettings.sessionTimeoutHours` for new logins. */
export function getSessionTtlMs(): number {
  const hours = Number(getSystemConfig()?.securitySettings?.sessionTimeoutHours);
  if (Number.isFinite(hours) && hours > 0) {
    return Math.min(168, Math.max(1, Math.floor(hours))) * 60 * 60 * 1000;
  }
  return SESSION_TTL_MS;
}

export function getSystemConfig(): SystemConfig {
  return systemConfig;
}

export function setSystemConfig(next: SystemConfig): void {
  systemConfig = next;
}

export function normalizeBookingCodePrefix(value: unknown): string {
  const raw = String(value ?? '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  return raw || DEFAULT_CONFIG.bookingCodePrefix || 'RANS';
}

export function normalizeConfirmationCodePrefix(value: unknown): string {
  const raw = String(value ?? '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  return raw || DEFAULT_CONFIG.confirmationCodePrefix || 'KNF';
}

export type AuditLog = ActivityLogEntry;

export const activityLogs: AuditLog[] = [];

export function addLog(
  action: string,
  actor: string,
  details: string,
  bookingId?: string,
  status?: string,
  meta?: Partial<ActivityLogEntry>
) {
  activityLogs.unshift({
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    action,
    actor,
    status: status || '',
    details,
    bookingId,
    ...(meta || {})
  });
  if (activityLogs.length > 500) activityLogs.length = 500;
  pruneActivityLogs();
}

/** Drops audit rows older than the configured retention window (0 = keep). */
export function pruneActivityLogs() {
  const days = Math.max(0, Number(getSystemConfig()?.securitySettings?.auditRetentionDays) || 0);
  if (days <= 0) return 0;
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  let removed = 0;
  for (let i = activityLogs.length - 1; i >= 0; i--) {
    const ts = new Date(activityLogs[i].timestamp).getTime();
    if (Number.isFinite(ts) && ts < cutoff) {
      activityLogs.splice(i, 1);
      removed++;
    }
  }
  return removed;
}

export interface ActivityLogFilters {
  limit?: number;
  offset?: number;
  action?: string;
  actor?: string;
  search?: string;
  from?: string;
  to?: string;
  outcome?: string;
  targetType?: string;
}

function localDay(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value || '').slice(0, 10);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function queryActivityLogs(filters: ActivityLogFilters = {}) {
  const limit = Math.min(200, Math.max(1, Math.floor(Number(filters.limit) || 100)));
  const offset = Math.max(0, Math.floor(Number(filters.offset) || 0));
  const action = String(filters.action || '').trim().toUpperCase();
  const actor = String(filters.actor || '').trim().toLowerCase();
  const search = String(filters.search || '').trim().toLowerCase();
  const from = String(filters.from || '').trim();
  const to = String(filters.to || '').trim();
  const outcome = String(filters.outcome || '').trim().toLowerCase();
  const targetType = String(filters.targetType || '').trim().toLowerCase();

  const filtered = activityLogs.filter((log) => {
    const day = localDay(log.timestamp);
    if (action && log.action.toUpperCase() !== action) return false;
    if (actor && log.actor.toLowerCase().indexOf(actor) === -1) return false;
    if (outcome && String(log.outcome || '').toLowerCase() !== outcome) return false;
    if (targetType && String(log.targetType || '').toLowerCase() !== targetType) return false;
    if (from && day && day < from) return false;
    if (to && day && day > to) return false;
    if (search) {
      const haystack = `${log.action} ${log.actor} ${log.status || ''} ${log.details} ${log.bookingId || ''} ${
        log.actorEmail || ''
      } ${log.actorDisplayName || ''} ${log.actorUsername || ''} ${log.actorRole || ''} ${log.targetType || ''} ${
        log.targetId || ''
      } ${log.previousValue || ''} ${log.newValue || ''} ${log.outcome || ''}`.toLowerCase();
      if (haystack.indexOf(search) === -1) return false;
    }
    return true;
  });

  return { logs: filtered.slice(offset, offset + limit), total: filtered.length };
}

export function sanitizeBooking(b: Booking) {
  // No booking id: the public feed must not enumerate identifiers used by the
  // self-service portal (id + confirmation code). The UI only needs occupancy
  // data, so an anonymous opaque shape is enough.
  return {
    visitDate: b.visitDate,
    timeSlotStart: b.timeSlotStart,
    timeSlotEnd: b.timeSlotEnd,
    visitorCount: b.visitorCount,
    status: b.status
  };
}
