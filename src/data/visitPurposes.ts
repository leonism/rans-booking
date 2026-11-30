import type { VisitPurposeApprovalMode, VisitPurposeOption } from '@/src/types/booking';

export const DEFAULT_VISIT_PURPOSES: VisitPurposeOption[] = [
  {
    id: 'silaturahmi',
    label: 'Silaturahmi & Interaksi Kasih',
    description: 'Bermain dan menyapa langsung bayi & balita di area panti.'
  },
  {
    id: 'donation',
    label: 'Penyerahan Donasi Fisik',
    description: 'Menyerahkan susu formula, popok bayi, sembako, atau pakaian.'
  },
  {
    id: 'celebration',
    label: 'Syukuran / Tasyakuran',
    description: 'Berbagi kebahagiaan syukuran ulang tahun / nazar keluarga.'
  },
  {
    id: 'volunteering',
    label: 'Layanan Medis / Edukasi',
    description: 'Pemeriksaan kesehatan, stimulasi tumbuh kembang anak.'
  },
  {
    id: 'other',
    label: 'Lainnya',
    description: 'Tujuan kunjungan lainnya.'
  }
];

function toOptionalPositiveInt(value: unknown): number | undefined {
  if (value === null || value === undefined || value === '') return undefined;
  const n = Number(value);
  if (!Number.isFinite(n)) return undefined;
  const i = Math.floor(n);
  if (i < 1) return undefined;
  return Math.min(1000, i);
}

function normalizeVisitPurposeApprovalMode(value: unknown): VisitPurposeApprovalMode | undefined {
  const v = String(value ?? '').trim();
  if (v === 'manual' || v === 'auto_confirm') return v;
  if (v === 'inherit') return 'inherit';
  return undefined;
}

function slugifyPurposeId(value: string): string {
  return String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

/**
 * Normalizes configurable visit purpose options. Falls back to defaults when
 * missing/invalid so booking forms always have at least one selectable purpose.
 */
export function normalizeVisitPurposes(value: unknown): VisitPurposeOption[] {
  if (!Array.isArray(value) || value.length === 0) {
    return DEFAULT_VISIT_PURPOSES.map((p) => ({ ...p }));
  }
  const seen = new Set<string>();
  const normalized: VisitPurposeOption[] = [];
  for (const item of value) {
    if (!item || typeof item !== 'object') continue;
    const raw = item as any;
    const rawLabel = String(raw.label ?? '');
    const label = rawLabel.trim();
    let id = String(raw.id ?? '').trim() || slugifyPurposeId(label);
    if (!label && !id) continue;
    id = id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40);
    if (!id) id = `purpose-${normalized.length + 1}`;
    let uniqueId = id;
    let n = 2;
    while (seen.has(uniqueId)) uniqueId = `${id}-${n++}`;
    seen.add(uniqueId);
    const minVisitors = toOptionalPositiveInt(raw.minVisitors);
    let maxVisitors = toOptionalPositiveInt(raw.maxVisitors);
    if (minVisitors !== undefined && maxVisitors !== undefined && maxVisitors < minVisitors) {
      maxVisitors = minVisitors;
    }
    const rawExtraInstructions = String(raw.extraInstructions ?? '');
    const extraInstructions = rawExtraInstructions.trim().slice(0, 500);
    const approvalMode = normalizeVisitPurposeApprovalMode(raw.approvalMode);
    const isPublished = raw.isPublished === false || raw.isPublished === 'false' ? false : true;
    normalized.push({
      id: uniqueId,
      // Preserve in-progress spaces/clearing while editing; save/persist flows can enforce stricter rules.
      label: rawLabel !== '' ? rawLabel : (label ? rawLabel : ''),
      description: String(raw.description ?? ''),
      ...(minVisitors !== undefined ? { minVisitors } : {}),
      ...(maxVisitors !== undefined ? { maxVisitors } : {}),
      ...(raw.requiresOrganization === true || raw.requiresOrganization === 'true' ? { requiresOrganization: true } : {}),
      ...(raw.requiresDonationNotes === true || raw.requiresDonationNotes === 'true' ? { requiresDonationNotes: true } : {}),
      ...(extraInstructions ? { extraInstructions: rawExtraInstructions.slice(0, 500) } : {}),
      ...(approvalMode && approvalMode !== 'inherit' ? { approvalMode } : {}),
      isPublished
    });
  }
  return normalized.length > 0 ? normalized : DEFAULT_VISIT_PURPOSES.map((p) => ({ ...p }));
}

export function getDefaultVisitPurposeId(purposes?: VisitPurposeOption[]): string {
  const list = normalizeVisitPurposes(purposes);
  return list[0]?.id || DEFAULT_VISIT_PURPOSES[0].id;
}

export function resolvePurposeLabel(purposeId: string, purposes?: VisitPurposeOption[]): string {
  const id = String(purposeId || '').trim();
  const list = normalizeVisitPurposes(purposes);
  const match = list.find((p) => p.id === id);
  if (match) return match.label || match.id;
  const fallback = DEFAULT_VISIT_PURPOSES.find((p) => p.id === id);
  return fallback?.label || id || 'Lainnya';
}
