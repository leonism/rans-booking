import React from 'react';
import { Building2 } from 'lucide-react';
import type { Booking } from '../../../types/booking';

interface BookingCustomerProps {
  booking: Booking;
}

/** The visitor's identity is the primary reading target after the status. */
export const BookingCustomer: React.FC<BookingCustomerProps> = ({ booking }) => {
  if (!booking.visitorName) return null;

  return (
    <div className="min-w-0">
      <h3 className="break-words text-[22px] font-bold leading-[1.15] tracking-[-0.015em] text-slate-900">
        {booking.visitorName}
      </h3>
      {booking.organization && (
        <p className="mt-1.5 flex items-center gap-1.5 text-[13px] leading-snug text-slate-500">
          <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
          <span className="min-w-0 truncate">{booking.organization}</span>
        </p>
      )}
    </div>
  );
};
