import { DEFAULT_CONFIG } from '@/src/data/defaultConfig';

/**
 * Day values can arrive as numbers or numeric strings from old localStorage
 * snapshots or Google Sheets. `includes(2)` never matches "2", which would make
 * every date look closed. Normalize to unique integers 0 (Sun) - 6 (Sat).
 */
export function normalizeOperatingDays(value: unknown): number[] {
  if (!Array.isArray(value)) return DEFAULT_CONFIG.operatingDays.slice();
  const days = value
    .map((day) => Number(day))
    .filter((day) => Number.isInteger(day) && day >= 0 && day <= 6);
  return Array.from(new Set(days)).sort((a, b) => a - b);
}
