import React from 'react';
import { useI18n } from '@/src/i18n/LanguageContext';
import type { Booking, BookingStatus, DataMode, SubmitBookingResult, SystemConfig } from '@/src/types/booking';
import { todayString } from '@/src/utils/date';
import { Skeleton } from '@/src/components/ui/skeleton';
import { CalendarGrid } from '@/src/components/admin/calendar/CalendarGrid';
import { CalendarDayBookingsCard, CalendarDaySummaryCard } from '@/src/components/admin/calendar/CalendarDayDetail';
import { BookingDetailModal } from '@/src/components/admin/bookings/modals/BookingDetailModal';
import { DeclineBookingModal } from '@/src/components/admin/bookings/modals/DeclineBookingModal';
import { EditBookingScheduleModal } from '@/src/components/admin/bookings/modals/EditBookingScheduleModal';
import { ConfirmDialog } from '@/src/components/admin/shared/ConfirmDialog';
import { UndoToast } from '@/src/components/admin/shared/UndoToast';
import { CalendarWeekView } from '@/src/components/admin/calendar/CalendarWeekView';
import { CalendarAgendaView } from '@/src/components/admin/calendar/CalendarAgendaView';
import { useCalendarTab, type CalendarViewMode } from '@/src/components/admin/calendar/useCalendarTab';

interface CalendarTabProps {
  config: SystemConfig;
  bookings: Booking[];
  isLoading?: boolean;
  onUpdateConfig?: (config: SystemConfig) => void | Promise<unknown>;
  onUpdateBookingStatus?: (id: string, status: BookingStatus, adminNotes?: string, skipNotification?: boolean) => Promise<boolean>;
  onUpdateBookingSchedule?: (id: string, visitDate: string, timeSlotStart: string, skipNotification?: boolean) => Promise<SubmitBookingResult>;
  onSyncBookingCalendar?: (id: string) => Promise<{ ok: boolean; message?: string; booking?: Booking }>;
  readOnly?: boolean;
  dataMode?: DataMode | null;
  lastSyncedAt?: number | null;
  syncError?: string;
}

export const CalendarTab: React.FC<CalendarTabProps> = ({
  config, bookings, isLoading = false, onUpdateConfig, onUpdateBookingStatus, onUpdateBookingSchedule, onSyncBookingCalendar,
  readOnly = false, dataMode = null, lastSyncedAt = null
}) => {
  const { t: tr } = useI18n();
  const vm = useCalendarTab({ bookings, onUpdateBookingStatus, onUpdateBookingSchedule });

  return (
    <div className="space-y-3 sm:space-y-6">
      <div className="space-y-4 sm:space-y-5 lg:rounded-2xl lg:bg-white lg:p-6 lg:shadow-surface lg:ring-1 lg:ring-slate-200/70 dark:lg:bg-slate-900 dark:lg:ring-slate-800">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]" aria-busy="true" aria-label={String(tr('admin.a11y.loadingCalendar'))}>
            <div className="rounded-2xl border border-slate-200/90 bg-white p-3 sm:p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3 flex flex-col gap-2 sm:mb-4 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                <div className="space-y-2">
                  <Skeleton className="h-6 w-40 rounded-md" />
                  <Skeleton className="h-3.5 w-56 rounded" />
                </div>
                <div className="flex items-center gap-1">
                  <Skeleton className="h-8 w-20 rounded-lg" />
                  <Skeleton className="h-8 w-16 rounded-lg" />
                </div>
              </div>
              <div className="mb-1.5 grid grid-cols-7 gap-1 sm:gap-1.5">
                {Array.from({ length: 7 }).map((_, i) => <Skeleton key={`h-${i}`} className="mx-auto h-3 w-6 rounded" />)}
              </div>
              <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
                {Array.from({ length: 35 }).map((_, i) => (
                  <div key={i} className="flex aspect-square flex-col justify-between rounded-lg border border-slate-200/70 bg-slate-50/40 p-1 sm:rounded-xl sm:p-1.5 dark:border-slate-800 dark:bg-slate-800/40">
                    <Skeleton className="h-3 w-4 rounded" />
                    <Skeleton className="hidden h-3.5 w-full rounded sm:block" />
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-4 md:grid md:grid-cols-2 md:gap-4 md:space-y-0 lg:block lg:space-y-4">
              {[3, 4].map((rows, panel) => (
                <div key={panel} className="space-y-3 rounded-2xl border border-slate-200/90 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-32 rounded" />
                    <Skeleton className="h-3 w-24 rounded" />
                  </div>
                  <div className="space-y-2 pt-1">
                    {Array.from({ length: rows }).map((_, i) => <Skeleton key={i} className="h-14 w-full rounded-xl" />)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            {vm.actionError ? <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-800 ring-1 ring-red-200/70">{vm.actionError}</p> : null}
            <div className="grid animate-enter grid-cols-1 gap-4 motion-reduce:animate-none lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
              <div className="min-w-0 lg:row-start-1">
                {vm.viewMode === 'month' && (
                  <CalendarGrid
                    config={config}
                    bookings={bookings}
                    calYear={vm.calYear}
                    calMonth={vm.calMonth}
                    monthDirection={vm.monthDirection}
                    selectedDate={vm.selectedCalendarDate}
                    onSelectDate={vm.setSelectedCalendarDate}
                    onPrevMonth={vm.handlePrevMonth}
                    onNextMonth={vm.handleNextMonth}
                    onToday={vm.handleToday}
                    viewMode={vm.viewMode}
                    onViewModeChange={vm.setViewMode}
                  />
                )}
                {vm.viewMode === 'week' && (
                  <CalendarWeekView
                    config={config}
                    bookings={bookings}
                    anchorDate={vm.selectedCalendarDate || todayString()}
                    selectedDate={vm.selectedCalendarDate}
                    onSelectDate={vm.setSelectedCalendarDate}
                    onPrevWeek={() => vm.shiftSelectedDate(-7)}
                    onNextWeek={() => vm.shiftSelectedDate(7)}
                    onToday={vm.handleToday}
                    viewMode={vm.viewMode}
                    onViewModeChange={vm.setViewMode}
                  />
                )}
                {vm.viewMode === 'agenda' && (
                  <CalendarAgendaView
                    config={config}
                    bookings={bookings}
                    onSelectDate={vm.setSelectedCalendarDate}
                    onDetail={(booking) => vm.setDetailBookingId(booking.id)}
                    onApprove={vm.handleApprove}
                    onComplete={vm.handleComplete}
                    onCancel={vm.handleCancel}
                    onDecline={vm.setDeclineTarget}
                    onEdit={vm.setEditTarget}
                    onMarkNoShow={vm.handleMarkNoShow}
                    pendingBookingId={vm.pendingBookingId}
                    pendingAction={vm.pendingAction}
                    viewMode={vm.viewMode}
                    onViewModeChange={vm.setViewMode}
                  />
                )}
              </div>

              <div
                ref={vm.detailRef}
                className="scroll-mt-28 min-w-0 space-y-4 md:grid md:grid-cols-2 md:gap-4 md:space-y-0 lg:col-start-2 lg:row-start-1 lg:block lg:space-y-5"
              >
                <CalendarDaySummaryCard
                  selectedDate={vm.selectedCalendarDate}
                  config={config}
                  bookings={bookings}
                  onDetail={(booking) => vm.setDetailBookingId(booking.id)}
                  onUpdateConfig={onUpdateConfig}
                  readOnly={readOnly}
                />
                <CalendarDayBookingsCard
                  selectedDate={vm.selectedCalendarDate}
                  config={config}
                  bookings={bookings}
                  onDetail={(booking) => vm.setDetailBookingId(booking.id)}
                  onApprove={vm.handleApprove}
                  onComplete={vm.handleComplete}
                  onCancel={vm.handleCancel}
                  onDecline={vm.setDeclineTarget}
                  onEdit={vm.setEditTarget}
                  onMarkNoShow={vm.handleMarkNoShow}
                  pendingBookingId={vm.pendingBookingId}
                  pendingAction={vm.pendingAction}
                />
              </div>
            </div>
          </>
        )}
      </div>

      {vm.selectedBookingDetail && (
        <BookingDetailModal
          booking={vm.selectedBookingDetail}
          config={config}
          isBusy={vm.pendingBookingId === vm.selectedBookingDetail.id}
          onApprove={vm.handleApprove}
          onComplete={vm.handleComplete}
          onCancel={vm.handleCancel}
          onDecline={vm.setDeclineTarget}
          onMarkNoShow={vm.handleMarkNoShow}
          onSyncCalendar={onSyncBookingCalendar}
          onClose={() => vm.setDetailBookingId(null)}
        />
      )}

      {vm.approveTargetId && (() => {
        const t = bookings.find((b) => b.id === vm.approveTargetId);
        if (!t) return null;
        return (
          <ConfirmDialog
            title={String(tr('admin.a11y.approveVisit'))}
            description={<>{String(tr('admin.a11y.approveDesc'))} <strong>{t.visitorName || t.id}</strong>?</>}
            confirmLabel={String(tr('admin.a11y.approveVisit'))}
            tone="default"
            busy={vm.pendingBookingId === t.id}
            onCancel={() => vm.setApproveTargetId(null)}
            onConfirm={vm.handleConfirmApprove}
          />
        );
      })()}

      {vm.declineTarget && (
        <DeclineBookingModal
          booking={vm.declineTarget}
          onCancel={() => vm.setDeclineTarget(null)}
          onConfirm={vm.handleDeclineConfirm}
        />
      )}

      {vm.noShowTargetId && (() => {
        const t = bookings.find((b) => b.id === vm.noShowTargetId);
        if (!t) return null;
        return (
          <ConfirmDialog
            title={String(tr('admin.a11y.markNoShow'))}
            description={<>{String(tr('admin.a11y.noShowDesc'))} <strong>{t.visitorName || t.id}</strong> {String(tr('admin.a11y.noShowDescTail'))}</>}
            confirmLabel={String(tr('admin.a11y.markNoShow'))}
            tone="default"
            busy={vm.pendingBookingId === t.id}
            onCancel={() => vm.setNoShowTargetId(null)}
            onConfirm={() => {
              vm.setNoShowTargetId(null);
              void vm.runStatusUpdateWithUndo(
                t.id,
                'no_show',
                'Pengunjung tidak hadir (ditandai oleh admin)',
                `Reservasi ${vm.bookingLabel(t, t.id)} ditandai tidak hadir.`,
                'approved',
                t.adminNotes,
              );
            }}
          />
        );
      })()}

      {vm.cancelTargetId && (() => {
        const t = bookings.find((b) => b.id === vm.cancelTargetId);
        if (!t) return null;
        return (
          <ConfirmDialog
            title={String(tr('admin.a11y.cancelVisit'))}
            description={<>{String(tr('admin.a11y.cancelDesc'))} <strong>{t.visitorName || t.id}</strong> {String(tr('admin.a11y.cancelDescTail'))}</>}
            confirmLabel={String(tr('admin.a11y.cancelVisit'))}
            tone="default"
            busy={vm.pendingBookingId === t.id}
            onCancel={() => vm.setCancelTargetId(null)}
            onConfirm={() => {
              vm.setCancelTargetId(null);
              void vm.runStatusUpdateWithUndo(
                t.id,
                'cancelled',
                'Dibatalkan oleh pengurus (pengunjung tidak dapat hadir)',
                `Reservasi ${vm.bookingLabel(t, t.id)} dibatalkan.`,
                'approved',
                t.adminNotes,
              );
            }}
          />
        );
      })()}

      {vm.completeTargetId && (() => {
        const t = bookings.find((b) => b.id === vm.completeTargetId);
        if (!t) return null;
        return (
          <ConfirmDialog
            title={String(tr('admin.a11y.completeVisit'))}
            description={String(tr('admin.a11y.completeVisitDesc'))}
            confirmLabel={String(tr('admin.a11y.completeVisit'))}
            tone="default"
            busy={vm.pendingBookingId === t.id}
            onCancel={() => vm.setCompleteTargetId(null)}
            onConfirm={() => {
              vm.setCompleteTargetId(null);
              void vm.runStatusUpdateWithUndo(
                t.id,
                'completed',
                undefined,
                `Reservasi ${vm.bookingLabel(t, t.id)} ditandai selesai.`,
                'approved',
                t.adminNotes,
              );
            }}
          />
        );
      })()}

      {vm.editTarget && <EditBookingScheduleModal booking={vm.editTarget} config={config} bookings={bookings} onClose={() => vm.setEditTarget(null)} onSave={vm.handleSaveSchedule} />}

      {vm.undoAction && (
        <UndoToast
          key={vm.undoAction.id}
          message={vm.undoAction.message}
          onUndo={vm.handleUndoAction}
          onDismiss={() => { void vm.commitUndoAction(); }}
          onExpire={() => { void vm.commitUndoAction(); }}
        />
      )}
    </div>
  );
};
