import type { AutomationSettings, BookingStatus, SystemConfig } from '@/src/types/booking';

const DEFAULT_THANK_YOU_DISABLED: BookingStatus[] = ['declined', 'cancelled', 'no_show'];

export function getDefaultAutomationSettings(config?: Partial<SystemConfig>): AutomationSettings {
  const legacyThankYou = Math.max(0, Number(config?.thankYouDelayHours ?? 4) || 0);
  return {
    autoCompleteGraceHours: legacyThankYou,
    reminderEnabled: (config?.reminderLeadHours ?? 24) > 0,
    thankYouEnabled: true,
    thankYouDisabledStatuses: [...DEFAULT_THANK_YOU_DISABLED]
  };
}

function normalizeStatusList(value: unknown): BookingStatus[] {
  if (!Array.isArray(value)) return [...DEFAULT_THANK_YOU_DISABLED];
  const allowed: BookingStatus[] = ['pending', 'approved', 'declined', 'completed', 'cancelled', 'no_show'];
  const out: BookingStatus[] = [];
  const seen = new Set<string>();
  for (const item of value) {
    const s = String(item ?? '').trim() as BookingStatus;
    if (allowed.includes(s) && !seen.has(s)) {
      seen.add(s);
      out.push(s);
    }
  }
  return out;
}

export function normalizeAutomationSettings(value: unknown, config?: Partial<SystemConfig>): AutomationSettings {
  const defaults = getDefaultAutomationSettings(config);
  if (!value || typeof value !== 'object' || Array.isArray(value)) return defaults;
  const raw = value as any;
  const grace = Number(raw.autoCompleteGraceHours);
  const legacyThankYou = Math.max(0, Number(config?.thankYouDelayHours ?? defaults.autoCompleteGraceHours) || 0);
  return {
    autoCompleteGraceHours:
      raw.autoCompleteGraceHours === undefined || !Number.isFinite(grace)
        ? legacyThankYou
        : Math.min(720, Math.max(0, Math.round(grace * 4) / 4)),
    reminderEnabled: raw.reminderEnabled === undefined ? defaults.reminderEnabled : raw.reminderEnabled === true || raw.reminderEnabled === 'true',
    thankYouEnabled: raw.thankYouEnabled === undefined ? defaults.thankYouEnabled : raw.thankYouEnabled === true || raw.thankYouEnabled === 'true',
    thankYouDisabledStatuses: raw.thankYouDisabledStatuses === undefined ? defaults.thankYouDisabledStatuses : normalizeStatusList(raw.thankYouDisabledStatuses)
  };
}

export function shouldSendThankYou(config: SystemConfig, status: BookingStatus): boolean {
  const s = normalizeAutomationSettings(config.automationSettings, config);
  if (!s.thankYouEnabled) return false;
  return !s.thankYouDisabledStatuses.includes(status);
}
