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
      <div className="grid gap-4 md:gap-6 lg:grid-cols-2 xl:grid-cols-3">
        {/* Left Column: xl:col-span-2 - Main Bookings Card */}
        <div className="xl:col-span-2 rounded-xl border border-slate-200 bg-white shadow-2xs overflow-hidden flex flex-col">
          <BookingToolbar
            searchQuery={searchQuery}
            onSearchQueryChange={onSearchQueryChange}
            statusFilter={statusFilter}
            onStatusFilterChange={onStatusFilterChange}
          />

          {/* Bookings View: Desktop Table & Mobile Cards */}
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

        {/* Right Column: xl:col-span-1 - Recent Activity / Upcoming Visits Card */}
        <UpcomingVisitsPanel
          bookings={upcomingApprovedBookings}
          config={config}
          todayVisitors={todayVisitors}
          onOpenCalendar={onOpenCalendar}
          onDetail={setSelectedBookingDetail}
        />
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
