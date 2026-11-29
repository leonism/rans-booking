import type { Booking, BookingStatus, SystemConfig } from '@/src/types/booking';

export interface CalendarDayDetailProps {
  selectedDate: string | null;
  config: SystemConfig;
  bookings: Booking[];
  className?: string;
  onDetail?: (booking: Booking) => void;
  onApprove?: (id: string) => void;
  onComplete?: (id: string) => void;
  onCancel?: (id: string) => void;
  onDecline?: (booking: Booking) => void;
  onEdit?: (booking: Booking) => void;
  onMarkNoShow?: (id: string) => void;
  pendingBookingId?: string | null;
  pendingAction?: BookingStatus | null;
  onUpdateConfig?: (config: SystemConfig) => void | Promise<unknown>;
  readOnly?: boolean;
}

export const CAPACITY_LABEL: Record<string, { label: string; chip: string; bar: string; panel: string }> = {
  available: { label: 'Tersedia', chip: 'bg-emerald-50 text-emerald-700 ring-emerald-200/70', bar: 'bg-emerald-500', panel: 'bg-emerald-50/40 ring-emerald-100/70' },
  moderate: { label: 'Mendekati kuota', chip: 'bg-amber-50 text-amber-700 ring-amber-200/70', bar: 'bg-amber-500', panel: 'bg-amber-50/50 ring-amber-100/70' },
  full: { label: 'Kuota penuh', chip: 'bg-red-50 text-red-700 ring-red-200/70', bar: 'bg-red-500', panel: 'bg-red-50/60 ring-red-100/80' },
  closed: { label: 'Tutup / libur', chip: 'bg-slate-100 text-slate-600 ring-slate-200/70', bar: 'bg-slate-400', panel: 'bg-slate-50/80 ring-slate-200/70' },
  past: { label: 'Sudah lewat', chip: 'bg-slate-100 text-slate-500 ring-slate-200/70', bar: 'bg-slate-400', panel: 'bg-slate-50/80 ring-slate-200/70' }
};
