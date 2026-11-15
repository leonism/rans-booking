import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import type { Booking, BookingStatus, NewBookingInput, SubmitBookingResult, SystemConfig } from '../../../types/booking';
import { todayString } from '../../../utils/date';
import { BookingToolbar } from './BookingToolbar';
import { BookingTable } from './BookingTable';
import { BookingMobileCards } from './BookingMobileCards';
import { UpcomingVisitsPanel } from './UpcomingVisitsPanel';
import { BookingDetailModal } from './modals/BookingDetailModal';
import { DeclineBookingModal } from './modals/DeclineBookingModal';
import { CreateBookingModal } from './modals/CreateBookingModal';

interface BookingsTabProps {
  config: SystemConfig;
  bookings: Booking[];
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  onUpdateBookingStatus: (id: string, status: BookingStatus, adminNotes?: string) => Promise<boolean>;
  onCreateBooking: (data: NewBookingInput) => Promise<SubmitBookingResult>;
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
  onCreateBooking,
  onOpenCalendar
}) => {
  const [selectedBookingDetail, setSelectedBookingDetail] = useState<Booking | null>(null);
  const [declineTarget, setDeclineTarget] = useState<Booking | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [createToast, setCreateToast] = useState<string>('');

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

  const handleCreateBooking = async (data: NewBookingInput) => {
    const result = await onCreateBooking(data);
    if (result.ok) {
      setCreateToast('Reservasi berhasil ditambahkan.');
      setTimeout(() => setCreateToast(''), 3000);
    }
    return result;
  };

  return (
    <>
      <div className="space-y-6 pb-16 sm:pb-20">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-6">
          {createToast && (
            <div role="status" aria-live="polite" className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-semibold animate-fade">
              {createToast}
            </div>
          )}
          <BookingToolbar
            searchQuery={searchQuery}
            onSearchQueryChange={onSearchQueryChange}
            statusFilter={statusFilter}
            onStatusFilterChange={onStatusFilterChange}
          />

          <div className="grid gap-4 md:gap-6 lg:grid-cols-2 xl:grid-cols-3 pt-2">
            {/* Left Column: Main bookings list */}
            <div className="xl:col-span-2 rounded-xl border border-slate-200 overflow-hidden flex flex-col">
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

      {/* Floating action: create a manual booking. Sits above content, below modals (z-50). */}
      <button
        type="button"
        onClick={() => setIsCreateOpen(true)}
        aria-label="Tambah reservasi manual"
        title="Tambah reservasi manual"
        className="fixed bottom-[calc(1rem_+_env(safe-area-inset-bottom))] right-4 sm:bottom-[calc(1.5rem_+_env(safe-area-inset-bottom))] sm:right-6 z-40 inline-flex h-14 items-center gap-2 rounded-full bg-[#D81B60] pl-3 pr-5 text-white shadow-lg transition-[transform,background-color] duration-150 hover:bg-[#C2185B] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B60]"
      >
        <span
          className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15"
          aria-hidden="true"
        >
          <Plus className="h-4 w-4" />
        </span>
        <span className="whitespace-nowrap text-xs font-bold">Tambah Reservasi</span>
      </button>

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

      {isCreateOpen && (
        <CreateBookingModal
          config={config}
          bookings={bookings}
          onClose={() => setIsCreateOpen(false)}
          onCreate={handleCreateBooking}
        />
      )}
    </>
  );
};
