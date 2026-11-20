/**
 * Backward-compatible barrel for the data layer.
 *
 * The implementation now lives in focused modules (`defaultConfig`,
 * `emailTemplates`, `slotEngine`, …). Existing imports can keep using
 * `data/mockDatabase`; new code should import from the specific module.
 */

export { DEFAULT_CONFIG } from './defaultConfig';
export { DEFAULT_EMAIL_TEMPLATES } from './emailTemplates';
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
