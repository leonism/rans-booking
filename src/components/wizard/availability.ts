import { normalizeTimezone } from '@/src/utils/date';
import type { DailyCapacity, SystemConfig, TimeSlotOption } from '@/src/types/booking';
import { getGlobalAvailability } from '@/src/data/mockDatabase';

export type PublicAvailabilityMap = Record<
  string,
  Array<{
    start: string;
    end: string;
    remainingCapacity: number;
    isAvailable: boolean;
    reason?: string;
    warning?: string;
  }>
>;

export function slotsFromAvailability(
  _dateStr: string,
  config: SystemConfig,
  slots: PublicAvailabilityMap[string]
): TimeSlotOption[] {
  const maxPerSlot = Number(config.maxVisitorsPerSlot) || 10;
  return slots.map((slot) => {
    const remaining = Math.max(0, Number(slot.remainingCapacity) || 0);
    return {
      start: slot.start,
      end: slot.end,
      formatted: `${slot.start} - ${slot.end} ${normalizeTimezone(config.timezone)}`,
      currentBookedVisitors: Math.max(0, maxPerSlot - remaining),
      remainingCapacity: remaining,
      isAvailable: !!slot.isAvailable,
      reason: slot.reason || '',
      ...(slot.warning ? { warning: slot.warning } : {})
    };
  });
}

export function dailyCapacityFromAvailability(
  dateStr: string,
  config: SystemConfig,
  slots: PublicAvailabilityMap[string],
  purpose?: string
): DailyCapacity {
  const globalState = getGlobalAvailability(dateStr, config, purpose);
  const eventDay = (globalState as any).eventDay;
  const isEventDay = !!(globalState as any).isEventDay;
  const coverage = (eventDay?.coverage === 'time_window' ? 'time_window' : 'full_day') as 'full_day' | 'time_window';
  const purposeValue = String(purpose ?? '').trim();
  const isEventPurpose = !!eventDay && purposeValue !== '' && purposeValue === eventDay.purposeId;
  const eventOverridesApply = !!isEventDay && (coverage === 'full_day' ? (purpose === undefined || isEventPurpose) : isEventPurpose);
  const maxPerSlot = Number(eventOverridesApply ? (config.specialEventDays?.find((e: any) => e.id === eventDay?.id)?.maxVisitorsPerSlot ?? config.maxVisitorsPerSlot) : config.maxVisitorsPerSlot) || 10;
  const maxPerDay = Number(eventOverridesApply ? (config.specialEventDays?.find((e: any) => e.id === eventDay?.id)?.maxVisitorsTotal ?? config.maxVisitorsPerDay) : config.maxVisitorsPerDay) || 25;
  const totalVisitors = slots.reduce((sum, slot) => {
    const remaining = Math.max(0, Number(slot.remainingCapacity) || 0);
    return sum + Math.max(0, maxPerSlot - remaining);
  }, 0);

  let status: DailyCapacity['status'] = 'available';
  if (globalState.isPast) {
    status = 'past';
  } else if (!globalState.available && (globalState.isClosedDay || globalState.isBlocked || (isEventDay && coverage === 'full_day' && purposeValue !== '' && !isEventPurpose))) {
    status = 'closed';
  } else if (totalVisitors >= maxPerDay) {
    status = 'full';
  } else if (totalVisitors >= maxPerDay * 0.7) {
    status = 'moderate';
  } else if (isEventDay && coverage === 'full_day') {
    status = 'event';
  }

  return {
    date: dateStr,
    totalVisitors,
    totalBookings: 0,
    confirmedVisitors: totalVisitors,
    pendingVisitors: 0,
    isBlocked: globalState.isBlocked,
    isPast: globalState.isPast,
    isClosedDay: globalState.isClosedDay && !(isEventDay && coverage === 'full_day'),
    status,
    ...(isEventDay ? { isEventDay: true, eventTitle: eventDay?.title, eventPurposeId: eventDay?.purposeId, eventCoverage: coverage } : {})
  };
}
