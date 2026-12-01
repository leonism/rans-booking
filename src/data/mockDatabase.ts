/**
 * Backward-compatible barrel for the data layer.
 *
 * The implementation now lives in focused modules (`defaultConfig`,
 * `emailTemplates`, `slotEngine`, …). Existing imports can keep using
 * `data/mockDatabase`; new code should import from the specific module.
 */

export { DEFAULT_CONFIG } from '@/src/data/defaultConfig';
export { DEFAULT_EMAIL_TEMPLATES } from '@/src/data/emailTemplates';
export {
  DEFAULT_APPROVAL_WORKFLOW,
  canTransitionBookingStatus,
  getEffectiveBaseApprovalMode,
  matchesAutoApproveConditions,
  normalizeApprovalWorkflow,
  normalizeVisitPurposeApprovalMode,
  resolveInitialBookingStatus
} from '@/src/data/approvalWorkflow';
export { DEFAULT_OPERATION_POLICIES, normalizeOperationPolicies } from '@/src/data/operationPolicies';
export { DEFAULT_TIME_SLOT_BLOCKERS, normalizeTimeSlotBlockers } from '@/src/data/timeSlotBlockers';
export {
  DEFAULT_OPERATING_HOURS_BY_DAY,
  getEffectiveOperatingHoursForDay,
  isSameOperatingHours,
  normalizeOperatingHoursByDay
} from '@/src/data/operatingHours';
export {
  DEFAULT_RECURRING_BLOCKED_DATES,
  findRecurringBlockedDate,
  matchesRecurringBlockedDate,
  normalizeRecurringBlockedDates,
  recurringRuleToBlockedDateLike
} from '@/src/data/recurringBlockedDates';
export {
  DEFAULT_SPECIAL_EVENT_DAYS,
  findSpecialEventDay,
  getSpecialEventCoverage,
  isTimeWindowSpecialEvent,
  normalizeSpecialEventDays
} from '@/src/data/specialEventDays';
export {
  DEFAULT_VISIT_PURPOSES,
  getDefaultVisitPurposeId,
  normalizeVisitPurposes,
  resolvePurposeLabel
} from '@/src/data/visitPurposes';
export { DEFAULT_VISITOR_FORM_POLICY, normalizeVisitorFormPolicy } from '@/src/data/visitorFormPolicy';
export {
  getAdminRecipientEmails,
  getDefaultNotificationSettings,
  isAdminEventEnabled,
  isVisitorEventEnabled,
  normalizeNotificationSettings
} from '@/src/data/notificationSettings';
export { DEFAULT_CALENDAR_EVENT_SETTINGS, normalizeCalendarEventSettings } from '@/src/data/calendarSettings';
export { DEFAULT_PUBLIC_CONTENT, normalizePublicContent } from '@/src/data/publicContent';
export {
  getDefaultAutomationSettings,
  normalizeAutomationSettings,
  shouldSendThankYou
} from '@/src/data/automationSettings';
export { DEFAULT_SECURITY_SETTINGS, normalizeSecuritySettings } from '@/src/data/securitySettings';
export type { BookingPurposeValue, BookingStatusValue } from '@/src/data/bookingStatus';
export {
  BOOKING_PURPOSES,
  BOOKING_STATUSES,
  isActiveBookingStatus
} from '@/src/data/bookingStatus';
export { normalizeOperatingDays } from '@/src/data/operatingDays';
export {
  generateTimeSlots,
  getDailyCapacity,
  getGlobalAvailability
} from '@/src/data/slotEngine';
