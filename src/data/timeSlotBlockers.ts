import type { TimeSlotBlocker } from '@/src/types/booking';
import { timeToMinutes } from '@/src/utils/date';

export const DEFAULT_TIME_SLOT_BLOCKERS: TimeSlotBlocker[] = [
  {
    id: 'istirahat-balita',
    label: 'Istirahat & Makan Siang Balita',
    startTime: '11:00',
    endTime: '13:00'
  }
];

function slugifyBlockerId(value: string): string {
  return String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

function normalizeTimeHHmm(value: unknown): string {
  const text = String(value ?? '').trim();
  const match = text.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return '';
  const hh = Math.min(23, Math.max(0, Number(match[1])));
  const mm = Math.min(59, Math.max(0, Number(match[2])));
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function normalizeTimeSlotBlockers(
  value: unknown,
  legacyStart?: unknown,
  legacyEnd?: unknown
): TimeSlotBlocker[] {
  const normalizeList = (arr: unknown[]): TimeSlotBlocker[] => {
    const seen = new Set<string>();
    const out: TimeSlotBlocker[] = [];
    for (const item of arr) {
      if (!item || typeof item !== 'object') continue;
      const raw = item as any;
      const label = String(raw.label ?? '').trim() || 'Waktu Tidak Tersedia';
      let id = String(raw.id ?? '').trim() || slugifyBlockerId(label) || `blocker-${out.length + 1}`;
      id = id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) || `blocker-${out.length + 1}`;
      let uniqueId = id;
      let n = 2;
      while (seen.has(uniqueId)) uniqueId = `${id}-${n++}`;
      seen.add(uniqueId);
      const startTime = normalizeTimeHHmm(raw.startTime ?? raw.start);
      const endTime = normalizeTimeHHmm(raw.endTime ?? raw.end);
      if (!startTime || !endTime) continue;
      if (timeToMinutes(startTime) >= timeToMinutes(endTime)) continue;
      out.push({ id: uniqueId, label, startTime, endTime });
    }
    return out;
  };

  if (Array.isArray(value)) {
    // Explicit array: respect it (can be empty to disable blockers)
    return normalizeList(value);
  }

  const legacyS = normalizeTimeHHmm(legacyStart);
  const legacyE = normalizeTimeHHmm(legacyEnd);
  if (legacyS && legacyE && timeToMinutes(legacyS) < timeToMinutes(legacyE)) {
    return [
      {
        id: DEFAULT_TIME_SLOT_BLOCKERS[0]?.id || 'istirahat-balita',
        label: DEFAULT_TIME_SLOT_BLOCKERS[0]?.label || 'Istirahat & Makan Siang Balita',
        startTime: legacyS,
        endTime: legacyE
      }
    ];
  }

  return DEFAULT_TIME_SLOT_BLOCKERS.map((b) => ({ ...b }));
}
