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
  normalizeSpecialEventDays,
  normalizeTimeSlotBlockers,
  normalizeVisitPurposes,
  normalizeVisitorFormPolicy
} from '@/src/data/mockDatabase';
import type { SystemConfig } from '@/src/types/booking';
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
    timeSlotBlockersEnabled: safe.timeSlotBlockersEnabled !== false && safe.timeSlotBlockersEnabled !== 'false',
    timeSlotBlockers,
    blockedDatesEnabled: safe.blockedDatesEnabled !== false && safe.blockedDatesEnabled !== 'false',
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
    recurringBlockedDatesEnabled: safe.recurringBlockedDatesEnabled !== false && safe.recurringBlockedDatesEnabled !== 'false',
    recurringBlockedDates: normalizeRecurringBlockedDates(safe.recurringBlockedDates),
    specialEventDaysEnabled: safe.specialEventDaysEnabled !== false && safe.specialEventDaysEnabled !== 'false',
    specialEventDays: normalizeSpecialEventDays(safe.specialEventDays),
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

