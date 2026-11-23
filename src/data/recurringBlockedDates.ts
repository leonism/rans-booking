import type { BlockedDate, RecurringBlockedDate, RecurringBlockedDayOfMonth, RecurringBlockedNthWeekday } from '@/src/types/booking';
import { parseDateString } from '@/src/utils/date';

export const DEFAULT_RECURRING_BLOCKED_DATES: RecurringBlockedDate[] = [];

function toPositiveInt(value: unknown): number | null {
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  const i = Math.floor(n);
  return i;
}

function normalizeMonths(value: unknown): number[] | undefined {
  if (!Array.isArray(value) || value.length === 0) return undefined;
  const months = Array.from(
    new Set(
      value
        .map((m) => toPositiveInt(m))
        .filter((m): m is number => m !== null && m >= 1 && m <= 12)
    )
  ).sort((a, b) => a - b);
  return months.length > 0 ? months : undefined;
}

function normalizeId(value: unknown, fallback: string): string {
  const id = String(value ?? '').trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40);
  return id || fallback;
}

function normalizeReason(value: unknown): string {
  return String(value ?? '').trim().slice(0, 120) || 'Agenda internal berulang';
}

export function normalizeRecurringBlockedDates(value: unknown): RecurringBlockedDate[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const result: RecurringBlockedDate[] = [];

  for (let i = 0; i < value.length; i += 1) {
    const raw = value[i] as any;
    if (!raw || typeof raw !== 'object') continue;
    const type = String(raw.type || '').trim();
    let id = normalizeId(raw.id, `recurring-${i + 1}`);
    let n = 2;
    while (seen.has(id)) {
      id = `${normalizeId(raw.id, `recurring-${i + 1}`)}-${n++}`;
    }
    const reason = normalizeReason(raw.reason);
    const months = normalizeMonths(raw.months);

    if (type === 'day_of_month') {
      const day = toPositiveInt(raw.day);
      if (day === null || day < 1 || day > 31) continue;
      seen.add(id);
      const rule: RecurringBlockedDayOfMonth = { id, type: 'day_of_month', day, reason, ...(months ? { months } : {}) };
      result.push(rule);
      continue;
    }

    if (type === 'nth_weekday') {
      const weekday = toPositiveInt(raw.weekday);
      const nth = toPositiveInt(raw.nth);
      if (weekday === null || weekday < 0 || weekday > 6) continue;
      if (nth === null || (nth < -1 || nth === 0 || nth > 5)) continue;
      seen.add(id);
      const rule: RecurringBlockedNthWeekday = {
        id,
        type: 'nth_weekday',
        weekday,
        nth: nth as 1 | 2 | 3 | 4 | 5 | -1,
        reason,
        ...(months ? { months } : {})
      };
      result.push(rule);
    }
  }

  return result;
}

function nthWeekdayOfMonth(year: number, monthIndex: number, weekday: number, nth: number): number | null {
  if (nth === -1) {
    // last occurrence: start from last day of month
    const last = new Date(year, monthIndex + 1, 0);
    const lastDow = last.getDay();
    const diff = (lastDow - weekday + 7) % 7;
    return last.getDate() - diff;
  }
  const first = new Date(year, monthIndex, 1);
  const firstDow = first.getDay();
  const offset = (weekday - firstDow + 7) % 7;
  const day = 1 + offset + (nth - 1) * 7;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  return day <= daysInMonth ? day : null;
}

export function matchesRecurringBlockedDate(dateStr: string, rule: RecurringBlockedDate): boolean {
  const d = parseDateString(dateStr);
  if (Number.isNaN(d.getTime())) return false;
  const year = d.getFullYear();
  const monthIndex = d.getMonth(); // 0-11
  const month1 = monthIndex + 1;
  const dayOfMonth = d.getDate();
  const weekday = d.getDay();

  if (Array.isArray(rule.months) && rule.months.length > 0 && !rule.months.includes(month1)) {
    return false;
  }

  if (rule.type === 'day_of_month') {
    return dayOfMonth === rule.day;
  }

  if (rule.type === 'nth_weekday') {
    if (weekday !== rule.weekday) return false;
    const targetDay = nthWeekdayOfMonth(year, monthIndex, rule.weekday, rule.nth);
    return targetDay === dayOfMonth;
  }

  return false;
}

export function findRecurringBlockedDate(
  dateStr: string,
  rules: unknown
): (RecurringBlockedDate & { matchedDate: string }) | null {
  const normalized = normalizeRecurringBlockedDates(rules);
  for (const rule of normalized) {
    if (matchesRecurringBlockedDate(dateStr, rule)) {
      return { ...rule, matchedDate: dateStr };
    }
  }
  return null;
}

/** Virtual blocked-date representation for UI display of recurring matches. */
export function recurringRuleToBlockedDateLike(rule: RecurringBlockedDate, dateStr: string): BlockedDate {
  return {
    id: `recurring:${rule.id}:${dateStr}`,
    date: dateStr,
    reason: rule.reason
  };
}
