/**
 * Backward-compatible barrel for the data layer.
 *
 * The implementation now lives in focused modules (`defaultConfig`,
 * `emailTemplates`, `slotEngine`, …). Existing imports can keep using
 * `data/mockDatabase`; new code should import from the specific module.
 */

export { DEFAULT_CONFIG } from './defaultConfig';
export { DEFAULT_EMAIL_TEMPLATES } from './emailTemplates';
export {
  DEFAULT_APPROVAL_WORKFLOW,
  canTransitionBookingStatus,
  getEffectiveBaseApprovalMode,
  matchesAutoApproveConditions,
  normalizeApprovalWorkflow,
  normalizeVisitPurposeApprovalMode,
  resolveInitialBookingStatus
} from './approvalWorkflow';
export { DEFAULT_OPERATION_POLICIES, normalizeOperationPolicies } from './operationPolicies';
export { DEFAULT_TIME_SLOT_BLOCKERS, normalizeTimeSlotBlockers } from './timeSlotBlockers';
export {
  DEFAULT_OPERATING_HOURS_BY_DAY,
  getEffectiveOperatingHoursForDay,
  isSameOperatingHours,
  normalizeOperatingHoursByDay
} from './operatingHours';
export {
  DEFAULT_RECURRING_BLOCKED_DATES,
  findRecurringBlockedDate,
  matchesRecurringBlockedDate,
  normalizeRecurringBlockedDates,
  recurringRuleToBlockedDateLike
} from './recurringBlockedDates';
export {
  DEFAULT_VISIT_PURPOSES,
  getDefaultVisitPurposeId,
  normalizeVisitPurposes,
  resolvePurposeLabel
} from './visitPurposes';
export { DEFAULT_VISITOR_FORM_POLICY, normalizeVisitorFormPolicy } from './visitorFormPolicy';
export {
  getAdminRecipientEmails,
  getDefaultNotificationSettings,
  isAdminEventEnabled,
  isVisitorEventEnabled,
  normalizeNotificationSettings
} from './notificationSettings';
export { DEFAULT_CALENDAR_EVENT_SETTINGS, normalizeCalendarEventSettings } from './calendarSettings';
export { DEFAULT_PUBLIC_CONTENT, normalizePublicContent } from './publicContent';
export {
  getDefaultAutomationSettings,
  normalizeAutomationSettings,
  shouldSendThankYou
} from './automationSettings';
export { DEFAULT_SECURITY_SETTINGS, normalizeSecuritySettings } from './securitySettings';
export type { BookingPurposeValue, BookingStatusValue } from './bookingStatus';
export {
  BOOKING_PURPOSES,
  BOOKING_STATUSES,
  isActiveBookingStatus
} from './bookingStatus';
export { normalizeOperatingDays } from './operatingDays';
export {
  generateTimeSlots,
  getDailyCapacity,
  getGlobalAvailability
} from './slotEngine';
