import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, CalendarPlus, Info, Loader2 } from 'lucide-react';
import type { Booking, BookingPurpose, NewBookingInput, SubmitBookingResult, SystemConfig, TimeSlotOption } from '../../../../types/booking';
import { generateTimeSlots, getDefaultVisitPurposeId, normalizeVisitPurposes } from '../../../../data/mockDatabase';
import { addDays, formatDisplayDate, formatDisplayTimeRange, todayString } from '../../../../utils/date';
import { useBottomSheet } from '../../../../hooks/useBottomSheet';
import { useDialogA11y } from '../../../../hooks/useDialogA11y';
import { NativeSelect, NativeSelectOption } from '../../../../components/ui/native-select';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../../../components/ui/tooltip';

const FieldLabel: React.FC<{ label: string; hint: string; htmlFor?: string }> = ({ label, hint, htmlFor }) => (
  <span className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-600">
    {htmlFor ? <label htmlFor={htmlFor}>{label}</label> : <span>{label}</span>}
    <Tooltip placement="top">
      <TooltipTrigger>
        <button
          type="button"
          className="inline-flex h-4 w-4 items-center justify-center rounded-full text-slate-400 transition-colors hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
          aria-label={`Info: ${label}`}
        >
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent showArrow className="max-w-[18rem] text-left font-normal">
        {hint}
      </TooltipContent>
    </Tooltip>
  </span>
);

interface CreateBookingModalProps {
  config: SystemConfig;
  bookings: Booking[];
  onClose: () => void;
  onCreate: (data: NewBookingInput) => Promise<SubmitBookingResult>;
}



const STEPS = [
  { id: 'contact', title: 'Data Pengunjung' },
  { id: 'details', title: 'Detail Kunjungan' },
  { id: 'slot', title: 'Pilih Slot' }
] as const;

export const CreateBookingModal: React.FC<CreateBookingModalProps> = ({
  config,
  bookings,
  onClose,
  onCreate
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

  const purposeOptions = useMemo(() => normalizeVisitPurposes(config.visitPurposes), [config.visitPurposes]);

  const [step, setStep] = useState(0);
  const [visitorName, setVisitorName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [organization, setOrganization] = useState('');
  const [purpose, setPurpose] = useState<BookingPurpose>(() => getDefaultVisitPurposeId(config.visitPurposes));
  const [visitorCount, setVisitorCount] = useState('1');
  const [donationNotes, setDonationNotes] = useState('');
  const [visitDate, setVisitDate] = useState<string>(() => addDays(todayString(), 1));
  const [selectedSlot, setSelectedSlot] = useState<TimeSlotOption | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const visitorCountNum = Number.parseInt(visitorCount, 10);

  const slots = useMemo(
    () => (visitDate ? generateTimeSlots(visitDate, config, bookings, new Date(), { actor: 'admin' }) : []),
    [visitDate, config, bookings]
  );

  useEffect(() => {
    setSelectedSlot(null);
  }, [visitDate]);

  useEffect(() => {
    if (!purposeOptions.some((p) => p.id === purpose)) {
      setPurpose(purposeOptions[0]?.id || 'silaturahmi');
    }
  }, [purpose, purposeOptions]);

  useEffect(() => {
    const el = formScrollRef.current;
    if (!el) return;
    el.scrollTo({ top: 0, behavior: 'auto' });
  }, [step]);

  const validateStep = (s: number) => {
    const errs: Record<string, string> = {};

    if (s === 0) {
      if (!visitorName.trim() || visitorName.trim().length < 2) {
        errs.visitorName = 'Nama pengunjung wajib diisi (min. 2 karakter).';
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!email.trim() || !emailRegex.test(email.trim())) {
        errs.email = 'Email tidak valid.';
      }
      const phoneClean = whatsapp.replace(/\D/g, '');
      if (!phoneClean || phoneClean.length < 9 || phoneClean.length > 15) {
        errs.whatsapp = 'Nomor WhatsApp tidak valid.';
      }
    }

    if (s === 1) {
      if (!visitDate) {
        errs.visitDate = 'Tanggal kunjungan wajib dipilih.';
      }
      if (!Number.isFinite(visitorCountNum) || visitorCountNum < 1) {
        errs.visitorCount = 'Jumlah pengunjung minimal 1 orang.';
      } else if (visitorCountNum > config.maxVisitorsPerSlot) {
        errs.visitorCount = `Maksimal ${config.maxVisitorsPerSlot} orang per slot.`;
      }
    }

    if (s === 2) {
      if (!visitDate) {
        errs.visitDate = 'Tanggal kunjungan wajib dipilih.';
      }
      if (!selectedSlot) {
        errs.selectedSlot = 'Pilih slot waktu yang tersedia.';
      }
      if (!Number.isFinite(visitorCountNum) || visitorCountNum < 1) {
        errs.visitorCount = 'Jumlah pengunjung minimal 1 orang.';
      } else if (visitorCountNum > config.maxVisitorsPerSlot) {
        errs.visitorCount = `Maksimal ${config.maxVisitorsPerSlot} orang per slot.`;
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (step < STEPS.length - 1) {
      if (validateStep(step)) {
        setStep(step + 1);
      }
      return;
    }

    if (!validateStep(2) || !selectedSlot) return;

    setIsSubmitting(true);
    try {
      const result = await onCreate({
        visitorName: visitorName.trim(),
        email: email.trim(),
        whatsapp: whatsapp.trim(),
        organization: organization.trim() || undefined,
        visitDate,
        timeSlotStart: selectedSlot.start,
        timeSlotEnd: selectedSlot.end,
        visitorCount: visitorCountNum,
        purpose,
        donationNotes: donationNotes.trim()
      });

      if (result.ok) {
        dismiss();
      } else {
        setSubmitError(result.error || 'Gagal membuat reservasi. Silakan coba lagi.');
      }
    } catch {
      setSubmitError('Gagal membuat reservasi. Periksa koneksi lalu coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = 'h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15';
  const isLastStep = step === STEPS.length - 1;
  const purposeLabel = purposeOptions.find((opt) => opt.id === purpose)?.label || purpose;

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
        className={`relative flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[1.25rem] border border-slate-200 bg-white shadow-xl outline-none sm:max-h-[var(--size-modal-max-h)] sm:rounded-2xl ${
          closing ? 'sm:animate-pop-out' : 'sm:animate-pop'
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
                  Langkah {step + 1} dari {STEPS.length}: {STEPS[step].title}
                </span>
                <span className="text-slate-500">{Math.round(((step + 1) / STEPS.length) * 100)}%</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
                {STEPS.map((s, i) => (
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

        <form ref={formScrollRef} onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
          <div className="space-y-4 px-4 py-4 sm:px-6">
            {step === 0 && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <FieldLabel label="Nama Pengunjung *" hint="Nama lengkap pengunjung/penanggung jawab rombongan sesuai identitas." htmlFor="create-visitor-name" />
                  <input id="create-visitor-name" value={visitorName} onChange={e => setVisitorName(e.target.value)} className={inputClass} placeholder="Nama lengkap" data-autofocus />
                  {errors.visitorName && <p className="mt-1 text-xs text-red-600">{errors.visitorName}</p>}
                </div>
                <div>
                  <FieldLabel label="Email *" hint="Alamat email aktif untuk konfirmasi dan notifikasi reservasi." htmlFor="create-email" />
                  <input id="create-email" type="email" value={email} onChange={e => setEmail(e.target.value)} className={inputClass} placeholder="nama@email.com" />
                  {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                </div>
                <div>
                  <FieldLabel label="WhatsApp *" hint="Nomor WhatsApp aktif yang dapat dihubungi (gunakan format lokal/internasional, angka saja/termasuk +)." htmlFor="create-whatsapp" />
                  <input id="create-whatsapp" value={whatsapp} onChange={e => setWhatsapp(e.target.value)} className={inputClass} placeholder="0812..." />
                  {errors.whatsapp && <p className="mt-1 text-xs text-red-600">{errors.whatsapp}</p>}
                </div>
                <div className="sm:col-span-2">
                  <FieldLabel label="Organisasi / Komunitas / Keluarga" hint="Opsional. Isi jika kunjungan mewakili instansi, sekolah, komunitas, atau kelompok." htmlFor="create-organization" />
                  <input id="create-organization" value={organization} onChange={e => setOrganization(e.target.value)} className={inputClass} placeholder="Opsional" />
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <FieldLabel label="Tanggal Kunjungan *" hint="Tanggal rencana kunjungan. Slot waktu yang tersedia akan menyesuaikan tanggal ini." htmlFor="create-visit-date" />
                  <input id="create-visit-date" type="date" value={visitDate} min={todayString()} onChange={e => setVisitDate(e.target.value)} className={inputClass} />
                  {errors.visitDate && <p className="mt-1 text-xs text-red-600">{errors.visitDate}</p>}
                </div>
                <div>
                  <FieldLabel label="Jumlah Pengunjung *" hint={`Total orang yang akan hadir. Maksimal ${config.maxVisitorsPerSlot} orang per slot.`} htmlFor="create-visitor-count" />
                  <NativeSelect
                    id="create-visitor-count"
                    value={visitorCount}
                    onChange={e => setVisitorCount(e.target.value)}
                  >
                    {Array.from({ length: Math.max(1, config.maxVisitorsPerSlot) }, (_, i) => i + 1).map((count) => (
                      <NativeSelectOption key={count} value={count}>
                        {count} orang
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                  {errors.visitorCount && <p className="mt-1 text-xs text-red-600">{errors.visitorCount}</p>}
                </div>
                <div className="sm:col-span-2">
                  <FieldLabel label="Tujuan Kunjungan *" hint="Pilih tujuan utama kunjungan agar pengurus dapat menyiapkan kebutuhan yang sesuai." htmlFor="create-purpose" />
                  <NativeSelect id="create-purpose" value={purpose} onChange={e => setPurpose(e.target.value as BookingPurpose)}>
                    {purposeOptions.map(opt => (
                      <NativeSelectOption key={opt.id} value={opt.id}>{opt.label}</NativeSelectOption>
                    ))}
                  </NativeSelect>
                </div>
                <div className="sm:col-span-2">
                  <FieldLabel label="Catatan / Donasi" hint="Opsional. Tambahkan catatan khusus, rencana donasi, atau informasi lain yang perlu diketahui pengurus." htmlFor="create-notes" />
                  <textarea id="create-notes" rows={3} value={donationNotes} onChange={e => setDonationNotes(e.target.value)} className={`${inputClass} h-auto min-h-[84px]`} placeholder="Opsional" />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-sm text-slate-700">
                  <div className="font-medium text-slate-900">{visitorName || '—'}</div>
                  <div className="mt-0.5 text-xs text-slate-600">
                    {visitDate ? formatDisplayDate(visitDate) : 'Tanggal belum dipilih'} · {Number.isFinite(visitorCountNum) && visitorCountNum > 0 ? visitorCountNum : 0} orang · {purposeLabel}
                  </div>
                </div>

                <div>
                  <FieldLabel label="Pilih Slot Waktu *" hint="Pilih salah satu slot waktu yang tersedia pada tanggal kunjungan. Slot tidak tersedia berarti penuh, tutup, atau melewati batas waktu." />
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
                              {slot.isAvailable
                                ? slot.warning || `Sisa ${slot.remainingCapacity} org`
                                : slot.reason || 'Tidak tersedia'}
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
                  {errors.visitDate && <p className="mt-1 text-xs text-red-600">{errors.visitDate}</p>}
                  {errors.visitorCount && <p className="mt-1 text-xs text-red-600">{errors.visitorCount}</p>}
                </div>
              </div>
            )}

            {submitError && (
              <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-200/70">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            )}
          </div>

          <div
            className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-white px-4 py-3 sm:flex-row sm:justify-between sm:px-6"
            style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
          >
            <button
              type="button"
              onClick={step === 0 ? dismiss : () => { setSubmitError(''); setStep(step - 1); }}
              disabled={isSubmitting}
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
              disabled={isSubmitting}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark active:scale-[0.99] disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Menyimpan...</span>
                </>
              ) : isLastStep ? (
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
