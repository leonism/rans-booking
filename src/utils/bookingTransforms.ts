import {
  DEFAULT_CONFIG,
  normalizeApprovalWorkflow,
  normalizeAutomationSettings,
  normalizeCalendarEventSettings,
  normalizeNotificationSettings,
  normalizeOperatingDays,
  normalizeOperatingHoursByDay,
  normalizeOperationPolicies,
  normalizePublicContent,
  normalizeRecurringBlockedDates,
  normalizeSecuritySettings,
  normalizeTimeSlotBlockers,
  normalizeVisitPurposes,
  normalizeVisitorFormPolicy,
  resolveInitialBookingStatus
} from '@/src/data/mockDatabase';
import type { Booking, BookingStatus, NewBookingInput, SystemConfig } from '@/src/types/booking';
import { normalizeDateFormat, normalizeTimeFormat, normalizeTimezone } from '@/src/utils/date';
import { normalizeDateSpecificTimeSlotBlockers } from '@/src/data/dateSpecificTimeSlotBlockers';

export function isBunaRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase().replace(/\/+$/, '');
  return path === '/buna' || path.startsWith('/buna/');
}

export function normalizeBookingCodePrefix(value: unknown): string {
  const raw = String(value ?? '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  return raw || DEFAULT_CONFIG.bookingCodePrefix;
}

export function normalizeConfirmationCodePrefix(value: unknown): string {
  const raw = String(value ?? '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  return raw || DEFAULT_CONFIG.confirmationCodePrefix || 'KNF';
}

export function normalizeCapacityThresholds(value: unknown): { moderateAt: number; nearlyFullAt: number; fullAt: number } {
  const defaults = DEFAULT_CONFIG.capacityThresholds ?? { moderateAt: 60, nearlyFullAt: 80, fullAt: 100 };
  const raw = value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
  const clamp = (n: unknown, fallback: number) => {
    const num = Math.floor(Number(n));
    if (!Number.isFinite(num)) return fallback;
    return Math.min(100, Math.max(1, num));
  };
  let moderateAt = clamp(raw.moderateAt, defaults.moderateAt);
  let nearlyFullAt = clamp(raw.nearlyFullAt, defaults.nearlyFullAt);
  let fullAt = clamp(raw.fullAt, defaults.fullAt);
  if (moderateAt >= nearlyFullAt) moderateAt = Math.max(1, nearlyFullAt - 1);
  if (nearlyFullAt >= fullAt) nearlyFullAt = Math.max(moderateAt + 1, fullAt - 1);
  if (moderateAt >= nearlyFullAt) moderateAt = Math.max(1, nearlyFullAt - 1);
  return { moderateAt, nearlyFullAt, fullAt };
}

export const normalizeConfig = (raw: unknown): SystemConfig => {
  const safe = (raw && typeof raw === 'object' ? raw : {}) as Record<string, any>;
  const rawTpl = safe.emailTemplates && typeof safe.emailTemplates === 'object' ? safe.emailTemplates : {};
  const defTpl = DEFAULT_CONFIG.emailTemplates!;
  const timeSlotBlockers = normalizeTimeSlotBlockers(
    safe.timeSlotBlockers,
    safe.breakStartTime ?? DEFAULT_CONFIG.breakStartTime,
    safe.breakEndTime ?? DEFAULT_CONFIG.breakEndTime
  );
  const primaryBlocker = timeSlotBlockers[0];
  const dateSpecificTimeSlotBlockers = normalizeDateSpecificTimeSlotBlockers(safe.dateSpecificTimeSlotBlockers);
  const maxBookingAdvanceDays = (() => {
    const rawValue = Number(safe.maxBookingAdvanceDays ?? DEFAULT_CONFIG.maxBookingAdvanceDays ?? 90);
    if (!Number.isFinite(rawValue)) return DEFAULT_CONFIG.maxBookingAdvanceDays ?? 90;
    return Math.min(365, Math.max(1, Math.floor(rawValue)));
  })();
  const notificationSettings = normalizeNotificationSettings(safe.notificationSettings, safe);
  return {
    ...DEFAULT_CONFIG,
    ...safe,
    bookingCodePrefix: normalizeBookingCodePrefix(safe.bookingCodePrefix),
    confirmationCodePrefix: normalizeConfirmationCodePrefix(safe.confirmationCodePrefix),
    operatingHoursStart: safe.operatingHoursStart || DEFAULT_CONFIG.operatingHoursStart,
    operatingHoursEnd: safe.operatingHoursEnd || DEFAULT_CONFIG.operatingHoursEnd,
    dateFormat: normalizeDateFormat(safe.dateFormat),
    timeFormat: normalizeTimeFormat(safe.timeFormat),
    timezone: normalizeTimezone(safe.timezone),
    breakStartTime: primaryBlocker?.startTime || safe.breakStartTime || DEFAULT_CONFIG.breakStartTime,
    breakEndTime: primaryBlocker?.endTime || safe.breakEndTime || DEFAULT_CONFIG.breakEndTime,
    timeSlotBlockers,
    dateSpecificTimeSlotBlockers,
    operatingDays: Array.isArray(safe.operatingDays)
      ? normalizeOperatingDays(safe.operatingDays)
      : DEFAULT_CONFIG.operatingDays,
    operatingHoursByDay: normalizeOperatingHoursByDay(safe.operatingHoursByDay),
    approvalMode: safe.approvalMode === 'auto_confirm' ? 'auto_confirm' : 'manual',
    completionMode: safe.completionMode === 'manual' ? 'manual' : 'automatic',
    allowPendingScheduleEdit:
      safe.allowPendingScheduleEdit === true || safe.allowPendingScheduleEdit === 'true',
    allowApprovedScheduleEdit:
      safe.allowApprovedScheduleEdit === true || safe.allowApprovedScheduleEdit === 'true',
    blockedDates: Array.isArray(safe.blockedDates) ? safe.blockedDates : DEFAULT_CONFIG.blockedDates,
    recurringBlockedDates: normalizeRecurringBlockedDates(safe.recurringBlockedDates),
    visitPurposes: normalizeVisitPurposes(safe.visitPurposes),
    visitorFormPolicy: normalizeVisitorFormPolicy(safe.visitorFormPolicy),
    approvalWorkflow: normalizeApprovalWorkflow(safe.approvalWorkflow),
    notificationSettings,
    emailNotificationVisitor: notificationSettings.visitorEnabled !== false,
    emailNotificationAdmin: notificationSettings.adminEnabled !== false,
    calendarSettings: normalizeCalendarEventSettings(safe.calendarSettings, safe),
    publicContent: normalizePublicContent(safe.publicContent),
    automationSettings: normalizeAutomationSettings(safe.automationSettings, safe),
    securitySettings: normalizeSecuritySettings(safe.securitySettings),
    operationPolicies: normalizeOperationPolicies(safe.operationPolicies),
    maxBookingAdvanceDays,
    capacityThresholds: normalizeCapacityThresholds(safe.capacityThresholds),
    googleSheetWebhookUrl: typeof safe.googleSheetWebhookUrl === 'string'
      ? safe.googleSheetWebhookUrl
      : DEFAULT_CONFIG.googleSheetWebhookUrl,
    googleOAuthClientId: typeof safe.googleOAuthClientId === 'string'
      ? safe.googleOAuthClientId.trim()
      : String(DEFAULT_CONFIG.googleOAuthClientId || ''),
    emailTemplates: {
      pendingRegistration: { ...defTpl.pendingRegistration, ...(rawTpl.pendingRegistration || {}) },
      approvalNotification: { ...defTpl.approvalNotification, ...(rawTpl.approvalNotification || {}) },
      scheduleChange: { ...defTpl.scheduleChange, ...(rawTpl.scheduleChange || {}) },
      cancellation: { ...defTpl.cancellation, ...(rawTpl.cancellation || {}) },
      rejectionNotification: { ...defTpl.rejectionNotification, ...(rawTpl.rejectionNotification || {}) },
      visitReminder: { ...defTpl.visitReminder, ...(rawTpl.visitReminder || {}) },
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

export interface MergeRemoteConfigOptions {
  /**
   * The payload is a full snapshot from an authenticated admin endpoint
   * (`get_admin_data` / `/api/config`). It must win even when the browser holds
   * a local `updatedAt` that is newer than the server's, because older builds
   * stamped a local timestamp when only the webhook URL changed.
   */
  authoritative?: boolean;
}

function configVersion(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value !== 'string' || !value.trim()) return null;
  const time = Date.parse(value);
  return Number.isFinite(time) ? time : null;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function hasTemplates(value: unknown): boolean {
  return isObject(value) && Object.keys(value).length > 0;
}

function mergeEmailTemplates(
  previous: SystemConfig['emailTemplates'],
  remote: unknown
): SystemConfig['emailTemplates'] {
  const defTpl = DEFAULT_CONFIG.emailTemplates!;
  const prevTpl = (previous || {}) as Record<string, any>;
  const remoteTpl = isObject(remote) ? (remote as Record<string, any>) : {};
  const keys = Object.keys(defTpl) as Array<keyof NonNullable<SystemConfig['emailTemplates']>>;
  const merged: any = {};

  for (const key of keys) {
    const base = (defTpl as any)[key] || {};
    const prev = isObject(prevTpl[key]) ? prevTpl[key] : base;
    const rem = isObject(remoteTpl[key]) ? remoteTpl[key] : null;
    // Prefer remote per-key when provided; otherwise preserve previous, not defaults.
    merged[key] = { ...base, ...(prev || {}), ...(rem || {}) };
  }

  return merged;
}

/**
 * Merges a config payload coming from the server into the local config.
 *
 * `updatedAt` identifies the stored Settings row, not "when this payload was
 * made". Both the sanitized public GET and the admin `get_admin_data` report the
 * same value, so an *equal* version must still be applied: the public payload
 * omits `emailTemplates` and the deployment keys, while the admin payload
 * contains them. Only a strictly older payload is skipped (out-of-order
 * responses from a background refresh).
 */
export function mergeRemoteConfig(
  previous: SystemConfig,
  remote: any,
  options: MergeRemoteConfigOptions = {}
): SystemConfig {
  if (!remote || typeof remote !== 'object') return previous;

  const remoteTime = configVersion(remote.updatedAt);
  const previousTime = configVersion(previous.updatedAt);
  if (
    !options.authoritative &&
    remoteTime !== null &&
    previousTime !== null &&
    remoteTime < previousTime
  ) {
    return previous;
  }

  const merged = normalizeConfig({ ...previous, ...remote });

  // Deep-merge templates per key so a server payload that omits a specific
  // template key (e.g. older deployment/schema) cannot wipe or reset it.
  // Public payloads omit emailTemplates entirely; in that case keep previous.
  merged.emailTemplates = !hasTemplates(remote.emailTemplates)
    ? mergeEmailTemplates(previous.emailTemplates, previous.emailTemplates)
    : mergeEmailTemplates(previous.emailTemplates, remote.emailTemplates);

  // Visit purposes may be omitted by older/public payloads; preserve previous
  // when remote does not include them, otherwise use normalized remote value.
  if (!Array.isArray(remote.visitPurposes)) {
    merged.visitPurposes = normalizeVisitPurposes(previous.visitPurposes);
  }

  // Time slot blockers may be omitted by older payloads; preserve previous
  // (or derive from legacy break fields when present) instead of resetting.
  if (!Array.isArray(remote.timeSlotBlockers)) {
    const blockers = normalizeTimeSlotBlockers(
      previous.timeSlotBlockers,
      previous.breakStartTime,
      previous.breakEndTime
    );
    merged.timeSlotBlockers = blockers;
    const primary = blockers[0];
    if (primary) {
      merged.breakStartTime = primary.startTime;
      merged.breakEndTime = primary.endTime;
    }
  }

  // Per-day hours / recurring closures may be omitted by older/public payloads; preserve previous.
  if (!isObject(remote.operatingHoursByDay)) {
    merged.operatingHoursByDay = normalizeOperatingHoursByDay(previous.operatingHoursByDay);
  }
  if (!Array.isArray(remote.recurringBlockedDates)) {
    merged.recurringBlockedDates = normalizeRecurringBlockedDates(previous.recurringBlockedDates);
  }
  if (!isObject(remote.visitorFormPolicy)) {
    merged.visitorFormPolicy = normalizeVisitorFormPolicy(previous.visitorFormPolicy);
  }
  if (!isObject(remote.approvalWorkflow)) {
    merged.approvalWorkflow = normalizeApprovalWorkflow(previous.approvalWorkflow);
  } else {
    const prevWf = normalizeApprovalWorkflow(previous.approvalWorkflow);
    const remoteWf = remote.approvalWorkflow as Record<string, unknown>;
    const hasAdminOnlyKeys =
      remoteWf.autoApproveConditions !== undefined ||
      remoteWf.requireDeclineReason !== undefined ||
      remoteWf.requireCancelReason !== undefined ||
      remoteWf.allowCancelApproved !== undefined ||
      remoteWf.pendingSlaNotifyHours !== undefined;
    if (!hasAdminOnlyKeys) {
      // Public payload may expose only public self-service flags.
      merged.approvalWorkflow = normalizeApprovalWorkflow({
        ...prevWf,
        publicSelfServiceEnabled: remoteWf.publicSelfServiceEnabled,
        publicCancelEnabled: remoteWf.publicCancelEnabled,
        publicRescheduleEnabled: remoteWf.publicRescheduleEnabled
      });
    }
  }
  if (!isObject(remote.notificationSettings)) {
    merged.notificationSettings = normalizeNotificationSettings(previous.notificationSettings, previous);
  }
  if (!isObject(remote.calendarSettings)) {
    merged.calendarSettings = normalizeCalendarEventSettings(previous.calendarSettings, previous);
  } else if (remote.calendarSettings.calendarId === undefined) {
    // Public payloads omit calendarId; preserve the admin-configured target calendar.
    merged.calendarSettings = {
      ...(merged.calendarSettings ?? normalizeCalendarEventSettings(previous.calendarSettings, previous)),
      calendarId: String(previous.calendarSettings?.calendarId ?? '').trim()
    };
  }
  if (!isObject(remote.publicContent)) {
    merged.publicContent = normalizePublicContent(previous.publicContent);
  }
  if (!isObject(remote.automationSettings)) {
    merged.automationSettings = normalizeAutomationSettings(previous.automationSettings, previous);
  }
  if (!isObject(remote.securitySettings)) {
    merged.securitySettings = normalizeSecuritySettings(previous.securitySettings);
  }

  // Operation policies may be omitted by older/public payloads; preserve previous.
  if (!isObject(remote.operationPolicies)) {
    merged.operationPolicies = normalizeOperationPolicies(previous.operationPolicies);
  }
  if (!isObject(remote.capacityThresholds)) {
    merged.capacityThresholds = normalizeCapacityThresholds(previous.capacityThresholds);
  }

  // The public payload strips these, so never let a public refresh wipe them.
  if (!merged.googleSheetWebhookUrl) {
    merged.googleSheetWebhookUrl = previous.googleSheetWebhookUrl;
  }
  if (!merged.googleSheetId) {
    merged.googleSheetId = previous.googleSheetId;
  }
  if (!merged.googleOAuthClientId) {
    merged.googleOAuthClientId = (previous as any).googleOAuthClientId || '';
  }
  return merged;
}

export function buildLocalBooking(data: NewBookingInput, config: SystemConfig): Booking {
  const now = new Date();
  const monthPrefix = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;
  const randomSuffix = Math.floor(100 + Math.random() * 900);
  const codePrefix = normalizeBookingCodePrefix(config.bookingCodePrefix);
  const securitySettings = normalizeSecuritySettings((config as any).securitySettings);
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
    confirmationCode: `${normalizeConfirmationCodePrefix(config.confirmationCodePrefix)}-${Math.floor(10000 + Math.random() * 90000)}`,
    consentVersion
  };
}
