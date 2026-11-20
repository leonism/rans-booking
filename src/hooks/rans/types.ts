export interface AvailabilitySlot {
  start: string;
  end: string;
  remainingCapacity: number;
  isAvailable: boolean;
  reason?: string;
  warning?: string;
}

/** Sanitized per-date availability returned by the public feed. */
export type PublicAvailabilityMap = Record<string, AvailabilitySlot[]>;
