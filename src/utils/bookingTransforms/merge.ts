import {
  DEFAULT_CONFIG,
  normalizeApprovalWorkflow,
  normalizeAutomationSettings,
  normalizeCalendarEventSettings,
  normalizeNotificationSettings,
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
import { normalizeCapacityThresholds, normalizeConfig } from '@/src/utils/bookingTransforms/config';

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
  // If remote omits isPublished on an item, preserve previous isPublished so
  // unpublished purposes are not accidentally re-published by older payloads.
  if (!Array.isArray(remote.visitPurposes)) {
    merged.visitPurposes = normalizeVisitPurposes(previous.visitPurposes);
  } else {
    const prevById = new Map(normalizeVisitPurposes(previous.visitPurposes).map((p) => [p.id, p]));
    merged.visitPurposes = normalizeVisitPurposes(remote.visitPurposes).map((p, idx) => {
      const raw = remote.visitPurposes[idx];
      const rawHasPublished = raw && typeof raw === 'object' && Object.prototype.hasOwnProperty.call(raw, 'isPublished');
      if (rawHasPublished) return p;
      const prev = prevById.get(p.id);
      if (prev && prev.isPublished === false) return { ...p, isPublished: false };
      return p;
    });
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
  if (!Array.isArray(remote.specialEventDays)) {
    merged.specialEventDays = normalizeSpecialEventDays(previous.specialEventDays);
  } else {
    const prevById = new Map(normalizeSpecialEventDays(previous.specialEventDays).map((e) => [e.id, e]));
    merged.specialEventDays = normalizeSpecialEventDays(remote.specialEventDays).map((e, idx) => {
      const raw = remote.specialEventDays[idx];
      const rawHasPublished = raw && typeof raw === 'object' && Object.prototype.hasOwnProperty.call(raw, 'isPublished');
      if (rawHasPublished) return e;
      const prev = prevById.get(e.id);
      if (prev && prev.isPublished === false) return { ...e, isPublished: false };
      return e;
    });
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
  } else {
    // Public payloads expose only consentVersion; preserve admin-only fields when omitted.
    const prevSec = normalizeSecuritySettings(previous.securitySettings);
    const remoteSec = remote.securitySettings as Record<string, unknown>;
    merged.securitySettings = normalizeSecuritySettings({
      sessionTimeoutHours: Object.prototype.hasOwnProperty.call(remoteSec, 'sessionTimeoutHours') ? remoteSec.sessionTimeoutHours : prevSec.sessionTimeoutHours,
      consentVersion: Object.prototype.hasOwnProperty.call(remoteSec, 'consentVersion') ? remoteSec.consentVersion : prevSec.consentVersion,
      auditRetentionDays: Object.prototype.hasOwnProperty.call(remoteSec, 'auditRetentionDays') ? remoteSec.auditRetentionDays : prevSec.auditRetentionDays
    });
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

