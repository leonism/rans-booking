import React, { useEffect, useId, useRef } from 'react';
import type { Booking, BookingStatus, BookingStatusHistoryEntry, SubmitBookingResult, SystemConfig } from '@/src/types/booking';
import { BookingToolbar } from '@/src/components/admin/bookings/BookingToolbar';
import type { BookingSortId } from '@/src/components/admin/bookings/BookingToolbar';
import { BookingsListSection } from '@/src/components/admin/bookings/BookingsListSection';
import { BookingMobileCards } from '@/src/components/admin/bookings/BookingMobileCards';
import { Pagination } from '@/src/components/ui/Pagination';
import { BOOKINGS_PAGE_SIZE } from '@/src/components/admin/bookings/useBookingsView';
import { CapacitySummarySection } from '@/src/components/admin/bookings/CapacitySummaryCard';
import { UpcomingVisitsPanel } from '@/src/components/admin/bookings/UpcomingVisitsPanel';
import { useBookingsView } from '@/src/components/admin/bookings/useBookingsView';
import { ConfirmDialog } from '@/src/components/admin/shared/ConfirmDialog';
import { BookingDetailModal } from '@/src/components/admin/bookings/modals/BookingDetailModal';
import { UndoToast } from '@/src/components/admin/shared/UndoToast';
import { DeclineBookingModal } from '@/src/components/admin/bookings/modals/DeclineBookingModal';
import { EditBookingScheduleModal } from '@/src/components/admin/bookings/modals/EditBookingScheduleModal';
import { downloadBookingsCsv } from '@/src/components/admin/bookings/bookingsExport';
import { useI18n } from '@/src/i18n/LanguageContext';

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
  onUpdateBookingStatus: (id: string, status: BookingStatus, adminNotes?: string, skipNotification?: boolean) => Promise<boolean>;
  onUpdateBookingSchedule: (id: string, visitDate: string, timeSlotStart: string, skipNotification?: boolean) => Promise<SubmitBookingResult>;
  onSyncBookingCalendar?: (id: string) => Promise<{ ok: boolean; message?: string; booking?: Booking }>;
  onFetchBookingStatusHistory?: (bookingId: string) => Promise<BookingStatusHistoryEntry[]>;
  onOpenCalendar: () => void;
  requestedBookingId?: string | null;
  onRequestedBookingHandled?: () => void;
  onOpenGlobalSearch?: () => void;
  /** Presentation-only permission hint; backend remains authoritative. */
  canWrite?: boolean;
  canReschedule?: boolean;
  /** Presentation-only permission hint for CSV export. */
  canExport?: boolean;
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
  onSyncBookingCalendar,
  onFetchBookingStatusHistory,
  onOpenCalendar,
  requestedBookingId = null,
  onRequestedBookingHandled,
  onOpenGlobalSearch,
  canWrite = true,
  canReschedule = true,
  canExport = true
}) => {
  const { t } = useI18n();
  const view = useBookingsView({
    config,
    bookings,
    searchQuery,
    statusFilter,
    sortBy,
    onUpdateBookingStatus: canWrite ? onUpdateBookingStatus : async () => false,
    onUpdateBookingSchedule: canReschedule ? onUpdateBookingSchedule : async () => ({ ok: false, message: 'Tidak memiliki izin reschedule.' }),
    onSyncBookingCalendar
  });
  const capacityMobileId = useId();
  const capacityDesktopId = useId();
  const openDetailRef = useRef(view.openDetail);

  useEffect(() => {
    openDetailRef.current = view.openDetail;
  }, [view.openDetail]);

  useEffect(() => {
    if (!requestedBookingId) return;
    const target = bookings.find((booking) => booking.id === requestedBookingId);
    if (target) {
      openDetailRef.current(target);
    }
    onRequestedBookingHandled?.();
  }, [requestedBookingId, bookings, onRequestedBookingHandled]);

  const approveTarget = view.approveTargetId
    ? bookings.find((b) => b.id === view.approveTargetId) ?? null
    : null;
  const noShowTarget = view.noShowTargetId
    ? bookings.find((b) => b.id === view.noShowTargetId) ?? null
    : null;
  const cancelTarget = view.cancelTargetId
    ? bookings.find((b) => b.id === view.cancelTargetId) ?? null
    : null;
  const completeTarget = view.completeTargetId
    ? bookings.find((b) => b.id === view.completeTargetId) ?? null
    : null;

  const capacityProps = {
    isLoading,
    todayVisitors: view.todayVisitors,
    maxVisitorsToday: view.maxVisitorsToday,
    todayBookingsCount: view.todayBookings.length,
    todayPendingCount: view.todayPendingBookings.length,
    todayRemaining: view.todayRemaining,
    todayUsedPercent: view.todayUsedPercent,
    todayCapacityTone: view.todayCapacityTone,
    currentTodayBooking: view.currentTodayBooking,
    nextTodayBooking: view.nextTodayBooking,
    blockerSummary: view.blockerSummary,
    onDetail: view.openDetail
  };

  return (
    <>
      <div className="space-y-4 sm:space-y-6 dark:bg-slate-900">
        <div className="space-y-4 sm:space-y-5 lg:rounded-2xl lg:bg-white lg:p-6 lg:shadow-surface lg:ring-1 lg:ring-slate-200/70 dark:lg:bg-slate-900 dark:lg:ring-slate-800">
          {/* Tablet vertical orientation: pair capacity + daftar reservasi toolbar */}
          <div
            className={[
              'grid grid-cols-1 gap-4',
              'md:portrait:grid-cols-2 md:portrait:items-stretch',
              'ipad-mini-portrait:grid-cols-2 ipad-mini-portrait:items-stretch',
              'ipad-air-13-portrait:grid-cols-2! ipad-air-13-portrait:items-stretch',
              'ipad-pro-13-portrait:grid-cols-2! ipad-pro-13-portrait:items-stretch lg:grid-cols-1',
            ].join(' ')}
          >
            <div className="min-w-0 lg:hidden">
              <CapacitySummarySection
                variant="mobile"
                contentId={capacityMobileId}
                open={view.capacityOpen}
                onToggle={() => view.setCapacityOpen((v) => !v)}
                className="md:portrait:h-full"
                {...capacityProps}
              />
            </div>
            <div className="min-w-0">
              <BookingToolbar
                searchQuery={searchQuery}
                onSearchQueryChange={onSearchQueryChange}
                statusFilter={statusFilter}
                onStatusFilterChange={onStatusFilterChange}
                sortBy={sortBy}
                onSortByChange={onSortByChange}
                statusCounts={view.statusCounts}
                isLoading={isLoading}
                className="md:portrait:h-full"
                onExportCsv={canExport ? () => downloadBookingsCsv(view.filteredBookings, config) : undefined}
                exportDisabled={isLoading || view.filteredBookings.length === 0}
                exportCount={view.filteredBookings.length}
                onOpenGlobalSearch={onOpenGlobalSearch}
                mobileList={
                  <>
                    <BookingMobileCards
                      bookings={view.pagedBookings}
                      config={config}
                      pendingBookingId={view.pendingBookingId}
                      pendingAction={view.pendingAction}
                      onApprove={canWrite ? view.handleApprove : undefined}
                      onComplete={canWrite ? view.handleComplete : undefined}
                      onCancel={canWrite ? view.handleCancel : undefined}
                      onDecline={canWrite ? view.setDeclineTarget : undefined}
                      onEdit={canReschedule ? view.setEditTarget : undefined}
                      onDetail={view.openDetail}
                      onMarkNoShow={canWrite ? view.handleMarkNoShow : undefined}
                      emptyKind={bookings.length > 0 ? 'no_results' : 'empty'}
                    />
                    {view.filteredBookings.length > 0 && (
                      <div className="mx-4 mb-4 overflow-hidden rounded-xl border border-slate-200/70 dark:border-slate-700/70">
                        <Pagination
                          page={view.page}
                          totalPages={view.totalPages}
                          onPageChange={view.handlePageChange}
                          totalItems={view.filteredBookings.length}
                          pageSize={BOOKINGS_PAGE_SIZE}
                          className="[border-top-width:0]"
                        />
                      </div>
                    )}
                  </>
                }
              />
            </div>
          </div>

          {view.actionError && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 px-3 py-2.5 text-sm font-medium text-red-800 ring-1 ring-red-200/70"
            >
              {view.actionError}
            </div>
          )}

          {/* Tablet vertical orientation: pair hasil reservasi + jadwal terdekat */}
          <div
            className={[
              'grid gap-4',
              'md:portrait:grid-cols-2 md:portrait:items-stretch',
              'ipad-mini-portrait:grid-cols-2 ipad-mini-portrait:items-stretch',
              'ipad-air-13-portrait:grid-cols-2! ipad-pro-13-portrait:grid-cols-2!',
              'ipad-air-13-portrait:items-stretch ipad-pro-13-portrait:items-stretch lg:grid-cols-3 lg:gap-5',
            ].join(' ')}
          >
            <BookingsListSection
              listTopRef={view.listTopRef}
              isLoading={isLoading}
              config={config}
              pagedBookings={view.pagedBookings}
              pendingBookingId={view.pendingBookingId}
              pendingAction={view.pendingAction}
              onApprove={canWrite ? view.handleApprove : undefined}
              onComplete={canWrite ? view.handleComplete : undefined}
              onCancel={canWrite ? view.handleCancel : undefined}
              onDecline={canWrite ? view.setDeclineTarget : undefined}
              onEdit={canReschedule ? view.setEditTarget : undefined}
              onDetail={view.openDetail}
              onMarkNoShow={canWrite ? view.handleMarkNoShow : undefined}
              filteredCount={view.filteredBookings.length}
              totalCount={bookings.length}
              page={view.page}
              totalPages={view.totalPages}
              onPageChange={view.handlePageChange}
              className="min-w-0 md:portrait:h-full"
              isOffline={typeof navigator !== 'undefined' && navigator.onLine === false}
            />

            <div className="min-w-0 space-y-4 md:portrait:h-full md:landscape:h-auto lg:col-span-1 lg:h-auto">
              <CapacitySummarySection
                variant="desktop"
                contentId={capacityDesktopId}
                open={view.capacityOpen}
                onToggle={() => view.setCapacityOpen((v) => !v)}
                {...capacityProps}
              />
              <UpcomingVisitsPanel
                bookings={view.upcomingApprovedBookings}
                config={config}
                onOpenCalendar={onOpenCalendar}
                onDetail={view.openDetail}
                onApprove={canWrite ? view.handleApprove : undefined}
                onComplete={canWrite ? view.handleComplete : undefined}
                onCancel={canWrite ? view.handleCancel : undefined}
                onDecline={canWrite ? view.setDeclineTarget : undefined}
                onEdit={canReschedule ? view.setEditTarget : undefined}
                onMarkNoShow={canWrite ? view.handleMarkNoShow : undefined}
                pendingBookingId={view.pendingBookingId}
                pendingAction={view.pendingAction}
                isLoading={isLoading}
                className="flex md:portrait:h-full md:landscape:h-[var(--size-bookings-panel-h)]"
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
          onApprove={canWrite ? view.handleApprove : undefined}
          onComplete={canWrite ? view.handleComplete : undefined}
          onCancel={canWrite ? view.handleCancel : undefined}
          onDecline={canWrite ? view.setDeclineTarget : undefined}
          onMarkNoShow={canWrite ? view.handleMarkNoShow : undefined}
          onSyncCalendar={onSyncBookingCalendar}
          onFetchStatusHistory={onFetchBookingStatusHistory}
          onClose={() => view.setSelectedBookingId(null)}
        />
      )}

      {approveTarget && (
        <ConfirmDialog
          title={String(t('admin.a11y.approveVisit'))}
          description={<>{String(t('admin.a11y.approveDesc'))} <strong>{approveTarget.visitorName || approveTarget.id}</strong>?</>}
          confirmLabel={String(t('admin.a11y.approveVisit'))}
          tone="default"
          busy={view.pendingBookingId === approveTarget.id}
          onCancel={() => view.setApproveTargetId(null)}
          onConfirm={view.handleConfirmApprove}
        />
      )}

      {view.declineTarget && (
        <DeclineBookingModal
          booking={view.declineTarget}
          onCancel={() => view.setDeclineTarget(null)}
          onConfirm={view.handleConfirmDecline}
        />
      )}

      {noShowTarget && (
        <ConfirmDialog
          title={String(t('admin.a11y.markNoShow'))}
          description={
            <>
              {String(t('admin.a11y.noShowDesc'))} <strong>{noShowTarget.visitorName || noShowTarget.id}</strong> {String(t('admin.a11y.noShowDescTail'))}
            </>
          }
          confirmLabel={String(t('admin.a11y.markNoShow'))}
          tone="default"
          busy={view.pendingBookingId === noShowTarget.id}
          onCancel={() => view.setNoShowTargetId(null)}
          onConfirm={view.handleConfirmNoShow}
        />
      )}

      {cancelTarget && (
        <ConfirmDialog
          title={String(t('admin.a11y.cancelVisit'))}
          description={
            <>
              {String(t('admin.a11y.cancelDesc'))} <strong>{cancelTarget.visitorName || cancelTarget.id}</strong> {String(t('admin.a11y.cancelDescTail'))}
            </>
          }
          confirmLabel={String(t('admin.a11y.cancelVisit'))}
          tone="default"
          busy={view.pendingBookingId === cancelTarget.id}
          onCancel={() => view.setCancelTargetId(null)}
          onConfirm={view.handleConfirmCancel}
        />
      )}

      {completeTarget && (
        <ConfirmDialog
          title={String(t('admin.a11y.completeVisit'))}
          description={String(t('admin.a11y.completeVisitDesc'))}
          confirmLabel={String(t('admin.a11y.completeVisit'))}
          tone="default"
          busy={view.pendingBookingId === completeTarget.id}
          onCancel={() => view.setCompleteTargetId(null)}
          onConfirm={view.handleConfirmComplete}
        />
      )}

      {view.undoAction && (
        <UndoToast
          key={view.undoAction.id}
          message={view.undoAction.message}
          onUndo={view.handleUndoAction}
          onDismiss={() => { void view.commitUndoAction(); }}
          onExpire={() => { void (async () => { await view.commitUndoAction(); view.setSelectedBookingId(null); })(); }}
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
