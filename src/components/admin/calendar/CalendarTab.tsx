import React from 'react';
import { useI18n } from '@/src/i18n/LanguageContext';
import { CalendarDays, CalendarRange, ListOrdered } from 'lucide-react';
import type { Booking, BookingStatus, DataMode, SubmitBookingResult, SystemConfig } from '@/src/types/booking';
import { useNetworkHealth, type NetworkHealth } from '@/src/hooks/useNetworkHealth';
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
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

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

const NETWORK_HEALTH_CLASS: Record<NetworkHealth, { outer: string; inner: string; label: string }> = {
  good: { outer: 'bg-emerald-500/30', inner: 'bg-emerald-500', label: 'Koneksi stabil' },
  warning: { outer: 'bg-amber-500/30', inner: 'bg-amber-500', label: 'Koneksi kurang stabil' },
  bad: { outer: 'bg-red-500/30', inner: 'bg-red-500', label: 'Koneksi terputus' }
};

export const CalendarTab: React.FC<CalendarTabProps> = ({
  config, bookings, isLoading = false, onUpdateConfig, onUpdateBookingStatus, onUpdateBookingSchedule, onSyncBookingCalendar,
  readOnly = false, dataMode = null, lastSyncedAt = null
}) => {
  const gl = useAdminGlossary();
  const { t: tr } = useI18n();
  const networkHealth = useNetworkHealth();
  const vm = useCalendarTab({ bookings, onUpdateBookingStatus, onUpdateBookingSchedule });

  const viewModes: { id: CalendarViewMode; label: string; icon: React.ElementType }[] = [
    { id: 'month', label: String(tr('admin.calendar.viewMonth')), icon: CalendarDays },
    { id: 'week', label: String(tr('admin.calendar.viewWeek')), icon: CalendarRange },
    { id: 'agenda', label: String(tr('admin.calendar.viewAgenda')), icon: ListOrdered }
  ];

  return (
    <div className="space-y-3 sm:space-y-6">
      <div className="space-y-3 rounded-2xl border-0 bg-transparent px-0 pb-4 pt-0 shadow-none sm:space-y-4 sm:pb-5 md:border md:border-slate-200/90 md:bg-white md:p-6 md:shadow-surface">
        <div ref={vm.headingRef} className="scroll-mt-4 flex flex-col gap-3 pb-2 sm:flex-row sm:items-start sm:justify-between sm:pb-4">
          <div>
            <h2 className="flex items-center gap-2 font-jakarta text-[length:var(--text-20)] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900">
              <CalendarDays className="h-4 w-4 text-brand-dark" aria-hidden="true" />
              <span>{String(tr('admin.nav.calendar'))}</span>
            </h2>
            <p className="mt-0.5 hidden text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)] md:block">{gl('Pantau kepadatan harian, tanggal libur, dan rincian tamu terjadwal.')}</p>
            {(dataMode || lastSyncedAt) && (
              <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[length:var(--text-11)] leading-snug text-slate-500 sm:text-xs md:hidden">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 font-medium text-slate-700 ring-1 ring-slate-200/80 shadow-sm">
                  <span className="relative flex h-2 w-2 shrink-0" role="img" aria-label={NETWORK_HEALTH_CLASS[networkHealth].label} title={NETWORK_HEALTH_CLASS[networkHealth].label}>
                    <span className={`absolute inline-flex h-full w-full rounded-full ${NETWORK_HEALTH_CLASS[networkHealth].outer}`} />
                    <span className={`relative inline-flex h-2 w-2 rounded-full ${NETWORK_HEALTH_CLASS[networkHealth].inner}`} />
                  </span>
                  {lastSyncedAt
                    ? `Sinkron ${new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(lastSyncedAt)).replace(/(\d{1,2})\.(\d{2})$/, '$1:$2')}`
                    : 'Sinkron -'}
                </span>
              </div>
            )}
          </div>
          <div className="inline-flex w-full rounded-xl bg-slate-100 p-1 sm:w-auto" role="tablist" aria-label="Mode tampilan kalender">
            {viewModes.map(({ id, label, icon: Icon }) => (
              <button
                key={id} type="button" role="tab" aria-selected={vm.viewMode === id} onClick={() => vm.setViewMode(id)}
                className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary sm:flex-none sm:text-[length:var(--text-13)] ${
                  vm.viewMode === id ? 'bg-white text-slate-900 shadow-sm ring-2 ring-brand-primary' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-5" aria-busy="true" aria-label={String(tr('admin.a11y.loadingCalendar'))}>
            <div className="space-y-3 rounded-2xl border border-slate-200/70 bg-slate-50/30 p-4 lg:col-span-2 lg:row-start-1">
              <div className="flex items-center justify-between gap-2">
                <Skeleton className="h-8 w-28 rounded-lg" />
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-8 w-28 rounded-lg" />
              </div>
              <div className="grid grid-cols-7 gap-2">{Array.from({ length: 7 }).map((_, i) => <Skeleton key={`h-${i}`} className="h-4 w-full rounded" />)}</div>
              <div className="grid grid-cols-7 gap-2">{Array.from({ length: 35 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-xl sm:h-20" />)}</div>
            </div>
            <div className="space-y-4 md:grid md:grid-cols-2 md:gap-4 md:space-y-0 lg:col-span-1 lg:col-start-3 lg:row-start-1 lg:block lg:space-y-5">
              <div className="space-y-3 rounded-2xl border border-slate-200/70 bg-slate-50/30 p-4">
                <Skeleton className="h-5 w-40" /><Skeleton className="h-4 w-28" />
                <div className="space-y-2 pt-2">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-14 w-full rounded-xl" />)}</div>
              </div>
              <div className="space-y-3 rounded-2xl border border-slate-200/70 bg-slate-50/30 p-4">
                <Skeleton className="h-5 w-40" /><Skeleton className="h-4 w-28" />
                <div className="space-y-2 pt-2">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}</div>
              </div>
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
