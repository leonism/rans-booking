import { useEffect, useMemo, useRef, useState } from 'react';
import type { Booking, BookingPurpose, DailyCapacity, NewBookingInput, SubmitBookingResult, SystemConfig, TimeSlotOption } from '@/src/types/booking';
import { findSpecialEventDay, generateTimeSlots, getDailyCapacity, normalizeVisitPurposes, normalizeVisitorFormPolicy } from '@/src/data/mockDatabase';
import { addDays, todayString } from '@/src/utils/date';
import { useI18n } from '@/src/i18n/LanguageContext';
import { getNextDays } from '@/src/components/wizard/wizardUtils';
import {
  dailyCapacityFromAvailability,
  slotsFromAvailability,
  type PublicAvailabilityMap
} from '@/src/components/wizard/availability';

interface UseBookingWizardArgs {
  config: SystemConfig;
  existingBookings: Booking[];
  publicAvailability?: PublicAvailabilityMap;
  onSubmitBooking: (data: NewBookingInput) => Promise<SubmitBookingResult>;
}

/**
 * State machine and validation for the public booking wizard.
 * Flow: Identitas -> Jadwal & Slot -> Rencana Kunjungan -> Tinjau.
 * Event-only days swap the wizard into an event context and lock purpose.
 */
export function useBookingWizard({
  config,
  existingBookings,
  publicAvailability,
  onSubmitBooking
}: UseBookingWizardArgs) {
  const { t, language } = useI18n();
  const [currentStep, setCurrentStep] = useState(1);
  // Direction of the last step change: drives the entrance of the step body.
  const [stepDirection, setStepDirection] = useState<'forward' | 'backward'>('forward');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedBooking, setSubmittedBooking] = useState<Booking | null>(null);
  const [submitError, setSubmitError] = useState('');
  // Anti-bot: a decoy field plus minimum time between first render and submit.
  const [honeypot, setHoneypot] = useState('');
  const formStartedAtRef = useRef(Date.now());

  const visitorFormPolicy = useMemo(() => normalizeVisitorFormPolicy(config.visitorFormPolicy), [config.visitorFormPolicy]);
  const purposeOptions = useMemo(() => {
    const normalized = normalizeVisitPurposes(config.visitPurposes);
    const published = normalized.filter((p) => p.isPublished !== false);
    return published.length > 0 ? published : normalized;
  }, [config.visitPurposes]);

  // Step 1: identity
  const [visitorName, setVisitorName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [organization, setOrganization] = useState('');

  // Step 3 (details, after schedule): purpose/notes
  const [purpose, setPurpose] = useState<BookingPurpose>(() => {
    const normalized = normalizeVisitPurposes(config.visitPurposes);
    const published = normalized.filter((p) => p.isPublished !== false);
    return (published[0] || normalized[0])?.id || 'silaturahmi';
  });
  const [visitorCount, setVisitorCount] = useState(2);
  const [donationNotes, setDonationNotes] = useState('');

  // Step 2 (schedule): date/slot
  const [selectedDate, setSelectedDate] = useState<string>(() => addDays(todayString(), 1));
  const [selectedSlot, setSelectedSlot] = useState<TimeSlotOption | null>(null);
  const [consentChecked, setConsentChecked] = useState(false);
  const [availableSlots, setAvailableSlots] = useState<TimeSlotOption[]>([]);
  const [dateCapacity, setDateCapacity] = useState<DailyCapacity | null>(null);

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [validatingFields, setValidatingFields] = useState<Record<string, boolean>>({});
  const validationTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const selectedEventDay = useMemo(() => {
    const eventDay = findSpecialEventDay(selectedDate, config.specialEventDays);
    return eventDay && eventDay.isPublished !== false ? eventDay : null;
  }, [selectedDate, config.specialEventDays]);
  const isFullDayEvent = !!selectedEventDay && selectedEventDay.coverage !== 'time_window';
  const isPurposeLocked = isFullDayEvent;

  useEffect(() => {
    if (isFullDayEvent && selectedEventDay) {
      if (purpose !== selectedEventDay.purposeId) {
        setPurpose(selectedEventDay.purposeId);
      }
      return;
    }
    if (!purposeOptions.some((p) => p.id === purpose)) {
      setPurpose(purposeOptions[0]?.id || 'silaturahmi');
    }
  }, [purposeOptions, purpose, selectedEventDay, isFullDayEvent]);

  const selectedPurpose = useMemo(() => {
    const inOptions = purposeOptions.find((p) => p.id === purpose);
    if (inOptions) return inOptions;
    if (selectedEventDay) {
      const all = normalizeVisitPurposes(config.visitPurposes);
      const eventPurpose = all.find((p) => p.id === selectedEventDay.purposeId);
      if (eventPurpose) return eventPurpose;
    }
    return purposeOptions[0];
  }, [purposeOptions, purpose, selectedEventDay, config.visitPurposes]);

  const eventPurposeSelected = !!selectedEventDay && purpose === selectedEventDay.purposeId;
  const slotMax = Math.max(
    1,
    Number((eventPurposeSelected ? selectedEventDay?.maxVisitorsPerSlot : undefined) ?? config.maxVisitorsPerSlot) || 1
  );
  const purposeMinVisitors = Math.max(1, Number(selectedPurpose?.minVisitors) || 1);
  const purposeMaxVisitors = Number.isFinite(Number(selectedPurpose?.maxVisitors)) && Number(selectedPurpose?.maxVisitors) > 0
    ? Math.floor(Number(selectedPurpose?.maxVisitors))
    : slotMax;
  const effectiveVisitorMin = purposeMinVisitors;
  const effectiveVisitorMax = Math.max(purposeMinVisitors, Math.min(slotMax, purposeMaxVisitors));

  const organizationRequired = visitorFormPolicy.organization === 'required' || selectedPurpose?.requiresOrganization === true;
  const organizationHidden = visitorFormPolicy.organization === 'hidden' && selectedPurpose?.requiresOrganization !== true;
  const donationNotesRequired = visitorFormPolicy.donationNotes === 'required' || selectedPurpose?.requiresDonationNotes === true;
  const donationNotesHidden = visitorFormPolicy.donationNotes === 'hidden' && selectedPurpose?.requiresDonationNotes !== true;

  useEffect(() => {
    setVisitorCount((prev) => {
      if (prev < effectiveVisitorMin) return effectiveVisitorMin;
      if (prev > effectiveVisitorMax) return effectiveVisitorMax;
      return prev;
    });
  }, [effectiveVisitorMin, effectiveVisitorMax]);

  useEffect(() => {
    if (!selectedDate) return;

    const getCapacity = (dateStr: string): DailyCapacity => {
      const event = findSpecialEventDay(dateStr, config.specialEventDays);
      const purposeForDate =
        event && event.isPublished !== false
          ? (event.coverage === 'time_window' ? purpose : event.purposeId)
          : undefined;
      const availabilitySlots = publicAvailability?.[dateStr];
      if (availabilitySlots && availabilitySlots.length > 0 && !(event && event.isPublished !== false)) {
        return dailyCapacityFromAvailability(dateStr, config, availabilitySlots, purposeForDate);
      }
      return getDailyCapacity(dateStr, config, existingBookings, purposeForDate);
    };

    const getSlots = (dateStr: string): TimeSlotOption[] => {
      const event = findSpecialEventDay(dateStr, config.specialEventDays);
      const purposeForDate =
        event && event.isPublished !== false
          ? (event.coverage === 'time_window' ? purpose : event.purposeId)
          : purpose;
      const availabilitySlots = publicAvailability?.[dateStr];
      // For event days, prefer local computation so time_window/full_day rules are correct.
      if (event && event.isPublished !== false) {
        return generateTimeSlots(dateStr, config, existingBookings, new Date(), { purpose: purposeForDate });
      }
      if (availabilitySlots && availabilitySlots.length > 0) {
        return slotsFromAvailability(dateStr, config, availabilitySlots);
      }
      return generateTimeSlots(dateStr, config, existingBookings, new Date(), { purpose: purposeForDate });
    };

    // If the selected day becomes closed/past/full, move to the next bookable date.
    const selectedCapacity = getCapacity(selectedDate);
    const maxAdvanceDays = Math.min(365, Math.max(1, Number(config.maxBookingAdvanceDays) || 90));
    if (
      selectedCapacity.status === 'closed' ||
      selectedCapacity.status === 'past' ||
      selectedCapacity.status === 'full'
    ) {
      for (let offset = 1; offset <= maxAdvanceDays; offset += 1) {
        const candidate = addDays(todayString(), offset);
        const candidateCapacity = getCapacity(candidate);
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

    const slots = getSlots(selectedDate);
    setAvailableSlots(slots);
    setDateCapacity(getCapacity(selectedDate));

    if (selectedSlot) {
      const stillAvailable = slots.find((s) => s.start === selectedSlot.start && s.isAvailable);
      if (!stillAvailable) setSelectedSlot(null);
    }
  }, [selectedDate, config, existingBookings, publicAvailability, purpose]);

  const getStep1Errors = (): Record<string, string> => {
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
    if (!organizationHidden && organizationRequired && !organization.trim()) {
      errs.organization = 'Nama organisasi/komunitas wajib diisi.';
    }
    if (organization.trim().length > 150) {
      errs.organization = 'Nama organisasi terlalu panjang (maksimal 150 karakter).';
    }
    return errs;
  };

  // Step 2 is schedule.
  const getStep2Errors = (): Record<string, string> => {
    const errs: Record<string, string> = {};
    if (!selectedDate) errs.selectedDate = t('wizard.errDate');
    if (!selectedSlot) errs.selectedSlot = t('wizard.errSlot');
    return errs;
  };

  // Step 3 is details.
  const getStep3Errors = (): Record<string, string> => {
    const errs: Record<string, string> = {};
    if (selectedEventDay && purpose !== selectedEventDay.purposeId) {
      errs.purpose = `Tanggal ini khusus acara "${selectedEventDay.title}".`;
    }
    if (visitorCount < effectiveVisitorMin) {
      errs.visitorCount = effectiveVisitorMin === 1
        ? t('wizard.errVisitorMin')
        : `Jumlah pengunjung minimal ${effectiveVisitorMin} orang untuk tujuan ini.`;
    } else if (visitorCount > effectiveVisitorMax) {
      errs.visitorCount = effectiveVisitorMax === effectiveVisitorMin
        ? `Jumlah pengunjung untuk tujuan ini harus ${effectiveVisitorMax} orang.`
        : `Jumlah pengunjung harus antara ${effectiveVisitorMin} dan ${effectiveVisitorMax} orang untuk tujuan ini.`;
    }
    if (!donationNotesHidden && donationNotesRequired && !donationNotes.trim()) {
      errs.donationNotes = 'Catatan/donasi wajib diisi untuk pilihan ini.';
    }
    if (!consentChecked) errs.consentChecked = t('wizard.errConsent');
    return errs;
  };

  const getErrorsForStep = (step: number): Record<string, string> =>
    step === 1 ? getStep1Errors() : step === 2 ? getStep2Errors() : step === 3 ? getStep3Errors() : {};

  const validateStep = (step: number): boolean => {
    Object.values(validationTimers.current).forEach(clearTimeout);
    validationTimers.current = {};
    setValidatingFields({});
    const errs = getErrorsForStep(step);
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const clearValidationTimer = (field: string) => {
    const timer = validationTimers.current[field];
    if (timer) {
      clearTimeout(timer);
      delete validationTimers.current[field];
    }
  };

  const runFieldValidation = (field: string) => {
    const stepErrors = getErrorsForStep(currentStep);
    setErrors((prev) => {
      const next = { ...prev };
      if (stepErrors[field]) next[field] = stepErrors[field];
      else delete next[field];
      return next;
    });
    setValidatingFields((prev) => (prev[field] ? { ...prev, [field]: false } : prev));
  };

  const validateField = (field: string) => {
    clearValidationTimer(field);
    runFieldValidation(field);
  };

  const validateFieldOnType = (field: string) => {
    clearValidationTimer(field);
    setValidatingFields((prev) => ({ ...prev, [field]: true }));
    validationTimers.current[field] = setTimeout(() => {
      delete validationTimers.current[field];
      runFieldValidation(field);
    }, 450);
  };

  useEffect(() => {
    return () => {
      Object.values(validationTimers.current).forEach(clearTimeout);
      validationTimers.current = {};
    };
  }, []);

  // Re-translate/recompute visible validation errors when language or policy inputs change
  useEffect(() => {
    setErrors((prev) => {
      if (Object.keys(prev).length === 0) return prev;
      const stepErrors = getErrorsForStep(currentStep);
      const next: Record<string, string> = {};
      for (const key of Object.keys(prev)) {
        if (stepErrors[key]) next[key] = stepErrors[key];
      }
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language, currentStep, visitorName, email, whatsapp, organization, donationNotes, visitorCount, purpose, selectedDate, selectedSlot, consentChecked, organizationHidden, organizationRequired, donationNotesHidden, donationNotesRequired, effectiveVisitorMin, effectiveVisitorMax, selectedEventDay?.id]);

  const goToStep = (step: number) => {
    setStepDirection(step < currentStep ? 'backward' : 'forward');
    setCurrentStep(step);
  };

  const handleNext = () => {
    if (currentStep === 1 && validateStep(1)) goToStep(2);
    else if (currentStep === 2 && validateStep(2)) goToStep(3);
    else if (currentStep === 3 && validateStep(3)) goToStep(4);
  };

  const handleBack = () => {
    if (currentStep > 1) goToStep(currentStep - 1);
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
        organization: organizationHidden ? undefined : (organization.trim() || undefined),
        visitDate: selectedDate,
        timeSlotStart: selectedSlot.start,
        timeSlotEnd: selectedSlot.end,
        visitorCount,
        purpose,
        donationNotes: donationNotesHidden ? '' : donationNotes.trim(),
        consentVersion: String((config as any).securitySettings?.consentVersion || 'v1'),
        botCheck: {
          website: honeypot,
          elapsedMs: Date.now() - formStartedAtRef.current
        }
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

  const handleCreateNew = () => {
    setSubmittedBooking(null);
    setSubmitError('');
    setStepDirection('forward');
    setCurrentStep(1);
    setVisitorName('');
    setEmail('');
    setWhatsapp('');
    setOrganization('');
    {
      const normalized = normalizeVisitPurposes(config.visitPurposes);
      const published = normalized.filter((p) => p.isPublished !== false);
      setPurpose((published[0] || normalized[0])?.id || 'silaturahmi');
    }
    setDonationNotes('');
    setSelectedSlot(null);
    setConsentChecked(false);
    setHoneypot('');
    formStartedAtRef.current = Date.now();
  };

  const nextDays = getNextDays(t, config.maxBookingAdvanceDays);

  return {
    t,
    currentStep,
    stepDirection,
    isSubmitting,
    submittedBooking,
    submitError,
    honeypot,
    setHoneypot,
    visitorFormPolicy,
    selectedPurpose,
    selectedEventDay,
    isPurposeLocked,
    effectiveVisitorMin,
    effectiveVisitorMax,
    organizationRequired,
    organizationHidden,
    donationNotesRequired,
    donationNotesHidden,
    visitorName,
    setVisitorName,
    email,
    setEmail,
    whatsapp,
    setWhatsapp,
    organization,
    setOrganization,
    purpose,
    setPurpose,
    visitorCount,
    setVisitorCount,
    donationNotes,
    setDonationNotes,
    selectedDate,
    setSelectedDate,
    selectedSlot,
    setSelectedSlot,
    consentChecked,
    setConsentChecked,
    availableSlots,
    dateCapacity,
    errors,
    validatingFields,
    nextDays,
    goToStep,
    handleNext,
    handleBack,
    handleSubmit,
    handleCreateNew,
    validateField,
    validateFieldOnType
  };
}
