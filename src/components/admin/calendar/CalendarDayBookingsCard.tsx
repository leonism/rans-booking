import React from 'react';
import { CalendarX2, Home } from 'lucide-react';
import { getDailyCapacity } from '@/src/data/mockDatabase';
import { ScrollShadow } from '@/src/components/ui/scroll-shadow';
import { BookingCard } from '@/src/components/admin/bookings/BookingCard';
import type { CalendarDayDetailProps } from '@/src/components/admin/calendar/calendarDayDetailShared';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

export const CalendarDayBookingsCard: React.FC<CalendarDayDetailProps> = ({
  selectedDate,
  config,
  bookings,
  className = '',
  onDetail,
  onApprove,
  onComplete,
  onCancel,
  onDecline,
  onEdit,
  onMarkNoShow,
  pendingBookingId = null,
  pendingAction = null
}) => {
  const tr = useAdminGlossary();
  if (!selectedDate) return null;

  const dayBookings = bookings.filter(b => b.visitDate === selectedDate);
  const capacity = getDailyCapacity(selectedDate, config, bookings);

  return (
    <div className={`rounded-none border-0 bg-transparent mobile-dark-main-bg px-0 py-4 sm:py-5 md:rounded-2xl md:border md:border-slate-200/90 md:bg-white md:p-5 ${className}`}>
      <div className="mb-2 flex items-center justify-between gap-2 px-4 sm:px-5 md:px-0">
        <h2 className="flex items-center gap-2 font-jakarta font-bold leading-[1.2] tracking-[-0.015em] text-slate-900">
          <Home className="h-4 w-4 shrink-0 text-brand-dark" aria-hidden="true" />
          <span>{tr('Daftar Reservasi')}</span>
        </h2>
        {dayBookings.length > 0 && (
          <span className="rounded-full bg-brand-primary px-2 py-0.5 text-[length:var(--text-11)] font-semibold text-white">
            {dayBookings.length} entri
          </span>
        )}
      </div>
      {dayBookings.length === 0 ? (
        <div className="mx-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/30 px-4 py-6 text-center sm:mx-5 md:mx-0">
          <CalendarX2 className="mx-auto mb-2 h-7 w-7 text-slate-300" aria-hidden="true" />
          <p className="text-sm font-medium text-slate-700">{tr('Belum ada reservasi')}</p>
          <p className="mt-0.5 text-xs text-slate-500">
            {capacity.isClosedDay
              ? tr('Tanggal ini tidak menerima kunjungan.')
              : capacity.isPast
                ? tr('Tidak ada kunjungan tercatat pada tanggal ini.')
                : tr('Belum ada jadwal kunjungan pada tanggal ini.')}
          </p>
        </div>
      ) : (
        <ScrollShadow className="lg:max-h-[28rem]" shadowColor="white">
          <div className="space-y-2.5 lg:pr-2">
            {dayBookings.map((b) => (
              <BookingCard
                key={b.id}
                booking={b}
                config={config}
                isBusy={pendingBookingId === b.id}
                pendingAction={pendingAction}
                compact
                showNotes={false}
                showActions={false}
                showAccent={false}
                onApprove={onApprove}
                onComplete={onComplete}
                onCancel={onCancel}
                onDecline={onDecline}
                onEdit={onEdit}
                onDetail={onDetail}
                onMarkNoShow={onMarkNoShow}
              />
            ))}
          </div>
        </ScrollShadow>
      )}
    </div>
  );
};
