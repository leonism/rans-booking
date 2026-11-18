import React from 'react';
import { Building2, Users } from 'lucide-react';
import type { Booking } from '../../../types/booking';

interface BookingCustomerProps {
  booking: Booking;
}

/**
 * Visitor identity — the first thing the admin reads after the status badge.
 * Name is bold and large; affiliation is secondary, with a building icon.
 */
export const BookingCustomer: React.FC<BookingCustomerProps> = ({ booking }) => {
  if (!booking.visitorName) return null;

  /* Heuristic: "Keluarga" in the org name suggests a family group → people icon. */
  const orgLower = (booking.organization || '').toLowerCase();
  const OrgIcon = orgLower.includes('keluarga') || orgLower.includes('family') ? Users : Building2;

  return (
    <div className="min-w-0">
      <h3 className="break-words text-[17px] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900 sm:text-[18px]">
        {booking.visitorName}
      </h3>
      {booking.organization && (
        <p className="mt-1 flex items-center gap-1.5 text-[12px] leading-snug text-slate-500 sm:text-[13px]">
          <OrgIcon className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
          <span className="min-w-0 truncate">{booking.organization}</span>
        </p>
      )}
    </div>
  );
};
