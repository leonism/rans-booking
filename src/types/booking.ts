export type BookingPurpose = string;

export type VisitPurposeApprovalMode = 'inherit' | 'manual' | 'auto_confirm';

export interface VisitPurposeOption {
  id: string;
  label: string;
  description?: string;
  /** Optional per-purpose minimum visitors (inclusive). */
  minVisitors?: number;
  /** Optional per-purpose maximum visitors (inclusive, still capped by slot/day policy). */
  maxVisitors?: number;
  /** Require organization/community field when this purpose is selected. */
  requiresOrganization?: boolean;
  /** Require donation/notes field when this purpose is selected. */
  requiresDonationNotes?: boolean;
  /** Extra instructions shown to visitors when this purpose is selected. */
  extraInstructions?: string;
  /** Per-purpose approval behavior. 'inherit' uses the global approval mode. */
  approvalMode?: VisitPurposeApprovalMode;
  /** Whether this purpose is visible/selectable on public booking forms. Defaults to true. */
  isPublished?: boolean;
}

export type FieldRequirement = 'required' | 'optional' | 'hidden';

export interface VisitorFormPolicy {
  organization: FieldRequirement;
  donationNotes: FieldRequirement;
  /** Prevent duplicate public submissions for the same contact in the same scope. */
  preventDuplicateSubmissions: boolean;
  duplicateSubmissionScope: 'email_date' | 'email_slot' | 'whatsapp_date';
}

export interface TimeSlotBlocker {
  id: string;
  label: string;
  startTime: string; // HH:mm
  endTime: string; // HH:mm
}

export interface DateSpecificTimeSlotBlocker {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  reason: string;
}

export type BookingStatus =
  | 'pending'
  | 'approved'
  | 'declined'
  | 'completed'
  | 'cancelled'
  | 'no_show';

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

/** Display-only timezone label. Stored times remain HH:mm in the configured operating timezone. */
export type TimezoneOption = 'WIB' | 'WITA' | 'WIT';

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
  /** Consent text/version identifier accepted at submission time (if recorded). */
  consentVersion?: string;
  /** Google Calendar event ID created by GAS webhook auto-sync (approved lifecycle). */
  calendarEventId?: string;
  /** ISO timestamp of the last successful GAS calendar sync for this booking. */
  calendarSyncedAt?: string;
  /** Google Calendar ID where this booking was last synced. */
  calendarId?: string;
  /** Actual number of visitors who attended (separate from reserved visitorCount). */
  actualVisitorCount?: number;
  /** Operational attendance state; independent from booking lifecycle status. */
  attendanceStatus?: 'unknown' | 'checked_in' | 'completed' | 'no_show';
  /** ISO timestamp when attendance was recorded/confirmed. */
  attendedAt?: string;
  /** Optional attendance note from admin/staff. */
  attendanceNotes?: string;
}

export interface BlockedDate {
  id: string;
  date: string; // YYYY-MM-DD
  reason: string;
}

export type SpecialEventCoverage = 'full_day' | 'time_window';

/**
 * A special event day. `full_day` reserves the whole date for the event purpose
 * (current behavior). `time_window` reserves only startTime-endTime for the event
 * purpose; normal visit purposes can book outside that window.
 */
export interface SpecialEventDay {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  description?: string;
  /** Visit purpose ID allowed for this event. */
  purposeId: string;
  /** Whether the event is visible/bookable on the public wizard. */
  isPublished?: boolean;
  /** Reservation coverage. Missing value is treated as full_day for backward compatibility. */
  coverage?: SpecialEventCoverage;
  /** Time window. Optional for full_day (defaults to operating hours), required for time_window. */
  startTime?: string;
  endTime?: string;
  /** Optional slot interval override (minutes). */
  slotIntervalMinutes?: number;
  /** Optional per-slot visitor cap override. */
  maxVisitorsPerSlot?: number;
  /** Optional total visitor cap override for the event day/window. */
  maxVisitorsTotal?: number;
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
  cancellation: EmailTemplateItem;
  rejectionNotification: EmailTemplateItem;
  visitReminder: EmailTemplateItem;
  thankYouNote: EmailTemplateItem;
}

export interface VisitorNotificationEvents {
  pendingRegistration: boolean;
  approval: boolean;
  scheduleChange: boolean;
  cancellation: boolean;
  rejection: boolean;
  reminder: boolean;
  thankYou: boolean;
}

export interface AdminNotificationEvents {
  newBooking: boolean;
  pendingSla: boolean;
  /** Send a once-a-day summary of today's visits and pending requests. */
  dailyDigest: boolean;
}

export interface NotificationSettings {
  /** Master toggle for visitor emails (legacy-compatible). */
  visitorEnabled: boolean;
  /** Master toggle for admin emails (legacy-compatible). */
  adminEnabled: boolean;
  visitorEvents: VisitorNotificationEvents;
  adminEvents: AdminNotificationEvents;
  /** Additional admin recipient emails (contactEmail remains primary). */
  adminRecipients: string[];
}

export interface CalendarEventSettings {
  enabled: boolean;
  /** Template tokens supported: {{visitorName}}, {{bookingId}}, {{visitorCount}}, {{purpose}}, {{orgName}} */
  titleTemplate: string;
  /** Template tokens supported: {{visitorName}}, {{bookingId}}, {{visitDate}}, {{timeSlot}}, {{visitorCount}}, {{purpose}}, {{donationNotes}}, {{adminNotes}}, {{orgName}}, {{orgAddress}}, {{orgPhone}} */
  descriptionTemplate: string;
  /** Override event location; empty uses organization address. */
  location: string;
  /** Popup reminder minutes before event start. 0 disables popup reminder. */
  reminderMinutes: number;
  /**
   * Target Google Calendar ID for GAS webhook auto-sync. Empty uses the Apps Script
   * account's default calendar. Ignored in local/browser mode (manual ICS only).
   */
  calendarId?: string;
}

export type SuccessConfettiStyle = 'fireworks' | 'cannon' | 'side';

export interface PublicContentSettings {
  maintenanceBannerEnabled: boolean;
  maintenanceBannerMessage: string;
  /** Optional override for the public wizard hero heading. */
  heroTitle: string;
  /** Optional override for the public wizard hero subtitle. */
  heroSubtitle: string;
  guidelinesText: string;
  faqText: string;
  donationWishlistText: string;
  visitEtiquetteText: string;
  mapUrl: string;
  contactHoursText: string;
  successMessage: string;
  donationLinkUrl: string;
  /** Public booking URL used in email templates (e.g. {{bookingURL}}). */
  bookingUrl: string;
  /**
   * Optional WhatsApp share message template used after a booking is created.
   * Tokens: {{bookingId}}, {{visitorName}}, {{visitDate}}, {{timeSlot}},
   * {{visitorCount}}, {{purpose}}, {{orgName}}, {{orgPhone}}.
   */
  whatsappShareTemplate: string;
  /** Show a celebration confetti effect on the public thank-you screen. */
  successConfettiEnabled: boolean;
  /** Confetti animation style for the public thank-you screen. */
  successConfettiStyle: SuccessConfettiStyle;
}

export interface AutomationSettings {
  /** Hours after visit end before auto-completing approved bookings (automatic completion mode). */
  autoCompleteGraceHours: number;
  /** Send visit reminder emails when enabled and lead time matches. */
  reminderEnabled: boolean;
  /** Send thank-you/follow-up emails when enabled. */
  thankYouEnabled: boolean;
  /** Do not send thank-you emails for these outcomes/statuses. */
  thankYouDisabledStatuses: BookingStatus[];
}

export interface SecuritySettings {
  /** Admin session TTL in hours (applies to new sessions where supported). */
  sessionTimeoutHours: number;
  /** Consent text version identifier stored with booking context where supported. */
  consentVersion: string;
  /** Purge audit/activity logs older than this many days. 0 keeps them forever. */
  auditRetentionDays: number;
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

export interface AutoApprovalConditions {
  /** When enabled, matching bookings can be auto-approved according to conditions/base rules. */
  enabled: boolean;
  /** If set, only groups with visitorCount <= this value qualify. */
  maxVisitorCount?: number;
  /** If non-empty, only these purpose IDs qualify. */
  allowedPurposeIds?: string[];
  /** If non-empty, only visits on these weekdays (0=Sun..6=Sat) qualify. */
  allowedDays?: number[];
}

export interface ApprovalWorkflowPolicy {
  /**
   * Optional conditions that auto-approve qualifying reservations.
   * When enabled, a booking that meets all configured constraints is approved on creation.
   */
  autoApproveConditions: AutoApprovalConditions;
  /** Require admin notes/reason when declining a booking. */
  requireDeclineReason: boolean;
  /** Require admin notes/reason when cancelling a booking. */
  requireCancelReason: boolean;
  /** Allow admins to cancel bookings that are already approved. */
  allowCancelApproved: boolean;
  /** Notify admin (contact email) when a pending booking exceeds this age in hours. 0 = disabled. */
  pendingSlaNotifyHours: number;
  /** Allow visitors to manage their own booking using booking ID + confirmation code. */
  publicSelfServiceEnabled: boolean;
  /** Allow visitors to cancel their own booking via public self-service. */
  publicCancelEnabled: boolean;
  /** Allow visitors to reschedule their own booking via public self-service. */
  publicRescheduleEnabled: boolean;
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

export interface CapacityThresholds {
  /** 0-100: utilization below this is "available". */
  moderateAt: number;
  /** 0-100: utilization at/above this (and below full) is "nearly full" / moderate-high. */
  nearlyFullAt: number;
  /** 0-100: utilization at/above this is "full". Usually 100. */
  fullAt: number;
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
  /** Prefix for generated confirmation codes, e.g. KNF -> KNF-48213. */
  confirmationCodePrefix: string;
  location: string;
  contactPhone: string;
  contactEmail: string;
  slotIntervalMinutes: number; // e.g. 30, 45, 60, 90
  /** Display-only format; never used to store ISO dates. */
  dateFormat: DateFormat;
  /** Display-only format; stored times stay HH:mm. */
  timeFormat: TimeFormat;
  /** Display-only timezone label used in UI/emails/exports. Default WIB (UTC+7). */
  timezone?: TimezoneOption;
  operatingHoursStart: string; // "09:00"
  operatingHoursEnd: string; // "16:30"
  /** Legacy single break window; kept in sync with the first time slot blocker. */
  breakStartTime: string; // "11:00"
  /** Legacy single break window; kept in sync with the first time slot blocker. */
  breakEndTime: string; // "13:00"
  /** Master toggle for daily rest / time-slot blockers (Waktu Istirahat Harian). Defaults to true. */
  timeSlotBlockersEnabled?: boolean;
  /** Configurable blocked time windows within operating hours (e.g. istirahat balita). */
  timeSlotBlockers?: TimeSlotBlocker[];
  /** Master toggle for date exceptions section (Tanggal Libur & Pengecualian): full-day blocks + date-specific slot blocks. Defaults to true. */
  blockedDatesEnabled?: boolean;
  /** Block time slot ranges only on specific dates (e.g. special event, partial closure). */
  dateSpecificTimeSlotBlockers?: DateSpecificTimeSlotBlocker[];
  operatingDays: number[]; // 0 = Sun, 1 = Mon, ..., 6 = Sat
  /** Optional per-day operating hours override (weekday "0"-"6"). Falls back to global operating hours. */
  operatingHoursByDay?: OperatingHoursByDay;
  approvalMode: 'manual' | 'auto_confirm';
  /** How approved bookings become completed (and trigger thank-you emails). */
  completionMode: 'manual' | 'automatic';
  /** Allow admins to edit date/time of bookings that are still pending. */
  allowPendingScheduleEdit: boolean;
  /** Allow admins to edit date/time of bookings that are already approved (calendar resynced). */
  allowApprovedScheduleEdit: boolean;
  maxVisitorsPerSlot: number;
  maxVisitorsPerDay: number;
  /** Configurable occupancy thresholds (% of configured daily capacity). */
  capacityThresholds?: CapacityThresholds;
  leadTimeHours: number;
  /** Maximum number of days in advance visitors can select a visit date (public wizard). */
  maxBookingAdvanceDays: number;
  googleSheetWebhookUrl: string;
  googleSheetId: string;
  /** Public Google OAuth Web Client ID used for Google Sign-In. */
  googleOAuthClientId?: string;
  emailNotificationAdmin: boolean;
  emailNotificationVisitor: boolean;
  reminderLeadHours: number;
  thankYouDelayHours: number;
  blockedDates: BlockedDate[];
  /** Master toggle for recurring blocked-date rules (Pola Tanggal Berulang). Defaults to true. */
  recurringBlockedDatesEnabled?: boolean;
  /** Recurring closure rules (e.g. every 1st Monday, every 25th of month). */
  recurringBlockedDates?: RecurringBlockedDate[];
  /** Master toggle for special event days (Acara Khusus). Defaults to true. */
  specialEventDaysEnabled?: boolean;
  /** Event-only days: closed for normal purposes, open for a linked festive purpose. */
  specialEventDays?: SpecialEventDay[];
  emailTemplates?: EmailTemplates;
  /** Configurable visit purpose options shown in booking forms. */
  visitPurposes?: VisitPurposeOption[];
  /** Public booking form field/policy behavior. */
  visitorFormPolicy?: VisitorFormPolicy;
  /** Approval/status workflow rules and automation controls. */
  approvalWorkflow?: ApprovalWorkflowPolicy;
  /** Notification routing and event toggles. */
  notificationSettings?: NotificationSettings;
  /** Calendar integration settings for approved bookings. */
  calendarSettings?: CalendarEventSettings;
  /** Admin-editable public-facing content and messaging. */
  publicContent?: PublicContentSettings;
  /** Automation timing/behavior controls. */
  automationSettings?: AutomationSettings;
  /** Session/security/compliance-related settings. */
  securitySettings?: SecuritySettings;
  /** Individual operational policies and override toggles (Mode Operasi). */
  operationPolicies?: OperationPolicies;
}

export interface DailyCapacity {
  date: string;
  totalVisitors: number;
  totalBookings: number;
  confirmedVisitors: number;
  pendingVisitors: number;
  isBlocked: boolean;
  isPast: boolean;
  isClosedDay: boolean;
  status: 'available' | 'moderate' | 'full' | 'closed' | 'past' | 'event';
  /** True when the date is a published special event day. */
  isEventDay?: boolean;
  eventTitle?: string;
  eventPurposeId?: string;
  eventCoverage?: 'full_day' | 'time_window';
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

/** Legacy coarse admin permission level; new sessions use roleId + permissions. */
export type AdminRole = 'owner' | 'viewer' | 'super_admin' | 'administrator' | 'booking_manager' | string;

export interface AdminSessionUser {
  id: string;
  email: string;
  displayName: string;
  username?: string;
  roleId: string;
  roleName: string;
  status?: 'active' | 'suspended';
  permissions: string[];
  avatarUrl?: string;
  preferences?: {
    language?: 'id' | 'en';
    theme?: 'light' | 'dark' | 'system';
    notifications?: {
      emailNewBooking?: boolean;
      emailBookingApproved?: boolean;
      emailBookingCancelled?: boolean;
      emailBookingReminder?: boolean;
      emailDailyDigest?: boolean;
    };
  };
}

export interface AdminSession {
  token: string;
  mode: DataMode;
  /** Legacy coarse role; derived from permissions for compatibility. */
  role?: 'owner' | 'viewer';
  user?: AdminSessionUser;
  expiresInSeconds?: number;
  /**
   * True for the browser-local demo session. It is explicitly labelled in the
   * UI and never claims to be a real Super Admin account.
   */
  demo?: boolean;
}

export type ActivityLogStatus = 'sent' | 'skipped' | 'failed' | '';
export type AuditOutcome = 'success' | 'failure' | 'skipped' | '';

/** One row from the backend ActivityLogs sheet / local audit trail. */
export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  action: string;
  /** Display label for the acting identity (name, email, Public, Automation, System). */
  actor: string;
  /** Delivery/outcome status for log rows that represent an operation (e.g. email automation). */
  status?: ActivityLogStatus | string;
  details: string;
  bookingId?: string;
  /** Structured actor attribution (added by the RBAC audit schema). */
  actorUserId?: string;
  actorGoogleSubjectId?: string;
  actorEmail?: string;
  actorDisplayName?: string;
  actorUsername?: string;
  actorRole?: string;
  targetType?: string;
  targetId?: string;
  previousValue?: string;
  newValue?: string;
  requestId?: string;
  outcome?: AuditOutcome | string;
  ipAddress?: string;
  userAgent?: string;
}

export interface ActivityLogQuery {
  limit?: number;
  offset?: number;
  action?: string;
  actor?: string;
  search?: string;
  /** ISO date (YYYY-MM-DD), inclusive. */
  from?: string;
  /** ISO date (YYYY-MM-DD), inclusive. */
  to?: string;
  /** Filter by success/failure outcome. */
  outcome?: string;
  /** Filter by target resource type (booking, user, role, config…). */
  targetType?: string;
}

export interface ActivityLogResult {
  logs: ActivityLogEntry[];
  total: number;
  /** True when the active data mode cannot expose server-side audit logs. */
  unsupported?: boolean;
}

export interface BookingStatusHistoryEntry {
  id: string;
  timestamp: string;
  action: string;
  status: BookingStatus | string;
  previousStatus?: BookingStatus | string;
  actor: string;
  how?: 'manual' | 'automated' | 'public_submit' | string;
  source?: string;
  details?: string;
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
  /** Consent text/version identifier accepted at submission time (if recorded). */
  consentVersion?: string;
  /** Anti-bot heuristic payload from the public wizard (honeypot + fill time). */
  botCheck?: { website?: string; elapsedMs?: number };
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
