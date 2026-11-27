import type { Booking, DailyCapacity, SystemConfig, TimeSlotOption } from '@/src/types/booking';
import { combineDateTime, dayOfWeek, minutesToTime, normalizeTimezone, timeToMinutes, todayString } from '@/src/utils/date';
import { isActiveBookingStatus } from '@/src/data/bookingStatus';
import { normalizeOperatingDays } from '@/src/data/operatingDays';
import { getEffectiveOperatingHoursForDay } from '@/src/data/operatingHours';
import { findRecurringBlockedDate } from '@/src/data/recurringBlockedDates';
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
}

/**
 * Evaluates rules that affect every slot on a given date.
 */
export function getGlobalAvailability(dateStr: string, config: SystemConfig): GlobalAvailability {
  const today = todayString();
  const safeOperatingDays = normalizeOperatingDays(config.operatingDays);
  const safeBlockedDates = Array.isArray(config.blockedDates) ? config.blockedDates : [];

  const dow = dayOfWeek(dateStr);
  const isClosedDay = dow < 0 || !safeOperatingDays.includes(dow);
  const blocked = safeBlockedDates.find(b => b.date === dateStr);
  const recurringBlocked = !isClosedDay ? findRecurringBlockedDate(dateStr, config.recurringBlockedDates) : null;
  const isPast = dateStr < today;

  if (isPast) {
    return {
      available: false,
      reason: 'Tanggal sudah lewat',
      isPast,
      isClosedDay,
      isBlocked: !!blocked || !!recurringBlocked,
      blockedReason: blocked?.reason || recurringBlocked?.reason
    };
  }
  if (isClosedDay) {
    return {
      available: false,
      reason: 'Hari ini panti tutup untuk kunjungan publik',
      isPast,
      isClosedDay,
      isBlocked: !!blocked,
      blockedReason: blocked?.reason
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
  options?: { actor?: 'public' | 'admin' }
): TimeSlotOption[] {
  const slots: TimeSlotOption[] = [];
  const actor = options?.actor === 'admin' ? 'admin' : 'public';
  const policies = normalizeOperationPolicies(config.operationPolicies);
  const blockedPolicy = policies.blockedSlotOverride;

  const dow = dayOfWeek(dateStr);
  const effectiveHours = dow >= 0
    ? getEffectiveOperatingHoursForDay(dow, config)
    : { start: config.operatingHoursStart || '09:00', end: config.operatingHoursEnd || '16:30' };
  const startTotalMinutes = timeToMinutes(effectiveHours.start || config.operatingHoursStart || '09:00');
  const endTotalMinutes = timeToMinutes(effectiveHours.end || config.operatingHoursEnd || '16:30');
  const recurringBlockers = normalizeTimeSlotBlockers(config.timeSlotBlockers, config.breakStartTime, config.breakEndTime)
    .map((b) => ({
      ...b,
      startMinutes: timeToMinutes(b.startTime),
      endMinutes: timeToMinutes(b.endTime)
    }))
    .filter((b) => !Number.isNaN(b.startMinutes) && !Number.isNaN(b.endMinutes) && b.startMinutes < b.endMinutes);
  const dateSpecificBlockers = normalizeDateSpecificTimeSlotBlockers(config.dateSpecificTimeSlotBlockers)
    .filter((b) => b.date === dateStr)
    .map((b) => ({
      id: b.id,
      label: b.reason || 'Waktu Tidak Tersedia',
      startTime: b.startTime,
      endTime: b.endTime,
      startMinutes: timeToMinutes(b.startTime),
      endMinutes: timeToMinutes(b.endTime)
    }))
    .filter((b) => !Number.isNaN(b.startMinutes) && !Number.isNaN(b.endMinutes) && b.startMinutes < b.endMinutes);
  const blockers = [...recurringBlockers, ...dateSpecificBlockers];
  const interval = Number(config.slotIntervalMinutes) || 60;

  if (
    Number.isNaN(startTotalMinutes) ||
    Number.isNaN(endTotalMinutes) ||
    interval <= 0 ||
    startTotalMinutes >= endTotalMinutes
  ) {
    return slots;
  }

  const globalState = getGlobalAvailability(dateStr, config);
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
  const maxPerSlot = Number(config.maxVisitorsPerSlot) || 10;
  const maxPerDay = Number(config.maxVisitorsPerDay) || 25;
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
      // Hard block (past/closed/blocked date) - never overridable.
      isAvailable = false;
      reason = globalState.reason;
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
  existingBookings: Booking[]
): DailyCapacity {
  const globalState = getGlobalAvailability(dateStr, config);
  const today = todayString();
  const isPast = dateStr < today;
  const isToday = dateStr === today;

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
  const maxPerDay = Number(config.maxVisitorsPerDay) || 25;
  const thresholds = normalizeCapacityThresholdsLocal(config);
  const utilization = maxPerDay > 0 ? (totalVisitors / maxPerDay) * 100 : 0;

  let status: DailyCapacity['status'] = 'available';
  if (globalState.isPast) {
    status = 'past';
  } else if (globalState.isClosedDay || globalState.isBlocked) {
    status = 'closed';
  } else if (utilization >= thresholds.fullAt) {
    status = 'full';
  } else if (utilization >= thresholds.moderateAt) {
    status = 'moderate';
  }

  return {
    date: dateStr,
    totalVisitors,
    totalBookings,
    confirmedVisitors,
    pendingVisitors,
    isBlocked: globalState.isBlocked,
    isPast: globalState.isPast,
    isClosedDay: globalState.isClosedDay,
    status
  };
}
