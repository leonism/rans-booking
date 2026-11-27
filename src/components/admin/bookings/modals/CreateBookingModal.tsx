import React, { useCallback } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, CalendarPlus, Loader2 } from 'lucide-react';
import type { Booking, NewBookingInput, SubmitBookingResult, SystemConfig } from '@/src/types/booking';
import { useBottomSheet } from '@/src/hooks/useBottomSheet';
import { useDialogA11y } from '@/src/hooks/useDialogA11y';
import { ContactStep } from '@/src/components/admin/bookings/modals/create/ContactStep';
import { DetailsStep } from '@/src/components/admin/bookings/modals/create/DetailsStep';
import { SlotStep } from '@/src/components/admin/bookings/modals/create/SlotStep';
import { CREATE_BOOKING_STEPS, useCreateBookingForm } from '@/src/components/admin/bookings/modals/create/useCreateBookingForm';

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
  const { panelRef, overlayRef, dragging, closing, dismiss, dragHandlers } = useBottomSheet({ onClose });
  const dialogRef = useDialogA11y<HTMLDivElement>(!closing, dismiss);
  const attachPanel = useCallback(
    (node: HTMLDivElement | null) => {
      panelRef.current = node;
      dialogRef.current = node;
    },
    [dialogRef, panelRef]
  );

  const form = useCreateBookingForm({ config, bookings, onCreate, onSuccess: dismiss });
  const { step } = form;

  return (
    <div
      ref={overlayRef}
      className={`fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-sm animate-fade sm:items-center sm:overflow-y-auto sm:p-4 ${
        closing ? 'sm:animate-fade-out' : ''
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss();
      }}
    >
      <div
        ref={attachPanel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-booking-title"
        tabIndex={-1}
        className={`relative flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[1.25rem] border border-slate-200 bg-white shadow-xl outline-none motion-reduce:animate-none sm:max-h-[var(--size-modal-max-h)] sm:rounded-2xl ${
          closing ? 'animate-sheet-down sm:animate-pop-out' : 'animate-sheet-up sm:animate-pop'
        }`}
      >
        {/* Drag surface: grip and header only, so the scrollable form keeps native scrolling. */}
        <div {...dragHandlers} className="touch-none select-none" data-sheet-drag>
          <div className="flex justify-center pt-2 sm:hidden" aria-hidden="true">
            <span
              className={`h-1 w-10 rounded-full transition-colors ${dragging ? 'bg-slate-400' : 'bg-slate-200'}`}
            />
          </div>
          <div className="border-b border-slate-100 px-4 pb-3 pt-2 sm:px-6 sm:pt-5">
            <h3 id="create-booking-title" className="flex items-center gap-2 text-[17px] font-semibold tracking-tight text-slate-900 sm:text-lg">
              <CalendarPlus className="h-4 w-4 text-brand-dark" aria-hidden="true" />
              <span>Tambah Reservasi Manual</span>
            </h3>
            <p className="mt-1 text-sm leading-snug text-slate-500">
              Daftarkan kunjungan atas permintaan pengunjung. Notifikasi mengikuti pengaturan sistem.
            </p>
            <div className="mt-3">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700">
                  Langkah {step + 1} dari {CREATE_BOOKING_STEPS.length}: {CREATE_BOOKING_STEPS[step].title}
                </span>
                <span className="text-slate-500">{Math.round(((step + 1) / CREATE_BOOKING_STEPS.length) * 100)}%</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
                {CREATE_BOOKING_STEPS.map((s, i) => (
                  <div
                    key={s.id}
                    className={`h-1.5 rounded-full transition-colors ${
                      i <= step ? 'bg-brand-primary' : 'bg-slate-200'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <form ref={form.formScrollRef} onSubmit={form.handleSubmit} className="flex-1 overflow-y-auto">
          <div className="space-y-4 px-4 py-4 sm:px-6">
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
            className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-white px-4 py-3 sm:flex-row sm:justify-between sm:px-6"
            style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
          >
            <button
              type="button"
              onClick={step === 0 ? dismiss : form.handleBack}
              disabled={form.isSubmitting}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50"
            >
              {step === 0 ? (
                <span>Batal</span>
              ) : (
                <>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Kembali</span>
                </>
              )}
            </button>
            <button
              type="submit"
              disabled={form.isSubmitting}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark active:scale-[0.99] disabled:opacity-60"
            >
              {form.isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Menyimpan...</span>
                </>
              ) : form.isLastStep ? (
                <>
                  <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                  <span>Simpan Reservasi</span>
                </>
              ) : (
                <>
                  <span>Selanjutnya</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
