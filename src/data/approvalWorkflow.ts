import type { ApprovalWorkflowPolicy, Booking, SystemConfig, VisitPurposeApprovalMode, VisitPurposeOption } from '@/src/types/booking';
import { normalizeVisitPurposes } from '@/src/data/visitPurposes';

export const DEFAULT_APPROVAL_WORKFLOW: ApprovalWorkflowPolicy = {
  autoApproveConditions: {
    enabled: false,
    maxVisitorCount: undefined,
    allowedPurposeIds: [],
    allowedDays: []
  },
  requireDeclineReason: false,
  requireCancelReason: false,
  allowCancelApproved: true,
  pendingSlaNotifyHours: 0,
  publicSelfServiceEnabled: false,
  publicCancelEnabled: true,
  publicRescheduleEnabled: true
};

function toOptionalNonNegativeInt(value: unknown): number | undefined {
  if (value === null || value === undefined || value === '') return undefined;
  const n = Number(value);
  if (!Number.isFinite(n)) return undefined;
  const i = Math.floor(n);
  if (i < 0) return undefined;
  return Math.min(100000, i);
}

function normalizeIdList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of value) {
    const id = String(item ?? '').trim();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    out.push(id);
  }
  return out;
}

function normalizeDays(value: unknown): number[] {
  if (!Array.isArray(value)) return [];
  const out: number[] = [];
  const seen = new Set<number>();
  for (const item of value) {
    const n = Number(item);
    if (!Number.isFinite(n)) continue;
    const day = Math.floor(n);
    if (day < 0 || day > 6 || seen.has(day)) continue;
    seen.add(day);
    out.push(day);
  }
  return out.sort((a, b) => a - b);
}

export function normalizeApprovalWorkflow(value: unknown): ApprovalWorkflowPolicy {
  const defaults = DEFAULT_APPROVAL_WORKFLOW;
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {
      autoApproveConditions: { enabled: false, allowedPurposeIds: [], allowedDays: [] },
      requireDeclineReason: defaults.requireDeclineReason,
      requireCancelReason: defaults.requireCancelReason,
      allowCancelApproved: defaults.allowCancelApproved,
      pendingSlaNotifyHours: defaults.pendingSlaNotifyHours,
      publicSelfServiceEnabled: defaults.publicSelfServiceEnabled,
      publicCancelEnabled: defaults.publicCancelEnabled,
      publicRescheduleEnabled: defaults.publicRescheduleEnabled
    };
  }
  const raw = value as any;
  const condRaw = raw.autoApproveConditions && typeof raw.autoApproveConditions === 'object' && !Array.isArray(raw.autoApproveConditions)
    ? raw.autoApproveConditions
    : {};

  const maxVisitorCount = toOptionalNonNegativeInt(condRaw.maxVisitorCount);
  const pendingSla = toOptionalNonNegativeInt(raw.pendingSlaNotifyHours);

  return {
    autoApproveConditions: {
      enabled: condRaw.enabled === true || condRaw.enabled === 'true',
      ...(maxVisitorCount !== undefined && maxVisitorCount > 0 ? { maxVisitorCount } : {}),
      allowedPurposeIds: normalizeIdList(condRaw.allowedPurposeIds),
      allowedDays: normalizeDays(condRaw.allowedDays)
    },
    requireDeclineReason: raw.requireDeclineReason === true || raw.requireDeclineReason === 'true',
    requireCancelReason: raw.requireCancelReason === true || raw.requireCancelReason === 'true',
    allowCancelApproved:
      raw.allowCancelApproved === undefined
        ? defaults.allowCancelApproved
        : raw.allowCancelApproved === true || raw.allowCancelApproved === 'true',
    pendingSlaNotifyHours: pendingSla ?? 0,
    publicSelfServiceEnabled:
      raw.publicSelfServiceEnabled === undefined
        ? defaults.publicSelfServiceEnabled
        : raw.publicSelfServiceEnabled === true || raw.publicSelfServiceEnabled === 'true',
    publicCancelEnabled:
      raw.publicCancelEnabled === undefined
        ? defaults.publicCancelEnabled
        : raw.publicCancelEnabled === true || raw.publicCancelEnabled === 'true',
    publicRescheduleEnabled:
      raw.publicRescheduleEnabled === undefined
        ? defaults.publicRescheduleEnabled
        : raw.publicRescheduleEnabled === true || raw.publicRescheduleEnabled === 'true'
  };
}

export function normalizeVisitPurposeApprovalMode(value: unknown): VisitPurposeApprovalMode | undefined {
  const v = String(value ?? '').trim();
  if (v === 'manual' || v === 'auto_confirm') return v;
  if (v === 'inherit') return 'inherit';
  return undefined;
}

export function getEffectiveBaseApprovalMode(config: SystemConfig, purposeId: string): 'manual' | 'auto_confirm' {
  const purposes = normalizeVisitPurposes(config.visitPurposes);
  const selected = purposes.find((p) => p.id === String(purposeId || '').trim());
  const purposeMode = selected?.approvalMode;
  if (purposeMode === 'manual' || purposeMode === 'auto_confirm') return purposeMode;
  return config.approvalMode === 'auto_confirm' ? 'auto_confirm' : 'manual';
}

function getVisitDayOfWeek(dateStr: string): number | null {
  const m = String(dateStr || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (Number.isNaN(d.getTime())) return null;
  return d.getDay();
}

export function matchesAutoApproveConditions(
  config: SystemConfig,
  input: { purpose: string; visitorCount: number; visitDate: string }
): boolean {
  const workflow = normalizeApprovalWorkflow(config.approvalWorkflow);
  const cond = workflow.autoApproveConditions;
  if (!cond.enabled) return false;

  if (cond.maxVisitorCount !== undefined && cond.maxVisitorCount > 0) {
    if ((Number(input.visitorCount) || 0) > cond.maxVisitorCount) return false;
  }
  if (Array.isArray(cond.allowedPurposeIds) && cond.allowedPurposeIds.length > 0) {
    if (!cond.allowedPurposeIds.includes(String(input.purpose || '').trim())) return false;
  }
  if (Array.isArray(cond.allowedDays) && cond.allowedDays.length > 0) {
    const dow = getVisitDayOfWeek(input.visitDate);
    if (dow === null || !cond.allowedDays.includes(dow)) return false;
  }
  return true;
}

/**
 * Resolves initial booking status on creation using global approval mode,
 * per-purpose approval mode, and optional auto-approve conditions.
 */
export function resolveInitialBookingStatus(
  config: SystemConfig,
  input: { purpose: string; visitorCount: number; visitDate: string }
): 'pending' | 'approved' {
  if (matchesAutoApproveConditions(config, input)) return 'approved';
  const base = getEffectiveBaseApprovalMode(config, input.purpose);
  return base === 'auto_confirm' ? 'approved' : 'pending';
}

export function canTransitionBookingStatus(args: {
  config: SystemConfig;
  currentStatus: Booking['status'];
  nextStatus: Booking['status'];
  adminNotes?: string;
}): { ok: true } | { ok: false; error: string } {
  const { config, currentStatus, nextStatus } = args;
  const notes = String(args.adminNotes ?? '').trim();
  if (currentStatus === nextStatus) return { ok: true };

  const workflow = normalizeApprovalWorkflow(config.approvalWorkflow);
  if (nextStatus === 'declined' && workflow.requireDeclineReason && !notes) {
    return { ok: false, error: 'Catatan/alasan wajib diisi saat menolak reservasi.' };
  }
  if (nextStatus === 'cancelled' && workflow.requireCancelReason && !notes) {
    return { ok: false, error: 'Catatan/alasan wajib diisi saat membatalkan reservasi.' };
  }
  if (currentStatus === 'approved' && nextStatus === 'cancelled' && workflow.allowCancelApproved === false) {
    return { ok: false, error: 'Reservasi yang sudah disetujui tidak dapat dibatalkan berdasarkan kebijakan saat ini.' };
  }

  // Preserve existing flexibility for other transitions.
  return { ok: true };
}
