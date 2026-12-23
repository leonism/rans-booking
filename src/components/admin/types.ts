import type {
  ActivityLogQuery,
  ActivityLogResult,
  AdminLoginResult,
  AdminRole,
  Booking,
  BookingStatus,
  BookingStatusHistoryEntry,
  DataMode,
  NewBookingInput,
  SubmitBookingResult,
  SystemConfig
} from '@/src/types/booking';

export type AdminTabId = 'bookings' | 'calendar' | 'reservation' | 'notifications' | 'logs' | 'access' | 'settings' | 'profile';

export type StatusFilter = string;

export type EmailTemplateKey =
  | 'pendingRegistration'
  | 'approvalNotification'
  | 'scheduleChange'
  | 'cancellation'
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
  /** Legacy coarse role retained for compatibility. */
  adminRole?: AdminRole;
  /** Authenticated admin identity/permissions from the server session. */
  sessionUser?: { id?: string; email?: string; displayName?: string; username?: string; avatarUrl?: string; roleId?: string; roleName?: string; permissions?: string[] } | null;
  /** Permission check for presentation only; backend re-checks every request. */
  hasPermission?: (permission: string) => boolean;
  isDemo?: boolean;
  accessApi?: import('@/src/types/rbac').AccessApi;
  onProfileUpdated?: (user: import('@/src/types/booking').AdminSessionUser) => void;
  onLogin: (key: string) => Promise<AdminLoginResult>;
  onGoogleLogin?: (credential: string) => Promise<AdminLoginResult>;
  onSetWebhookUrl: (url: string) => void;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<SystemConfig | null>;
  onUpdateBookingStatus: (id: string, status: BookingStatus, adminNotes?: string, skipNotification?: boolean) => Promise<boolean>;
  onUpdateBookingSchedule: (id: string, visitDate: string, timeSlotStart: string, skipNotification?: boolean) => Promise<SubmitBookingResult>;
  onCreateBooking: (data: NewBookingInput) => Promise<SubmitBookingResult>;
  onSendTestEmail: (subject: string, body: string, additionalRecipients?: string[]) => Promise<{ ok: boolean; message: string }>;
  onTestCalendarConnection?: (calendarId?: string) => Promise<{ ok: boolean; message: string; calendarName?: string }>;
  onSyncBookingCalendar?: (id: string) => Promise<{ ok: boolean; message?: string; booking?: Booking }>;
  onFetchActivityLogs?: (query: ActivityLogQuery) => Promise<ActivityLogResult>;
  onFetchBookingStatusHistory?: (bookingId: string) => Promise<BookingStatusHistoryEntry[]>;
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
  /** Human-readable build timestamp embedded at build time. */
  buildTimestamp?: string;
  /** Human-readable build progress string (version + build number + timestamp). */
  buildProgress?: string;
  /** Server time reported by Apps Script at ping time. */
  serverTime?: string;
}

export interface TestStatus {
  testing: boolean;
  success?: boolean;
  message?: string;
}
