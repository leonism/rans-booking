import React, { useCallback, useMemo, useState } from 'react';
import { AlertCircle, CalendarClock, Loader2, Search, X } from 'lucide-react';
import type { Booking, SystemConfig, TimeSlotOption } from '@/src/types/booking';
import { generateTimeSlots } from '@/src/data/mockDatabase';
import { formatDisplayDate, formatDisplayTimeRange, todayString, normalizeTimezone } from '@/src/utils/date';
import { useDialogA11y } from '@/src/hooks/useDialogA11y';
import { useMediaQuery } from '@/src/hooks/useMediaQuery';
import { useI18n } from '@/src/i18n/LanguageContext';
import type { PublicBookingPermissions, PublicManagedBooking } from '@/src/hooks/rans/usePublicBookingActions';
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle } from '@/src/components/ui/drawer';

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

  const [bookingId, setBookingId] = useState('');
  const [confirmationCode, setConfirmationCode] = useState('');
  const [lookupBusy, setLookupBusy] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [managedBooking, setManagedBooking] = useState<PublicManagedBooking | null>(null);
  const [permissions, setPermissions] = useState<PublicBookingPermissions | null>(null);

  const [rescheduleMode, setRescheduleMode] = useState(false);
  const [visitDate, setVisitDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState<TimeSlotOption | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const requireCancelReason = config.approvalWorkflow?.requireCancelReason === true;

  const bookingsExcludingTarget = useMemo(
    () => managedBooking ? existingBookings.filter(b => b.id !== managedBooking.id) : existingBookings,
    [existingBookings, managedBooking]
  );

  const slots = useMemo(() => {
    if (!rescheduleMode || !visitDate) return [];
    return generateTimeSlots(visitDate, config, bookingsExcludingTarget, new Date(), { actor: 'public' });
  }, [rescheduleMode, visitDate, config, bookingsExcludingTarget]);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLookupBusy(true);
    try {
      const result = await onLookup(bookingId.trim(), confirmationCode.trim());
      if (!result.ok || !result.booking) {
        setManagedBooking(null);
        setPermissions(null);
        setError(result.error || t('wizard.lookupNotFound'));
        return;
      }
      setManagedBooking(result.booking);
      setPermissions(result.permissions || null);
      setVisitDate(result.booking.visitDate || '');
      setSelectedSlot(null);
      setRescheduleMode(false);
      setCancelReason('');
    } finally {
      setLookupBusy(false);
    }
  };

  const handleCancel = async () => {
    if (!managedBooking) return;
    const reason = cancelReason.trim();
    if (requireCancelReason && !reason) {
      setError(t('wizard.cancelReasonRequired'));
      return;
    }
    setError('');
    setMessage('');
    setActionBusy(true);
    try {
      const result = await onCancel(managedBooking.id, confirmationCode.trim(), reason);
      if (!result.ok) {
        setError(result.error || t('wizard.cancelBookingFailed'));
        return;
      }
      if (result.booking) setManagedBooking(result.booking);
      setPermissions(prev => prev ? { ...prev, canCancel: false, canReschedule: false } : prev);
      setMessage(result.message || t('wizard.cancelBookingSuccess'));
      setCancelReason('');
    } finally {
      setActionBusy(false);
    }
  };

  const handleReschedule = async () => {
    if (!managedBooking || !selectedSlot) {
      setError(t('wizard.rescheduleSelectSlot'));
      return;
    }
    setError('');
    setMessage('');
    setActionBusy(true);
    try {
      const result = await onReschedule(managedBooking.id, confirmationCode.trim(), visitDate, selectedSlot.start);
      if (!result.ok) {
        setError(result.error || t('wizard.rescheduleFailed'));
        return;
      }
      if (result.booking) setManagedBooking(result.booking);
      setRescheduleMode(false);
      setSelectedSlot(null);
      setMessage(result.message || t('wizard.rescheduleSuccess'));
    } finally {
      setActionBusy(false);
    }
  };

  const inputClass = 'h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15';

  const header = (
    <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-4 pb-3 pt-2 sm:px-6 sm:pt-5">
      <div>
        {isMobile ? (
          <DrawerTitle id="manage-booking-title" className="text-[17px] font-semibold tracking-tight text-slate-900 sm:text-lg">{t('wizard.manageBookingTitle')}</DrawerTitle>
        ) : (
          <h2 id="manage-booking-title" className="text-[17px] font-semibold tracking-tight text-slate-900 sm:text-lg">{t('wizard.manageBookingTitle')}</h2>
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
      <form onSubmit={handleLookup} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <div>
          <label htmlFor="manage-booking-id" className="mb-1 block text-xs font-medium text-slate-600">{t('wizard.bookingIdLabel')}</label>
          <input id="manage-booking-id" value={bookingId} onChange={(e) => setBookingId(e.target.value)} className={inputClass} placeholder="RANS-..." autoComplete="off" />
        </div>
        <div>
          <label htmlFor="manage-confirmation-code" className="mb-1 block text-xs font-medium text-slate-600">{t('wizard.confirmationCode')}</label>
          <input id="manage-confirmation-code" value={confirmationCode} onChange={(e) => setConfirmationCode(e.target.value)} className={inputClass} placeholder="KNF-..." autoComplete="off" />
        </div>
        <div className="sm:self-end">
          <button type="submit" disabled={lookupBusy} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60 sm:w-auto">
            {lookupBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            {t('wizard.search')}
          </button>
        </div>
      </form>

      {error && (
        <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-200/70">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {message && (
        <div className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800 ring-1 ring-emerald-200/70">{message}</div>
      )}

      {managedBooking && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm">
            <div><span className="block text-[11px] font-medium uppercase tracking-[0.04em] text-slate-500">{t('wizard.bookingIdLabel')}</span><span className="font-mono font-semibold text-slate-900">{managedBooking.id}</span></div>
            <div><span className="block text-[11px] font-medium uppercase tracking-[0.04em] text-slate-500">{t('wizard.detailStatus')}</span><span className="font-semibold text-slate-900">{managedBooking.status}</span></div>
            <div><span className="block text-[11px] font-medium uppercase tracking-[0.04em] text-slate-500">{t('wizard.detailName')}</span><span className="font-medium text-slate-900">{managedBooking.visitorName}</span></div>
            <div><span className="block text-[11px] font-medium uppercase tracking-[0.04em] text-slate-500">{t('wizard.detailSchedule')}</span><span className="font-medium text-slate-900">{formatDisplayDate(managedBooking.visitDate, config.dateFormat)} · {formatDisplayTimeRange(managedBooking.timeSlotStart, managedBooking.timeSlotEnd, config.timeFormat)} {normalizeTimezone(config.timezone)}</span></div>
          </div>

          {permissions?.canCancel && (
            <div>
              <label htmlFor="manage-cancel-reason" className="mb-1 block text-xs font-medium text-slate-600">
                {t('wizard.cancelReasonLabel')}{requireCancelReason ? ' *' : ''}
              </label>
              <textarea
                id="manage-cancel-reason"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                rows={2}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
                placeholder={requireCancelReason ? t('wizard.cancelReasonPlaceholderRequired') : t('wizard.cancelReasonPlaceholder')}
              />
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {permissions?.canReschedule && (
              <button type="button" onClick={() => { setRescheduleMode(v => !v); setError(''); setMessage(''); }} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                <CalendarClock className="h-4 w-4" /> {t('wizard.rescheduleAction')}
              </button>
            )}
            {permissions?.canCancel && (
              <button type="button" onClick={handleCancel} disabled={actionBusy} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-brand-primary px-3 py-2 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60">
                {actionBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {t('wizard.cancelBookingAction')}
              </button>
            )}
          </div>

          {managedBooking.status === 'completed' && onCreateNew && (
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

          {rescheduleMode && permissions?.canReschedule && (
            <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-3">
              <div>
                <label htmlFor="manage-visit-date" className="mb-1 block text-xs font-medium text-slate-600">{t('wizard.newVisitDate')}</label>
                <input id="manage-visit-date" type="date" value={visitDate} min={todayString()} onChange={(e) => { setVisitDate(e.target.value); setSelectedSlot(null); }} className={inputClass} />
              </div>
              <div>
                <label className="mb-2 block text-xs font-medium text-slate-600">{t('wizard.selectTimeSlot')}</label>
                <div className="grid max-h-56 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
                  {slots.map(slot => {
                    const isSelected = selectedSlot?.start === slot.start && selectedSlot?.end === slot.end;
                    return (
                      <button
                        key={`${slot.start}-${slot.end}`}
                        type="button"
                        disabled={!slot.isAvailable}
                        onClick={() => setSelectedSlot(slot)}
                        className={`min-h-[52px] rounded-xl border p-2.5 text-left transition-all ${
                          isSelected ? 'border-brand-primary bg-rose-50 ring-1 ring-brand-primary/25'
                            : slot.isAvailable ? 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                            : 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-400'
                        }`}
                      >
                        <div className="font-mono text-xs font-semibold text-slate-900">{formatDisplayTimeRange(slot.start, slot.end, config.timeFormat)}</div>
                        <div className="mt-0.5 text-[11px] leading-snug text-slate-500">{slot.isAvailable ? t('wizard.remaining', { count: slot.remainingCapacity }) : slot.reason || t('wizard.unavailable')}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => { setRescheduleMode(false); setSelectedSlot(null); }} className="min-h-10 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">{t('wizard.cancel')}</button>
                <button type="button" onClick={handleReschedule} disabled={actionBusy || !selectedSlot} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-brand-primary px-3 py-2 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60">
                  {actionBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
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
        <DrawerContent className="max-h-[92dvh]">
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
          className={`relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl outline-none ${desktopClosing ? 'animate-pop-out' : 'animate-pop'}`}
        >
          {header}
          {body}
        </div>
      </div>
    </div>
  );
};
