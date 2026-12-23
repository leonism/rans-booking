import React, { useCallback, useState } from 'react';
import { AlertCircle, CalendarClock, Loader2, Search, X } from 'lucide-react';
import type { Booking, SystemConfig } from '@/src/types/booking';
import { formatDisplayDate, formatDisplayTimeRange, todayString, normalizeTimezone } from '@/src/utils/date';
import { useDialogA11y } from '@/src/hooks/useDialogA11y';
import { useMediaQuery } from '@/src/hooks/useMediaQuery';
import { useI18n } from '@/src/i18n/LanguageContext';
import type { PublicBookingPermissions, PublicManagedBooking } from '@/src/hooks/rans/usePublicBookingActions';
import { useManageBookingModal } from '@/src/components/wizard/useManageBookingModal';
import { CONFIG_INPUT_CLASS, CONFIG_LABEL_CLASS } from '@/src/components/admin/config/shared/fieldStyles';
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle } from '@/src/components/ui/drawer';
import { ViewStatePanel } from '@/src/components/ui/ViewStatePanel';

interface ManageBookingModalProps {
  config: SystemConfig;
  existingBookings: Booking[];
  onClose: () => void;
  onLookup: (bookingId: string, confirmationCode: string) => Promise<{ ok: boolean; booking?: PublicManagedBooking; permissions?: PublicBookingPermissions; error?: string }>;
  onCancel: (bookingId: string, confirmationCode: string, reason?: string) => Promise<{ ok: boolean; booking?: PublicManagedBooking; error?: string; message?: string }>;
  onReschedule: (bookingId: string, confirmationCode: string, visitDate: string, timeSlotStart: string) => Promise<{ ok: boolean; booking?: PublicManagedBooking; error?: string; message?: string }>;
  onCreateNew?: () => void;
}

export const ManageBookingModal: React.FC<ManageBookingModalProps> = ({
  config,
  existingBookings,
  onClose,
  onLookup,
  onCancel,
  onReschedule,
  onCreateNew
}) => {
  const [desktopClosing, setDesktopClosing] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const isMobile = useMediaQuery('(max-width: 639px)');
  const dismissDesktop = useCallback(() => {
    if (desktopClosing) return;
    setDesktopClosing(true);
    window.setTimeout(() => onClose(), 150);
  }, [desktopClosing, onClose]);
  const handleDrawerOpenChange = useCallback((open: boolean) => {
    if (open) return;
    setDrawerOpen(false);
    window.setTimeout(() => onClose(), 300);
  }, [onClose]);
  const dismiss = useCallback(() => {
    if (isMobile) handleDrawerOpenChange(false);
    else dismissDesktop();
  }, [isMobile, handleDrawerOpenChange, dismissDesktop]);
  const dialogRef = useDialogA11y<HTMLDivElement>(!isMobile && !desktopClosing, dismissDesktop);
  const { t } = useI18n();

  const vm = useManageBookingModal({ config, existingBookings, onLookup, onCancel, onReschedule, t });

  const inputClass = `${CONFIG_INPUT_CLASS} h-11`;

  const header = (
    <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-4 pb-3 pt-2 sm:px-6 sm:pt-5">
      <div>
        {isMobile ? (
          <DrawerTitle id="manage-booking-title" className="text-[length:var(--text-17)] font-semibold tracking-tight text-slate-900 sm:text-lg">{t('wizard.manageBookingTitle')}</DrawerTitle>
        ) : (
          <h2 id="manage-booking-title" className="text-[length:var(--text-17)] font-semibold tracking-tight text-slate-900 sm:text-lg">{t('wizard.manageBookingTitle')}</h2>
        )}
        {isMobile ? (
          <DrawerDescription className="mt-1 text-sm text-slate-500">{t('wizard.manageBookingDesc')}</DrawerDescription>
        ) : (
          <p className="mt-1 text-sm text-slate-500">{t('wizard.manageBookingDesc')}</p>
        )}
      </div>
      {isMobile ? (
        <DrawerClose asChild>
          <button type="button" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary" aria-label={t('common.close')}>
            <X className="h-4 w-4" />
          </button>
        </DrawerClose>
      ) : (
        <button type="button" onClick={dismissDesktop} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary" aria-label={t('common.close')}>
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );

  const body = (
    <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 space-y-4">
      <form onSubmit={vm.handleLookup} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]" {...{ toolname: 'rans_lookup_booking_form', tooldescription: 'Look up an existing RAnS booking using booking ID and confirmation code.' } as Record<string, string>}>
        <div>
          <label htmlFor="manage-booking-id" className={CONFIG_LABEL_CLASS}>{t('wizard.bookingIdLabel')}</label>
          <input id="manage-booking-id" name="bookingId" value={vm.bookingId} onChange={(e) => vm.setBookingId(e.target.value)} className={inputClass} placeholder="RANS-..." autoComplete="off" {...{ toolparamdescription: 'Booking ID (example: RANS-...).' } as Record<string, string>} />
        </div>
        <div>
          <label htmlFor="manage-confirmation-code" className={CONFIG_LABEL_CLASS}>{t('wizard.confirmationCode')}</label>
          <input id="manage-confirmation-code" name="confirmationCode" value={vm.confirmationCode} onChange={(e) => vm.setConfirmationCode(e.target.value)} className={inputClass} placeholder="KNF-..." autoComplete="off" {...{ toolparamdescription: 'Confirmation code / secret capability (example: KNF-...).' } as Record<string, string>} />
        </div>
        <div className="sm:self-end">
          <button type="submit" disabled={vm.lookupBusy} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60 sm:w-auto">
            {vm.lookupBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            {t('wizard.search')}
          </button>
        </div>
      </form>

      {vm.lookupStatus === 'slow' && !vm.error && (
        <ViewStatePanel kind="slow" title={t('manage.slowTitle')} description={t('manage.slowDesc')} compact />
      )}
      {vm.lookupStatus === 'offline' && (
        <ViewStatePanel kind="offline" title={t('manage.offlineTitle')} description={vm.error || t('manage.offlineDesc')} compact />
      )}
      {vm.lookupStatus === 'not_found' && (
        <ViewStatePanel kind="no_results" title={t('manage.notFoundTitle')} description={vm.error || t('manage.notFoundDesc')} compact />
      )}
      {vm.lookupStatus === 'error' && (
        <ViewStatePanel kind="error" title={t('manage.errorTitle')} description={vm.error || t('manage.errorDesc')} actionLabel={t('manage.retry')} onAction={() => { const fake = { preventDefault() {} } as React.FormEvent; void vm.handleLookup(fake); }} compact />
      )}
      {vm.error && !['offline', 'not_found', 'error'].includes(vm.lookupStatus) && (
        <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-200/70">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{vm.error}</span>
        </div>
      )}
      {vm.message && (
        <div className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800 ring-1 ring-emerald-200/70">{vm.message}</div>
      )}

      {vm.managedBooking && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm">
            <div><span className="block text-[length:var(--text-11)] font-medium uppercase tracking-[length:var(--tracking-label)] text-slate-500">{t('wizard.bookingIdLabel')}</span><span className="font-mono font-semibold text-slate-900">{vm.managedBooking.id}</span></div>
            <div><span className="block text-[length:var(--text-11)] font-medium uppercase tracking-[length:var(--tracking-label)] text-slate-500">{t('wizard.detailStatus')}</span><span className="font-semibold text-slate-900">{vm.managedBooking.status}</span></div>
            <div><span className="block text-[length:var(--text-11)] font-medium uppercase tracking-[length:var(--tracking-label)] text-slate-500">{t('wizard.detailName')}</span><span className="font-medium text-slate-900">{vm.managedBooking.visitorName}</span></div>
            <div><span className="block text-[length:var(--text-11)] font-medium uppercase tracking-[length:var(--tracking-label)] text-slate-500">{t('wizard.detailSchedule')}</span><span className="font-medium text-slate-900">{formatDisplayDate(vm.managedBooking.visitDate, config.dateFormat)} · {formatDisplayTimeRange(vm.managedBooking.timeSlotStart, vm.managedBooking.timeSlotEnd, config.timeFormat)} {normalizeTimezone(config.timezone)}</span></div>
          </div>

          {vm.permissions?.canCancel && (
            <div>
              <label htmlFor="manage-cancel-reason" className={CONFIG_LABEL_CLASS}>
                {t('wizard.cancelReasonLabel')}{vm.requireCancelReason ? ' *' : ''}
              </label>
              <textarea
                id="manage-cancel-reason"
                value={vm.cancelReason}
                onChange={(e) => vm.setCancelReason(e.target.value)}
                rows={2}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
                placeholder={vm.requireCancelReason ? t('wizard.cancelReasonPlaceholderRequired') : t('wizard.cancelReasonPlaceholder')}
              />
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {vm.permissions?.canReschedule && (
              <button type="button" onClick={() => { vm.setRescheduleMode(v => !v); vm.setError(''); vm.setMessage(''); }} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                <CalendarClock className="h-4 w-4" /> {t('wizard.rescheduleAction')}
              </button>
            )}
            {vm.permissions?.canCancel && (
              <button type="button" onClick={() => void vm.handleCancel()} disabled={vm.actionBusy} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-brand-primary px-3 py-2 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60">
                {vm.actionBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {t('wizard.cancelBookingAction')}
              </button>
            )}
          </div>

          {vm.managedBooking.status === 'completed' && onCreateNew && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
              <p className="text-sm text-emerald-900">{t('wizard.completedBookingCta')}</p>
              <button
                type="button"
                onClick={() => { dismiss(); onCreateNew(); }}
                className="mt-2 inline-flex min-h-10 items-center justify-center rounded-xl bg-brand-primary px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark"
              >
                {t('wizard.createNew')}
              </button>
            </div>
          )}

          {vm.rescheduleMode && vm.permissions?.canReschedule && (
            <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-3">
              <div>
                <label htmlFor="manage-visit-date" className={CONFIG_LABEL_CLASS}>{t('wizard.newVisitDate')}</label>
                <input
                  id="manage-visit-date"
                  type="date"
                  value={vm.visitDate}
                  min={todayString()}
                  onChange={(e) => { vm.setVisitDate(e.target.value); vm.setSelectedSlot(null); }}
                  data-vaul-no-drag
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => { e.stopPropagation(); (e.currentTarget as HTMLInputElement & { showPicker?: () => void }).showPicker?.(); }}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={CONFIG_LABEL_CLASS}>{t('wizard.selectTimeSlot')}</label>
                <div className="grid max-h-56 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
                  {vm.slots.map(slot => {
                    const isSelected = vm.selectedSlot?.start === slot.start && vm.selectedSlot?.end === slot.end;
                    return (
                      <button
                        key={`${slot.start}-${slot.end}`}
                        type="button"
                        disabled={!slot.isAvailable}
                        onClick={() => vm.setSelectedSlot(slot)}
                        className={`min-h-[52px] rounded-xl border p-2.5 text-left transition-all ${
                          isSelected ? 'border-brand-primary bg-rose-50 ring-1 ring-brand-primary/25'
                            : slot.isAvailable ? 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                            : 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-400'
                        }`}
                      >
                        <div className="font-mono text-xs font-semibold text-slate-900">{formatDisplayTimeRange(slot.start, slot.end, config.timeFormat)}</div>
                        <div className="mt-0.5 text-[length:var(--text-11)] leading-snug text-slate-500">{slot.isAvailable ? t('wizard.remaining', { count: slot.remainingCapacity }) : slot.reason || t('wizard.unavailable')}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => { vm.setRescheduleMode(false); vm.setSelectedSlot(null); }} className="min-h-10 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">{t('wizard.cancel')}</button>
                <button type="button" onClick={() => void vm.handleReschedule()} disabled={vm.actionBusy || !vm.selectedSlot} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-brand-primary px-3 py-2 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60">
                  {vm.actionBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  {t('wizard.saveSchedule')}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );

  if (isMobile) {
    return (
      <Drawer open={drawerOpen} onOpenChange={handleDrawerOpenChange}>
        <DrawerContent className="max-h-[var(--size-drawer-max-h)]">
          {header}
          {body}
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <div
      className={`fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-sm animate-fade ${desktopClosing ? 'animate-fade-out' : ''}`}
    >
      <div
        className="flex min-h-full items-center justify-center p-4"
        onClick={(e) => { if (e.target === e.currentTarget) dismissDesktop(); }}
      >
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="manage-booking-title"
          tabIndex={-1}
          className={`relative flex max-h-[var(--size-modal-max-h)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl outline-none ${desktopClosing ? 'animate-pop-out' : 'animate-pop'}`}
        >
          {header}
          {body}
        </div>
      </div>
    </div>
  );
};
