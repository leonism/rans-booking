import type { OperationPolicies } from '@/src/types/booking';

/**
 * Defaults are intentionally strict/legacy-safe: no overrides are allowed
 * until an admin explicitly enables them in the configuration.
 */
export const DEFAULT_OPERATION_POLICIES: OperationPolicies = {
  blockedSlotOverride: {
    enabled: false,
    allow: 'admin',
    enforceSlotCapacity: false,
    enforceDailyCapacity: false
  },
  leadTimeOverride: { allowAdmin: false },
  slotCapacityOverride: { allowAdmin: false },
  dailyCapacityOverride: { allowAdmin: false }
};

export function cloneDefaultOperationPolicies(): OperationPolicies {
  return {
    blockedSlotOverride: { ...DEFAULT_OPERATION_POLICIES.blockedSlotOverride },
    leadTimeOverride: { ...DEFAULT_OPERATION_POLICIES.leadTimeOverride },
    slotCapacityOverride: { ...DEFAULT_OPERATION_POLICIES.slotCapacityOverride },
    dailyCapacityOverride: { ...DEFAULT_OPERATION_POLICIES.dailyCapacityOverride }
  };
}

export function normalizeOperationPolicies(value: unknown): OperationPolicies {
  const defaults = cloneDefaultOperationPolicies();
  if (!value || typeof value !== 'object') return defaults;
  const raw = value as any;

  const b = raw.blockedSlotOverride && typeof raw.blockedSlotOverride === 'object' ? raw.blockedSlotOverride : {};
  const allowRaw = String(b.allow ?? defaults.blockedSlotOverride.allow);
  const allow: OperationPolicies['blockedSlotOverride']['allow'] =
    allowRaw === 'none' || allowRaw === 'public' || allowRaw === 'admin' || allowRaw === 'both'
      ? allowRaw
      : defaults.blockedSlotOverride.allow;

  const lead = raw.leadTimeOverride && typeof raw.leadTimeOverride === 'object' ? raw.leadTimeOverride : {};
  const slotCap = raw.slotCapacityOverride && typeof raw.slotCapacityOverride === 'object' ? raw.slotCapacityOverride : {};
  const dayCap = raw.dailyCapacityOverride && typeof raw.dailyCapacityOverride === 'object' ? raw.dailyCapacityOverride : {};

  return {
    blockedSlotOverride: {
      enabled: b.enabled === true || b.enabled === 'true',
      allow,
      enforceSlotCapacity: b.enforceSlotCapacity === true || b.enforceSlotCapacity === 'true',
      enforceDailyCapacity: b.enforceDailyCapacity === true || b.enforceDailyCapacity === 'true'
    },
    leadTimeOverride: {
      allowAdmin: lead.allowAdmin === true || lead.allowAdmin === 'true'
    },
    slotCapacityOverride: {
      allowAdmin: slotCap.allowAdmin === true || slotCap.allowAdmin === 'true'
    },
    dailyCapacityOverride: {
      allowAdmin: dayCap.allowAdmin === true || dayCap.allowAdmin === 'true'
    }
  };
}
