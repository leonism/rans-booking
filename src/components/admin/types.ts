import type {
  AdminLoginResult,
  Booking,
  BookingStatus,
  DataMode,
  SystemConfig
} from '../../types/booking';

export type AdminTabId = 'bookings' | 'calendar' | 'emails' | 'config' | 'sheets';

export type StatusFilter = string;

export type EmailTemplateKey = 'pendingRegistration' | 'approvalNotification' | 'thankYouNote';

export type EmailEditorMode = 'code' | 'preview';

export interface AdminDashboardProps {
  config: SystemConfig;
  bookings: Booking[];
  dataMode: DataMode | null;
  isAuthenticated: boolean;
  onLogin: (key: string) => Promise<AdminLoginResult>;
  onLogout: () => void;
  onSetWebhookUrl: (url: string) => void;
  onRefresh: () => Promise<void> | void;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<boolean>;
  onUpdateBookingStatus: (id: string, status: BookingStatus, adminNotes?: string) => Promise<boolean>;
  syncError: string;
  onClearSyncError: () => void;
}

export interface PingResult {
  success: boolean;
  message: string;
  version?: string;
}

export interface TestStatus {
  testing: boolean;
  success?: boolean;
  message?: string;
}
