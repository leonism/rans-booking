export type BookingPurpose = string;

export interface VisitPurposeOption {
  id: string;
  label: string;
  description?: string;
}

export interface TimeSlotBlocker {
  id: string;
  label: string;
  startTime: string; // HH:mm
  endTime: string; // HH:mm
}

export type BookingStatus =
  | 'pending'
  | 'approved'
  | 'declined'
  | 'completed'
  | 'cancelled';

/**
 * Display-only date patterns. Stored booking dates stay ISO `YYYY-MM-DD`.
 * Tokens: YYYY, MMMM, MMM, MM, DD, D, dddd.
 */
export type DateFormat =
  | 'DD/MM/YYYY'
  | 'DD-MM-YYYY'
  | 'DD.MM.YYYY'
  | 'D MMM YYYY'
  | 'D MMMM YYYY'
  | 'YYYY-MM-DD'
  | 'MMMM D, YYYY'
  | 'dddd, D MMMM YYYY';

/**
 * Display-only clock patterns. Stored times stay `HH:mm` (24-hour).
 * Tokens: HH, mm, h, A (AM/PM).
 */
export type TimeFormat = 'HH:mm' | 'HH.mm' | 'h:mm A';

export interface Booking {
  id: string;
  createdAt: string;
  visitorName: string;
  email: string;
  whatsapp: string;
  organization?: string;
  visitDate: string; // YYYY-MM-DD
  timeSlotStart: string; // HH:mm
  timeSlotEnd: string; // HH:mm
  visitorCount: number;
  purpose: BookingPurpose;
  donationNotes: string;
  status: BookingStatus;
  adminNotes?: string;
  reminderSent: boolean;
  thankYouSent: boolean;
  confirmationCode: string;
}

export interface BlockedDate {
  id: string;
  date: string; // YYYY-MM-DD
  reason: string;
}

export interface DayOperatingHours {
  start: string; // HH:mm
  end: string; // HH:mm
}

/** Per-day operating hours override keyed by weekday "0" (Sun) - "6" (Sat). */
export type OperatingHoursByDay = Partial<Record<string, DayOperatingHours>>;

interface RecurringBlockedDateBase {
  id: string;
  reason: string;
  /** 1-12. Omit or empty = applies every month. */
  months?: number[];
}

export interface RecurringBlockedDayOfMonth extends RecurringBlockedDateBase {
  type: 'day_of_month';
  /** Day of month (1-31). Rules that don't exist in a month are ignored. */
  day: number;
}

export interface RecurringBlockedNthWeekday extends RecurringBlockedDateBase {
  type: 'nth_weekday';
  /** 0 = Sunday ... 6 = Saturday */
  weekday: number;
  /** 1-4/5 for nth occurrence, -1 for last occurrence in the month. */
  nth: 1 | 2 | 3 | 4 | 5 | -1;
}

export type RecurringBlockedDate = RecurringBlockedDayOfMonth | RecurringBlockedNthWeekday;

export interface EmailTemplateItem {
  subject: string;
  body: string;
  description: string;
}

export interface EmailTemplates {
  pendingRegistration: EmailTemplateItem;
  approvalNotification: EmailTemplateItem;
  scheduleChange: EmailTemplateItem;
  rejectionNotification: EmailTemplateItem;
  visitReminder: EmailTemplateItem;
  thankYouNote: EmailTemplateItem;
}

export type BlockedSlotOverrideAllow = 'none' | 'public' | 'admin' | 'both';

export interface BlockedSlotOverridePolicy {
  /** Allow selecting slots that overlap configured time-slot blockers. */
  enabled: boolean;
  /** Who may use the override when enabled. */
  allow: BlockedSlotOverrideAllow;
  /** Keep per-slot capacity enforcement when a blocked-slot override is used. */
  enforceSlotCapacity: boolean;
  /** Keep per-day capacity enforcement when a blocked-slot override is used. */
  enforceDailyCapacity: boolean;
}

export interface AdminOverrideToggle {
  /** Allow authenticated admin (/buna) actions to bypass this constraint. */
  allowAdmin: boolean;
}

export interface OperationPolicies {
  blockedSlotOverride: BlockedSlotOverridePolicy;
  /** B2.1: bypass minimum booking lead time. */
  leadTimeOverride: AdminOverrideToggle;
  /** B2.2: bypass per-slot visitor capacity. */
  slotCapacityOverride: AdminOverrideToggle;
  /** B2.3: bypass per-day visitor capacity. */
  dailyCapacityOverride: AdminOverrideToggle;
}

export interface SystemConfig {
  /**
   * ISO timestamp of the stored Settings row (`SYSTEM_CONFIG`), written by the
   * server on save. Never stamp this locally: it identifies the server config
   * version, not when this browser last changed something.
   */
  updatedAt?: string;
  organizationName: string;
  /** Prefix for generated booking IDs/codes, e.g. RANS -> RANS-202611-123. */
  bookingCodePrefix: string;
  location: string;
  contactPhone: string;
  contactEmail: string;
  slotIntervalMinutes: number; // e.g. 30, 45, 60, 90
  /** Display-only format; never used to store ISO dates. */
  dateFormat: DateFormat;
  /** Display-only format; stored times stay HH:mm. */
  timeFormat: TimeFormat;
  operatingHoursStart: string; // "09:00"
  operatingHoursEnd: string; // "16:30"
  /** Legacy single break window; kept in sync with the first time slot blocker. */
  breakStartTime: string; // "11:30"
  /** Legacy single break window; kept in sync with the first time slot blocker. */
  breakEndTime: string; // "13:00"
  /** Configurable blocked time windows within operating hours (e.g. istirahat balita). */
  timeSlotBlockers?: TimeSlotBlocker[];
  operatingDays: number[]; // 0 = Sun, 1 = Mon, ..., 6 = Sat
  /** Optional per-day operating hours override (weekday "0"-"6"). Falls back to global operating hours. */
  operatingHoursByDay?: OperatingHoursByDay;
  approvalMode: 'manual' | 'auto_confirm';
  /** How approved bookings become completed (and trigger thank-you emails). */
  completionMode: 'manual' | 'automatic';
  /** Allow admins to edit date/time of bookings that are still pending. */
  allowPendingScheduleEdit: boolean;
  maxVisitorsPerSlot: number;
  maxVisitorsPerDay: number;
  leadTimeHours: number;
  /** Maximum number of days in advance visitors can select a visit date (public wizard). */
  maxBookingAdvanceDays: number;
  googleSheetWebhookUrl: string;
  googleSheetId: string;
  emailNotificationAdmin: boolean;
  emailNotificationVisitor: boolean;
  reminderLeadHours: number;
  thankYouDelayHours: number;
  blockedDates: BlockedDate[];
  /** Recurring closure rules (e.g. every 1st Monday, every 25th of month). */
  recurringBlockedDates?: RecurringBlockedDate[];
  emailTemplates?: EmailTemplates;
  /** Configurable visit purpose options shown in booking forms. */
  visitPurposes?: VisitPurposeOption[];
  /** Individual operational policies and override toggles (Mode Operasi). */
  operationPolicies?: OperationPolicies;
}

export interface DailyCapacity {
  date: string;
  totalVisitors: number;
  totalBookings: number;
  isBlocked: boolean;
  isPast: boolean;
  isClosedDay: boolean;
  status: 'available' | 'moderate' | 'full' | 'closed' | 'past';
}

export interface TimeSlotOption {
  start: string;
  end: string;
  formatted: string;
  currentBookedVisitors: number;
  remainingCapacity: number;
  isAvailable: boolean;
  /** Unavailability reason when isAvailable is false, or fallback info. */
  reason?: string;
  /** Warning shown when slot is selectable due to an allowed override. */
  warning?: string;
  /** Which overrides are actually applied for this slot/context. */
  overridesApplied?: {
    blockedSlot?: boolean;
    leadTime?: boolean;
    slotCapacity?: boolean;
    dailyCapacity?: boolean;
  };
}

/** Where the app is currently reading and writing data from. */
export type DataMode = 'api' | 'webhook' | 'local';

export interface AdminSession {
  token: string;
  mode: DataMode;
}

/** Payload accepted by the public booking endpoint. */
export interface NewBookingInput {
  visitorName: string;
  email: string;
  whatsapp: string;
  organization?: string;
  visitDate: string;
  timeSlotStart: string;
  timeSlotEnd: string;
  visitorCount: number;
  purpose: BookingPurpose;
  donationNotes: string;
}

export interface SubmitBookingResult {
  ok: boolean;
  booking?: Booking;
  error?: string;
}

export interface AdminLoginResult {
  ok: boolean;
  message?: string;
}
