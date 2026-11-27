import type { DateSpecificTimeSlotBlocker } from '@/src/types/booking';
import { timeToMinutes } from '@/src/utils/date';

export const DEFAULT_DATE_SPECIFIC_TIME_SLOT_BLOCKERS: DateSpecificTimeSlotBlocker[] = [];

function normalizeTimeHHmm(value: unknown): string {
  const text = String(value ?? '').trim();
  const match = text.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return '';
  const hh = Math.min(23, Math.max(0, Number(match[1])));
  const mm = Math.min(59, Math.max(0, Number(match[2])));
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

function normalizeDate(value: unknown): string {
  const text = String(value ?? '').trim().slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(text) ? text : '';
}

function slugifyId(value: string): string {
  return String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

export function normalizeDateSpecificTimeSlotBlockers(value: unknown): DateSpecificTimeSlotBlocker[] {
  if (!Array.isArray(value)) return DEFAULT_DATE_SPECIFIC_TIME_SLOT_BLOCKERS.map((b) => ({ ...b }));
  const seen = new Set<string>();
  const out: DateSpecificTimeSlotBlocker[] = [];
  for (const item of value) {
    if (!item || typeof item !== 'object') continue;
    const raw = item as any;
    const date = normalizeDate(raw.date);
    const startTime = normalizeTimeHHmm(raw.startTime ?? raw.start);
    const endTime = normalizeTimeHHmm(raw.endTime ?? raw.end);
    if (!date || !startTime || !endTime) continue;
    if (timeToMinutes(startTime) >= timeToMinutes(endTime)) continue;
    const reason = String(raw.reason ?? raw.label ?? '').trim() || 'Waktu Tidak Tersedia';
    let id = String(raw.id ?? '').trim() || slugifyId(`${date}-${startTime}-${endTime}`) || `date-blocker-${out.length + 1}`;
    id = id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) || `date-blocker-${out.length + 1}`;
    let uniqueId = id;
    let n = 2;
    while (seen.has(uniqueId)) uniqueId = `${id}-${n++}`;
    seen.add(uniqueId);
    out.push({ id: uniqueId, date, startTime, endTime, reason });
  }
  return out;
}
