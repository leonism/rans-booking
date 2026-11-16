import { DEFAULT_CONFIG, normalizeOperatingDays } from '../data/mockDatabase';
import type { Booking, BookingStatus, NewBookingInput, SystemConfig } from '../types/booking';
import { normalizeDateFormat, normalizeTimeFormat } from './date';

export function isBunaRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase().replace(/\/+$/, '');
  return path === '/buna' || path.startsWith('/buna/');
}

export function normalizeBookingCodePrefix(value: unknown): string {
  const raw = String(value ?? '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  return raw || DEFAULT_CONFIG.bookingCodePrefix;
}

export const normalizeConfig = (raw: any): SystemConfig => {
  const safe = raw && typeof raw === 'object' ? raw : {};
  const rawTpl = safe.emailTemplates && typeof safe.emailTemplates === 'object' ? safe.emailTemplates : {};
  const defTpl = DEFAULT_CONFIG.emailTemplates!;
  return {
    ...DEFAULT_CONFIG,
    ...safe,
    bookingCodePrefix: normalizeBookingCodePrefix(safe.bookingCodePrefix),
    operatingHoursStart: safe.operatingHoursStart || DEFAULT_CONFIG.operatingHoursStart,
    operatingHoursEnd: safe.operatingHoursEnd || DEFAULT_CONFIG.operatingHoursEnd,
    dateFormat: normalizeDateFormat(safe.dateFormat),
    timeFormat: normalizeTimeFormat(safe.timeFormat),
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
      rejectionNotification: { ...defTpl.rejectionNotification, ...(rawTpl.rejectionNotification || {}) },
      thankYouNote: { ...defTpl.thankYouNote, ...(rawTpl.thankYouNote || {}) }
    }
  };
};

/** Extracts HH:mm from Google Sheets time values, including legacy Date strings. */
export function normalizeTimeValue(value: unknown): string {
  const text = String(value ?? '').trim();
  const match = text.match(/(\d{1,2}):(\d{2})/);
  if (!match) return text;
  return `${match[1].padStart(2, '0')}:${match[2]}`;
}

export const normalizeBooking = (raw: any, existing?: Partial<Booking>): Booking => {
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
export function mergeRemoteConfig(previous: SystemConfig, remote: any): SystemConfig {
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

export function buildLocalBooking(data: NewBookingInput, config: SystemConfig): Booking {
  const now = new Date();
  const monthPrefix = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;
  const randomSuffix = Math.floor(100 + Math.random() * 900);
  const codePrefix = normalizeBookingCodePrefix(config.bookingCodePrefix);
  return {
    id: `${codePrefix}-${monthPrefix}-${randomSuffix}-${String(Date.now()).slice(-3)}`,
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
