import type { OperationPolicies, SystemConfig } from '@/src/types/booking';
import { DEFAULT_DATE_FORMAT, DEFAULT_TIME_FORMAT, DEFAULT_TIMEZONE } from '@/src/utils/date';
import { DEFAULT_EMAIL_TEMPLATES } from '@/src/data/emailTemplates';
import { DEFAULT_OPERATING_HOURS_BY_DAY } from '@/src/data/operatingHours';
import { DEFAULT_APPROVAL_WORKFLOW } from '@/src/data/approvalWorkflow';
import { getDefaultAutomationSettings } from '@/src/data/automationSettings';
import { DEFAULT_CALENDAR_EVENT_SETTINGS } from '@/src/data/calendarSettings';
import { getDefaultNotificationSettings } from '@/src/data/notificationSettings';
import { DEFAULT_OPERATION_POLICIES } from '@/src/data/operationPolicies';
import { DEFAULT_PUBLIC_CONTENT } from '@/src/data/publicContent';
import { DEFAULT_RECURRING_BLOCKED_DATES } from '@/src/data/recurringBlockedDates';
import { DEFAULT_SECURITY_SETTINGS } from '@/src/data/securitySettings';
import { DEFAULT_TIME_SLOT_BLOCKERS } from '@/src/data/timeSlotBlockers';
import { DEFAULT_DATE_SPECIFIC_TIME_SLOT_BLOCKERS } from '@/src/data/dateSpecificTimeSlotBlockers';
import { DEFAULT_SPECIAL_EVENT_DAYS } from '@/src/data/specialEventDays';
import { DEFAULT_VISITOR_FORM_POLICY } from '@/src/data/visitorFormPolicy';
import { DEFAULT_VISIT_PURPOSES } from '@/src/data/visitPurposes';

/**
 * Single default source for the whole app. It is used by the client, by
 * `server.ts`, and injected into the generated Apps Script, so defaults cannot
 * drift between deployments.
 */
export const DEFAULT_CONFIG: SystemConfig = {
  organizationName: 'Rumah Anak Surga',
  bookingCodePrefix: 'RANS',
  confirmationCodePrefix: 'KNF',
  location: 'Jl. Gangin RT.4/RW.4, Bangetayu Wetan, Kec. Genuk, Kota Semarang, Jawa Tengah, Indonesia 50115',
  contactPhone: '0812-2605-7151',
  contactEmail: 'ransbookingsystem@gmail.com',
  slotIntervalMinutes: 60, // 60 minutes
  dateFormat: DEFAULT_DATE_FORMAT,
  timeFormat: DEFAULT_TIME_FORMAT,
  timezone: DEFAULT_TIMEZONE,
  operatingHoursStart: '09:00',
  operatingHoursEnd: '19:30',
  breakStartTime: '11:00',
  breakEndTime: '13:00',
  timeSlotBlockersEnabled: true,
  timeSlotBlockers: DEFAULT_TIME_SLOT_BLOCKERS.map((b) => ({ ...b })),
  blockedDatesEnabled: true,
  dateSpecificTimeSlotBlockers: DEFAULT_DATE_SPECIFIC_TIME_SLOT_BLOCKERS.map((b) => ({ ...b })),
  operatingDays: [0, 1, 2, 3, 4, 5, 6], // Sunday, Tuesday to Saturday (Monday closed for deep clean)
  operatingHoursByDay: { ...DEFAULT_OPERATING_HOURS_BY_DAY },
  approvalMode: 'manual', // 'manual' | 'auto_confirm'
  /** Approved bookings auto-complete after the slot ends + thankYouDelayHours. */
  completionMode: 'automatic',
  allowPendingScheduleEdit: false,
  allowApprovedScheduleEdit: false,
  maxVisitorsPerSlot: 10,
  maxVisitorsPerDay: 25,
  capacityThresholds: { moderateAt: 60, nearlyFullAt: 80, fullAt: 100 },
  leadTimeHours: 12,
  /** How far in advance visitors can pick a date in the public wizard. */
  maxBookingAdvanceDays: 90,
  // Deployment pointer is per installation. It must stay empty by default so a
  // fresh browser never sends admin credentials or config saves to a stranger's
  // Apps Script deployment. The admin sets it in Google Sheets settings.
  googleSheetWebhookUrl: '',
  googleSheetId: '',
  googleOAuthClientId: '',
  emailNotificationAdmin: true,
  emailNotificationVisitor: true,
  reminderLeadHours: 24,
  thankYouDelayHours: 4,
  blockedDates: [],
  recurringBlockedDatesEnabled: true,
  recurringBlockedDates: DEFAULT_RECURRING_BLOCKED_DATES.map((r) => ({ ...r })),
  specialEventDaysEnabled: true,
  specialEventDays: DEFAULT_SPECIAL_EVENT_DAYS.map((e) => ({ ...e })),
  visitPurposes: DEFAULT_VISIT_PURPOSES.map((p) => ({ ...p })),
  visitorFormPolicy: { ...DEFAULT_VISITOR_FORM_POLICY },
  approvalWorkflow: JSON.parse(JSON.stringify(DEFAULT_APPROVAL_WORKFLOW)),
  notificationSettings: getDefaultNotificationSettings({ emailNotificationVisitor: true, emailNotificationAdmin: true }),
  calendarSettings: { ...DEFAULT_CALENDAR_EVENT_SETTINGS },
  publicContent: { ...DEFAULT_PUBLIC_CONTENT },
  automationSettings: getDefaultAutomationSettings({ thankYouDelayHours: 4, reminderLeadHours: 24 }),
  securitySettings: { ...DEFAULT_SECURITY_SETTINGS },
  operationPolicies: JSON.parse(JSON.stringify(DEFAULT_OPERATION_POLICIES)) as OperationPolicies,
  emailTemplates: DEFAULT_EMAIL_TEMPLATES
};
