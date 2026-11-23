import type { CalendarEventSettings, SystemConfig } from '@/src/types/booking';

export const DEFAULT_CALENDAR_EVENT_SETTINGS: CalendarEventSettings = {
  enabled: true,
  titleTemplate: 'Kunjungan {{orgName}}: {{visitorName}} ({{visitorCount}} org)',
  descriptionTemplate:
    'RAnS Booking ID: {{bookingId}}\n' +
    'Tujuan: {{purpose}}\n' +
    'Catatan/Donasi: {{donationNotes}}\n' +
    'Catatan Admin: {{adminNotes}}',
  location: '',
  reminderMinutes: 0,
  /** Empty = use Apps Script account default calendar (GAS webhook mode only). */
  calendarId: ''
};

export function normalizeCalendarEventSettings(value: unknown, config?: Partial<SystemConfig>): CalendarEventSettings {
  const defaults: CalendarEventSettings = {
    ...DEFAULT_CALENDAR_EVENT_SETTINGS,
    location: String(config?.location || '')
  };
  if (!value || typeof value !== 'object' || Array.isArray(value)) return defaults;
  const raw = value as any;
  const reminder = Number(raw.reminderMinutes);
  return {
    enabled: raw.enabled === undefined ? defaults.enabled : raw.enabled === true || raw.enabled === 'true',
    titleTemplate: String(raw.titleTemplate ?? defaults.titleTemplate).trim() || defaults.titleTemplate,
    descriptionTemplate: String(raw.descriptionTemplate ?? defaults.descriptionTemplate).trim() || defaults.descriptionTemplate,
    location: String(raw.location ?? defaults.location).trim(),
    reminderMinutes: Number.isFinite(reminder) ? Math.min(10080, Math.max(0, Math.floor(reminder))) : defaults.reminderMinutes,
    calendarId: String(raw.calendarId ?? defaults.calendarId ?? '').trim()
  };
}
