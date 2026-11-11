export type BookingPurpose =
  | 'silaturahmi'
  | 'donation'
  | 'celebration'
  | 'volunteering'
  | 'other';

export type BookingStatus =
  | 'pending'
  | 'approved'
  | 'declined'
  | 'completed'
  | 'cancelled';

export interface Booking {
  id: string;
  createdAt: string;
  visitorName: string;
  email: string;
  whatsapp: string;
  organization?: string;
  visitDate: string; // YYYY-MM-DD
  timeSlotStart: string; // HH:mm
  timeSlotEnd: string; // HH:mm
  visitorCount: number;
  purpose: BookingPurpose;
  donationNotes: string;
  status: BookingStatus;
  adminNotes?: string;
  reminderSent: boolean;
  thankYouSent: boolean;
  confirmationCode: string;
}

export interface BlockedDate {
  id: string;
  date: string; // YYYY-MM-DD
  reason: string;
}

export interface EmailTemplateItem {
  subject: string;
  body: string;
  description: string;
}

export interface EmailTemplates {
  pendingRegistration: EmailTemplateItem;
  approvalNotification: EmailTemplateItem;
  thankYouNote: EmailTemplateItem;
}

export interface SystemConfig {
  organizationName: string;
  location: string;
  contactPhone: string;
  contactEmail: string;
  slotIntervalMinutes: number; // e.g. 30, 45, 60, 90
  operatingHoursStart: string; // "09:00"
  operatingHoursEnd: string; // "16:30"
  breakStartTime: string; // "11:30"
  breakEndTime: string; // "13:00"
  operatingDays: number[]; // 0 = Sun, 1 = Mon, ..., 6 = Sat
  approvalMode: 'manual' | 'auto_confirm';
  maxVisitorsPerSlot: number;
  maxVisitorsPerDay: number;
  leadTimeHours: number;
  googleSheetWebhookUrl: string;
  googleSheetId: string;
  emailNotificationAdmin: boolean;
  emailNotificationVisitor: boolean;
  reminderLeadHours: number;
  thankYouDelayHours: number;
  blockedDates: BlockedDate[];
  emailTemplates?: EmailTemplates;
}

export interface DailyCapacity {
  date: string;
  totalVisitors: number;
  totalBookings: number;
  isBlocked: boolean;
  isPast: boolean;
  isClosedDay: boolean;
  status: 'available' | 'moderate' | 'full' | 'closed' | 'past';
}

export interface TimeSlotOption {
  start: string;
  end: string;
  formatted: string;
  currentBookedVisitors: number;
  remainingCapacity: number;
  isAvailable: boolean;
  reason?: string;
}
