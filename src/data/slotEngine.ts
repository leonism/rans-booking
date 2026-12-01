import type { Booking, DailyCapacity, SpecialEventCoverage, SystemConfig, TimeSlotOption } from '@/src/types/booking';
import { combineDateTime, dayOfWeek, minutesToTime, normalizeTimezone, timeToMinutes, todayString } from '@/src/utils/date';
import { normalizeOperatingDays } from '@/src/data/operatingDays';
import { getEffectiveOperatingHoursForDay } from '@/src/data/operatingHours';
import { findRecurringBlockedDate } from '@/src/data/recurringBlockedDates';
import { findSpecialEventDay, getSpecialEventCoverage } from '@/src/data/specialEventDays';
import { normalizeOperationPolicies } from '@/src/data/operationPolicies';
import { normalizeTimeSlotBlockers } from '@/src/data/timeSlotBlockers';
import { normalizeDateSpecificTimeSlotBlockers } from '@/src/data/dateSpecificTimeSlotBlockers';

interface GlobalAvailability {
  available: boolean;
  reason: string;
  isPast: boolean;
  isClosedDay: boolean;
  isBlocked: boolean;
  blockedReason?: string;
  isEventDay?: boolean;
  eventDay?: {
    id: string;
    date: string;
    title: string;
    description?: string;
    purposeId: string;
    coverage: SpecialEventCoverage;
    startTime?: string;
    endTime?: string;
  };
}

/**
 * Evaluates rules that affect every slot on a given date.
 * `full_day` events reserve the whole date for the event purpose. `time_window`
 * events reserve only start-end for the event purpose; normal purposes remain
 * available outside that window (slot-level blocking is applied in generateTimeSlots).
 */
export function getGlobalAvailability(dateStr: string, config: SystemConfig, purpose?: string): GlobalAvailability {
  const today = todayString();
  const safeOperatingDays = normalizeOperatingDays(config.operatingDays);
  const blockedDatesEnabled = config.blockedDatesEnabled !== false;
  const recurringBlockedDatesEnabled = config.recurringBlockedDatesEnabled !== false;
  const specialEventDaysEnabled = config.specialEventDaysEnabled !== false;
  const safeBlockedDates = blockedDatesEnabled && Array.isArray(config.blockedDates) ? config.blockedDates : [];

  const dow = dayOfWeek(dateStr);
  const isClosedDay = dow < 0 || !safeOperatingDays.includes(dow);
  const blocked = safeBlockedDates.find(b => b.date === dateStr);
  const recurringBlocked = !isClosedDay && recurringBlockedDatesEnabled ? findRecurringBlockedDate(dateStr, config.recurringBlockedDates) : null;
  const eventDay = specialEventDaysEnabled ? findSpecialEventDay(dateStr, config.specialEventDays) : null;
  const publishedEvent = eventDay && eventDay.isPublished !== false ? eventDay : null;
  const coverage = getSpecialEventCoverage(publishedEvent);
  const eventMeta = publishedEvent ? {
    id: publishedEvent.id,
    date: publishedEvent.date,
    title: publishedEvent.title,
    coverage,
    ...(publishedEvent.description ? { description: publishedEvent.description } : {}),
    purposeId: publishedEvent.purposeId,
    ...(publishedEvent.startTime ? { startTime: publishedEvent.startTime } : {}),
    ...(publishedEvent.endTime ? { endTime: publishedEvent.endTime } : {})
  } : undefined;
  const isPast = dateStr < today;

  if (isPast) {
    return {
      available: false,
      reason: 'Tanggal sudah lewat',
      isPast,
      isClosedDay,
      isBlocked: !!blocked || !!recurringBlocked,
      blockedReason: blocked?.reason || recurringBlocked?.reason,
      ...(publishedEvent ? { isEventDay: true, eventDay: eventMeta } : {})
    };
  }
  if (isClosedDay) {
    return {
      available: false,
      reason: 'Hari ini panti tutup untuk kunjungan publik',
      isPast,
      isClosedDay,
      isBlocked: !!blocked,
      blockedReason: blocked?.reason,
      ...(publishedEvent ? { isEventDay: true, eventDay: eventMeta } : {})
    };
  }
  if (blocked) {
    return {
      available: false,
      reason: blocked.reason ? `Tanggal ditutup: ${blocked.reason}` : 'Tanggal ditutup untuk agenda internal',
      isPast,
      isClosedDay,
      isBlocked: true,
      blockedReason: blocked.reason
    };
  }
  if (recurringBlocked) {
    return {
      available: false,
      reason: recurringBlocked.reason
        ? `Tanggal ditutup: ${recurringBlocked.reason}`
        : 'Tanggal ditutup untuk agenda internal',
      isPast,
      isClosedDay,
      isBlocked: true,
      blockedReason: recurringBlocked.reason
    };
  }
  if (publishedEvent) {
    const purposeValue = String(purpose ?? '').trim();
    const purposeMatchesEvent = purposeValue !== '' && purposeValue === publishedEvent.purposeId;
    const purposeIsNormal = purposeValue !== '' && !purposeMatchesEvent;

    if (coverage === 'time_window') {
      // Partial-day event: date remains generally available. Slot-level rules
      // enforce event window reservation in generateTimeSlots.
      return {
        available: true,
        reason: '',
        isPast,
        isClosedDay,
        isBlocked: false,
        isEventDay: true,
        eventDay: eventMeta
      };
    }

    // full_day: whole date is reserved for the event purpose.
    if (purposeIsNormal) {
      return {
        available: false,
        reason: `Khusus acara: ${publishedEvent.title}`,
        isPast,
        isClosedDay,
        isBlocked: false,
        isEventDay: true,
        eventDay: eventMeta
      };
    }
    // purpose undefined (calendar/display) or matching event purpose
    return {
      available: true,
      reason: '',
      isPast,
      isClosedDay,
      isBlocked: false,
      isEventDay: true,
      eventDay: eventMeta
    };
  }
  return { available: true, reason: '', isPast, isClosedDay, isBlocked: false };
}

/**
 * Calculates time slots dynamically based on system configuration.
 *
 * Availability is enforced both here (UI + Express API/local mode) and inside the
 * Google Apps Script webhook, which is the authoritative store.
 */
export function generateTimeSlots(
  dateStr: string,
  config: SystemConfig,
  existingBookings: Booking[],
  now: Date = new Date(),
  options?: { actor?: 'public' | 'admin'; purpose?: string }
): TimeSlotOption[] {
  const slots: TimeSlotOption[] = [];
  const actor = options?.actor === 'admin' ? 'admin' : 'public';
  const purpose = options?.purpose;
  const policies = normalizeOperationPolicies(config.operationPolicies);
  const blockedPolicy = policies.blockedSlotOverride;
  const timeSlotBlockersEnabled = config.timeSlotBlockersEnabled !== false;
  const blockedDatesEnabled = config.blockedDatesEnabled !== false;
  const specialEventDaysEnabled = config.specialEventDaysEnabled !== false;
  const eventDay = specialEventDaysEnabled ? findSpecialEventDay(dateStr, config.specialEventDays) : null;
  const publishedEvent = eventDay && eventDay.isPublished !== false ? eventDay : null;
  const coverage = getSpecialEventCoverage(publishedEvent);
  const purposeValue = String(purpose ?? '').trim();
  const isEventPurpose = !!publishedEvent && purposeValue !== '' && purposeValue === publishedEvent.purposeId;
  // For full_day, event applies to event purpose or undefined (calendar/display).
  // For time_window, event purpose gets event-window-only slots; normal purpose gets normal slots with window reserved.
  const fullDayEventApplies = !!publishedEvent && coverage === 'full_day' && (purpose === undefined || isEventPurpose);
  const timeWindowEventPurposeMode = !!publishedEvent && coverage === 'time_window' && isEventPurpose;

  const dow = dayOfWeek(dateStr);
  const effectiveHours = dow >= 0
    ? getEffectiveOperatingHoursForDay(dow, config)
    : { start: config.operatingHoursStart || '09:00', end: config.operatingHoursEnd || '16:30' };
  const eventWindow = publishedEvent?.startTime && publishedEvent?.endTime
    ? { start: publishedEvent.startTime, end: publishedEvent.endTime }
    : null;
  const activeHours = (fullDayEventApplies || timeWindowEventPurposeMode) && eventWindow
    ? eventWindow
    : effectiveHours;
  const startTotalMinutes = timeToMinutes(activeHours.start || config.operatingHoursStart || '09:00');
  const endTotalMinutes = timeToMinutes(activeHours.end || config.operatingHoursEnd || '16:30');
  const eventWindowMinutes = eventWindow
    ? { start: timeToMinutes(eventWindow.start), end: timeToMinutes(eventWindow.end) }
    : null;
  const recurringBlockers = timeSlotBlockersEnabled
    ? normalizeTimeSlotBlockers(config.timeSlotBlockers, config.breakStartTime, config.breakEndTime)
        .map((b) => ({
          ...b,
          startMinutes: timeToMinutes(b.startTime),
          endMinutes: timeToMinutes(b.endTime)
        }))
        .filter((b) => !Number.isNaN(b.startMinutes) && !Number.isNaN(b.endMinutes) && b.startMinutes < b.endMinutes)
    : [];
  const dateSpecificBlockers = blockedDatesEnabled
    ? normalizeDateSpecificTimeSlotBlockers(config.dateSpecificTimeSlotBlockers)
        .filter((b) => b.date === dateStr)
        .map((b) => ({
          id: b.id,
          label: b.reason || 'Waktu Tidak Tersedia',
          startTime: b.startTime,
          endTime: b.endTime,
          startMinutes: timeToMinutes(b.startTime),
          endMinutes: timeToMinutes(b.endTime)
        }))
        .filter((b) => !Number.isNaN(b.startMinutes) && !Number.isNaN(b.endMinutes) && b.startMinutes < b.endMinutes)
    : [];
  // full_day event uses its own window and ignores normal blockers. time_window event purpose
  // is also limited to the event window; normal purposes keep normal blockers outside the window.
  const blockers = (fullDayEventApplies || timeWindowEventPurposeMode) ? [] : [...recurringBlockers, ...dateSpecificBlockers];
  const usesEventOverrides = fullDayEventApplies || timeWindowEventPurposeMode;
  const interval = Math.max(5, Number((usesEventOverrides ? publishedEvent?.slotIntervalMinutes : undefined) ?? config.slotIntervalMinutes) || 60);

  if (
    Number.isNaN(startTotalMinutes) ||
    Number.isNaN(endTotalMinutes) ||
    interval <= 0 ||
    startTotalMinutes >= endTotalMinutes
  ) {
    return slots;
  }

  const globalState = getGlobalAvailability(dateStr, config, purpose);
  const today = todayString();
  const isPast = dateStr < today;
  const isToday = dateStr === today;
  const countedBookingsForDate = existingBookings.filter((b) => {
    if (b.visitDate !== dateStr) return false;
    if (isPast) return b.status === 'approved' || b.status === 'completed';
    if (isToday) return b.status === 'approved' || b.status === 'pending' || b.status === 'completed';
    return b.status === 'approved' || b.status === 'pending';
  });
  const totalVisitorsToday = countedBookingsForDate.reduce((sum, b) => sum + (Number(b.visitorCount) || 0), 0);
  const maxPerSlot = Math.max(1, Number((usesEventOverrides ? publishedEvent?.maxVisitorsPerSlot : undefined) ?? config.maxVisitorsPerSlot) || 10);
  const maxPerDay = Math.max(1, Number((usesEventOverrides ? publishedEvent?.maxVisitorsTotal : undefined) ?? config.maxVisitorsPerDay) || 25);
  const leadTimeMs = Math.max(0, Number(config.leadTimeHours) || 0) * 60 * 60 * 1000;
  const isDayFull = totalVisitorsToday >= maxPerDay;

  let currentMin = startTotalMinutes;
  while (currentMin + interval <= endTotalMinutes) {
    const slotStartMin = currentMin;
    const slotEndMin = currentMin + interval;

    // A slot is unavailable when it overlaps any configured blocked time window.
    const overlappingBlocker = blockers.find(
      (b) => slotStartMin < b.endMinutes && slotEndMin > b.startMinutes
    );
    const overlapsTimeWindowEvent =
      !!publishedEvent &&
      coverage === 'time_window' &&
      !isEventPurpose &&
      !!eventWindowMinutes &&
      !Number.isNaN(eventWindowMinutes.start) &&
      !Number.isNaN(eventWindowMinutes.end) &&
      slotStartMin < eventWindowMinutes.end &&
      slotEndMin > eventWindowMinutes.start;

    const startStr = minutesToTime(slotStartMin);
    const endStr = minutesToTime(slotEndMin);

    const bookedVisitors = countedBookingsForDate
      .filter((b) => {
        const bookingStart = timeToMinutes(String(b.timeSlotStart || ''));
        return !Number.isNaN(bookingStart) ? bookingStart === slotStartMin : b.timeSlotStart === startStr;
      })
      .reduce((sum, b) => sum + (Number(b.visitorCount) || 0), 0);
    const remaining = Math.max(0, maxPerSlot - bookedVisitors);

    const slotStartDate = combineDateTime(dateStr, startStr);
    const tooSoon = !Number.isNaN(slotStartDate.getTime()) && slotStartDate.getTime() - now.getTime() < leadTimeMs;
    const leadHours = Math.max(0, Number(config.leadTimeHours) || 0);

    let isAvailable = true;
    let reason = '';
    const warnings: string[] = [];
    const overridesApplied: NonNullable<TimeSlotOption['overridesApplied']> = {};

    if (!globalState.available) {
      // Hard block (past/closed/blocked date/full-day event mismatch) - never overridable.
      isAvailable = false;
      reason = globalState.reason;
    } else if (overlapsTimeWindowEvent) {
      isAvailable = false;
      reason = `Khusus acara: ${publishedEvent?.title || 'Acara khusus'}`;
    } else {
      const blockedByBlocker = !!overlappingBlocker;
      const canUseBlockedSlotOverride =
        blockedByBlocker &&
        blockedPolicy.enabled &&
        ((actor === 'public' && (blockedPolicy.allow === 'public' || blockedPolicy.allow === 'both')) ||
          (actor === 'admin' && (blockedPolicy.allow === 'admin' || blockedPolicy.allow === 'both')));

      if (blockedByBlocker && !canUseBlockedSlotOverride) {
        isAvailable = false;
        reason = overlappingBlocker?.label || 'Waktu Tidak Tersedia';
      } else {
        if (blockedByBlocker && canUseBlockedSlotOverride) {
          overridesApplied.blockedSlot = true;
          warnings.push(`Masuk waktu blokir: ${overlappingBlocker?.label || 'Waktu blokir'}`);
        }

        // Lead time (B2.1, admin only)
        if (tooSoon) {
          const canOverrideLead = actor === 'admin' && policies.leadTimeOverride.allowAdmin;
          if (canOverrideLead) {
            overridesApplied.leadTime = true;
            warnings.push('Melewati batas minimal waktu pemesanan');
          } else {
            isAvailable = false;
            reason = leadHours > 0 ? `Minimal ${leadHours} jam sebelumnya` : 'Waktu sudah lewat';
          }
        }

        // Day capacity (B2.3 / B1.4b)
        if (isAvailable && isDayFull) {
          const ignoredByBlockedSlot = overridesApplied.blockedSlot === true && blockedPolicy.enforceDailyCapacity === false;
          const canOverrideDay = actor === 'admin' && policies.dailyCapacityOverride.allowAdmin;
          if (ignoredByBlockedSlot || canOverrideDay) {
            overridesApplied.dailyCapacity = true;
            warnings.push('Melewati kuota harian');
          } else {
            isAvailable = false;
            reason = 'Kapasitas Harian Terpenuhi';
          }
        }

        // Slot capacity (B2.2 / B1.4a)
        if (isAvailable && remaining <= 0) {
          const ignoredByBlockedSlot = overridesApplied.blockedSlot === true && blockedPolicy.enforceSlotCapacity === false;
          const canOverrideSlot = actor === 'admin' && policies.slotCapacityOverride.allowAdmin;
          if (ignoredByBlockedSlot || canOverrideSlot) {
            overridesApplied.slotCapacity = true;
            warnings.push('Melewati kuota per slot');
          } else {
            isAvailable = false;
            reason = 'Slot Penuh';
          }
        }
      }
    }

    const warning = warnings.length > 0 ? Array.from(new Set(warnings)).join(' • ') : undefined;
    const hasOverrides = Object.keys(overridesApplied).length > 0;

    slots.push({
      start: startStr,
      end: endStr,
      formatted: `${startStr} - ${endStr} ${normalizeTimezone(config.timezone)}`,
      currentBookedVisitors: bookedVisitors,
      remainingCapacity: remaining,
      isAvailable,
      reason: isAvailable ? reason : reason,
      ...(warning ? { warning } : {}),
      ...(hasOverrides ? { overridesApplied } : {})
    });

    currentMin += interval;
  }

  return slots;
}

function normalizeCapacityThresholdsLocal(config: SystemConfig) {
  const raw = config.capacityThresholds;
  const moderateAt = Math.min(100, Math.max(1, Math.floor(Number(raw?.moderateAt) || 60)));
  let nearlyFullAt = Math.min(100, Math.max(1, Math.floor(Number(raw?.nearlyFullAt) || 80)));
  let fullAt = Math.min(100, Math.max(1, Math.floor(Number(raw?.fullAt) || 100)));
  if (nearlyFullAt <= moderateAt) nearlyFullAt = Math.min(100, moderateAt + 1);
  if (fullAt <= nearlyFullAt) fullAt = Math.min(100, nearlyFullAt + 1);
  return { moderateAt, nearlyFullAt, fullAt };
}

/**
 * Calculates daily capacity for calendar view.
 */
export function getDailyCapacity(
  dateStr: string,
  config: SystemConfig,
  existingBookings: Booking[],
  purpose?: string
): DailyCapacity {
  const globalState = getGlobalAvailability(dateStr, config, purpose);
  const today = todayString();
  const isPast = dateStr < today;
  const isToday = dateStr === today;
  const eventDay = globalState.eventDay;

  const dayBookings = existingBookings.filter((b) => b.visitDate === dateStr);
  const activeBookings = dayBookings.filter((b) => b.status !== 'declined' && b.status !== 'cancelled');
  const confirmedBookings = dayBookings.filter((b) => b.status === 'approved' || b.status === 'completed');
  const pendingBookings = dayBookings.filter((b) => b.status === 'pending');

  const confirmedVisitors = confirmedBookings.reduce((sum, b) => sum + (Number(b.visitorCount) || 0), 0);
  const pendingVisitors = pendingBookings.reduce((sum, b) => sum + (Number(b.visitorCount) || 0), 0);

  const countedBookings = activeBookings.filter((b) => {
    if (isPast) return b.status === 'approved' || b.status === 'completed';
    if (isToday) return b.status === 'approved' || b.status === 'pending' || b.status === 'completed';
    return b.status === 'approved' || b.status === 'pending';
  });

  const totalVisitors = countedBookings.reduce((sum, b) => sum + (Number(b.visitorCount) || 0), 0);
  const totalBookings = countedBookings.length;
  const coverage = getSpecialEventCoverage(eventDay ? { coverage: eventDay.coverage } : null);
  const purposeValue = String(purpose ?? '').trim();
  const isEventPurpose = !!eventDay && purposeValue !== '' && purposeValue === eventDay.purposeId;
  const eventOverridesApply = !!globalState.isEventDay && (coverage === 'full_day' ? (purpose === undefined || isEventPurpose) : isEventPurpose);
  const maxPerDay = Math.max(
    1,
    Number((eventOverridesApply ? (config.specialEventDays?.find((e) => e.id === eventDay?.id)?.maxVisitorsTotal) : undefined) ?? config.maxVisitorsPerDay) || 25
  );
  const thresholds = normalizeCapacityThresholdsLocal(config);
  const utilization = maxPerDay > 0 ? (totalVisitors / maxPerDay) * 100 : 0;

  let status: DailyCapacity['status'] = 'available';
  if (globalState.isPast) {
    status = 'past';
  } else if (!globalState.available && (globalState.isClosedDay || globalState.isBlocked || (globalState.isEventDay && coverage === 'full_day' && purposeValue !== '' && !isEventPurpose))) {
    status = 'closed';
  } else if (utilization >= thresholds.fullAt) {
    status = 'full';
  } else if (utilization >= thresholds.moderateAt) {
    status = 'moderate';
  } else if (globalState.isEventDay && coverage === 'full_day') {
    status = 'event';
  }

  return {
    date: dateStr,
    totalVisitors,
    totalBookings,
    confirmedVisitors,
    pendingVisitors,
    isBlocked: globalState.isBlocked,
    isPast: globalState.isPast,
    isClosedDay: globalState.isClosedDay && !(globalState.isEventDay && coverage === 'full_day'),
    status,
    ...(globalState.isEventDay ? { isEventDay: true, eventTitle: eventDay?.title, eventPurposeId: eventDay?.purposeId, eventCoverage: coverage } : {})
  };
}
