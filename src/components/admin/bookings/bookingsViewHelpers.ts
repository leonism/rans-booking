import type { Booking, SystemConfig } from '@/src/types/booking';
import { getDailyCapacity, normalizeTimeSlotBlockers } from '@/src/data/mockDatabase';
import { combineDateTime, normalizeTimezone, todayString } from '@/src/utils/date';
import { STATUS_FILTER_OPTIONS } from '@/src/components/admin/constants';
import type { BookingSortId } from '@/src/components/admin/bookings/BookingToolbar';

export const BOOKINGS_PAGE_SIZE = 10;

export function bookingLabel(booking: Booking | undefined, fallbackId: string): string {
  return booking?.visitorName || fallbackId;
}

export function isVisitEndOverdue(booking: Booking): boolean {
  const end = combineDateTime(booking.visitDate || '', booking.timeSlotEnd || '');
  if (Number.isNaN(end.getTime())) return true;
  return Date.now() >= end.getTime();
}

function toMinutes(hhmm?: string): number | null {
  const [h, m] = String(hhmm || '').split(':').map((v) => Number(v));
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
  return h * 60 + m;
}

export function filterAndSortBookings(
  bookings: Booking[],
  searchQuery: string,
  statusFilter: string,
  sortBy: BookingSortId
) {
  const q = searchQuery.toLowerCase();
  const searchMatched = bookings.filter((b) => {
    return (
      (b.visitorName || '').toLowerCase().includes(q) ||
      (b.email || '').toLowerCase().includes(q) ||
      (b.whatsapp || '').includes(searchQuery) ||
      (b.id || '').toLowerCase().includes(q)
    );
  });

  const statusCounts: Record<string, number> = { all: searchMatched.length };
  STATUS_FILTER_OPTIONS.forEach((opt) => {
    if (opt.id === 'all') return;
    statusCounts[opt.id] = searchMatched.filter((b) => b.status === opt.id).length;
  });

  const base = statusFilter === 'all' ? searchMatched : searchMatched.filter((b) => b.status === statusFilter);
  const sorted = [...base];
  sorted.sort((a, b) => {
    if (sortBy === 'visit_asc') {
      const da = `${a.visitDate || ''} ${a.timeSlotStart || ''}`;
      const db = `${b.visitDate || ''} ${b.timeSlotStart || ''}`;
      return da.localeCompare(db);
    }
    if (sortBy === 'visit_desc') {
      const da = `${a.visitDate || ''} ${a.timeSlotStart || ''}`;
      const db = `${b.visitDate || ''} ${b.timeSlotStart || ''}`;
      return db.localeCompare(da);
    }
    const ca = a.createdAt || '';
    const cb = b.createdAt || '';
    if (ca !== cb) return cb.localeCompare(ca);
    return (b.id || '').localeCompare(a.id || '');
  });

  return { statusCounts, filteredBookings: sorted };
}

export function getBookingsViewSummary(config: SystemConfig, bookings: Booking[]) {
  const todayStr = todayString();
  const todayCapacity = getDailyCapacity(todayStr, config, bookings);
  const todayBookings = bookings.filter((b) => b.visitDate === todayStr && b.status === 'approved');
  const todayPendingBookings = bookings.filter((b) => b.visitDate === todayStr && b.status === 'pending');
  const todayVisitors = todayCapacity.totalVisitors;

  const upcomingApprovedBookings = bookings
    .filter((b) => b.status === 'approved' && (b.visitDate || '') >= todayStr)
    .sort((a, b) => (a.visitDate || '').localeCompare(b.visitDate || '') || (a.timeSlotStart || '').localeCompare(b.timeSlotStart || ''))
    .slice(0, 5);

  const blockers = normalizeTimeSlotBlockers(config.timeSlotBlockers, config.breakStartTime, config.breakEndTime);
  const blockerSummary =
    blockers.length === 0
      ? 'Tanpa waktu blokir terjadwal.'
      : blockers.length === 1
      ? `${blockers[0].label} ${blockers[0].startTime}–${blockers[0].endTime} ${normalizeTimezone(config.timezone)}.`
      : `Waktu blokir: ${blockers.map((b) => `${b.label} ${b.startTime}–${b.endTime}`).join(', ')} ${normalizeTimezone(config.timezone)}.`;

  const maxVisitorsToday = Number(config.maxVisitorsPerDay) || 25;
  const todayUsedPercent = maxVisitorsToday > 0 ? Math.min(100, Math.round((todayVisitors / maxVisitorsToday) * 100)) : 0;
  const todayRemaining = Math.max(0, maxVisitorsToday - todayVisitors);
  const todayCapacityTone =
    todayCapacity.status === 'closed'
      ? { label: 'Tutup', chip: 'bg-slate-100 text-slate-600 ring-slate-200/70', bar: 'bg-slate-400', panel: 'bg-slate-50/80 ring-slate-200/70' }
      : todayCapacity.status === 'full'
      ? { label: 'Penuh', chip: 'bg-red-50 text-red-700 ring-red-200/70', bar: 'bg-red-500', panel: 'bg-red-50/60 ring-red-100/80' }
      : todayCapacity.status === 'moderate'
      ? { label: 'Hampir Penuh', chip: 'bg-amber-50 text-amber-700 ring-amber-200/70', bar: 'bg-amber-500', panel: 'bg-amber-50/50 ring-amber-100/70' }
      : { label: 'Tersedia', chip: 'bg-emerald-50 text-emerald-700 ring-emerald-200/70', bar: 'bg-emerald-500', panel: 'bg-emerald-50/40 ring-emerald-100/70' };

  const sortedTodayBookings = [...todayBookings].sort((a, b) =>
    (a.timeSlotStart || '').localeCompare(b.timeSlotStart || '') || (a.timeSlotEnd || '').localeCompare(b.timeSlotEnd || '')
  );
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const currentTodayBooking = sortedTodayBookings.find((b) => {
    const start = toMinutes(b.timeSlotStart);
    const end = toMinutes(b.timeSlotEnd);
    if (start == null || end == null) return false;
    return nowMinutes >= start && nowMinutes < end;
  });
  const nextTodayBooking = sortedTodayBookings.find((b) => {
    if (currentTodayBooking && b.id === currentTodayBooking.id) return false;
    const start = toMinutes(b.timeSlotStart);
    if (start == null) return false;
    return start > nowMinutes;
  });

  return {
    upcomingApprovedBookings,
    todayBookings,
    todayPendingBookings,
    todayVisitors,
    maxVisitorsToday,
    todayUsedPercent,
    todayRemaining,
    todayCapacityTone,
    currentTodayBooking,
    nextTodayBooking,
    blockerSummary
  };
}
