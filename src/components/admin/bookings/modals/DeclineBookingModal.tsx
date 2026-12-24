import React, { useCallback, useState } from 'react';
import { Info, X } from 'lucide-react';
import type { Booking } from '@/src/types/booking';
import { useAnimatedDialog } from '@/src/hooks/useAnimatedDialog';
import { useMediaQuery } from '@/src/hooks/useMediaQuery';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import { Drawer, DrawerClose, DrawerContent, DrawerTitle } from '@/src/components/ui/drawer';
import { useI18n } from '@/src/i18n/LanguageContext';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface DeclineBookingModalProps {
  booking: Booking;
  onCancel: () => void;
  onConfirm: (reason: string) => void;
}

export const DeclineBookingModal: React.FC<DeclineBookingModalProps> = ({
  booking,
  onCancel,
  onConfirm
}) => {
  const { t } = useI18n();
  const tr = useAdminGlossary();
  const [declineReason, setDeclineReason] = useState<string>('');
  const isMobile = useMediaQuery('(max-width: 639px)');
  const [drawerOpen, setDrawerOpen] = useState(true);
  const { dialogRef, mounted, closing, requestClose } = useAnimatedDialog<HTMLDivElement>(!isMobile, onCancel, { controlled: false });

  const handleDrawerOpenChange = useCallback((open: boolean) => {
    if (open) return;
    setDrawerOpen(false);
    window.setTimeout(() => onCancel(), 300);
  }, [onCancel]);

  const requestCloseMobile = useCallback(() => {
    handleDrawerOpenChange(false);
  }, [handleDrawerOpenChange]);

  if (!isMobile && !mounted) return null;

  const handleConfirm = () => {
    if (isMobile) {
      setDrawerOpen(false);
      window.setTimeout(() => onConfirm(declineReason), 300);
      return;
    }
    requestClose(() => onConfirm(declineReason));
  };

  const header = (
    <div className="border-b border-slate-100 px-4 pb-3 pt-2 sm:px-6 sm:pt-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {isMobile ? (
            <DrawerTitle id="decline-booking-title" className="text-[length:var(--text-17)] font-semibold tracking-tight text-slate-900 sm:text-lg">
              {String(t('admin.a11y.declineBookingTitle'))}
            </DrawerTitle>
          ) : (
            <h3 id="decline-booking-title" className="text-[length:var(--text-17)] font-semibold tracking-tight text-slate-900 sm:text-lg">
              {String(t('admin.a11y.declineBookingTitle'))}
            </h3>
          )}
          <p className="mt-1 text-sm leading-snug text-slate-500">
            {String(t('admin.a11y.declineBookingDesc', { name: booking.visitorName || '-' }))}
          </p>
        </div>
        {isMobile ? (
          <DrawerClose asChild>
            <button type="button" aria-label={String(t('admin.a11y.close'))} className="inline-flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-transparent text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700">
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </DrawerClose>
        ) : null}
      </div>
    </div>
  );

  const body = (
    <>
      <div className="px-4 py-4 sm:px-6">
        <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700 sm:text-[length:var(--text-13)]">
          <label htmlFor="decline-reason">{String(t('admin.a11y.declineReasonLabel'))}</label>
          <Tooltip placement="top">
            <TooltipTrigger>
              <button
                type="button"
                className="inline-flex h-4 w-4 items-center justify-center rounded-full text-slate-400 transition-colors hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
                aria-label={String(t('admin.a11y.infoRejectionReason'))}
              >
                <Info className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </TooltipTrigger>
            <TooltipContent showArrow className="max-w-[var(--size-tooltip-max)] text-left font-normal">{tr('Jelaskan alasan penolakan secara singkat dan jelas. Pesan ini akan dikirimkan ke pengunjung.')}</TooltipContent>
          </Tooltip>
        </span>
        <textarea
          id="decline-reason"
          rows={4}
          value={declineReason}
          onChange={e => setDeclineReason(e.target.value)}
          data-autofocus
          placeholder={String(t('admin.a11y.declineReasonPlaceholder'))}
          className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-500 focus:border-red-300 focus:outline-none focus:ring-2 focus:ring-red-500/15"
        />
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-white px-4 pt-3 pb-safe-dialog sm:flex-row sm:justify-end sm:px-6">
        <button
          type="button"
          onClick={() => (isMobile ? requestCloseMobile() : requestClose())}
          className="min-h-11 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 active:scale-[var(--scale-press-xs)]"
        >
          {tr('Batal')}
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          className="min-h-11 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark active:scale-[var(--scale-press-xs)]"
        >
          {String(t('admin.a11y.declineConfirm'))}
        </button>
      </div>
    </>
  );

  if (isMobile) {
    return (
      <Drawer open={drawerOpen} onOpenChange={handleDrawerOpenChange}>
        <DrawerContent className="max-h-[var(--size-drawer-max-h)]">
          {header}
          <div className="overflow-y-auto">{body}</div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <div
      className={`fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-4 ${closing ? 'animate-fade-out' : 'animate-fade'}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) requestClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="decline-booking-title"
        tabIndex={-1}
        className={`relative w-full max-w-md overflow-hidden rounded-t-[1.25rem] border border-slate-200 bg-white shadow-xl outline-none sm:rounded-2xl ${closing ? 'animate-pop-out' : 'animate-pop'}`}
      >
        <div className="flex justify-center pt-2 sm:hidden" aria-hidden="true">
          <span className="h-1 w-10 rounded-full bg-slate-200" />
        </div>
        {header}
        {body}
      </div>
    </div>
  );
};
