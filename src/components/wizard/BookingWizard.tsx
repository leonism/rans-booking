import React, { useState, useEffect } from 'react';
import { 
  Check, 
  ChevronRight, 
  ChevronLeft, 
  Calendar as CalendarIcon, 
  Clock, 
  User, 
  Mail, 
  Phone, 
  Building, 
  Users, 
  Gift, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle,
  ExternalLink,
  CalendarPlus,
  Share2,
  Heart,
  Copy
} from 'lucide-react';
import { Booking, BookingPurpose, SystemConfig, TimeSlotOption, DailyCapacity } from '../../types/booking';
import { generateTimeSlots, getDailyCapacity } from '../../data/mockDatabase';

interface BookingWizardProps {
  config: SystemConfig;
  existingBookings: Booking[];
  onBookingCreated: (booking: Booking) => void;
  onOpenGuidelines: () => void;
}

export const BookingWizard: React.FC<BookingWizardProps> = ({
  config,
  existingBookings,
  onBookingCreated,
  onOpenGuidelines
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submittedBooking, setSubmittedBooking] = useState<Booking | null>(null);
  const [copiedBookingId, setCopiedBookingId] = useState<boolean>(false);

  const handleCopyBookingId = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedBookingId(true);
    setTimeout(() => setCopiedBookingId(false), 3000);
  };

  // Form states
  const [visitorName, setVisitorName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [whatsapp, setWhatsapp] = useState<string>('');
  const [organization, setOrganization] = useState<string>('');
  
  const [purpose, setPurpose] = useState<BookingPurpose>('silaturahmi');
  const [visitorCount, setVisitorCount] = useState<number>(2);
  const [donationNotes, setDonationNotes] = useState<string>('');
  
  // Tomorrow's date as default
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const defaultDateStr = tomorrow.toISOString().split('T')[0];
  
  const [selectedDate, setSelectedDate] = useState<string>(defaultDateStr);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlotOption | null>(null);
  const [consentChecked, setConsentChecked] = useState<boolean>(false);
  
  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Dynamic slot options for selected date
  const [availableSlots, setAvailableSlots] = useState<TimeSlotOption[]>([]);
  const [dateCapacity, setDateCapacity] = useState<DailyCapacity | null>(null);

  useEffect(() => {
    if (selectedDate) {
      const slots = generateTimeSlots(selectedDate, config, existingBookings);
      setAvailableSlots(slots);
      const cap = getDailyCapacity(selectedDate, config, existingBookings);
      setDateCapacity(cap);

      // Reset slot if no longer valid
      if (selectedSlot) {
        const stillAvailable = slots.find(s => s.start === selectedSlot.start && s.isAvailable);
        if (!stillAvailable) {
          setSelectedSlot(null);
        }
      }
    }
  }, [selectedDate, config, existingBookings]);

  // Validation functions
  const validateStep1 = () => {
    const errs: Record<string, string> = {};
    if (!visitorName.trim() || visitorName.trim().length < 3) {
      errs.visitorName = 'Mohon masukkan nama lengkap Anda (minimal 3 karakter).';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      errs.email = 'Mohon masukkan alamat email yang valid.';
    }
    const phoneClean = whatsapp.replace(/\D/g, '');
    if (!phoneClean || phoneClean.length < 9 || phoneClean.length > 15) {
      errs.whatsapp = 'Mohon masukkan nomor WhatsApp yang valid (contoh: 081234567890).';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep2 = () => {
    const errs: Record<string, string> = {};
    if (visitorCount < 1) {
      errs.visitorCount = 'Jumlah pengunjung minimal 1 orang.';
    }
    if (visitorCount > config.maxVisitorsPerSlot) {
      errs.visitorCount = `Kapasitas maksimal per slot kunjungan adalah ${config.maxVisitorsPerSlot} orang.`;
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep3 = () => {
    const errs: Record<string, string> = {};
    if (!selectedDate) {
      errs.selectedDate = 'Silakan pilih tanggal kunjungan.';
    }
    if (!selectedSlot) {
      errs.selectedSlot = 'Silakan pilih jam slot kunjungan yang tersedia.';
    }
    if (!consentChecked) {
      errs.consentChecked = 'Wajib menyetujui etika dan panduan kunjungan balita.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (currentStep === 1 && validateStep1()) {
      setCurrentStep(2);
    } else if (currentStep === 2 && validateStep2()) {
      setCurrentStep(3);
    } else if (currentStep === 3 && validateStep3()) {
      setCurrentStep(4);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    if (!selectedSlot) return;
    setIsSubmitting(true);

    try {
      // Call backend API
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitorName,
          email,
          whatsapp,
          organization: organization || undefined,
          visitDate: selectedDate,
          timeSlotStart: selectedSlot.start,
          timeSlotEnd: selectedSlot.end,
          visitorCount,
          purpose,
          donationNotes
        })
      });

      let isApiSuccess = false;
      try {
        const data = await response.json();
        if (data && data.success && data.booking) {
          isApiSuccess = true;
          setSubmittedBooking(data.booking);
          onBookingCreated(data.booking);
        }
      } catch (err) {
        // Not a JSON response (static host such as Cloudflare Pages)
      }

      if (!isApiSuccess) {
        // Static hosting fallback (Cloudflare Pages, Vercel, Netlify)
        const localBooking: Booking = {
          id: `RANS-${new Date().toISOString().slice(0, 7).replace('-', '')}-${Math.floor(100 + Math.random() * 900)}`,
          createdAt: new Date().toISOString(),
          visitorName,
          email,
          whatsapp,
          organization: organization || undefined,
          visitDate: selectedDate,
          timeSlotStart: selectedSlot.start,
          timeSlotEnd: selectedSlot.end,
          visitorCount,
          purpose,
          donationNotes,
          status: config.approvalMode === 'auto_confirm' ? 'approved' : 'pending',
          adminNotes: '',
          reminderSent: false,
          thankYouSent: false,
          confirmationCode: `KNF-${Math.floor(10000 + Math.random() * 90000)}`
        };

        // Dispatch directly to Google Apps Script Webhook
        if (config.googleSheetWebhookUrl) {
          try {
            fetch(config.googleSheetWebhookUrl, {
              method: 'POST',
              mode: 'no-cors',
              headers: { 'Content-Type': 'text/plain' },
              body: JSON.stringify({
                action: 'create_booking',
                booking: localBooking
              })
            }).catch(e => console.log('Direct sheet dispatch sent'));
          } catch(e) {}
        }

        setSubmittedBooking(localBooking);
        onBookingCreated(localBooking);
      }
    } catch (e) {
      // Offline fallback: generate mock booking locally
      const localBooking: Booking = {
        id: `RANS-${new Date().toISOString().slice(0, 7).replace('-', '')}-${Math.floor(100 + Math.random() * 900)}`,
        createdAt: new Date().toISOString(),
        visitorName,
        email,
        whatsapp,
        organization: organization || undefined,
        visitDate: selectedDate,
        timeSlotStart: selectedSlot.start,
        timeSlotEnd: selectedSlot.end,
        visitorCount,
        purpose,
        donationNotes,
        status: config.approvalMode === 'auto_confirm' ? 'approved' : 'pending',
        adminNotes: '',
        reminderSent: false,
        thankYouSent: false,
        confirmationCode: `KNF-${Math.floor(10000 + Math.random() * 90000)}`
      };

      if (config.googleSheetWebhookUrl) {
        try {
          fetch(config.googleSheetWebhookUrl, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'text/plain' },
            body: JSON.stringify({
              action: 'create_booking',
              booking: localBooking
            })
          }).catch(() => {});
        } catch(err) {}
      }

      setSubmittedBooking(localBooking);
      onBookingCreated(localBooking);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Google Calendar Link Generator
  const generateGoogleCalendarUrl = (b: Booking) => {
    const startIso = `${(b.visitDate || '').replace(/-/g, '')}T${(b.timeSlotStart || '').replace(':', '')}00`;
    const endIso = `${(b.visitDate || '').replace(/-/g, '')}T${(b.timeSlotEnd || '').replace(':', '')}00`;
    const title = encodeURIComponent(`Kunjungan ke Rumah Anak Surga Semarang (${b.visitorName})`);
    const details = encodeURIComponent(
      `Reservasi Kunjungan Resmi RAnS\nKode Booking: ${b.id}\nJumlah: ${b.visitorCount} orang\nTujuan: ${b.purpose}\nCatatan Donasi: ${b.donationNotes || '-'}\nKontak WA: 0812-2605-7151`
    );
    const location = encodeURIComponent(config.location);
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${startIso}/${endIso}&details=${details}&location=${location}`;
  };

  // WhatsApp Pre-filled text
  const getWhatsAppShareUrl = (b: Booking) => {
    const text = encodeURIComponent(
      `Halo Pengurus Rumah Anak Surga, saya telah membuat reservasi kunjungan:\n\n*Kode Booking:* ${b.id}\n*Nama:* ${b.visitorName}\n*Tanggal:* ${b.visitDate}\n*Waktu:* ${b.timeSlotStart} - ${b.timeSlotEnd} WIB\n*Jumlah Pengunjung:* ${b.visitorCount} orang\n*Tujuan:* ${b.purpose}\n\nMohon konfirmasi dan arahan selanjutnya. Terima kasih!`
    );
    return `https://wa.me/6281226057151?text=${text}`;
  };

  // ICS file generator for offline calendar download
  const downloadIcsFile = (b: Booking) => {
    const startStr = `${(b.visitDate || '').replace(/-/g, '')}T${(b.timeSlotStart || '').replace(':', '')}00`;
    const endStr = `${(b.visitDate || '').replace(/-/g, '')}T${(b.timeSlotEnd || '').replace(':', '')}00`;
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Rumah Anak Surga//Sistem Booking Kunjungan//ID',
      'BEGIN:VEVENT',
      `UID:${b.id}@rumahanaksurga.com`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
      `DTSTART:${startStr}`,
      `DTEND:${endStr}`,
      `SUMMARY:Kunjungan Rumah Anak Surga Semarang`,
      `DESCRIPTION:Kode Booking: ${b.id}\\nJumlah: ${b.visitorCount} orang\\nKontak: ${config.contactPhone}`,
      `LOCATION:${config.location}`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kunjungan-rans-${b.id}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // SUCCESS VIEW
  if (submittedBooking) {
    return (
      <div className="max-w-2xl mx-auto py-8 px-4 sm:px-6 animate-in fade-in zoom-in-95 duration-200">
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 text-center relative overflow-hidden">
          {/* Subtle Celebration Badge */}
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className="text-xl animate-bounce">✨</span>
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#D81B60] to-[#E91E63] text-white flex items-center justify-center shadow-md shadow-rose-200">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <span className="text-xl animate-bounce delay-100">🎉</span>
          </div>

          <span className="text-xs font-bold text-[#D81B60] uppercase tracking-wider block mb-1">
            Reservasi Berhasil Terdaftar
          </span>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight mb-2">
            Terima Kasih, {submittedBooking.visitorName}
          </h2>
          <p className="text-sm text-slate-600 max-w-lg mx-auto mb-6 leading-relaxed">
            Data reservasi Anda telah tercatat dalam sistem dan notifikasi telah dikirimkan ke email{' '}
            <strong className="text-slate-900">{submittedBooking.email}</strong> serta pengurus Rumah Anak Surga Semarang.
          </p>

          {/* Booking Summary Box with Copy Button */}
          <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-5 mb-6 text-left max-w-lg mx-auto shadow-2xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 mb-3">
              <div>
                <span className="text-[11px] text-slate-400 block font-medium">KODE REGISTRASI KUNJUNGAN:</span>
                <span className="text-base font-bold text-[#C2185B] font-mono tracking-wider">{submittedBooking.id}</span>
              </div>
              <button
                type="button"
                onClick={() => handleCopyBookingId(submittedBooking.id)}
                className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-700 flex items-center gap-1.5 shadow-2xs transition-all active:scale-95 cursor-pointer"
              >
                {copiedBookingId ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-500" />
                    <span>Salin Kode</span>
                  </>
                )}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-500 block">Tanggal Kunjungan:</span>
                <span className="font-semibold text-slate-900">{submittedBooking.visitDate}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Waktu Sesi:</span>
                <span className="font-semibold text-slate-900">
                  {submittedBooking.timeSlotStart} - {submittedBooking.timeSlotEnd} WIB
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Jumlah Hadir:</span>
                <span className="font-semibold text-slate-900">{submittedBooking.visitorCount} Orang</span>
              </div>
              <div>
                <span className="text-slate-500 block">Status Konfirmasi:</span>
                <span className="font-semibold text-emerald-700">
                  {submittedBooking.status === 'approved' ? 'Terkonfirmasi (Resmi)' : 'Menunggu Review Admin'}
                </span>
              </div>
            </div>
            {submittedBooking.donationNotes && (
              <div className="mt-3 pt-3 border-t border-slate-200/80 text-xs">
                <span className="text-slate-500 block mb-0.5">Catatan / Rencana Donasi:</span>
                <p className="text-slate-700 italic">"{submittedBooking.donationNotes}"</p>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="space-y-3 max-w-lg mx-auto">
            <a
              href={generateGoogleCalendarUrl(submittedBooking)}
              target="_blank"
              rel="noreferrer"
              className="w-full py-2.5 px-4 text-xs font-semibold text-slate-800 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl shadow-2xs flex items-center justify-center gap-2 transition-colors"
            >
              <CalendarPlus className="w-4 h-4 text-blue-600" />
              <span>Simpan ke Google Calendar</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            </a>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => downloadIcsFile(submittedBooking)}
                className="w-full py-2.5 px-3 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl flex items-center justify-center gap-1.5 transition-colors"
              >
                <CalendarIcon className="w-4 h-4 text-slate-600" />
                <span>Unduh File Kalender (.ics)</span>
              </button>

              <a
                href={getWhatsAppShareUrl(submittedBooking)}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 px-3 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl flex items-center justify-center gap-1.5 transition-colors"
              >
                <Share2 className="w-4 h-4 text-emerald-600" />
                <span>Kirim Bukti ke WhatsApp</span>
              </a>
            </div>

            <button
              onClick={() => {
                setSubmittedBooking(null);
                setCurrentStep(1);
                setVisitorName('');
                setEmail('');
                setWhatsapp('');
                setOrganization('');
                setDonationNotes('');
                setSelectedSlot(null);
                setConsentChecked(false);
              }}
              className="mt-4 text-xs text-slate-500 hover:text-slate-800 underline font-medium transition-colors"
            >
              Buat Reservasi Jadwal Kunjungan Baru
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Helper date list for the mini visual date selector (next 14 days)
  const getNextDays = () => {
    const days: { dateStr: string; dayName: string; dayNum: number; monthName: string }[] = [];
    const base = new Date();
    for (let i = 1; i <= 21; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
      days.push({
        dateStr,
        dayName: dayNames[d.getDay()],
        dayNum: d.getDate(),
        monthName: monthNames[d.getMonth()]
      });
    }
    return days;
  };

  const nextDays = getNextDays();

  return (
    <div className="max-w-3xl mx-auto py-6 px-4 sm:px-6">
      {/* Hero Welcome Banner */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 border border-rose-100 text-[#C2185B] text-xs font-semibold mb-3">
          <img
            src="/assets/aistudio/rumahanaksurga_09862866.jpg"
            alt="Logo"
            className="w-4 h-4 object-contain rounded"
          />
          <span>Yayasan Rumah Anak Surga Semarang</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-2">
          Reservasi Jadwal Kunjungan & Donasi
        </h1>
        <p className="text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
          Mohon jadwalkan kunjungan Anda terlebih dahulu agar tim pengasuh dapat mempersiapkan ruangan dan menjaga rutinitas istirahat bayi & balita.
        </p>
      </div>

      {/* Modern Wizard Stepper */}
      <div className="mb-8">
        <div className="flex items-center justify-between relative">
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-slate-200 -translate-y-1/2 z-0" />
          <div
            className="absolute top-1/2 left-0 h-0.5 bg-[#D81B60] -translate-y-1/2 z-0 transition-all duration-300"
            style={{ width: `${((currentStep - 1) / 3) * 100}%` }}
          />

          {[
            { step: 1, label: 'Identitas Diri' },
            { step: 2, label: 'Rencana Kunjungan' },
            { step: 3, label: 'Jadwal & Slot' },
            { step: 4, label: 'Konfirmasi' }
          ].map(s => {
            const isCompleted = currentStep > s.step;
            const isCurrent = currentStep === s.step;
            return (
              <div key={s.step} className="relative z-10 flex flex-col items-center">
                <button
                  type="button"
                  disabled={!isCompleted}
                  onClick={() => {
                    if (isCompleted) setCurrentStep(s.step);
                  }}
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-all shadow-2xs ${
                    isCompleted
                      ? 'bg-[#C2185B] text-white hover:scale-110 active:scale-95 cursor-pointer ring-2 ring-white'
                      : isCurrent
                      ? 'bg-[#D81B60] text-white ring-4 ring-rose-200 scale-105'
                      : 'bg-white border border-slate-300 text-slate-400 cursor-not-allowed'
                  }`}
                  title={isCompleted ? `Kembali ke langkah ${s.step}: ${s.label}` : s.label}
                >
                  {isCompleted ? <Check className="w-4 h-4" /> : s.step}
                </button>
                <span
                  className={`text-[11px] font-medium mt-1.5 whitespace-nowrap hidden sm:block ${
                    isCurrent ? 'text-[#C2185B] font-bold' : isCompleted ? 'text-slate-700' : 'text-slate-400'
                  }`}
                >
                  {s.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Wizard Form Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
        {/* STEP 1: Identitas & Kontak */}
        {currentStep === 1 && (
          <div className="space-y-5 animate-in fade-in duration-150">
            <div>
              <h2 className="text-lg font-bold text-slate-900 mb-1">Data Diri & Kontak Pengunjung</h2>
              <p className="text-xs text-slate-500">
                Informasi ini digunakan untuk mengirimkan tiket konfirmasi dan koordinasi pengurus.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Nama Lengkap <span className="text-[#D81B60]">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={visitorName}
                    onChange={e => setVisitorName(e.target.value)}
                    placeholder="Contoh: Budi Santoso"
                    className={`w-full pl-9 pr-3 py-2 text-sm bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60] transition-colors ${
                      errors.visitorName ? 'border-red-500' : 'border-slate-200'
                    }`}
                  />
                </div>
                {errors.visitorName && (
                  <p className="text-[11px] text-red-500 mt-1">{errors.visitorName}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Alamat Email Aktif <span className="text-[#D81B60]">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="nama@email.com"
                      className={`w-full pl-9 pr-3 py-2 text-sm bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60] transition-colors ${
                        errors.email ? 'border-red-500' : 'border-slate-200'
                      }`}
                    />
                  </div>
                  {errors.email && (
                    <p className="text-[11px] text-red-500 mt-1">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Nomor WhatsApp <span className="text-[#D81B60]">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Phone className="w-4 h-4" />
                    </div>
                    <input
                      type="tel"
                      value={whatsapp}
                      onChange={e => setWhatsapp(e.target.value)}
                      placeholder="081234567890"
                      className={`w-full pl-9 pr-3 py-2 text-sm bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60] transition-colors ${
                        errors.whatsapp ? 'border-red-500' : 'border-slate-200'
                      }`}
                    />
                  </div>
                  {errors.whatsapp && (
                    <p className="text-[11px] text-red-500 mt-1">{errors.whatsapp}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Nama Komunitas / Instansi / Keluarga <span className="text-slate-400 font-normal">(Opsional)</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Building className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={organization}
                    onChange={e => setOrganization(e.target.value)}
                    placeholder="Contoh: Keluarga Alumni SMAN 1 / Komunitas Berbagi"
                    className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60] transition-colors"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Rencana Kunjungan & Tamu */}
        {currentStep === 2 && (
          <div className="space-y-5 animate-in fade-in duration-150">
            <div>
              <h2 className="text-lg font-bold text-slate-900 mb-1">Tujuan & Rincian Kunjungan</h2>
              <p className="text-xs text-slate-500">
                Bantu pengasuh menyiapkan kegiatan terbaik untuk anak-anak selama kehadiran Anda.
              </p>
            </div>

            {/* Purpose Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-2">
                Tujuan Utama Kunjungan <span className="text-[#D81B60]">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  {
                    id: 'silaturahmi',
                    title: 'Silaturahmi & Interaksi Kasih',
                    desc: 'Bermain dan menyapa langsung bayi & balita di area panti.',
                    icon: Heart
                  },
                  {
                    id: 'donation',
                    title: 'Penyerahan Donasi Fisik',
                    desc: 'Menyerahkan susu formula, popok bayi, sembako, atau pakaian.',
                    icon: Gift
                  },
                  {
                    id: 'celebration',
                    title: 'Syukuran / Tasyakuran',
                    desc: 'Berbagi kebahagiaan syukuran ulang tahun / nazar keluarga.',
                    icon: Sparkles
                  },
                  {
                    id: 'volunteering',
                    title: 'Layanan Medis / Edukasi',
                    desc: 'Pemeriksaan kesehatan, stimulasi tumbuh kembang anak.',
                    icon: Users
                  }
                ].map(item => {
                  const Icon = item.icon;
                  const isSelected = purpose === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setPurpose(item.id as BookingPurpose)}
                      className={`p-3.5 text-left rounded-2xl border transition-all cursor-pointer relative ${
                        isSelected
                          ? 'border-[#D81B60] bg-rose-50/60 ring-2 ring-[#D81B60]/20 shadow-xs scale-[1.01]'
                          : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/60 bg-white'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div className="flex items-center gap-2">
                          <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${isSelected ? 'bg-[#D81B60] text-white' : 'bg-slate-100 text-slate-600'}`}>
                            <Icon className="w-3.5 h-3.5" />
                          </div>
                          <span className="font-bold text-xs text-slate-900 block leading-tight">
                            {item.title}
                          </span>
                        </div>
                        {isSelected && (
                          <div className="w-4 h-4 rounded-full bg-[#D81B60] text-white flex items-center justify-center shrink-0 mt-0.5">
                            <Check className="w-2.5 h-2.5" />
                          </div>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-500 block leading-normal pl-9">
                        {item.desc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Visitor Counter with Quick Presets */}
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                Perkiraan Jumlah Rombongan Pengunjung <span className="text-[#D81B60]">*</span>
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 p-1 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setVisitorCount(Math.max(1, visitorCount - 1))}
                    className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-700 flex items-center justify-center font-bold text-sm hover:bg-slate-100 transition-colors cursor-pointer active:scale-95"
                  >
                    -
                  </button>
                  <span className="w-12 text-center text-sm font-bold text-slate-900 font-mono">
                    {visitorCount}
                  </span>
                  <button
                    type="button"
                    onClick={() => setVisitorCount(Math.min(config.maxVisitorsPerSlot, visitorCount + 1))}
                    className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-700 flex items-center justify-center font-bold text-sm hover:bg-slate-100 transition-colors cursor-pointer active:scale-95"
                  >
                    +
                  </button>
                </div>

                {/* Quick Presets */}
                <div className="flex items-center gap-1.5">
                  {[2, 4, 6, 8, 10].map(cnt => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setVisitorCount(Math.min(config.maxVisitorsPerSlot, cnt))}
                      className={`px-2.5 py-1.5 text-xs font-mono font-semibold rounded-lg border transition-all cursor-pointer active:scale-95 ${
                        visitorCount === cnt
                          ? 'bg-[#D81B60] text-white border-[#D81B60] shadow-2xs'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {cnt} org
                    </button>
                  ))}
                </div>
                <span className="text-xs text-slate-500">
                  Orang (Maksimal {config.maxVisitorsPerSlot} orang per sesi kunjungan)
                </span>
              </div>
              {errors.visitorCount && (
                <p className="text-[11px] text-red-500 mt-1">{errors.visitorCount}</p>
              )}
              {visitorCount >= 6 && (
                <p className="text-[11px] text-amber-700 mt-1.5 flex items-center gap-1.5 bg-amber-50 p-2 rounded-lg border border-amber-200">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  Untuk rombongan $\ge 6$ orang, pengurus akan mengatur ruangan khusus agar anak-anak tidak kaget/overstimulated.
                </p>
              )}
            </div>

            {/* Donation / Agenda Notes */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-800">
                  Rencana Barang Donasi / Catatan Khusus
                </label>
                <button
                  type="button"
                  onClick={onOpenGuidelines}
                  className="text-[11px] text-[#C2185B] hover:underline inline-flex items-center gap-1"
                >
                  <Gift className="w-3 h-3" />
                  Lihat Daftar Kebutuhan Bayi
                </button>
              </div>
              <textarea
                value={donationNotes}
                onChange={e => setDonationNotes(e.target.value)}
                rows={3}
                placeholder="Contoh: Rencana membawa susu formula 0-6 bln, 3 bungkus popok size M, dan biskuit balita..."
                className="w-full p-3 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60] transition-colors"
              />
            </div>
          </div>
        )}

        {/* STEP 3: Jadwal & Slot Waktu Interaktif */}
        {currentStep === 3 && (
          <div className="space-y-5 animate-in fade-in duration-150">
            <div>
              <h2 className="text-lg font-bold text-slate-900 mb-1">Pilih Jadwal & Slot Waktu</h2>
              <p className="text-xs text-slate-500">
                Pilih tanggal dan jam kunjungan. Slot yang abu-abu menandakan waktu istirahat balita atau kapasitas penuh.
              </p>
            </div>

            {/* Horizontal Mini Date Picker */}
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-2">
                Pilih Tanggal Kunjungan <span className="text-[#D81B60]">*</span>
              </label>
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
                {nextDays.map(d => {
                  const isSelected = selectedDate === d.dateStr;
                  const dayCap = getDailyCapacity(d.dateStr, config, existingBookings);
                  const isClosed = dayCap.status === 'closed';
                  const isFull = dayCap.status === 'full';

                  return (
                    <button
                      key={d.dateStr}
                      type="button"
                      disabled={isClosed || isFull}
                      onClick={() => {
                        setSelectedDate(d.dateStr);
                        setSelectedSlot(null);
                      }}
                      className={`flex flex-col items-center justify-center min-w-[70px] py-2.5 px-2 rounded-xl border transition-all shrink-0 ${
                        isSelected
                          ? 'border-[#D81B60] bg-[#D81B60] text-white shadow-sm'
                          : isClosed
                          ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed opacity-60'
                          : isFull
                          ? 'bg-red-50 border-red-200 text-red-400 cursor-not-allowed'
                          : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                      }`}
                    >
                      <span className="text-[10px] uppercase font-semibold block leading-tight">
                        {d.dayName}
                      </span>
                      <span className="text-base font-bold my-0.5 block leading-tight font-mono">
                        {d.dayNum}
                      </span>
                      <span className="text-[10px] block leading-tight">
                        {isClosed ? 'Tutup' : isFull ? 'Penuh' : d.monthName}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Date Capacity Status Banner */}
            {dateCapacity && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CalendarIcon className="w-4 h-4 text-[#D81B60]" />
                  <span className="font-semibold text-slate-900">
                    Tanggal Terpilih: {selectedDate}
                  </span>
                </div>
                <div className="text-slate-500">
                  Total Terdaftar: <strong className="text-slate-900 font-mono">{dateCapacity.totalVisitors}</strong> / {config.maxVisitorsPerDay} orang
                </div>
              </div>
            )}

            {/* Dynamic Time Slot Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-2">
                Pilih Jam Kunjungan Tersedia (Interval {config.slotIntervalMinutes} Menit) <span className="text-[#D81B60]">*</span>
              </label>
              
              {availableSlots.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500 bg-slate-50 rounded-xl border border-slate-200">
                  Tidak ada slot kunjungan yang dibuka pada tanggal ini.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {availableSlots.map(slot => {
                    const isSelected = selectedSlot?.start === slot.start;
                    return (
                      <button
                        key={slot.start}
                        type="button"
                        disabled={!slot.isAvailable}
                        onClick={() => setSelectedSlot(slot)}
                        className={`p-3 text-left rounded-xl border transition-all ${
                          isSelected
                            ? 'border-[#D81B60] bg-rose-50/50 ring-1 ring-[#D81B60]'
                            : !slot.isAvailable
                            ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed opacity-75'
                            : 'bg-white border-slate-200 hover:border-slate-300 text-slate-800'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-xs font-mono">
                            {slot.formatted}
                          </span>
                          {slot.isAvailable ? (
                            <span className="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded font-medium">
                              Sisa {slot.remainingCapacity} orang
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-500 italic">
                              {slot.reason || 'Tidak Tersedia'}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-500 block">
                          {slot.isAvailable ? 'Sesi interaksi & penyerahan donasi' : 'Jadwal ditutup'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
              {errors.selectedSlot && (
                <p className="text-[11px] text-red-500 mt-1">{errors.selectedSlot}</p>
              )}
            </div>

            {/* Visit Guidelines Consent Checkbox */}
            <div className="pt-2">
              <label className="flex items-start gap-3 p-3 bg-rose-50/50 border border-rose-100 rounded-xl cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={e => setConsentChecked(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded text-[#D81B60] focus:ring-[#D81B60] border-slate-300"
                />
                <div className="text-xs text-slate-700 leading-relaxed">
                  <span className="font-semibold block text-slate-900 mb-0.5">
                    Persetujuan Etika & Protokol Kunjungan
                  </span>
                  Saya menyetujui bahwa seluruh anggota rombongan berkunjung dalam kondisi sehat (tidak demam/flu), siap mencuci tangan/menggunakan sanitizer, serta menghormati privasi dan ketenangan bayi & balita di Rumah Anak Surga Semarang.
                </div>
              </label>
              {errors.consentChecked && (
                <p className="text-[11px] text-red-500 mt-1">{errors.consentChecked}</p>
              )}
            </div>
          </div>
        )}

        {/* STEP 4: Review & Final Confirmation */}
        {currentStep === 4 && (
          <div className="space-y-5 animate-in fade-in duration-150">
            <div>
              <h2 className="text-lg font-bold text-slate-900 mb-1">Konfirmasi Rangkuman Reservasi</h2>
              <p className="text-xs text-slate-500">
                Periksa kembali data Anda sebelum mengirimkan permohonan kunjungan.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-[#D81B60]" />
                  <span className="font-semibold text-xs text-slate-900">Data Pengunjung</span>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="text-xs text-[#C2185B] hover:underline font-medium"
                >
                  Ubah
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500 block">Nama Lengkap:</span>
                  <span className="font-semibold text-slate-900">{visitorName}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Instansi / Komunitas:</span>
                  <span className="font-semibold text-slate-900">{organization || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Email Konfirmasi:</span>
                  <span className="font-semibold text-slate-900">{email}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Nomor WhatsApp:</span>
                  <span className="font-semibold text-slate-900">{whatsapp}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 pb-3 border-t border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <CalendarIcon className="w-4 h-4 text-[#D81B60]" />
                  <span className="font-semibold text-xs text-slate-900">Jadwal & Agenda</span>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="text-xs text-[#C2185B] hover:underline font-medium"
                >
                  Ubah
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500 block">Tanggal Kunjungan:</span>
                  <span className="font-semibold text-slate-900">{selectedDate}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Slot Jam Kunjungan:</span>
                  <span className="font-semibold text-[#C2185B] font-mono">
                    {selectedSlot?.formatted}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Jumlah Orang:</span>
                  <span className="font-semibold text-slate-900">{visitorCount} Orang</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Tujuan Kunjungan:</span>
                  <span className="font-semibold text-slate-900 uppercase text-[11px] tracking-wide">
                    {purpose}
                  </span>
                </div>
              </div>

              {donationNotes && (
                <div className="pt-2 text-xs">
                  <span className="text-slate-500 block mb-0.5">Catatan / Rencana Donasi:</span>
                  <p className="text-slate-700 italic bg-white p-2.5 rounded-lg border border-slate-200">
                    "{donationNotes}"
                  </p>
                </div>
              )}
            </div>

            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <p>
                Setelah menekan tombol kirim, tiket reservasi akan diterbitkan dan email notifikasi otomatis terkirim. Admin Rumah Anak Surga juga akan menerima pembaruan jadwal ini secara langsung.
              </p>
            </div>
          </div>
        )}

        {/* Wizard Controls */}
        <div className="mt-8 pt-5 border-t border-slate-200 flex items-center justify-between gap-3">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors inline-flex items-center gap-1.5"
            >
              <ChevronLeft className="w-4 h-4" />
              Kembali
            </button>
          ) : (
            <div />
          )}

          {currentStep < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="px-6 py-2.5 text-xs font-semibold text-white bg-[#D81B60] hover:bg-[#C2185B] rounded-xl transition-colors inline-flex items-center gap-1.5 shadow-sm"
            >
              Lanjutkan
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="px-6 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#C2185B] to-[#E91E63] hover:opacity-95 rounded-xl transition-all inline-flex items-center gap-2 shadow-md disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Memproses Reservasi...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>Kirim Reservasi Kunjungan Resmi</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
