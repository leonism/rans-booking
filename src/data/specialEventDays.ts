import type { SpecialEventCoverage, SpecialEventDay } from '@/src/types/booking';

export const DEFAULT_SPECIAL_EVENT_DAYS: SpecialEventDay[] = [];

function normalizeId(value: unknown, fallback: string): string {
  const id = String(value ?? '').trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60);
  return id || fallback;
}

function normalizeTime(value: unknown): string | undefined {
  const raw = String(value ?? '').trim();
  if (!/^\d{2}:\d{2}$/.test(raw)) return undefined;
  const [h, m] = raw.split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m) || h < 0 || h > 23 || m < 0 || m > 59) return undefined;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function normalizePositiveInt(value: unknown, min: number, max: number): number | undefined {
  if (value === null || value === undefined || value === '') return undefined;
  const n = Math.floor(Number(value));
  if (!Number.isFinite(n)) return undefined;
  return Math.min(max, Math.max(min, n));
}

export function getSpecialEventCoverage(event: Pick<SpecialEventDay, 'coverage'> | null | undefined): SpecialEventCoverage {
  return event?.coverage === 'time_window' ? 'time_window' : 'full_day';
}

export function isTimeWindowSpecialEvent(event: SpecialEventDay | null | undefined): event is SpecialEventDay & { coverage: 'time_window'; startTime: string; endTime: string } {
  return !!event && getSpecialEventCoverage(event) === 'time_window' && !!event.startTime && !!event.endTime && event.startTime < event.endTime;
}

/**
 * Normalizes special event days. Invalid rows are dropped. A valid row requires
 * a date, title, and purposeId. `coverage` defaults to `full_day` for backward
 * compatibility. `time_window` requires a valid start/end window.
 */
export function normalizeSpecialEventDays(value: unknown): SpecialEventDay[] {
  if (!Array.isArray(value)) return [];
  const seenIds = new Set<string>();
  const seenDates = new Set<string>();
  const result: SpecialEventDay[] = [];

  for (let i = 0; i < value.length; i += 1) {
    const raw = value[i] as any;
    if (!raw || typeof raw !== 'object') continue;
    const date = String(raw.date ?? '').trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    // One event day per date for now (keeps availability deterministic).
    if (seenDates.has(date)) continue;

    const title = String(raw.title ?? '').trim().slice(0, 120);
    const purposeId = String(raw.purposeId ?? '').trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40);
    if (!title || !purposeId) continue;

    const coverage: SpecialEventCoverage = raw.coverage === 'time_window' ? 'time_window' : 'full_day';
    const startTime = normalizeTime(raw.startTime);
    const endTime = normalizeTime(raw.endTime);
    const hasValidWindow = !!(startTime && endTime && startTime < endTime);
    if (coverage === 'time_window' && !hasValidWindow) continue;

    let id = normalizeId(raw.id, `event-${date}-${i + 1}`);
    let n = 2;
    while (seenIds.has(id)) id = `${normalizeId(raw.id, `event-${date}-${i + 1}`)}-${n++}`;
    seenIds.add(id);
    seenDates.add(date);

    const description = String(raw.description ?? '').trim().slice(0, 500);

    const event: SpecialEventDay = {
      id,
      date,
      title,
      purposeId,
      isPublished: raw.isPublished !== false,
      coverage,
      ...(description ? { description } : {}),
      ...(hasValidWindow ? { startTime, endTime } : {}),
      ...(normalizePositiveInt(raw.slotIntervalMinutes, 5, 480) !== undefined
        ? { slotIntervalMinutes: normalizePositiveInt(raw.slotIntervalMinutes, 5, 480) }
        : {}),
      ...(normalizePositiveInt(raw.maxVisitorsPerSlot, 1, 1000) !== undefined
        ? { maxVisitorsPerSlot: normalizePositiveInt(raw.maxVisitorsPerSlot, 1, 1000) }
        : {}),
      ...(normalizePositiveInt(raw.maxVisitorsTotal, 1, 100000) !== undefined
        ? { maxVisitorsTotal: normalizePositiveInt(raw.maxVisitorsTotal, 1, 100000) }
        : {})
    };
    result.push(event);
  }

  return result;
}

export function findSpecialEventDay(dateStr: string, eventDays?: SpecialEventDay[] | null): SpecialEventDay | null {
  const date = String(dateStr || '').trim();
  if (!date) return null;
  const list = normalizeSpecialEventDays(eventDays);
  return list.find((e) => e.date === date) || null;
}
