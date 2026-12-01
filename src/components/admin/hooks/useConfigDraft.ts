import { useEffect, useRef, useState } from 'react';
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
import { normalizeBookingCodePrefix, normalizeCapacityThresholds, normalizeConfirmationCodePrefix } from '@/src/utils/bookingTransforms';

/** Ensures email templates, arrays, and display formats are valid before the config reaches the form. */
export function normalizeConfigDraft(config: SystemConfig): SystemConfig {
  const defTpl = DEFAULT_CONFIG.emailTemplates!;
  const rawTpl = config.emailTemplates && typeof config.emailTemplates === 'object'
    ? config.emailTemplates
    : ({} as SystemConfig['emailTemplates']);

  const timeSlotBlockers = normalizeTimeSlotBlockers(
    config.timeSlotBlockers,
    config.breakStartTime ?? DEFAULT_CONFIG.breakStartTime,
    config.breakEndTime ?? DEFAULT_CONFIG.breakEndTime
  );
  const primaryBlocker = timeSlotBlockers[0];
  const maxBookingAdvanceDaysRaw = Number((config as any).maxBookingAdvanceDays ?? DEFAULT_CONFIG.maxBookingAdvanceDays ?? 90);
  const maxBookingAdvanceDays = Number.isFinite(maxBookingAdvanceDaysRaw)
    ? Math.min(365, Math.max(1, Math.floor(maxBookingAdvanceDaysRaw)))
    : (Number(DEFAULT_CONFIG.maxBookingAdvanceDays) || 90);
  return {
    ...DEFAULT_CONFIG,
    ...config,
    bookingCodePrefix: normalizeBookingCodePrefix((config as any).bookingCodePrefix),
    confirmationCodePrefix: normalizeConfirmationCodePrefix((config as any).confirmationCodePrefix),
    dateFormat: normalizeDateFormat(config.dateFormat),
    timeFormat: normalizeTimeFormat(config.timeFormat),
    timezone: normalizeTimezone((config as any).timezone),
    operatingDays: normalizeOperatingDays(config.operatingDays),
    operatingHoursByDay: normalizeOperatingHoursByDay(config.operatingHoursByDay),
    approvalMode: config.approvalMode === 'auto_confirm' ? 'auto_confirm' : 'manual',
    completionMode: config.completionMode === 'manual' ? 'manual' : 'automatic',
    allowPendingScheduleEdit: config.allowPendingScheduleEdit === true,
    allowApprovedScheduleEdit: config.allowApprovedScheduleEdit === true,
    maxBookingAdvanceDays,
    capacityThresholds: normalizeCapacityThresholds((config as any).capacityThresholds),
    blockedDates: Array.isArray(config.blockedDates) ? config.blockedDates : DEFAULT_CONFIG.blockedDates,
    recurringBlockedDatesEnabled: (config as any).recurringBlockedDatesEnabled !== false,
    recurringBlockedDates: normalizeRecurringBlockedDates(config.recurringBlockedDates),
    specialEventDaysEnabled: (config as any).specialEventDaysEnabled !== false,
    breakStartTime: primaryBlocker?.startTime || config.breakStartTime || DEFAULT_CONFIG.breakStartTime,
    breakEndTime: primaryBlocker?.endTime || config.breakEndTime || DEFAULT_CONFIG.breakEndTime,
    timeSlotBlockersEnabled: (config as any).timeSlotBlockersEnabled !== false,
    timeSlotBlockers,
    blockedDatesEnabled: (config as any).blockedDatesEnabled !== false,
    dateSpecificTimeSlotBlockers: normalizeDateSpecificTimeSlotBlockers((config as any).dateSpecificTimeSlotBlockers),
    visitPurposes: normalizeVisitPurposes(config.visitPurposes),
    visitorFormPolicy: normalizeVisitorFormPolicy(config.visitorFormPolicy),
    approvalWorkflow: normalizeApprovalWorkflow(config.approvalWorkflow),
    notificationSettings: normalizeNotificationSettings(config.notificationSettings, config),
    calendarSettings: normalizeCalendarEventSettings(config.calendarSettings, config),
    publicContent: normalizePublicContent(config.publicContent),
    automationSettings: normalizeAutomationSettings(config.automationSettings, config),
    securitySettings: normalizeSecuritySettings(config.securitySettings),
    operationPolicies: normalizeOperationPolicies(config.operationPolicies),
    emailTemplates: {
      pendingRegistration: { ...defTpl.pendingRegistration, ...(rawTpl?.pendingRegistration || {}) },
      approvalNotification: { ...defTpl.approvalNotification, ...(rawTpl?.approvalNotification || {}) },
      scheduleChange: { ...defTpl.scheduleChange, ...(rawTpl?.scheduleChange || {}) },
      cancellation: { ...defTpl.cancellation, ...(rawTpl?.cancellation || {}) },
      rejectionNotification: { ...defTpl.rejectionNotification, ...(rawTpl?.rejectionNotification || {}) },
      visitReminder: { ...defTpl.visitReminder, ...(rawTpl?.visitReminder || {}) },
      thankYouNote: { ...defTpl.thankYouNote, ...(rawTpl?.thankYouNote || {}) }
    }
  };
}

/**
 * Keeps a local, editable copy of the server/app config shared by Config,
 * Emails, and Sheets tabs.
 *
 * Important: background refreshes update `config` frequently. Only reset the
 * draft when it has no unsaved edits relative to the last synced config, so
 * in-progress edits (including email template HTML) are not wiped.
 */
export function useConfigDraft(config: SystemConfig) {
  const [localConfig, setLocalConfig] = useState<SystemConfig>(() => normalizeConfigDraft(config));
  const lastSyncedRef = useRef<string>(JSON.stringify(normalizeConfigDraft(config)));

  useEffect(() => {
    const incoming = normalizeConfigDraft(config);
    const incomingSerialized = JSON.stringify(incoming);
    setLocalConfig(current => {
      const currentSerialized = JSON.stringify(normalizeConfigDraft(current));
      // Draft is clean relative to the previously synced config -> adopt latest.
      if (currentSerialized === lastSyncedRef.current) {
        lastSyncedRef.current = incomingSerialized;
        return incoming;
      }
      // Draft has unsaved edits: keep them, but advance baseline if the app
      // config caught up (e.g. after a successful save updated canonical state).
      if (currentSerialized === incomingSerialized) {
        lastSyncedRef.current = incomingSerialized;
      }
      return current;
    });
  }, [config]);

  return { localConfig, setLocalConfig };
}
