import { useMemo } from 'react';
import type { Booking, SystemConfig } from '../../../types/booking';
import { normalizeVisitPurposes, resolvePurposeLabel } from '../../../data/mockDatabase';
import { addDays, parseDateString, toLocalDateString, todayString } from '../../../utils/date';

const DAY_LABELS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

/**
 * Derived KPI series and counts for the dashboard overview cards.
 */
export function useAdminKpis(bookings: Booking[], config: SystemConfig) {
  const pendingCount = bookings.filter(b => b.status === 'pending').length;
  const todayStr = todayString();

  const registrationTrend = useMemo(() => {
    const days = 7;
    const counts = new Map<string, number>();

    for (const booking of bookings) {
      const created = new Date(booking.createdAt);
      if (Number.isNaN(created.getTime())) continue;
      const day = toLocalDateString(created);
      counts.set(day, (counts.get(day) ?? 0) + 1);
    }

    const end = todayStr;
    const start = addDays(end, -(days - 1));
    const series: { day: string; label: string; registrations: number }[] = [];
    for (let i = 0; i < days; i++) {
      const day = addDays(start, i);
      const date = parseDateString(day);
      series.push({
        day,
        label: Number.isNaN(date.getTime()) ? day.slice(5) : DAY_LABELS[date.getDay()],
        registrations: counts.get(day) ?? 0
      });
    }
    return series;
  }, [bookings, todayStr]);

  const upcomingLoad = useMemo(() => {
    const days = 7;
    const load = new Map<string, { approved: number; pending: number }>();

    for (const booking of bookings) {
      if (booking.status !== 'approved' && booking.status !== 'pending') continue;
      if (!booking.visitDate) continue;
      const current = load.get(booking.visitDate) ?? { approved: 0, pending: 0 };
      if (booking.status === 'approved') current.approved += booking.visitorCount;
      else current.pending += booking.visitorCount;
      load.set(booking.visitDate, current);
    }

    const series: { day: string; label: string; approved: number; pending: number }[] = [];
    for (let i = 0; i < days; i++) {
      const day = addDays(todayStr, i);
      const date = parseDateString(day);
      const totals = load.get(day) ?? { approved: 0, pending: 0 };
      series.push({
        day,
        label: Number.isNaN(date.getTime()) ? day.slice(5) : DAY_LABELS[date.getDay()],
        approved: totals.approved,
        pending: totals.pending
      });
    }
    return series;
  }, [bookings, todayStr]);

  const statusBreakdown = useMemo(() => {
    const counts: Record<string, number> = {
      pending: 0,
      approved: 0,
      completed: 0,
      declined: 0,
      cancelled: 0
    };
    for (const booking of bookings) {
      if (booking.status in counts) counts[booking.status] += 1;
    }
    return counts as {
      pending: number;
      approved: number;
      completed: number;
      declined: number;
      cancelled: number;
    };
  }, [bookings]);

  const purposeBreakdown = useMemo(() => {
    const start = addDays(todayStr, -29);
    const counts = new Map<string, number>();
    for (const p of normalizeVisitPurposes(config.visitPurposes)) counts.set(p.id, 0);
    for (const booking of bookings) {
      const created = new Date(booking.createdAt);
      if (Number.isNaN(created.getTime())) continue;
      const day = toLocalDateString(created);
      if (day < start || day > todayStr) continue;
      const id = booking.purpose || 'other';
      counts.set(id, (counts.get(id) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([purpose, count]) => ({
      purpose,
      label: resolvePurposeLabel(purpose, config.visitPurposes),
      count
    }));
  }, [bookings, config.visitPurposes, todayStr]);

  return { pendingCount, registrationTrend, upcomingLoad, statusBreakdown, purposeBreakdown };
}
