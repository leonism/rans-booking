import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, CalendarClock, Loader2 } from 'lucide-react';
import type { Booking, SystemConfig, TimeSlotOption } from '@/src/types/booking';
import { generateTimeSlots } from '@/src/data/mockDatabase';
import { formatDisplayTimeRange, todayString, normalizeTimezone } from '@/src/utils/date';
import { useBottomSheet } from '@/src/hooks/useBottomSheet';
import { useDialogA11y } from '@/src/hooks/useDialogA11y';

interface EditBookingScheduleModalProps {
  booking: Booking;
  config: SystemConfig;
  bookings: Booking[];
  onClose: () => void;
  onSave: (visitDate: string, timeSlotStart: string) => Promise<{ ok: boolean; error?: string }>;
}

export const EditBookingScheduleModal: React.FC<EditBookingScheduleModalProps> = ({
  booking,
  config,
  bookings,
  onClose,
  onSave
}) => {
  const { panelRef, overlayRef, dragging, closing, dismiss, dragHandlers } = useBottomSheet({ onClose });
  const dialogRef = useDialogA11y<HTMLDivElement>(!closing, dismiss);
  const formScrollRef = useRef<HTMLFormElement | null>(null);
  const attachPanel = useCallback(
    (node: HTMLDivElement | null) => {
      panelRef.current = node;
      dialogRef.current = node;
    },
    [dialogRef, panelRef]
  );

  const [visitDate, setVisitDate] = useState<string>(booking.visitDate);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlotOption | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const bookingsExcludingTarget = useMemo(
    () => bookings.filter(b => b.id !== booking.id),
    [bookings, booking.id]
  );

  const slots = useMemo(
    () => (visitDate ? generateTimeSlots(visitDate, config, bookingsExcludingTarget, new Date(), { actor: 'admin' }) : []),
    [visitDate, config, bookingsExcludingTarget]
  );

  useEffect(() => {
    const matching = slots.find(s => s.start === booking.timeSlotStart && s.end === booking.timeSlotEnd);
    setSelectedSlot(matching ?? null);
  }, [slots, booking.timeSlotStart, booking.timeSlotEnd]);

  const isUnchanged =
    visitDate === booking.visitDate &&
    selectedSlot?.start === booking.timeSlotStart &&
    selectedSlot?.end === booking.timeSlotEnd;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const errs: Record<string, string> = {};
    if (!visitDate) errs.visitDate = 'Tanggal kunjungan wajib dipilih.';
    if (!selectedSlot) errs.selectedSlot = 'Pilih slot waktu yang tersedia.';
    if (visitDate && selectedSlot && isUnchanged) {
      errs.selectedSlot = 'Jadwal belum berubah. Pilih tanggal atau jam yang berbeda.';
    }
    setErrors(errs);
    if (Object.keys(errs).length > 0 || !selectedSlot) return;

    setIsSubmitting(true);
    try {
      const result = await onSave(visitDate, selectedSlot.start);
      if (result.ok) {
        dismiss();
      } else {
        setSubmitError(result.error || 'Gagal memperbarui jadwal. Silakan coba lagi.');
      }
    } catch {
      setSubmitError('Gagal memperbarui jadwal. Periksa koneksi lalu coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = 'h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15';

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
        aria-labelledby="edit-schedule-title"
        tabIndex={-1}
        className={`relative flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[1.25rem] border border-slate-200 bg-white shadow-xl outline-none motion-reduce:animate-none sm:max-h-[var(--size-modal-max-h)] sm:rounded-2xl ${
          closing ? 'animate-sheet-down sm:animate-pop-out' : 'animate-sheet-up sm:animate-pop'
        }`}
      >
        <div {...dragHandlers} className="touch-none select-none" data-sheet-drag>
          <div className="flex justify-center pt-2 sm:hidden" aria-hidden="true">
            <span
              className={`h-1 w-10 rounded-full transition-colors ${dragging ? 'bg-slate-400' : 'bg-slate-200'}`}
            />
          </div>
          <div className="border-b border-slate-100 px-4 pb-3 pt-2 sm:px-6 sm:pt-5">
            <h3 id="edit-schedule-title" className="flex items-center gap-2 text-[17px] font-semibold tracking-tight text-slate-900 sm:text-lg">
              <CalendarClock className="h-4 w-4 text-brand-dark" aria-hidden="true" />
              <span>Ubah Jadwal Reservasi</span>
            </h3>
            <p className="mt-1 text-sm leading-snug text-slate-500">
              Ubah tanggal dan jam untuk reservasi <span className="font-medium text-slate-700">{booking.id}</span> ({booking.visitorName}). Pendaftar akan menerima email pemberitahuan.
            </p>
          </div>
        </div>

        <form ref={formScrollRef} onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
          <div className="space-y-4 px-4 py-4 sm:px-6">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-sm text-slate-700">
              <div className="text-xs font-medium text-slate-500">Jadwal saat ini</div>
              <div className="mt-0.5 font-medium text-slate-900">
                {booking.visitDate} · {formatDisplayTimeRange(booking.timeSlotStart, booking.timeSlotEnd, config.timeFormat)} {normalizeTimezone(config.timezone)}
              </div>
            </div>

            <div>
              <label htmlFor="edit-visit-date" className="mb-1 block text-xs font-medium text-slate-600">
                Tanggal Kunjungan *
              </label>
              <input
                id="edit-visit-date"
                type="date"
                value={visitDate}
                min={todayString()}
                onChange={e => setVisitDate(e.target.value)}
                className={inputClass}
              />
              {errors.visitDate && <p className="mt-1 text-xs text-red-600">{errors.visitDate}</p>}
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-slate-600">Pilih Slot Waktu *</label>
              {slots.length === 0 ? (
                <p className="text-sm text-slate-500">Tidak ada slot untuk tanggal ini.</p>
              ) : (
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
                          isSelected
                            ? 'border-brand-primary bg-rose-50 ring-1 ring-brand-primary/25'
                            : slot.isAvailable
                              ? slot.warning
                                ? 'border-amber-200 bg-amber-50/40 hover:border-amber-300 hover:bg-amber-50/60'
                                : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                              : 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-400'
                        }`}
                      >
                        <div className="font-mono text-xs font-semibold text-slate-900">
                          {formatDisplayTimeRange(slot.start, slot.end, config.timeFormat)}
                        </div>
                        <div className={`mt-0.5 text-[11px] leading-snug ${slot.warning && slot.isAvailable ? 'text-amber-700' : 'text-slate-500'}`}>
                          {slot.isAvailable ? slot.warning || `Sisa ${slot.remainingCapacity} org` : slot.reason || 'Tidak tersedia'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
              {selectedSlot?.warning && (
                <div className="mt-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                  <span className="font-medium">Peringatan override:</span> {selectedSlot.warning}
                </div>
              )}
              {errors.selectedSlot && <p className="mt-1 text-xs text-red-600">{errors.selectedSlot}</p>}
            </div>

            {submitError && (
              <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-200/70">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            )}
          </div>

          <div
            className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-white px-4 py-3 sm:flex-row sm:justify-end sm:px-6"
            style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
          >
            <button
              type="button"
              onClick={dismiss}
              disabled={isSubmitting}
              className="min-h-11 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isUnchanged}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark active:scale-[0.99] disabled:opacity-60"
            >
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <CalendarClock className="h-4 w-4" aria-hidden="true" />}
              <span>{isSubmitting ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
