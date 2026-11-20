import type { Booking, SystemConfig } from '../src/types/booking.js';
import { DEFAULT_CONFIG } from '../src/data/mockDatabase.js';

/**
 * In-memory state for local/self-hosted mode. Google Sheets is the durable
 * store; this module is the single owner of the mutable server state.
 */
let systemConfig: SystemConfig = { ...DEFAULT_CONFIG, blockedDates: [] };
export const bookings: Booking[] = [];
export const sessions = new Map<string, number>();
export const loginAttempts = new Map<string, { count: number; resetAt: number }>();

/**
 * This Express server is the "self-hosted / local" data mode. The production
 * deployment uses the static frontend + Google Apps Script webhook instead.
 *
 * Set ADMIN_KEY in the environment when self-hosting. The default only exists
 * so `npm run dev` works out of the box on a developer machine.
 */
export const ADMIN_KEY = process.env.ADMIN_KEY || 'rans2026';
export const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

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

export interface AuditLog {
  id: string;
  timestamp: string;
  action: string;
  bookingId?: string;
  actor: string;
  details: string;
}

export const activityLogs: AuditLog[] = [];

export function addLog(action: string, actor: string, details: string, bookingId?: string) {
  activityLogs.unshift({
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    action,
    actor,
    details,
    bookingId
  });
  if (activityLogs.length > 500) activityLogs.length = 500;
}

export function sanitizeBooking(b: Booking) {
  return {
    id: b.id,
    visitDate: b.visitDate,
    timeSlotStart: b.timeSlotStart,
    timeSlotEnd: b.timeSlotEnd,
    visitorCount: b.visitorCount,
    status: b.status
  };
}
