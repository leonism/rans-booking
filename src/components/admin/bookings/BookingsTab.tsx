import React, { useEffect, useId, useRef } from 'react';
import type { Booking, BookingStatus, SubmitBookingResult, SystemConfig } from '@/src/types/booking';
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
import { resolvePurposeLabel } from '@/src/data/mockDatabase';

function escapeCsvCell(value: unknown): string {
  const text = String(value ?? '');
  if (/[",\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

function downloadBookingsCsv(bookings: Booking[], config: SystemConfig) {
  const headers = [
    'ID',
    'Dibuat',
    'Nama',
    'Email',
    'WhatsApp',
    'Organisasi',
    'Tanggal Kunjungan',
    'Mulai',
    'Selesai',
    'Jumlah',
    'Tujuan',
    'Status',
    'Catatan/Donasi',
    'Catatan Admin',
    'Kode Konfirmasi',
    'Reminder Terkirim',
    'Terima Kasih Terkirim',
    'Consent Version'
  ];
  const rows = bookings.map((b) => [
    b.id,
    b.createdAt,
    b.visitorName,
    b.email,
    b.whatsapp,
    b.organization || '',
    b.visitDate,
    b.timeSlotStart,
    b.timeSlotEnd,
    b.visitorCount,
    resolvePurposeLabel(b.purpose, config.visitPurposes),
    b.status,
    b.donationNotes || '',
    b.adminNotes || '',
    b.confirmationCode || '',
    b.reminderSent ? 'yes' : 'no',
    b.thankYouSent ? 'yes' : 'no',
    b.consentVersion || ''
  ]);

  const csv = '\ufeff' + [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
  a.href = url;
  a.download = `reservasi-rans-${stamp}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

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
  onOpenCalendar: () => void;
  requestedBookingId?: string | null;
  onRequestedBookingHandled?: () => void;
  onOpenGlobalSearch?: () => void;
  /** Presentation-only permission hint; backend remains authoritative. */
  canWrite?: boolean;
  canReschedule?: boolean;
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
  onOpenCalendar,
  requestedBookingId = null,
  onRequestedBookingHandled,
  onOpenGlobalSearch,
  canWrite = true,
  canReschedule = true
}) => {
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
      <div className="space-y-4 sm:space-y-6">
        <div className="space-y-4 sm:space-y-5 lg:rounded-2xl lg:bg-white lg:p-6 lg:shadow-surface lg:ring-1 lg:ring-slate-200/70">
          {/* Tablet vertical orientation: pair capacity + daftar reservasi toolbar */}
          <div className="grid grid-cols-1 gap-4 md:portrait:grid-cols-2 md:portrait:items-stretch ipad-mini-portrait:grid-cols-2 ipad-mini-portrait:items-stretch ipad-air-13-portrait:grid-cols-2! ipad-air-13-portrait:items-stretch ipad-pro-13-portrait:grid-cols-2! ipad-pro-13-portrait:items-stretch lg:grid-cols-1">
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
            <div className="min-w-0 md:hidden">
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
                onExportCsv={() => downloadBookingsCsv(view.filteredBookings, config)}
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
                    />
                    {view.filteredBookings.length > 0 && (
                      <div className="px-4 pb-4">
                        <Pagination
                          page={view.page}
                          totalPages={view.totalPages}
                          onPageChange={view.handlePageChange}
                          totalItems={view.filteredBookings.length}
                          pageSize={BOOKINGS_PAGE_SIZE}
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
          <div className="grid gap-4 md:portrait:grid-cols-2 md:portrait:items-stretch ipad-mini-portrait:grid-cols-2 ipad-mini-portrait:items-stretch ipad-air-13-portrait:grid-cols-2! ipad-pro-13-portrait:grid-cols-2! ipad-air-13-portrait:items-stretch ipad-pro-13-portrait:items-stretch lg:grid-cols-3 lg:gap-5">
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
              page={view.page}
              totalPages={view.totalPages}
              onPageChange={view.handlePageChange}
              className="min-w-0 md:portrait:h-full"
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
                className="hidden md:block md:portrait:h-full md:landscape:h-auto"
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

      {noShowTarget && (
        <ConfirmDialog
          title="Tandai Tidak Hadir"
          description={
            <>
              Tandai reservasi <strong>{noShowTarget.visitorName || noShowTarget.id}</strong> sebagai tidak hadir?
            </>
          }
          confirmLabel="Tandai Tidak Hadir"
          tone="warning"
          busy={view.pendingBookingId === noShowTarget.id}
          onCancel={() => view.setNoShowTargetId(null)}
          onConfirm={view.handleConfirmNoShow}
        />
      )}

      {cancelTarget && (
        <ConfirmDialog
          title="Batalkan Kunjungan"
          description={
            <>
              Batalkan kunjungan <strong>{cancelTarget.visitorName || cancelTarget.id}</strong>? Slot akan tersedia kembali.
            </>
          }
          confirmLabel="Batalkan Kunjungan"
          tone="danger"
          busy={view.pendingBookingId === cancelTarget.id}
          onCancel={() => view.setCancelTargetId(null)}
          onConfirm={view.handleConfirmCancel}
        />
      )}

      {completeTarget && (
        <ConfirmDialog
          title="Tandai Selesai Hadir"
          description="Tandai kunjungan sudah selesai? Waktu kunjungan belum terlampaui & kadaluarsa."
          confirmLabel="Tandai Selesai"
          tone="warning"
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
          onDismiss={view.dismissUndoAction}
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
