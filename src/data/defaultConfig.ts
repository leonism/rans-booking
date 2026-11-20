import type { OperationPolicies, SystemConfig } from '../types/booking';
import { DEFAULT_DATE_FORMAT, DEFAULT_TIME_FORMAT } from '../utils/date';
import { DEFAULT_EMAIL_TEMPLATES } from './emailTemplates';
import { DEFAULT_OPERATING_HOURS_BY_DAY } from './operatingHours';
import { DEFAULT_OPERATION_POLICIES } from './operationPolicies';
import { DEFAULT_RECURRING_BLOCKED_DATES } from './recurringBlockedDates';
import { DEFAULT_TIME_SLOT_BLOCKERS } from './timeSlotBlockers';
import { DEFAULT_VISIT_PURPOSES } from './visitPurposes';

/**
 * Single default source for the whole app. It is used by the client, by
 * `server.ts`, and injected into the generated Apps Script, so defaults cannot
 * drift between deployments.
 */
export const DEFAULT_CONFIG: SystemConfig = {
  organizationName: 'Rumah Anak Surga',
  bookingCodePrefix: 'RANS',
  location: 'Jl. Gangin RT.4/RW.4, Bangetayu Wetan, Kec. Genuk, Kota Semarang, Jawa Tengah, Indonesia 50115',
  contactPhone: '0812-2605-7151',
  contactEmail: 'optikalbahari@gmail.com',
  slotIntervalMinutes: 60, // 60 minutes
  dateFormat: DEFAULT_DATE_FORMAT,
  timeFormat: DEFAULT_TIME_FORMAT,
  operatingHoursStart: '09:00',
  operatingHoursEnd: '19:30',
  breakStartTime: '11:00',
  breakEndTime: '13:00',
  timeSlotBlockers: DEFAULT_TIME_SLOT_BLOCKERS.map((b) => ({ ...b })),
  operatingDays: [0, 1, 2, 3, 4, 5, 6], // Sunday, Tuesday to Saturday (Monday closed for deep clean)
  operatingHoursByDay: { ...DEFAULT_OPERATING_HOURS_BY_DAY },
  approvalMode: 'manual', // 'manual' | 'auto_confirm'
  /** Approved bookings auto-complete after the slot ends + thankYouDelayHours. */
  completionMode: 'automatic',
  allowPendingScheduleEdit: false,
  maxVisitorsPerSlot: 10,
  maxVisitorsPerDay: 25,
  leadTimeHours: 12,
  /** How far in advance visitors can pick a date in the public wizard. */
  maxBookingAdvanceDays: 90,
  // Deployment pointer is per installation. It must stay empty by default so a
  // fresh browser never sends admin credentials or config saves to a stranger's
  // Apps Script deployment. The admin sets it in Google Sheets settings.
  googleSheetWebhookUrl: '',
  googleSheetId: '',
  emailNotificationAdmin: true,
  emailNotificationVisitor: true,
  reminderLeadHours: 24,
  thankYouDelayHours: 4,
  blockedDates: [],
  recurringBlockedDates: DEFAULT_RECURRING_BLOCKED_DATES.map((r) => ({ ...r })),
  visitPurposes: DEFAULT_VISIT_PURPOSES.map((p) => ({ ...p })),
  operationPolicies: JSON.parse(JSON.stringify(DEFAULT_OPERATION_POLICIES)) as OperationPolicies,
  emailTemplates: DEFAULT_EMAIL_TEMPLATES
};
