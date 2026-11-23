import type { DayOperatingHours, OperatingHoursByDay, SystemConfig } from '@/src/types/booking';
import { timeToMinutes } from '@/src/utils/date';

export const DEFAULT_OPERATING_HOURS_BY_DAY: OperatingHoursByDay = {};

function normalizeHHmm(value: unknown): string {
  const text = String(value ?? '').trim();
  const match = text.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return '';
  const hh = Math.min(23, Math.max(0, Number(match[1])));
  const mm = Math.min(59, Math.max(0, Number(match[2])));
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

function isValidRange(start: string, end: string): boolean {
  if (!start || !end) return false;
  return timeToMinutes(start) < timeToMinutes(end);
}

/**
 * Normalizes per-day operating hours overrides.
 * Accepts keys "0"-"6" (or numeric equivalents). Invalid entries are dropped.
 */
export function normalizeOperatingHoursByDay(value: unknown): OperatingHoursByDay {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {};
  }

  const result: OperatingHoursByDay = {};
  const raw = value as Record<string, any>;
  for (let day = 0; day <= 6; day += 1) {
    const key = String(day);
    const entry = raw[key] ?? raw[day as unknown as string];
    if (!entry || typeof entry !== 'object') continue;
    const start = normalizeHHmm(entry.start);
    const end = normalizeHHmm(entry.end);
    if (!isValidRange(start, end)) continue;
    result[key] = { start, end };
  }
  return result;
}

/** Returns effective operating hours for a weekday (0-6), falling back to global config hours. */
export function getEffectiveOperatingHoursForDay(
  dayOfWeek: number,
  config: Pick<SystemConfig, 'operatingHoursStart' | 'operatingHoursEnd' | 'operatingHoursByDay'>
): DayOperatingHours {
  const globalStart = normalizeHHmm(config.operatingHoursStart) || '09:00';
  const globalEnd = normalizeHHmm(config.operatingHoursEnd) || '16:30';
  const key = String(dayOfWeek);
  const override = config.operatingHoursByDay?.[key];
  if (override) {
    const start = normalizeHHmm(override.start);
    const end = normalizeHHmm(override.end);
    if (isValidRange(start, end)) {
      return { start, end };
    }
  }
  // Ensure global is sane; if not, return as-is (slot engine will handle invalid ranges).
  return {
    start: globalStart || '09:00',
    end: globalEnd || '16:30'
  };
}

export function isSameOperatingHours(a: DayOperatingHours, b: DayOperatingHours): boolean {
  return a.start === b.start && a.end === b.end;
}
