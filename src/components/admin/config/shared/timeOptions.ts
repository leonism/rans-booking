import type { SystemConfig } from '@/src/types/booking';

function toMinutes(t: string): number {
  const m = String(t || '').match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return NaN;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h < 0 || h > 23 || min < 0 || min > 59) return NaN;
  return h * 60 + min;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function minutesToHHmm(totalMinutes: number): string {
  const m = ((totalMinutes % 1440) + 1440) % 1440;
  return `${pad2(Math.floor(m / 60))}:${pad2(m % 60)}`;
}

/**
 * Build selectable time options aligned to operating hours and slot interval.
 * Includes `end` when it lands exactly on an interval boundary.
 */
export function buildTimeOptions(start: string, end: string, intervalMinutes: number): string[] {
  const s = toMinutes(start);
  const e = toMinutes(end);
  const step = Math.max(5, Math.floor(Number(intervalMinutes) || 60));
  if (!Number.isFinite(s) || !Number.isFinite(e) || e <= s) return [];

  const out: string[] = [];
  for (let m = s; m <= e; m += step) {
    out.push(minutesToHHmm(m));
    if (out.length > 500) break; // safety
  }
  return out;
}

export function buildConfigTimeOptions(config: Pick<SystemConfig, 'operatingHoursStart' | 'operatingHoursEnd' | 'slotIntervalMinutes'>): string[] {
  return buildTimeOptions(
    String(config.operatingHoursStart || '09:00'),
    String(config.operatingHoursEnd || '16:30'),
    Number(config.slotIntervalMinutes) || 60
  );
}
