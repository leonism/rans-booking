import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import type { AdminSession, Booking, DataMode, SystemConfig } from '@/src/types/booking';

export interface BookingActionContext {
  bookings: Booking[];
  session: AdminSession | null;
  dataMode: DataMode | null;
  configRef: MutableRefObject<SystemConfig>;
  setBookings: Dispatch<SetStateAction<Booking[]>>;
  setPublicBookings: Dispatch<SetStateAction<Booking[]>>;
  setSyncError: Dispatch<SetStateAction<string>>;
  getWebhookUrl: () => string;
  loadPublicData: () => Promise<DataMode>;
  handleAuthFailure: () => void;
}
