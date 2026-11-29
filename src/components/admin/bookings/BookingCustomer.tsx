import React from 'react';
import { Building2, Users } from 'lucide-react';
import type { Booking } from '@/src/types/booking';

interface BookingCustomerProps {
  booking: Booking;
  compact?: boolean;
}

/**
 * Visitor identity — the first thing the admin reads after the status badge.
 * Name is bold and large; affiliation is secondary, with a building icon.
 */
export const BookingCustomer: React.FC<BookingCustomerProps> = ({ booking, compact = false }) => {
  if (!booking.visitorName) return null;

  /* Heuristic: "Keluarga" in the org name suggests a family group → people icon. */
  const orgLower = (booking.organization || '').toLowerCase();
  const OrgIcon = orgLower.includes('keluarga') || orgLower.includes('family') ? Users : Building2;

  return (
    <div className="min-w-0">
      <h3
        className={`break-words font-semibold leading-[1.35] tracking-[-0.01em] text-slate-900 ${
          compact ? 'text-[length:var(--text-15)]' : 'text-[length:var(--text-16)]'
        }`}
      >
        {booking.visitorName}
      </h3>
      {booking.organization && (
        <p
          className={`flex items-center gap-1.5 leading-[1.4] text-slate-500 ${
            compact ? 'mt-0.5 text-[length:var(--text-12)]' : 'mt-1 text-[length:var(--text-12)]'
          }`}
        >
          <OrgIcon className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
          <span className="min-w-0 truncate">{booking.organization}</span>
        </p>
      )}
    </div>
  );
};
