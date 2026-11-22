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
  normalizeTimeSlotBlockers,
  normalizeVisitPurposes,
  normalizeVisitorFormPolicy
} from '../../../data/mockDatabase';
import type { SystemConfig } from '../../../types/booking';
import { normalizeDateFormat, normalizeTimeFormat } from '../../../utils/date';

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
  return {
    ...DEFAULT_CONFIG,
    ...config,
    dateFormat: normalizeDateFormat(config.dateFormat),
    timeFormat: normalizeTimeFormat(config.timeFormat),
    operatingDays: normalizeOperatingDays(config.operatingDays),
    operatingHoursByDay: normalizeOperatingHoursByDay(config.operatingHoursByDay),
    approvalMode: config.approvalMode === 'auto_confirm' ? 'auto_confirm' : 'manual',
    completionMode: config.completionMode === 'manual' ? 'manual' : 'automatic',
    allowPendingScheduleEdit: config.allowPendingScheduleEdit === true,
    allowApprovedScheduleEdit: config.allowApprovedScheduleEdit === true,
    blockedDates: Array.isArray(config.blockedDates) ? config.blockedDates : DEFAULT_CONFIG.blockedDates,
    recurringBlockedDates: normalizeRecurringBlockedDates(config.recurringBlockedDates),
    breakStartTime: primaryBlocker?.startTime || config.breakStartTime || DEFAULT_CONFIG.breakStartTime,
    breakEndTime: primaryBlocker?.endTime || config.breakEndTime || DEFAULT_CONFIG.breakEndTime,
    timeSlotBlockers,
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
