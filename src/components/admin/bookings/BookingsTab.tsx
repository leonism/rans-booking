import React, { useState } from 'react';
import type { Booking, BookingStatus, SystemConfig } from '../../../types/booking';
import { todayString } from '../../../utils/date';
import { BookingToolbar } from './BookingToolbar';
import { BookingTable } from './BookingTable';
import { BookingMobileCards } from './BookingMobileCards';
import { UpcomingVisitsPanel } from './UpcomingVisitsPanel';
import { BookingDetailModal } from './modals/BookingDetailModal';
import { DeclineBookingModal } from './modals/DeclineBookingModal';

interface BookingsTabProps {
  config: SystemConfig;
  bookings: Booking[];
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  onUpdateBookingStatus: (id: string, status: BookingStatus, adminNotes?: string) => Promise<boolean>;
  onOpenCalendar: () => void;
}

export const BookingsTab: React.FC<BookingsTabProps> = ({
  config,
  bookings,
  searchQuery,
  onSearchQueryChange,
  statusFilter,
  onStatusFilterChange,
  onUpdateBookingStatus,
  onOpenCalendar
}) => {
  const [selectedBookingDetail, setSelectedBookingDetail] = useState<Booking | null>(null);
  const [declineTarget, setDeclineTarget] = useState<Booking | null>(null);

  const todayStr = todayString();
  const todayBookings = bookings.filter(b => b.visitDate === todayStr && b.status === 'approved');
  const todayVisitors = todayBookings.reduce((sum, b) => sum + b.visitorCount, 0);

  // Upcoming confirmed visits for dashboard-01 activity column
  const upcomingApprovedBookings = bookings
    .filter(b => b.status === 'approved' && (b.visitDate || '') >= todayStr)
    .sort((a, b) => (a.visitDate || '').localeCompare(b.visitDate || '') || (a.timeSlotStart || '').localeCompare(b.timeSlotStart || ''))
    .slice(0, 5);

  // Filtered bookings
  const q = searchQuery.toLowerCase();
  const filteredBookings = bookings.filter(b => {
    const matchesSearch =
      (b.visitorName || '').toLowerCase().includes(q) ||
      (b.email || '').toLowerCase().includes(q) ||
      (b.whatsapp || '').includes(searchQuery) ||
      (b.id || '').toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleApprove = (id: string) => {
    void onUpdateBookingStatus(id, 'approved');
  };

  const handleComplete = (id: string) => {
    void onUpdateBookingStatus(id, 'completed');
  };

  const handleConfirmDecline = (reason: string) => {
    const target = declineTarget;
    setDeclineTarget(null);
    if (target) {
      void onUpdateBookingStatus(target.id, 'declined', reason);
    }
  };

  return (
    <>
      <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-4 sm:p-6 space-y-5 sm:space-y-6">
          <BookingToolbar
            searchQuery={searchQuery}
            onSearchQueryChange={onSearchQueryChange}
            statusFilter={statusFilter}
            onStatusFilterChange={onStatusFilterChange}
          />

          <div className="grid gap-4 md:gap-6 lg:grid-cols-2 xl:grid-cols-3 pt-2">
            {/*
              Phone: the record cards own the framing, so the wrapper drops its border and
              rounding below `md` (that border only exists to make the table look like a card).
            */}
            <div className="xl:col-span-2 flex flex-col overflow-hidden border-0 md:border md:border-slate-200 md:rounded-xl">
              <BookingTable
                bookings={filteredBookings}
                config={config}
                onApprove={handleApprove}
                onComplete={handleComplete}
                onDecline={setDeclineTarget}
                onDetail={setSelectedBookingDetail}
              />
              <BookingMobileCards
                bookings={filteredBookings}
                config={config}
                onApprove={handleApprove}
                onComplete={handleComplete}
                onDecline={setDeclineTarget}
                onDetail={setSelectedBookingDetail}
              />
            </div>

            {/* Right Column: Upcoming visits */}
            <UpcomingVisitsPanel
              bookings={upcomingApprovedBookings}
              config={config}
              todayVisitors={todayVisitors}
              onOpenCalendar={onOpenCalendar}
              onDetail={setSelectedBookingDetail}
            />
          </div>
        </div>
      </div>

      {selectedBookingDetail && (
        <BookingDetailModal
          booking={selectedBookingDetail}
          config={config}
          onClose={() => setSelectedBookingDetail(null)}
        />
      )}

      {declineTarget && (
        <DeclineBookingModal
          booking={declineTarget}
          onCancel={() => setDeclineTarget(null)}
          onConfirm={handleConfirmDecline}
        />
      )}
    </>
  );
};
