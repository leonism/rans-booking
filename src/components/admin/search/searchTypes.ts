import type { Booking } from '@/src/types/booking';
import type { AdminTabId } from '@/src/components/admin/types';

export type ConfigSubTabId = 'availability' | 'operating-days' | 'time-blockers' | 'special-events' | 'blocked-dates' | 'recurring-blocked-dates' | 'blocked-slot-policy' | 'reservation' | 'reservation-automation' | 'quota' | 'identity' | 'form-policy' | 'notifications' | 'admin-notifications' | 'automation' | 'calendar-settings' | 'emails' | 'public' | 'public-whatsapp' | 'public-links' | 'profile-contact' | 'security-display' | 'display-format' | 'sheets';

export type SearchNavigationTarget =
  | { type: 'tab'; tab: AdminTabId }
  | { type: 'config-subtab'; subtab: ConfigSubTabId; sectionId?: string };

export type SearchActionId = 'create-booking' | 'refresh' | 'export-csv' | 'keyboard-shortcuts' | 'logout';

export interface SearchItemBase {
  id: string;
  title: string;
  subtitle?: string;
  keywords: string[];
  group: 'bookings' | 'navigation' | 'actions';
}

export interface BookingSearchItem extends SearchItemBase {
  kind: 'booking';
  group: 'bookings';
  bookingId: string;
  status: Booking['status'];
  statusLabel: string;
  dateLabel: string;
  timeLabel: string;
  contactLabel: string;
}

export interface NavigationSearchItem extends SearchItemBase {
  kind: 'navigation';
  group: 'navigation';
  target: SearchNavigationTarget;
}

export interface ActionSearchItem extends SearchItemBase {
  kind: 'action';
  group: 'actions';
  actionId: SearchActionId;
  disabled?: boolean;
}

export type SearchItem = BookingSearchItem | NavigationSearchItem | ActionSearchItem;

export interface SearchGroup<T extends SearchItem = SearchItem> {
  id: T['group'];
  label: string;
  items: T[];
}
