import { DEFAULT_CONFIG, normalizeSecuritySettings, resolveInitialBookingStatus } from '@/src/data/mockDatabase';
import type { Booking, BookingStatus, NewBookingInput, SystemConfig } from '@/src/types/booking';
import { normalizeBookingCodePrefix, normalizeConfirmationCodePrefix } from '@/src/utils/bookingTransforms/config';

/** Extracts HH:mm from Google Sheets time values, including legacy Date strings. */
export function normalizeTimeValue(value: unknown): string {
  const text = String(value ?? '').trim();
  const match = text.match(/(\d{1,2}):(\d{2})/);
  if (!match) return text;
  return `${match[1].padStart(2, '0')}:${match[2]}`;
}

export const normalizeBooking = (raw: any, existing?: Partial<Booking>): Booking => {
  const b = raw && typeof raw === 'object' ? raw : {};
  const consentVersion = String(b.consentVersion ?? existing?.consentVersion ?? '').trim();
  const calendarEventId = String(b.calendarEventId ?? existing?.calendarEventId ?? '').trim();
  const calendarSyncedAt = String(b.calendarSyncedAt ?? existing?.calendarSyncedAt ?? '').trim();
  const calendarId = String(b.calendarId ?? existing?.calendarId ?? '').trim();
  const actualVisitorCountRaw = b.actualVisitorCount ?? existing?.actualVisitorCount;
  const actualVisitorCount =
    actualVisitorCountRaw === '' || actualVisitorCountRaw === null || actualVisitorCountRaw === undefined
      ? undefined
      : Math.max(0, Math.floor(Number(actualVisitorCountRaw)));
  const attendanceStatusRaw = String(b.attendanceStatus ?? existing?.attendanceStatus ?? '').trim();
  const attendanceStatus =
    attendanceStatusRaw === 'checked_in' || attendanceStatusRaw === 'completed' || attendanceStatusRaw === 'no_show' || attendanceStatusRaw === 'unknown'
      ? (attendanceStatusRaw as Booking['attendanceStatus'])
      : undefined;
  const attendedAt = String(b.attendedAt ?? existing?.attendedAt ?? '').trim();
  const attendanceNotes = String(b.attendanceNotes ?? existing?.attendanceNotes ?? '').trim();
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
    purpose: String(b.purpose || existing?.purpose || 'silaturahmi'),
    donationNotes: String(b.donationNotes ?? existing?.donationNotes ?? ''),
    status: (b.status || existing?.status || 'pending') as BookingStatus,
    adminNotes: String(b.adminNotes ?? existing?.adminNotes ?? ''),
    reminderSent: Boolean(b.reminderSent ?? existing?.reminderSent),
    thankYouSent: Boolean(b.thankYouSent ?? existing?.thankYouSent),
    confirmationCode: String(b.confirmationCode ?? existing?.confirmationCode ?? ''),
    ...(consentVersion ? { consentVersion } : {}),
    ...(calendarEventId ? { calendarEventId } : {}),
    ...(calendarSyncedAt ? { calendarSyncedAt } : {}),
    ...(calendarId ? { calendarId } : {}),
    ...(actualVisitorCount !== undefined && Number.isFinite(actualVisitorCount) ? { actualVisitorCount } : {}),
    ...(attendanceStatus ? { attendanceStatus } : {}),
    ...(attendedAt ? { attendedAt } : {}),
    ...(attendanceNotes ? { attendanceNotes } : {})
  };
};


const LOCAL_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** Browser-side code for local/demo mode; the server always issues its own. */
function generateLocalConfirmationCode(length = 8): string {
  const bytes = new Uint8Array(length);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  }
  let code = '';
  for (let i = 0; i < length; i += 1) code += LOCAL_CODE_ALPHABET[bytes[i] % LOCAL_CODE_ALPHABET.length];
  return code;
}

export function buildLocalBooking(data: NewBookingInput, config: SystemConfig): Booking {
  const now = new Date();
  const monthPrefix = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;
  const randomSuffix = Math.floor(100 + Math.random() * 900);
  const codePrefix = normalizeBookingCodePrefix(config.bookingCodePrefix);  const securitySettings = normalizeSecuritySettings((config as any).securitySettings);
  const consentVersion = String((data as any).consentVersion || securitySettings.consentVersion || 'v1').trim().slice(0, 40) || 'v1';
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
    status: resolveInitialBookingStatus(config, {
      purpose: data.purpose,
      visitorCount: data.visitorCount,
      visitDate: data.visitDate
    }),
    adminNotes: '',
    reminderSent: false,
    thankYouSent: false,
    confirmationCode: `${normalizeConfirmationCodePrefix(config.confirmationCodePrefix)}-${generateLocalConfirmationCode(8)}`,
    consentVersion
  };
}
