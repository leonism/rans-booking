import { useEffect, useState } from 'react';
import { DEFAULT_CONFIG, normalizeOperatingDays } from '../../../data/mockDatabase';
import type { SystemConfig } from '../../../types/booking';
import { normalizeDateFormat, normalizeTimeFormat } from '../../../utils/date';

/** Ensures email templates, arrays, and display formats are valid before the config reaches the form. */
export function normalizeConfigDraft(config: SystemConfig): SystemConfig {
  const defTpl = DEFAULT_CONFIG.emailTemplates!;
  const rawTpl = (config as any)?.emailTemplates && typeof (config as any).emailTemplates === 'object'
    ? (config as any).emailTemplates
    : {};

  return {
    ...DEFAULT_CONFIG,
    ...config,
    dateFormat: normalizeDateFormat(config.dateFormat),
    timeFormat: normalizeTimeFormat(config.timeFormat),
    operatingDays: normalizeOperatingDays(config.operatingDays),
    blockedDates: Array.isArray(config.blockedDates) ? config.blockedDates : DEFAULT_CONFIG.blockedDates,
    emailTemplates: {
      pendingRegistration: { ...defTpl.pendingRegistration, ...(rawTpl.pendingRegistration || {}) },
      approvalNotification: { ...defTpl.approvalNotification, ...(rawTpl.approvalNotification || {}) },
      rejectionNotification: { ...defTpl.rejectionNotification, ...(rawTpl.rejectionNotification || {}) },
      thankYouNote: { ...defTpl.thankYouNote, ...(rawTpl.thankYouNote || {}) }
    }
  };
}

/**
 * Keeps a local, editable copy of the server config.
 *
 * The draft is shared by the Config, Emails, and Sheets tabs so unsaved edits
 * stay in sync and saving from any tab saves the whole draft.
 */
export function useConfigDraft(config: SystemConfig) {
  const [localConfig, setLocalConfig] = useState<SystemConfig>(() => normalizeConfigDraft(config));

  useEffect(() => {
    setLocalConfig(normalizeConfigDraft(config));
  }, [config]);

  return { localConfig, setLocalConfig };
}
