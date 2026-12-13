import React, { useCallback, useMemo, useRef, useState } from 'react';
import { AlertCircle, CalendarClock, Loader2, X } from 'lucide-react';
import type { Booking, SystemConfig } from '@/src/types/booking';
import { findSpecialEventDay } from '@/src/data/mockDatabase';
import { formatDisplayDate, formatDisplayTimeRange, normalizeTimezone, todayString } from '@/src/utils/date';
import { useDialogA11y } from '@/src/hooks/useDialogA11y';
import { useMediaQuery } from '@/src/hooks/useMediaQuery';
import { useEditBookingScheduleModal } from '@/src/components/admin/bookings/modals/useEditBookingScheduleModal';
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle } from '@/src/components/ui/drawer';
import { useI18n } from '@/src/i18n/LanguageContext';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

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
  const { t } = useI18n();
  const tr = useAdminGlossary();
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
  const formScrollRef = useRef<HTMLFormElement | null>(null);

  const vm = useEditBookingScheduleModal({ booking, config, bookings, onSave, onDismiss: dismiss });
  const selectedEventDay = useMemo(() => {
    const ev = findSpecialEventDay(vm.visitDate, config.specialEventDays);
    return ev && ev.isPublished !== false ? ev : null;
  }, [vm.visitDate, config.specialEventDays]);

  const inputClass = 'h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15';

  const header = (
    <div className="border-b border-slate-100 px-4 pb-3 pt-2 sm:px-6 sm:pt-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {isMobile ? (
            <DrawerTitle id="edit-schedule-title" className="flex items-center gap-2 text-[length:var(--text-17)] font-semibold tracking-tight text-slate-900 sm:text-lg">
              <CalendarClock className="h-4 w-4 text-brand-dark" aria-hidden="true" />
              <span>{tr('Ubah Jadwal Reservasi')}</span>
            </DrawerTitle>
          ) : (
            <h2 id="edit-schedule-title" className="flex items-center gap-2 text-[length:var(--text-17)] font-semibold tracking-tight text-slate-900 sm:text-lg">
              <CalendarClock className="h-4 w-4 text-brand-dark" aria-hidden="true" />
              <span>{tr('Ubah Jadwal Reservasi')}</span>
            </h2>
          )}
          {isMobile ? (
            <DrawerDescription className="mt-1 text-sm leading-snug text-slate-500">{tr('Ubah tanggal dan jam untuk reservasi')}<span className="font-medium text-slate-700">{booking.id}</span> ({booking.visitorName}). {tr('Pendaftar akan menerima email pemberitahuan.')}
            </DrawerDescription>
          ) : (
            <p className="mt-1 text-sm leading-snug text-slate-500">{tr('Ubah tanggal dan jam untuk reservasi')}<span className="font-medium text-slate-700">{booking.id}</span> ({booking.visitorName}). {tr('Pendaftar akan menerima email pemberitahuan.')}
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
    </div>
  );

  const body = (
    <form ref={formScrollRef} onSubmit={vm.handleSubmit} className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-sm text-slate-700">
          <div className="text-xs font-medium text-slate-500">{tr('Jadwal saat ini')}</div>
          <div className="mt-0.5 font-medium text-slate-900">
            {formatDisplayDate(booking.visitDate, config.dateFormat)} · {formatDisplayTimeRange(booking.timeSlotStart, booking.timeSlotEnd, config.timeFormat)} {normalizeTimezone(config.timezone)}
          </div>
        </div>

        <div>
          <label htmlFor="edit-visit-date" className="mb-1 block text-xs font-medium text-slate-600">
            {tr('Tanggal Kunjungan')} *
          </label>
          <input
            id="edit-visit-date"
            type="date"
            value={vm.visitDate}
            min={todayString()}
            onChange={e => vm.setVisitDate(e.target.value)}
            className={inputClass}
            data-vaul-no-drag
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); (e.currentTarget as HTMLInputElement & { showPicker?: () => void }).showPicker?.(); }}
          />
          {vm.errors.visitDate && <p className="mt-1 text-xs text-red-600">{vm.errors.visitDate}</p>}
          {selectedEventDay && (
            <div className="mt-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-900">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-brand-primary px-2.5 py-1 text-[length:var(--text-11)] font-semibold uppercase tracking-wide text-white">{tr('Hari Acara Khusus')}</span>
                <span className="font-semibold">{selectedEventDay.title}</span>
                {selectedEventDay.coverage === 'time_window' && selectedEventDay.startTime && selectedEventDay.endTime ? (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[length:var(--text-11)] font-medium text-amber-800">{selectedEventDay.startTime}–{selectedEventDay.endTime}</span>
                ) : null}
              </div>
              <p className="mt-1.5 text-emerald-800">
                {selectedEventDay.coverage === 'time_window' && selectedEventDay.startTime && selectedEventDay.endTime
                  ? `${tr('Periode')} ${selectedEventDay.startTime}–${selectedEventDay.endTime} ${tr('dikhususkan untuk tujuan acara. Di luar periode tersebut, kunjungan biasa tetap mengikuti aturan normal.')}`
                  : tr('Tanggal ini dikhususkan untuk acara. Tujuan kunjungan acara mengikuti aturan hari acara khusus.')}
              </p>
            </div>
          )}
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium text-slate-600">{tr('Pilih Slot Waktu')} *</label>
          {vm.slots.length === 0 ? (
            <p className="text-sm text-slate-500">{tr('Tidak ada slot untuk tanggal ini.')}</p>
          ) : (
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
                    <div className={`mt-0.5 text-[length:var(--text-11)] leading-snug ${slot.warning && slot.isAvailable ? 'text-amber-700' : 'text-slate-500'}`}>
                      {slot.isAvailable ? slot.warning || `${tr('Sisa')} ${slot.remainingCapacity} ${tr('org')}` : slot.reason || tr('Tidak tersedia')}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
          {vm.selectedSlot?.warning && (
            <div className="mt-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              <span className="font-medium">{tr('Peringatan override:')}</span> {vm.selectedSlot.warning}
            </div>
          )}
          {vm.errors.selectedSlot && <p className="mt-1 text-xs text-red-600">{vm.errors.selectedSlot}</p>}
        </div>

        {vm.submitError && (
          <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-200/70">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{vm.submitError}</span>
          </div>
        )}
      </div>

      <div
        className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-white px-4 pt-3 pb-safe-modal sm:flex-row sm:justify-end sm:px-6"
      >
        <button
          type="button"
          onClick={dismiss}
          disabled={vm.isSubmitting}
          className="min-h-11 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50"
        >
          {tr('Batal')}
        </button>
        <button
          type="submit"
          disabled={vm.isSubmitting || vm.isUnchanged}
          className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark active:scale-[var(--scale-press-xs)] disabled:opacity-60"
        >
          {vm.isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <CalendarClock className="h-4 w-4" aria-hidden="true" />}
          <span>{vm.isSubmitting ? tr('Menyimpan...') : tr('Simpan')}</span>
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
        onClick={(e) => { if (e.target === e.currentTarget) dismissDesktop(); }}
      >
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-schedule-title"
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
