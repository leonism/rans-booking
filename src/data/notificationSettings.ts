import type { AdminNotificationEvents, NotificationSettings, SystemConfig, VisitorNotificationEvents } from '@/src/types/booking';

const DEFAULT_VISITOR_EVENTS: VisitorNotificationEvents = {
  pendingRegistration: true,
  approval: true,
  scheduleChange: true,
  cancellation: true,
  rejection: true,
  reminder: true,
  thankYou: true
};

const DEFAULT_ADMIN_EVENTS: AdminNotificationEvents = {
  newBooking: true,
  pendingSla: true,
  dailyDigest: false
};

export function getDefaultNotificationSettings(config?: Partial<SystemConfig>): NotificationSettings {
  return {
    visitorEnabled: config?.emailNotificationVisitor !== false,
    adminEnabled: config?.emailNotificationAdmin !== false,
    visitorEvents: { ...DEFAULT_VISITOR_EVENTS },
    adminEvents: { ...DEFAULT_ADMIN_EVENTS },
    adminRecipients: []
  };
}

function normalizeEmailList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of value) {
    const email = String(item ?? '').trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || seen.has(email)) continue;
    seen.add(email);
    out.push(email);
  }
  return out.slice(0, 20);
}

function normalizeVisitorEvents(value: unknown, fallback: VisitorNotificationEvents): VisitorNotificationEvents {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return { ...fallback };
  const raw = value as any;
  const bool = (v: unknown, fb: boolean) => (v === undefined ? fb : v === true || v === 'true');
  return {
    pendingRegistration: bool(raw.pendingRegistration, fallback.pendingRegistration),
    approval: bool(raw.approval, fallback.approval),
    scheduleChange: bool(raw.scheduleChange, fallback.scheduleChange),
    cancellation: bool(raw.cancellation, fallback.cancellation),
    rejection: bool(raw.rejection, fallback.rejection),
    reminder: bool(raw.reminder, fallback.reminder),
    thankYou: bool(raw.thankYou, fallback.thankYou)
  };
}

function normalizeAdminEvents(value: unknown, fallback: AdminNotificationEvents): AdminNotificationEvents {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return { ...fallback };
  const raw = value as any;
  const bool = (v: unknown, fb: boolean) => (v === undefined ? fb : v === true || v === 'true');
  return {
    newBooking: bool(raw.newBooking, fallback.newBooking),
    pendingSla: bool(raw.pendingSla, fallback.pendingSla),
    dailyDigest: bool(raw.dailyDigest, fallback.dailyDigest)
  };
}

export function normalizeNotificationSettings(value: unknown, config?: Partial<SystemConfig>): NotificationSettings {
  const defaults = getDefaultNotificationSettings(config);
  if (!value || typeof value !== 'object' || Array.isArray(value)) return defaults;
  const raw = value as any;
  return {
    visitorEnabled:
      raw.visitorEnabled === undefined
        ? (config?.emailNotificationVisitor ?? defaults.visitorEnabled)
        : raw.visitorEnabled === true || raw.visitorEnabled === 'true',
    adminEnabled:
      raw.adminEnabled === undefined
        ? (config?.emailNotificationAdmin ?? defaults.adminEnabled)
        : raw.adminEnabled === true || raw.adminEnabled === 'true',
    visitorEvents: normalizeVisitorEvents(raw.visitorEvents, defaults.visitorEvents),
    adminEvents: normalizeAdminEvents(raw.adminEvents, defaults.adminEvents),
    adminRecipients: normalizeEmailList(raw.adminRecipients)
  };
}

export function isVisitorEventEnabled(config: SystemConfig, event: keyof VisitorNotificationEvents): boolean {
  const ns = normalizeNotificationSettings(config.notificationSettings, config);
  if (!ns.visitorEnabled) return false;
  return ns.visitorEvents[event] !== false;
}

export function isAdminEventEnabled(config: SystemConfig, event: keyof AdminNotificationEvents): boolean {
  const ns = normalizeNotificationSettings(config.notificationSettings, config);
  if (!ns.adminEnabled) return false;
  return ns.adminEvents[event] !== false;
}

export function getAdminRecipientEmails(config: SystemConfig): string[] {
  const ns = normalizeNotificationSettings(config.notificationSettings, config);
  const out: string[] = [];
  const seen = new Set<string>();
  const primary = String(config.contactEmail || '').trim().toLowerCase();
  if (primary && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(primary)) {
    out.push(primary);
    seen.add(primary);
  }
  for (const email of ns.adminRecipients) {
    if (!seen.has(email)) {
      seen.add(email);
      out.push(email);
    }
  }
  return out;
}
