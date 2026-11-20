export const DEFAULT_CARD_ORDER = ['trend', 'purpose', 'upcoming', 'status'] as const;

export type KpiCardId = (typeof DEFAULT_CARD_ORDER)[number];

export interface RegistrationTrendPoint {
  day: string;
  label: string;
  registrations: number;
}

export interface UpcomingLoadPoint {
  day: string;
  label: string;
  approved: number;
  pending: number;
}

export interface StatusBreakdown {
  pending: number;
  approved: number;
  completed: number;
  declined: number;
  cancelled: number;
}

export interface PurposeBreakdownPoint {
  purpose: string;
  label: string;
  count: number;
}

export interface StatusChartPoint {
  key: string;
  label: string;
  value: number;
  color: string;
}
