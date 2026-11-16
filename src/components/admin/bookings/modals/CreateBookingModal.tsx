import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CalendarPlus, Loader2 } from 'lucide-react';
import type { Booking, BookingPurpose, NewBookingInput, SubmitBookingResult, SystemConfig, TimeSlotOption } from '../../../../types/booking';
import { generateTimeSlots } from '../../../../data/mockDatabase';
import { addDays, formatDisplayTimeRange, todayString } from '../../../../utils/date';
import { useAnimatedDialog } from '../../../../hooks/useAnimatedDialog';

interface CreateBookingModalProps {
  config: SystemConfig;
  bookings: Booking[];
  onClose: () => void;
  onCreate: (data: NewBookingInput) => Promise<SubmitBookingResult>;
}

const PURPOSE_OPTIONS: Array<{ value: BookingPurpose; label: string }> = [
  { value: 'silaturahmi', label: 'Silaturahmi & Interaksi Kasih' },
  { value: 'donation', label: 'Penyerahan Donasi Fisik' },
  { value: 'celebration', label: 'Syukuran / Tasyakuran' },
  { value: 'volunteering', label: 'Layanan Medis / Edukasi' },
  { value: 'other', label: 'Lainnya' }
];

export const CreateBookingModal: React.FC<CreateBookingModalProps> = ({
  config,
  bookings,
  onClose,
  onCreate
}) => {
  const { dialogRef, mounted, closing, requestClose } = useAnimatedDialog<HTMLDivElement>(true, onClose, { controlled: false });

  const [visitorName, setVisitorName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [organization, setOrganization] = useState('');
  const [purpose, setPurpose] = useState<BookingPurpose>('silaturahmi');
  const [visitorCount, setVisitorCount] = useState<number>(1);
  const [donationNotes, setDonationNotes] = useState('');
  const [visitDate, setVisitDate] = useState<string>(() => addDays(todayString(), 1));
  const [selectedSlot, setSelectedSlot] = useState<TimeSlotOption | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const slots = useMemo(
    () => (visitDate ? generateTimeSlots(visitDate, config, bookings) : []),
    [visitDate, config, bookings]
  );

  useEffect(() => {
    setSelectedSlot(null);
  }, [visitDate]);

  if (!mounted) return null;

  const validate = () => {
    const errs: Record<string, string> = {};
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
    if (!visitDate) {
      errs.visitDate = 'Tanggal kunjungan wajib dipilih.';
    }
    if (!selectedSlot) {
      errs.selectedSlot = 'Pilih slot waktu yang tersedia.';
    }
    if (visitorCount < 1) {
      errs.visitorCount = 'Jumlah pengunjung minimal 1 orang.';
    } else if (visitorCount > config.maxVisitorsPerSlot) {
      errs.visitorCount = `Maksimal ${config.maxVisitorsPerSlot} orang per slot.`;
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate() || !selectedSlot) return;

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
        visitorCount,
        purpose,
        donationNotes: donationNotes.trim()
      });

      if (result.ok) {
        requestClose();
      } else {
        setSubmitError(result.error || 'Gagal membuat reservasi. Silakan coba lagi.');
      }
    } catch {
      setSubmitError('Gagal membuat reservasi. Periksa koneksi lalu coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = 'w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary';

  return (
    <div
      className={`fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 ${closing ? 'animate-fade-out' : 'animate-fade'}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) requestClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-booking-title"
        tabIndex={-1}
        className={`bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl border border-slate-200 relative outline-none max-h-[var(--size-modal-max-h)] overflow-y-auto ${closing ? 'animate-pop-out' : 'animate-pop'}`}
      >
        <h3 id="create-booking-title" className="text-base font-bold text-slate-900 flex items-center gap-2 mb-1">
          <CalendarPlus className="w-4 h-4 text-brand-dark" aria-hidden="true" />
          <span>Tambah Reservasi Manual</span>
        </h3>
        <p className="text-xs text-slate-500 mb-4">
          Daftarkan kunjungan atas permintaan pengunjung (mis. via WhatsApp). Notifikasi akan mengikuti pengaturan sistem.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Pengunjung *</label>
              <input value={visitorName} onChange={e => setVisitorName(e.target.value)} className={inputClass} placeholder="Nama lengkap" data-autofocus />
              {errors.visitorName && <p className="text-xs text-red-600 mt-1">{errors.visitorName}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email *</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} className={inputClass} placeholder="nama@email.com" />
              {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">WhatsApp *</label>
              <input value={whatsapp} onChange={e => setWhatsapp(e.target.value)} className={inputClass} placeholder="0812..." />
              {errors.whatsapp && <p className="text-xs text-red-600 mt-1">{errors.whatsapp}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Organisasi / Komunitas</label>
              <input value={organization} onChange={e => setOrganization(e.target.value)} className={inputClass} placeholder="Opsional" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Jumlah Pengunjung *</label>
              <input type="number" min={1} max={config.maxVisitorsPerSlot} value={visitorCount} onChange={e => setVisitorCount(Number(e.target.value))} className={inputClass} />
              {errors.visitorCount && <p className="text-xs text-red-600 mt-1">{errors.visitorCount}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tujuan Kunjungan *</label>
              <select value={purpose} onChange={e => setPurpose(e.target.value as BookingPurpose)} className={inputClass}>
                {PURPOSE_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Kunjungan *</label>
              <input type="date" value={visitDate} min={todayString()} onChange={e => setVisitDate(e.target.value)} className={inputClass} />
              {errors.visitDate && <p className="text-xs text-red-600 mt-1">{errors.visitDate}</p>}
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Catatan / Donasi</label>
              <textarea rows={2} value={donationNotes} onChange={e => setDonationNotes(e.target.value)} className={inputClass} placeholder="Opsional" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">Pilih Slot Waktu *</label>
            {slots.length === 0 ? (
              <p className="text-xs text-slate-500 italic">Tidak ada slot untuk tanggal ini.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-40 overflow-y-auto pr-1">
                {slots.map(slot => {
                  const isSelected = selectedSlot?.start === slot.start && selectedSlot?.end === slot.end;
                  return (
                    <button
                      key={`${slot.start}-${slot.end}`}
                      type="button"
                      disabled={!slot.isAvailable}
                      onClick={() => setSelectedSlot(slot)}
                      className={`p-2 rounded-lg border text-left transition-all ${
                        isSelected
                          ? 'border-brand-primary bg-rose-50 ring-1 ring-brand-primary/30'
                          : slot.isAvailable
                            ? 'border-slate-200 hover:border-slate-300 bg-white'
                            : 'border-slate-100 bg-slate-50 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <div className="text-xs font-semibold font-mono text-slate-900">
                        {formatDisplayTimeRange(slot.start, slot.end, config.timeFormat)}
                      </div>
                      <div className="text-2xs text-slate-500 mt-0.5">
                        {slot.isAvailable ? `Sisa ${slot.remainingCapacity} org` : slot.reason || 'Tidak tersedia'}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
            {errors.selectedSlot && <p className="text-xs text-red-600 mt-1">{errors.selectedSlot}</p>}
          </div>

          {submitError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={requestClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-bold text-white bg-brand-primary hover:bg-brand-dark rounded-lg transition-colors flex items-center gap-1.5 disabled:opacity-60"
            >
              {isSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" /> : <CalendarPlus className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>{isSubmitting ? 'Menyimpan...' : 'Simpan Reservasi'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
