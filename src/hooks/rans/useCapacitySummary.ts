import { useMemo } from 'react';
import type { Booking, SystemConfig } from '../../types/booking';
import { toWhatsAppNumber } from '../../utils/phone';

interface UseCapacitySummaryArgs {
  bookings: Booking[];
  publicBookings: Booking[];
  config: SystemConfig;
}

/**
 * Capacity rows for the public wizard and dashboard-level derived counts.
 */
export function useCapacitySummary({ bookings, publicBookings, config }: UseCapacitySummaryArgs) {
  // Capacity calculations combine sanitized public rows with the full admin
  // rows (full rows win because they contain the same ids).
  const capacityBookings = useMemo(() => {
    const map = new Map<string, Booking>();
    publicBookings.forEach(b => map.set(b.id, b));
    bookings.forEach(b => map.set(b.id, b));
    return Array.from(map.values());
  }, [bookings, publicBookings]);

  const pendingCount = bookings.filter(b => b.status === 'pending').length;
  const whatsappNumber = toWhatsAppNumber(config.contactPhone);

  return { capacityBookings, pendingCount, whatsappNumber };
}
