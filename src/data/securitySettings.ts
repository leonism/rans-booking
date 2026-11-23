import type { SecuritySettings } from '@/src/types/booking';

export const DEFAULT_SECURITY_SETTINGS: SecuritySettings = {
  sessionTimeoutHours: 6,
  consentVersion: 'v1',
  /** 0 = keep audit logs forever (legacy behavior). */
  auditRetentionDays: 0
};

export function normalizeSecuritySettings(value: unknown): SecuritySettings {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return { ...DEFAULT_SECURITY_SETTINGS };
  const raw = value as any;
  const timeout = Number(raw.sessionTimeoutHours);
  const retention = Number(raw.auditRetentionDays);
  return {
    sessionTimeoutHours:
      raw.sessionTimeoutHours === undefined || !Number.isFinite(timeout)
        ? DEFAULT_SECURITY_SETTINGS.sessionTimeoutHours
        : Math.min(168, Math.max(1, Math.floor(timeout))),
    consentVersion: String(raw.consentVersion ?? DEFAULT_SECURITY_SETTINGS.consentVersion).trim().slice(0, 40) || DEFAULT_SECURITY_SETTINGS.consentVersion,
    auditRetentionDays:
      raw.auditRetentionDays === undefined || !Number.isFinite(retention)
        ? DEFAULT_SECURITY_SETTINGS.auditRetentionDays
        : Math.min(3650, Math.max(0, Math.floor(retention)))
  };
}
