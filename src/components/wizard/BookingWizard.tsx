import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Building,
  Calendar as CalendarIcon,
  CalendarPlus,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Gift,
  Heart,
  Mail,
  Phone,
  Share2,
  Sparkles,
  User,
  Users
} from 'lucide-react';
import { Booking, BookingPurpose, DailyCapacity, NewBookingInput, SubmitBookingResult, SystemConfig, TimeSlotOption } from '../../types/booking';
import { generateTimeSlots, getDailyCapacity } from '../../data/mockDatabase';
import { addDays, formatDisplayDate, toLocalDateString, todayString, toWhatsAppNumber } from '../../utils/date';
import { useI18n } from '../../i18n/LanguageContext';

interface BookingWizardProps {
  config: SystemConfig;
  existingBookings: Booking[];
  onSubmitBooking: (data: NewBookingInput) => Promise<SubmitBookingResult>;
  onOpenGuidelines: () => void;
}

export const BookingWizard: React.FC<BookingWizardProps> = ({
  config,
  existingBookings,
  onSubmitBooking,
  onOpenGuidelines
}) => {
  const { t } = useI18n();
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submittedBooking, setSubmittedBooking] = useState<Booking | null>(null);
  const [submitError, setSubmitError] = useState<string>('');
  const [copiedBookingId, setCopiedBookingId] = useState<boolean>(false);

  const handleCopyBookingId = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedBookingId(true);
    setTimeout(() => setCopiedBookingId(false), 3000);
  };

  const purposeLabel = (p: string) => t(`wizard.purpose_${p}`) as string;

  // Form states
  const [visitorName, setVisitorName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [whatsapp, setWhatsapp] = useState<string>('');
  const [organization, setOrganization] = useState<string>('');
  
  const [purpose, setPurpose] = useState<BookingPurpose>('silaturahmi');
  const [visitorCount, setVisitorCount] = useState<number>(2);
  const [donationNotes, setDonationNotes] = useState<string>('');
  
  // Tomorrow's date as default (local time, never UTC-shifted)
  const [selectedDate, setSelectedDate] = useState<string>(() => addDays(todayString(), 1));
  const [selectedSlot, setSelectedSlot] = useState<TimeSlotOption | null>(null);
  const [consentChecked, setConsentChecked] = useState<boolean>(false);
  
  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Dynamic slot options for selected date
  const [availableSlots, setAvailableSlots] = useState<TimeSlotOption[]>([]);
  const [dateCapacity, setDateCapacity] = useState<DailyCapacity | null>(null);

  useEffect(() => {
    if (selectedDate) {
      // When the admin closes the currently selected day (or it fills up), move
      // the visitor to the next bookable date instead of leaving the wizard on
      // a dead, disabled date after saving configuration.
      const selectedCapacity = getDailyCapacity(selectedDate, config, existingBookings);
      if (
        selectedCapacity.status === 'closed' ||
        selectedCapacity.status === 'past' ||
        selectedCapacity.status === 'full'
      ) {
        for (let offset = 1; offset <= 21; offset += 1) {
          const candidate = addDays(todayString(), offset);
          const candidateCapacity = getDailyCapacity(candidate, config, existingBookings);
          if (
            candidateCapacity.status !== 'closed' &&
            candidateCapacity.status !== 'past' &&
            candidateCapacity.status !== 'full'
          ) {
            setSelectedDate(candidate);
            setSelectedSlot(null);
            return;
          }
        }
      }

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
      errs.visitorName = t('wizard.errName');
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      errs.email = t('wizard.errEmail');
    }
    const phoneClean = whatsapp.replace(/\D/g, '');
    if (!phoneClean || phoneClean.length < 9 || phoneClean.length > 15) {
      errs.whatsapp = t('wizard.errWhatsapp');
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep2 = () => {
    const errs: Record<string, string> = {};
    if (visitorCount < 1) {
      errs.visitorCount = t('wizard.errVisitorMin');
    }
    if (visitorCount > config.maxVisitorsPerSlot) {
      errs.visitorCount = t('wizard.errVisitorMax', { count: config.maxVisitorsPerSlot });
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep3 = () => {
    const errs: Record<string, string> = {};
    if (!selectedDate) {
      errs.selectedDate = t('wizard.errDate');
    }
    if (!selectedSlot) {
      errs.selectedSlot = t('wizard.errSlot');
    }
    if (!consentChecked) {
      errs.consentChecked = t('wizard.errConsent');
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
    setSubmitError('');
    setIsSubmitting(true);

    try {
      const result = await onSubmitBooking({
        visitorName: visitorName.trim(),
        email: email.trim(),
        whatsapp: whatsapp.trim(),
        organization: organization.trim() || undefined,
        visitDate: selectedDate,
        timeSlotStart: selectedSlot.start,
        timeSlotEnd: selectedSlot.end,
        visitorCount,
        purpose,
        donationNotes: donationNotes.trim()
      });

      if (result.ok && result.booking) {
        setSubmittedBooking(result.booking);
      } else {
        setSubmitError(result.error || t('wizard.errSubmit'));
      }
    } catch {
      setSubmitError(t('wizard.errNetwork'));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Google Calendar Link Generator
  const generateGoogleCalendarUrl = (b: Booking) => {
    const startIso = `${(b.visitDate || '').replace(/-/g, '')}T${(b.timeSlotStart || '').replace(':', '')}00`;
    const endIso = `${(b.visitDate || '').replace(/-/g, '')}T${(b.timeSlotEnd || '').replace(':', '')}00`;
    const title = encodeURIComponent(t('wizard.calendarTitle', { name: b.visitorName || '' }));
    const details = encodeURIComponent(
      t('wizard.calendarDetails', {
        id: b.id,
        count: b.visitorCount,
        purpose: purposeLabel(b.purpose),
        notes: b.donationNotes || '-'
      })
    );
    const location = encodeURIComponent(config.location);
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${startIso}/${endIso}&details=${details}&location=${location}`;
  };

  // WhatsApp Pre-filled text
  const getWhatsAppShareUrl = (b: Booking) => {
    const text = encodeURIComponent(
      t('wizard.waShareText', {
        id: b.id,
        name: b.visitorName || '',
        date: formatDisplayDate(b.visitDate, config.dateFormat),
        start: b.timeSlotStart,
        end: b.timeSlotEnd,
        count: b.visitorCount,
        purpose: purposeLabel(b.purpose)
      })
    );
    return `https://wa.me/${toWhatsAppNumber(config.contactPhone)}?text=${text}`;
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
      `SUMMARY:${t('wizard.icsSummary')}`,
      `DESCRIPTION:${String(t('wizard.icsDescription', { id: b.id, count: b.visitorCount, phone: config.contactPhone })).replace(/\n/g, '\\n')}`,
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

  // Helper date list for the mini visual date selector (next 21 days)
  const getNextDays = () => {
    const days: { dateStr: string; dayName: string; dayNum: number; monthName: string }[] = [];
    const base = new Date();
    const dayNames = t('wizard.dayShort') as string[];
    const monthNames = t('wizard.monthShort') as string[];
    for (let i = 1; i <= 21; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      const dateStr = toLocalDateString(d);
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

  // SUCCESS VIEW
  if (submittedBooking) {
    return (
      <div className="max-w-2xl mx-auto py-8 px-4 sm:px-6 animate-pop">
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 text-center relative overflow-hidden">
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className="text-xl">✨</span>
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#D81B60] to-[#E91E63] text-white flex items-center justify-center shadow-md shadow-rose-200">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <span className="text-xl">🎉</span>
          </div>

          <h2 className="font-display text-3xl sm:text-4xl text-slate-900 tracking-tight mb-2">
            {t('wizard.successThanks', { name: submittedBooking.visitorName || '' })}
          </h2>
          <p className="text-sm text-slate-600 max-w-lg mx-auto mb-6 leading-relaxed">
            {String(t('wizard.successDesc', { email: '' })).split('{email}')[0]}
            <strong className="text-slate-900">{submittedBooking.email}</strong>
            {String(t('wizard.successDesc', { email: '' })).split('{email}')[1] || ''}
          </p>

          <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-5 mb-6 text-left max-w-lg mx-auto shadow-2xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 mb-3">
              <div>
                <span className="text-xs text-slate-500 block font-medium">{t('wizard.bookingCode')}</span>
                <span className="text-base font-semibold text-[#C2185B] font-mono">{submittedBooking.id}</span>
              </div>
              <button
                type="button"
                onClick={() => handleCopyBookingId(submittedBooking.id)}
                className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-700 flex items-center gap-1.5 shadow-2xs transition-all active:scale-95 cursor-pointer"
              >
                {copiedBookingId ? (
                  <span role="status" aria-live="polite" className="inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                    <span className="text-emerald-700">{t('wizard.copied')}</span>
                  </span>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-500" />
                    <span>{t('wizard.copyCode')}</span>
                  </>
                )}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-500 block">{t('wizard.visitDateLabel')}</span>
                <span className="font-semibold text-slate-900">{formatDisplayDate(submittedBooking.visitDate, config.dateFormat)}</span>
              </div>
              <div>
                <span className="text-slate-500 block">{t('wizard.sessionTime')}</span>
                <span className="font-semibold text-slate-900">
                  {submittedBooking.timeSlotStart} - {submittedBooking.timeSlotEnd} WIB
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">{t('wizard.attendeeCount')}</span>
                <span className="font-semibold text-slate-900">{submittedBooking.visitorCount} {t('wizard.people')}</span>
              </div>
              <div>
                <span className="text-slate-500 block">{t('wizard.statusLabel')}</span>
                <span className="font-semibold text-emerald-700">
                  {submittedBooking.status === 'approved' ? t('wizard.statusApproved') : t('wizard.statusPending')}
                </span>
              </div>
            </div>
            {submittedBooking.donationNotes && (
              <div className="mt-3 pt-3 border-t border-slate-200/80 text-xs">
                <span className="text-slate-500 block mb-0.5">{t('wizard.donationNoteLabel')}</span>
                <p className="text-slate-700 italic">"{submittedBooking.donationNotes}"</p>
              </div>
            )}
          </div>

          <div className="space-y-3 max-w-lg mx-auto">
            <a
              href={generateGoogleCalendarUrl(submittedBooking)}
              target="_blank"
              rel="noreferrer"
              className="w-full py-2.5 px-4 text-xs font-semibold text-slate-800 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl shadow-2xs flex items-center justify-center gap-2 transition-colors"
            >
              <CalendarPlus className="w-4 h-4 text-blue-600" />
              <span>{t('wizard.saveGoogleCalendar')}</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            </a>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => downloadIcsFile(submittedBooking)}
                className="w-full py-2.5 px-3 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl flex items-center justify-center gap-1.5 transition-colors"
              >
                <CalendarIcon className="w-4 h-4 text-slate-600" />
                <span>{t('wizard.downloadIcs')}</span>
              </button>

              <a
                href={getWhatsAppShareUrl(submittedBooking)}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 px-3 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl flex items-center justify-center gap-1.5 transition-colors"
              >
                <Share2 className="w-4 h-4 text-emerald-600" />
                <span>{t('wizard.sendProofWhatsapp')}</span>
              </a>
            </div>

            <button
              onClick={() => {
                setSubmittedBooking(null);
                setSubmitError('');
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
              {t('wizard.createNew')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const stepLabels = [t('wizard.step1'), t('wizard.step2'), t('wizard.step3'), t('wizard.step4')];

  return (
    <div className="max-w-3xl mx-auto py-6 px-4 sm:px-6">
      <div className="text-center mb-8">
        <h1 className="font-[family-name:var(--font-jakarta)] font-bold text-4xl sm:text-5xl text-slate-900 tracking-tight mb-3">
          {t('wizard.heroTitle')}
        </h1>
        <p className="text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
          {t('wizard.heroSubtitle')}
        </p>
      </div>

      <div className="mb-8">
        <div className="flex items-center justify-between relative">
          <div className="absolute top-[18px] left-[18px] right-[18px] h-0.5 bg-slate-200 -translate-y-1/2 z-0" />
          <div
            className="absolute top-[18px] left-[18px] h-0.5 bg-[#D81B60] -translate-y-1/2 z-0 transition-all duration-300"
            style={{ width: `calc((100% - 36px) * ${(currentStep - 1) / 3})` }}
          />

          {[1, 2, 3, 4].map(step => {
            const isCompleted = currentStep > step;
            const isCurrent = currentStep === step;
            const label = stepLabels[step - 1];
            return (
              <div key={step} className="relative z-10 flex flex-col items-center">
                <button
                  type="button"
                  disabled={!isCompleted}
                  onClick={() => {
                    if (isCompleted) setCurrentStep(step);
                  }}
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-all shadow-2xs ${
                    isCompleted
                      ? 'bg-[#C2185B] text-white hover:scale-110 active:scale-95 cursor-pointer ring-2 ring-white'
                      : isCurrent
                      ? 'bg-[#D81B60] text-white ring-4 ring-rose-200 scale-105'
                      : 'bg-white border border-slate-300 text-slate-400 cursor-not-allowed'
                  }`}
                  title={isCompleted ? t('wizard.backToStep', { step, label }) : label}
                >
                  {isCompleted ? <Check className="w-4 h-4" /> : step}
                </button>
                <span
                  className={`text-xs font-medium mt-1.5 whitespace-nowrap hidden sm:block ${
                    isCurrent ? 'text-[#C2185B] font-bold' : isCompleted ? 'text-slate-700' : 'text-slate-500'
                  }`}
                >
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
        {currentStep === 1 && (
          <div className="space-y-5 animate-enter">
            <div>
              <h2 className="text-lg font-bold text-slate-900 mb-1">{t('wizard.step1Title')}</h2>
              <p className="text-xs text-slate-500">{t('wizard.step1Desc')}</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  {t('wizard.fullName')} <span className="text-[#D81B60]">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={visitorName}
                    onChange={e => setVisitorName(e.target.value)}
                    placeholder={t('wizard.fullNamePlaceholder')}
                    className={`w-full pl-9 pr-3 py-2 text-sm bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60] transition-colors ${
                      errors.visitorName ? 'border-red-500' : 'border-slate-200'
                    }`}
                  />
                </div>
                {errors.visitorName && <p className="text-xs text-red-500 mt-1">{errors.visitorName}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    {t('wizard.email')} <span className="text-[#D81B60]">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder={t('wizard.emailPlaceholder')}
                      className={`w-full pl-9 pr-3 py-2 text-sm bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60] transition-colors ${
                        errors.email ? 'border-red-500' : 'border-slate-200'
                      }`}
                    />
                  </div>
                  {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    {t('wizard.whatsappNumber')} <span className="text-[#D81B60]">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Phone className="w-4 h-4" />
                    </div>
                    <input
                      type="tel"
                      value={whatsapp}
                      onChange={e => setWhatsapp(e.target.value)}
                      placeholder={t('wizard.whatsappPlaceholder')}
                      className={`w-full pl-9 pr-3 py-2 text-sm bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60] transition-colors ${
                        errors.whatsapp ? 'border-red-500' : 'border-slate-200'
                      }`}
                    />
                  </div>
                  {errors.whatsapp && <p className="text-xs text-red-500 mt-1">{errors.whatsapp}</p>}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  {t('wizard.organization')} <span className="text-slate-500 font-normal">{t('wizard.optional')}</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Building className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={organization}
                    onChange={e => setOrganization(e.target.value)}
                    placeholder={t('wizard.organizationPlaceholder')}
                    className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60] transition-colors"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-5 animate-enter">
            <div>
              <h2 className="text-lg font-bold text-slate-900 mb-1">{t('wizard.step2Title')}</h2>
              <p className="text-xs text-slate-500">{t('wizard.step2Desc')}</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-2">
                {t('wizard.purposeLabel')} <span className="text-[#D81B60]">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  { id: 'silaturahmi', title: t('wizard.purposeSilaturahmiTitle'), desc: t('wizard.purposeSilaturahmiDesc'), icon: Heart },
                  { id: 'donation', title: t('wizard.purposeDonationTitle'), desc: t('wizard.purposeDonationDesc'), icon: Gift },
                  { id: 'celebration', title: t('wizard.purposeCelebrationTitle'), desc: t('wizard.purposeCelebrationDesc'), icon: Sparkles },
                  { id: 'volunteering', title: t('wizard.purposeVolunteeringTitle'), desc: t('wizard.purposeVolunteeringDesc'), icon: Users }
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
                          <span className="font-bold text-xs text-slate-900 block leading-tight">{item.title}</span>
                        </div>
                        {isSelected && (
                          <div className="w-4 h-4 rounded-full bg-[#D81B60] text-white flex items-center justify-center shrink-0 mt-0.5">
                            <Check className="w-2.5 h-2.5" />
                          </div>
                        )}
                      </div>
                      <span className="text-xs text-slate-500 block leading-normal pl-9">{item.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                {t('wizard.visitorCountLabel')} <span className="text-[#D81B60]">*</span>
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
                  <span className="w-12 text-center text-sm font-bold text-slate-900 font-mono">{visitorCount}</span>
                  <button
                    type="button"
                    onClick={() => setVisitorCount(Math.min(config.maxVisitorsPerSlot, visitorCount + 1))}
                    className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-700 flex items-center justify-center font-bold text-sm hover:bg-slate-100 transition-colors cursor-pointer active:scale-95"
                  >
                    +
                  </button>
                </div>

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
                      {cnt} {t('wizard.peopleShort')}
                    </button>
                  ))}
                </div>
                <span className="text-xs text-slate-500">{t('wizard.maxPerSlot', { count: config.maxVisitorsPerSlot })}</span>
              </div>
              {errors.visitorCount && <p className="text-xs text-red-500 mt-1">{errors.visitorCount}</p>}
              {visitorCount >= 6 && (
                <p className="text-xs text-amber-700 mt-1.5 flex items-center gap-1.5 bg-amber-50 p-2 rounded-lg border border-amber-200">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  {t('wizard.largeGroupNote')}
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-800">{t('wizard.donationNotesLabel')}</label>
                <button
                  type="button"
                  onClick={onOpenGuidelines}
                  className="text-xs text-[#C2185B] hover:underline inline-flex items-center gap-1"
                >
                  <Gift className="w-3 h-3" />
                  {t('wizard.viewNeeds')}
                </button>
              </div>
              <textarea
                value={donationNotes}
                onChange={e => setDonationNotes(e.target.value)}
                rows={3}
                placeholder={t('wizard.donationNotesPlaceholder')}
                className="w-full p-3 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60] transition-colors"
              />
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-5 animate-enter">
            <div>
              <h2 className="text-lg font-bold text-slate-900 mb-1">{t('wizard.step3Title')}</h2>
              <p className="text-xs text-slate-500">{t('wizard.step3Desc')}</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-2">
                {t('wizard.selectDate')} <span className="text-[#D81B60]">*</span>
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
                      <span className="text-[11px] uppercase font-semibold block leading-tight">{d.dayName}</span>
                      <span className="text-base font-bold my-0.5 block leading-tight font-mono">{d.dayNum}</span>
                      <span className="text-xs block leading-tight">
                        {isClosed ? t('wizard.closed') : isFull ? t('wizard.full') : d.monthName}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {dateCapacity && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CalendarIcon className="w-4 h-4 text-[#D81B60]" />
                  <span className="font-semibold text-slate-900">
                    {t('wizard.selectedDate')} {formatDisplayDate(selectedDate, config.dateFormat)}
                  </span>
                </div>
                <div className="text-slate-500">
                  {t('wizard.totalRegistered')} <strong className="text-slate-900 font-mono">{dateCapacity.totalVisitors}</strong> / {config.maxVisitorsPerDay} {t('wizard.peopleShort')}
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-2">
                {t('wizard.selectTime', { minutes: config.slotIntervalMinutes })} <span className="text-[#D81B60]">*</span>
              </label>

              {availableSlots.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500 bg-slate-50 rounded-xl border border-slate-200">
                  {t('wizard.noSlots')}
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
                          <span className="font-bold text-xs font-mono">{slot.formatted}</span>
                          {slot.isAvailable ? (
                            <span className="text-xs text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded font-medium">
                              {t('wizard.remaining', { count: slot.remainingCapacity })}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-500 italic">{slot.reason || t('wizard.unavailable')}</span>
                          )}
                        </div>
                        <span className="text-xs text-slate-500 block">
                          {slot.isAvailable ? t('wizard.slotAvailableDesc') : t('wizard.slotClosedDesc')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
              {errors.selectedSlot && <p className="text-xs text-red-500 mt-1">{errors.selectedSlot}</p>}
            </div>

            <div className="pt-2">
              <label className="flex items-start gap-3 p-3 bg-rose-50/50 border border-rose-100 rounded-xl cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={e => setConsentChecked(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded text-[#D81B60] focus:ring-[#D81B60] border-slate-300"
                />
                <div className="text-xs text-slate-700 leading-relaxed">
                  <span className="font-semibold block text-slate-900 mb-0.5">{t('wizard.consentTitle')}</span>
                  {t('wizard.consentText')}
                </div>
              </label>
              {errors.consentChecked && <p className="text-xs text-red-500 mt-1">{errors.consentChecked}</p>}
            </div>
          </div>
        )}

        {currentStep === 4 && (
          <div className="space-y-5 animate-enter">
            <div>
              <h2 className="text-lg font-bold text-slate-900 mb-1">{t('wizard.step4Title')}</h2>
              <p className="text-xs text-slate-500">{t('wizard.step4Desc')}</p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-[#D81B60]" />
                  <span className="font-semibold text-xs text-slate-900">{t('wizard.visitorData')}</span>
                </div>
                <button type="button" onClick={() => setCurrentStep(1)} className="text-xs text-[#C2185B] hover:underline font-medium">
                  {t('wizard.edit')}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500 block">{t('wizard.fullName')}:</span>
                  <span className="font-semibold text-slate-900">{visitorName}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">{t('wizard.organizationLabel')}</span>
                  <span className="font-semibold text-slate-900">{organization || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">{t('wizard.confirmEmailLabel')}</span>
                  <span className="font-semibold text-slate-900">{email}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">{t('wizard.whatsappNumber')}:</span>
                  <span className="font-semibold text-slate-900">{whatsapp}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 pb-3 border-t border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <CalendarIcon className="w-4 h-4 text-[#D81B60]" />
                  <span className="font-semibold text-xs text-slate-900">{t('wizard.scheduleAgenda')}</span>
                </div>
                <button type="button" onClick={() => setCurrentStep(3)} className="text-xs text-[#C2185B] hover:underline font-medium">
                  {t('wizard.edit')}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500 block">{t('wizard.visitDateLabel')}</span>
                  <span className="font-semibold text-slate-900">{formatDisplayDate(selectedDate, config.dateFormat)}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">{t('wizard.visitTimeLabel')}</span>
                  <span className="font-semibold text-[#C2185B] font-mono">{selectedSlot?.formatted}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">{t('wizard.visitorCountLabelShort')}</span>
                  <span className="font-semibold text-slate-900">{visitorCount} {t('wizard.people')}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">{t('wizard.purposeLabelShort')}</span>
                  <span className="font-semibold text-slate-900 uppercase text-[11px] tracking-wide">{purposeLabel(purpose)}</span>
                </div>
              </div>

              {donationNotes && (
                <div className="pt-2 text-xs">
                  <span className="text-slate-500 block mb-0.5">{t('wizard.donationNotesSummary')}</span>
                  <p className="text-slate-700 italic bg-white p-2.5 rounded-lg border border-slate-200">"{donationNotes}"</p>
                </div>
              )}
            </div>

            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <p>{t('wizard.submitNote')}</p>
            </div>
          </div>
        )}

        {submitError && (
          <div role="alert" className="mt-5 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{submitError}</span>
          </div>
        )}

        <div className="mt-8 pt-5 flex items-center justify-between gap-3">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors inline-flex items-center gap-1.5"
            >
              <ChevronLeft className="w-4 h-4" />
              {t('wizard.back')}
            </button>
          ) : (
            <div />
          )}

          {currentStep < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="px-6 py-2.5 text-xs font-semibold text-white bg-[#D81B60] hover:bg-[#C2185B] rounded-xl transition-[color,background-color,transform] duration-150 active:scale-[0.98] inline-flex items-center gap-1.5 shadow-sm"
            >
              {t('wizard.continue')}
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="px-6 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#C2185B] to-[#E91E63] hover:opacity-95 rounded-xl transition-[opacity,transform] duration-150 active:scale-[0.98] inline-flex items-center gap-2 shadow-md disabled:opacity-50 disabled:active:scale-100"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>{t('wizard.submitting')}</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>{t('wizard.submit')}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
