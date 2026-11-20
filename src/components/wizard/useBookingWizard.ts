import { useEffect, useState } from 'react';
import type { Booking, BookingPurpose, DailyCapacity, NewBookingInput, SubmitBookingResult, SystemConfig, TimeSlotOption } from '../../types/booking';
import { generateTimeSlots, getDailyCapacity, getDefaultVisitPurposeId, normalizeVisitPurposes } from '../../data/mockDatabase';
import { addDays, todayString } from '../../utils/date';
import { useI18n } from '../../i18n/LanguageContext';
import { getNextDays } from './wizardUtils';
import {
  dailyCapacityFromAvailability,
  slotsFromAvailability,
  type PublicAvailabilityMap
} from './availability';

interface UseBookingWizardArgs {
  config: SystemConfig;
  existingBookings: Booking[];
  publicAvailability?: PublicAvailabilityMap;
  onSubmitBooking: (data: NewBookingInput) => Promise<SubmitBookingResult>;
}

/**
 * State machine and validation for the public booking wizard. Availability is
 * derived from the server snapshot when present, otherwise from local rules.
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

  // Step 1: identity
  const [visitorName, setVisitorName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [organization, setOrganization] = useState('');

  // Step 2: details
  const [purpose, setPurpose] = useState<BookingPurpose>(() => getDefaultVisitPurposeId(config.visitPurposes));
  const [visitorCount, setVisitorCount] = useState(2);
  const [donationNotes, setDonationNotes] = useState('');

  useEffect(() => {
    const purposes = normalizeVisitPurposes(config.visitPurposes);
    if (!purposes.some((p) => p.id === purpose)) {
      setPurpose(purposes[0]?.id || 'silaturahmi');
    }
  }, [config.visitPurposes, purpose]);

  // Step 3: schedule (tomorrow as default, local time)
  const [selectedDate, setSelectedDate] = useState<string>(() => addDays(todayString(), 1));
  const [selectedSlot, setSelectedSlot] = useState<TimeSlotOption | null>(null);
  const [consentChecked, setConsentChecked] = useState(false);
  const [availableSlots, setAvailableSlots] = useState<TimeSlotOption[]>([]);
  const [dateCapacity, setDateCapacity] = useState<DailyCapacity | null>(null);

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!selectedDate) return;

    const getCapacity = (dateStr: string): DailyCapacity => {
      const availabilitySlots = publicAvailability?.[dateStr];
      if (availabilitySlots && availabilitySlots.length > 0) {
        return dailyCapacityFromAvailability(dateStr, config, availabilitySlots);
      }
      return getDailyCapacity(dateStr, config, existingBookings);
    };

    const getSlots = (dateStr: string): TimeSlotOption[] => {
      const availabilitySlots = publicAvailability?.[dateStr];
      if (availabilitySlots && availabilitySlots.length > 0) {
        return slotsFromAvailability(dateStr, config, availabilitySlots);
      }
      return generateTimeSlots(dateStr, config, existingBookings);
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
  }, [selectedDate, config, existingBookings, publicAvailability]);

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
    return errs;
  };

  const getStep2Errors = (): Record<string, string> => {
    const errs: Record<string, string> = {};
    if (visitorCount < 1) errs.visitorCount = t('wizard.errVisitorMin');
    if (visitorCount > config.maxVisitorsPerSlot) {
      errs.visitorCount = t('wizard.errVisitorMax', { count: config.maxVisitorsPerSlot });
    }
    return errs;
  };

  const getStep3Errors = (): Record<string, string> => {
    const errs: Record<string, string> = {};
    if (!selectedDate) errs.selectedDate = t('wizard.errDate');
    if (!selectedSlot) errs.selectedSlot = t('wizard.errSlot');
    if (!consentChecked) errs.consentChecked = t('wizard.errConsent');
    return errs;
  };

  const validateStep = (step: number): boolean => {
    const errs = step === 1 ? getStep1Errors() : step === 2 ? getStep2Errors() : step === 3 ? getStep3Errors() : {};
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Re-translate visible validation errors when language changes
  useEffect(() => {
    setErrors((prev) => {
      if (Object.keys(prev).length === 0) return prev;
      const stepErrors =
        currentStep === 1 ? getStep1Errors() : currentStep === 2 ? getStep2Errors() : currentStep === 3 ? getStep3Errors() : {};
      const next: Record<string, string> = {};
      for (const key of Object.keys(prev)) {
        if (stepErrors[key]) next[key] = stepErrors[key];
      }
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language, currentStep]);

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

  const handleCreateNew = () => {
    setSubmittedBooking(null);
    setSubmitError('');
    setStepDirection('forward');
    setCurrentStep(1);
    setVisitorName('');
    setEmail('');
    setWhatsapp('');
    setOrganization('');
    setPurpose(getDefaultVisitPurposeId(config.visitPurposes));
    setDonationNotes('');
    setSelectedSlot(null);
    setConsentChecked(false);
  };

  const nextDays = getNextDays(t, config.maxBookingAdvanceDays);

  return {
    t,
    currentStep,
    stepDirection,
    isSubmitting,
    submittedBooking,
    submitError,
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
    nextDays,
    goToStep,
    handleNext,
    handleBack,
    handleSubmit,
    handleCreateNew
  };
}
