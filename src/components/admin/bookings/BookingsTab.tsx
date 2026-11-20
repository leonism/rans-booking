import React, { useId } from 'react';
import type { Booking, BookingStatus, SubmitBookingResult, SystemConfig } from '../../../types/booking';
import { BookingToolbar } from './BookingToolbar';
import type { BookingSortId } from './BookingToolbar';
import { BookingsListSection } from './BookingsListSection';
import { CapacitySummarySection } from './CapacitySummaryCard';
import { UpcomingVisitsPanel } from './UpcomingVisitsPanel';
import { useBookingsView } from './useBookingsView';
import { BookingDetailModal } from './modals/BookingDetailModal';
import { DeclineBookingModal } from './modals/DeclineBookingModal';
import { EditBookingScheduleModal } from './modals/EditBookingScheduleModal';

interface BookingsTabProps {
  config: SystemConfig;
  bookings: Booking[];
  isLoading?: boolean;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  sortBy: BookingSortId;
  onSortByChange: (value: BookingSortId) => void;
  onUpdateBookingStatus: (id: string, status: BookingStatus, adminNotes?: string) => Promise<boolean>;
  onUpdateBookingSchedule: (id: string, visitDate: string, timeSlotStart: string) => Promise<SubmitBookingResult>;
  onOpenCalendar: () => void;
}

export const BookingsTab: React.FC<BookingsTabProps> = ({
  config,
  bookings,
  isLoading = false,
  searchQuery,
  onSearchQueryChange,
  statusFilter,
  onStatusFilterChange,
  sortBy,
  onSortByChange,
  onUpdateBookingStatus,
  onUpdateBookingSchedule,
  onOpenCalendar
}) => {
  const view = useBookingsView({
    config,
    bookings,
    searchQuery,
    statusFilter,
    sortBy,
    onUpdateBookingStatus,
    onUpdateBookingSchedule
  });
  const capacityMobileId = useId();
  const capacityDesktopId = useId();

  const capacityProps = {
    isLoading,
    todayVisitors: view.todayVisitors,
    maxVisitorsToday: view.maxVisitorsToday,
    todayBookingsCount: view.todayBookings.length,
    todayPendingCount: view.todayPendingBookings.length,
    todayRemaining: view.todayRemaining,
    todayUsedPercent: view.todayUsedPercent,
    todayCapacityTone: view.todayCapacityTone,
    nextTodayBooking: view.nextTodayBooking,
    blockerSummary: view.blockerSummary
  };

  return (
    <>
      <div className="space-y-4 sm:space-y-6">
        <CapacitySummarySection
          variant="mobile"
          contentId={capacityMobileId}
          open={view.capacityOpen}
          onToggle={() => view.setCapacityOpen((v) => !v)}
          {...capacityProps}
        />

        <div className="space-y-4 sm:space-y-5 lg:rounded-2xl lg:bg-white lg:p-6 lg:shadow-surface lg:ring-1 lg:ring-slate-200/70">
          <BookingToolbar
            searchQuery={searchQuery}
            onSearchQueryChange={onSearchQueryChange}
            statusFilter={statusFilter}
            onStatusFilterChange={onStatusFilterChange}
            sortBy={sortBy}
            onSortByChange={onSortByChange}
            statusCounts={view.statusCounts}
            isLoading={isLoading}
          />

          {view.actionError && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 px-3 py-2.5 text-sm font-medium text-red-800 ring-1 ring-red-200/70"
            >
              {view.actionError}
            </div>
          )}

          <div className="grid gap-4 xl:grid-cols-3 xl:gap-5">
            <BookingsListSection
              listTopRef={view.listTopRef}
              isLoading={isLoading}
              config={config}
              pagedBookings={view.pagedBookings}
              pendingBookingId={view.pendingBookingId}
              pendingAction={view.pendingAction}
              onApprove={view.handleApprove}
              onComplete={view.handleComplete}
              onCancel={view.handleCancel}
              onDecline={view.setDeclineTarget}
              onEdit={view.setEditTarget}
              onDetail={view.openDetail}
              filteredCount={view.filteredBookings.length}
              page={view.page}
              totalPages={view.totalPages}
              onPageChange={view.handlePageChange}
            />

            {/* Right Column: Upcoming visits + capacity */}
            <div className="space-y-4 xl:col-span-1">
              <UpcomingVisitsPanel
                bookings={view.upcomingApprovedBookings}
                config={config}
                onOpenCalendar={onOpenCalendar}
                onDetail={view.openDetail}
                onApprove={view.handleApprove}
                onComplete={view.handleComplete}
                onCancel={view.handleCancel}
                onDecline={view.setDeclineTarget}
                onEdit={view.setEditTarget}
                pendingBookingId={view.pendingBookingId}
                pendingAction={view.pendingAction}
                isLoading={isLoading}
              />
              <CapacitySummarySection
                variant="desktop"
                contentId={capacityDesktopId}
                open={view.capacityOpen}
                onToggle={() => view.setCapacityOpen((v) => !v)}
                {...capacityProps}
              />
            </div>
          </div>
        </div>
      </div>

      {view.selectedBookingDetail && (
        <BookingDetailModal
          booking={view.selectedBookingDetail}
          config={config}
          isBusy={view.pendingBookingId === view.selectedBookingDetail.id}
          onApprove={view.handleApprove}
          onComplete={view.handleComplete}
          onCancel={view.handleCancel}
          onDecline={view.setDeclineTarget}
          onClose={() => view.setSelectedBookingId(null)}
        />
      )}

      {view.declineTarget && (
        <DeclineBookingModal
          booking={view.declineTarget}
          onCancel={() => view.setDeclineTarget(null)}
          onConfirm={view.handleConfirmDecline}
        />
      )}

      {view.editTarget && (
        <EditBookingScheduleModal
          booking={view.editTarget}
          config={config}
          bookings={bookings}
          onClose={() => view.setEditTarget(null)}
          onSave={view.handleSaveSchedule}
        />
      )}
    </>
  );
};
