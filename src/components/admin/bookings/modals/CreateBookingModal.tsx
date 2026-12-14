import React, { useCallback, useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, CalendarPlus, Loader2, X } from 'lucide-react';
import type { Booking, NewBookingInput, SubmitBookingResult, SystemConfig } from '@/src/types/booking';
import { useDialogA11y } from '@/src/hooks/useDialogA11y';
import { useMediaQuery } from '@/src/hooks/useMediaQuery';
import { ContactStep } from '@/src/components/admin/bookings/modals/create/ContactStep';
import { DetailsStep } from '@/src/components/admin/bookings/modals/create/DetailsStep';
import { SlotStep } from '@/src/components/admin/bookings/modals/create/SlotStep';
import { CREATE_BOOKING_STEPS, useCreateBookingForm } from '@/src/components/admin/bookings/modals/create/useCreateBookingForm';
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle } from '@/src/components/ui/drawer';
import { useI18n } from '@/src/i18n/LanguageContext';

interface CreateBookingModalProps {
  config: SystemConfig;
  bookings: Booking[];
  onClose: () => void;
  onCreate: (data: NewBookingInput) => Promise<SubmitBookingResult>;
}

/**
 * Admin's manual reservation modal. The form state lives in
 * `useCreateBookingForm`; each step is its own component under `create/`.
 */
export const CreateBookingModal: React.FC<CreateBookingModalProps> = ({
  config,
  bookings,
  onClose,
  onCreate
}) => {
  const { t } = useI18n();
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
  const dialogRef = useDialogA11y<HTMLDivElement>(!isMobile && !desktopClosing, dismissDesktop);
  const dismiss = useCallback(() => {
    if (isMobile) handleDrawerOpenChange(false);
    else dismissDesktop();
  }, [isMobile, handleDrawerOpenChange, dismissDesktop]);
  const form = useCreateBookingForm({ config, bookings, onCreate, onSuccess: dismiss });
  const { step } = form;

  const header = (
    <div className="border-b border-slate-100 px-4 pb-3 pt-2 sm:px-6 sm:pt-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {isMobile ? (
            <DrawerTitle id="create-booking-title" className="flex items-center gap-2 text-[length:var(--text-17)] font-semibold tracking-tight text-slate-900 sm:text-lg">
              <CalendarPlus className="h-4 w-4 text-brand-dark" aria-hidden="true" />
              <span>{String(t('admin.bookings.createTitle'))}</span>
            </DrawerTitle>
          ) : (
            <h2 id="create-booking-title" className="flex items-center gap-2 text-[length:var(--text-17)] font-semibold tracking-tight text-slate-900 sm:text-lg">
              <CalendarPlus className="h-4 w-4 text-brand-dark" aria-hidden="true" />
              <span>{String(t('admin.bookings.createTitle'))}</span>
            </h2>
          )}
          {isMobile ? (
            <DrawerDescription className="mt-1 text-sm leading-snug text-slate-500">
              {String(t('admin.bookings.createDesc'))}
            </DrawerDescription>
          ) : (
            <p className="mt-1 text-sm leading-snug text-slate-500">
              {String(t('admin.bookings.createDesc'))}
            </p>
          )}
        </div>
        {isMobile ? (
          <DrawerClose asChild>
            <button type="button" aria-label={String(t('admin.a11y.close'))} className="inline-flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-transparent text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700">
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </DrawerClose>
        ) : (
          <button type="button" onClick={dismissDesktop} aria-label={String(t('admin.a11y.close'))} className="inline-flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-transparent text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700">
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="mt-3">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-medium text-slate-700">
            {String(
              t('admin.bookings.createStep', {
                current: step + 1,
                total: CREATE_BOOKING_STEPS.length,
                title: String(t(CREATE_BOOKING_STEPS[step].labelKey)),
              })
            )}
          </span>
          <span className="text-slate-500">{Math.round(((step + 1) / CREATE_BOOKING_STEPS.length) * 100)}%</span>
        </div>
        <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
          {CREATE_BOOKING_STEPS.map((s, i) => (
            <div
              key={s.id}
              className={`h-1.5 rounded-full transition-colors ${i <= step ? 'bg-brand-primary' : 'bg-slate-200'}`}
            />
          ))}
        </div>
      </div>
    </div>
  );

  const body = (
    <form ref={form.formScrollRef} onSubmit={form.handleSubmit} className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6">
        {step === 0 && <ContactStep form={form} />}
        {step === 1 && <DetailsStep form={form} config={config} />}
        {step === 2 && <SlotStep form={form} config={config} />}

        {form.submitError && (
          <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-200/70">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{form.submitError}</span>
          </div>
        )}
      </div>

      <div
        className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-white px-4 pt-3 pb-safe-modal sm:flex-row sm:justify-between sm:px-6"
      >
        <button
          type="button"
          onClick={step === 0 ? (isMobile ? () => handleDrawerOpenChange(false) : dismissDesktop) : form.handleBack}
          disabled={form.isSubmitting}
          className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50"
        >
          {step === 0 ? (
            <span>{String(t('admin.common.cancel'))}</span>
          ) : (
            <>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{String(t('admin.bookings.back'))}</span>
            </>
          )}
        </button>
        <button
          type="submit"
          disabled={form.isSubmitting}
          className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark active:scale-[var(--scale-press-xs)] disabled:opacity-60"
        >
          {form.isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>{String(t('admin.bookings.submitting'))}</span>
            </>
          ) : form.isLastStep ? (
            <>
              <CalendarPlus className="h-4 w-4" aria-hidden="true" />
              <span>{String(t('admin.bookings.saveBooking'))}</span>
            </>
          ) : (
            <>
              <span>{String(t('admin.common.next'))}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </form>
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
        onClick={(e) => {
          if (e.target === e.currentTarget) dismissDesktop();
        }}
      >
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-booking-title"
          tabIndex={-1}
          className={`relative flex max-h-[var(--size-modal-max-h)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl outline-none motion-reduce:animate-none ${desktopClosing ? 'animate-pop-out' : 'animate-pop'}`}
        >
          {header}
          {body}
        </div>
      </div>
    </div>
  );
};
