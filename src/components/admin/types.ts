import type {
  ActivityLogQuery,
  ActivityLogResult,
  AdminLoginResult,
  AdminRole,
  Booking,
  BookingStatus,
  DataMode,
  NewBookingInput,
  SubmitBookingResult,
  SystemConfig
} from '@/src/types/booking';

export type AdminTabId = 'bookings' | 'calendar' | 'emails' | 'logs' | 'config' | 'sheets';

export type StatusFilter = string;

export type EmailTemplateKey =
  | 'pendingRegistration'
  | 'approvalNotification'
  | 'scheduleChange'
  | 'rejectionNotification'
  | 'visitReminder'
  | 'thankYouNote';

export type EmailEditorMode = 'code' | 'preview';

export interface AdminDashboardProps {
  config: SystemConfig;
  bookings: Booking[];
  dataMode: DataMode | null;
  lastSyncedAt?: number | null;
  adminDataReady?: boolean;
  isAuthenticated: boolean;
  /** Owner can write; viewer is read-only (enforced by the backend too). */
  adminRole?: AdminRole;
  onLogin: (key: string) => Promise<AdminLoginResult>;
  onSetWebhookUrl: (url: string) => void;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<SystemConfig | null>;
  onUpdateBookingStatus: (id: string, status: BookingStatus, adminNotes?: string, skipNotification?: boolean) => Promise<boolean>;
  onUpdateBookingSchedule: (id: string, visitDate: string, timeSlotStart: string, skipNotification?: boolean) => Promise<SubmitBookingResult>;
  onCreateBooking: (data: NewBookingInput) => Promise<SubmitBookingResult>;
  onSendTestEmail: (subject: string, body: string) => Promise<{ ok: boolean; message: string }>;
  onTestCalendarConnection?: (calendarId?: string) => Promise<{ ok: boolean; message: string; calendarName?: string }>;
  onSyncBookingCalendar?: (id: string) => Promise<{ ok: boolean; message?: string; booking?: Booking }>;
  onFetchActivityLogs?: (query: ActivityLogQuery) => Promise<ActivityLogResult>;
  onRefresh?: () => Promise<void> | void;
  onLogout?: () => void;
  syncError: string;
  onClearSyncError: () => void;
}

export interface PingResult {
  success: boolean;
  message: string;
  version?: string;
  /** Deployment build identifier reported by the live Apps Script code. */
  buildId?: string;
}

export interface TestStatus {
  testing: boolean;
  success?: boolean;
  message?: string;
}
