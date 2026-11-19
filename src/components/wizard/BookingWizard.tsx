import React, { useEffect, useState } from 'react';
import { AlertCircle, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Booking, BookingPurpose, DailyCapacity, NewBookingInput, SubmitBookingResult, SystemConfig, TimeSlotOption } from '../../types/booking';
import { generateTimeSlots, getDailyCapacity, getDefaultVisitPurposeId, getGlobalAvailability, normalizeVisitPurposes } from '../../data/mockDatabase';
import { addDays, todayString } from '../../utils/date';
import { useI18n } from '../../i18n/LanguageContext';
import { WizardStepper } from './WizardStepper';
import { WizardSuccess } from './WizardSuccess';
import { StepIdentity } from './steps/StepIdentity';
import { StepDetails } from './steps/StepDetails';
import { StepSchedule } from './steps/StepSchedule';
import { StepReview } from './steps/StepReview';
import { getNextDays } from './wizardUtils';

type PublicAvailabilityMap = Record<string, Array<{
  start: string;
  end: string;
  remainingCapacity: number;
  isAvailable: boolean;
  reason?: string;
  warning?: string;
}>>;

interface BookingWizardProps {
  config: SystemConfig;
  existingBookings: Booking[];
  publicAvailability?: PublicAvailabilityMap;
  onSubmitBooking: (data: NewBookingInput) => Promise<SubmitBookingResult>;
  onOpenGuidelines: () => void;
}

function slotsFromAvailability(
  dateStr: string,
  config: SystemConfig,
  slots: PublicAvailabilityMap[string]
): TimeSlotOption[] {
  const maxPerSlot = Number(config.maxVisitorsPerSlot) || 10;
  return slots.map((slot) => {
    const remaining = Math.max(0, Number(slot.remainingCapacity) || 0);
    return {
      start: slot.start,
      end: slot.end,
      formatted: `${slot.start} - ${slot.end} WIB`,
      currentBookedVisitors: Math.max(0, maxPerSlot - remaining),
      remainingCapacity: remaining,
      isAvailable: !!slot.isAvailable,
      reason: slot.reason || '',
      ...(slot.warning ? { warning: slot.warning } : {})
    };
  });
}

function dailyCapacityFromAvailability(
  dateStr: string,
  config: SystemConfig,
  slots: PublicAvailabilityMap[string]
): DailyCapacity {
  const globalState = getGlobalAvailability(dateStr, config);
  const maxPerSlot = Number(config.maxVisitorsPerSlot) || 10;
  const maxPerDay = Number(config.maxVisitorsPerDay) || 25;
  const totalVisitors = slots.reduce((sum, slot) => {
    const remaining = Math.max(0, Number(slot.remainingCapacity) || 0);
    return sum + Math.max(0, maxPerSlot - remaining);
  }, 0);

  let status: DailyCapacity['status'] = 'available';
  if (globalState.isPast) {
    status = 'past';
  } else if (globalState.isClosedDay || globalState.isBlocked) {
    status = 'closed';
  } else if (totalVisitors >= maxPerDay) {
    status = 'full';
  } else if (totalVisitors >= maxPerDay * 0.7) {
    status = 'moderate';
  }

  return {
    date: dateStr,
    totalVisitors,
    totalBookings: 0,
    isBlocked: globalState.isBlocked,
    isPast: globalState.isPast,
    isClosedDay: globalState.isClosedDay,
    status
  };
}

export const BookingWizard: React.FC<BookingWizardProps> = ({
  config,
  existingBookings,
  publicAvailability,
  onSubmitBooking,
  onOpenGuidelines
}) => {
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

  if (submittedBooking) {
    return <WizardSuccess booking={submittedBooking} config={config} onCreateNew={handleCreateNew} />;
  }

  const nextDays = getNextDays(t, config.maxBookingAdvanceDays);

  return (
    <div className="max-w-3xl mx-auto py-6 px-4 sm:px-6">
      <div className="text-center mb-6 sm:mb-8">
        <h1 className="font-jakarta font-bold text-[var(--size-hero-mobile)] leading-tight sm:text-4xl md:text-5xl text-slate-900 tracking-tight mb-2 sm:mb-3">
          {t('wizard.heroTitle')}
        </h1>
        <p className="text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">{t('wizard.heroSubtitle')}</p>
      </div>

      <WizardStepper currentStep={currentStep} onStepClick={goToStep} />

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
        {/* Keyed by step so the entrance replays, and direction-aware so Back doesn't look like Next. */}
        <div
          key={currentStep}
          className={
            stepDirection === 'backward' ? 'animate-enter-backward' : 'animate-enter-forward'
          }
        >
          {currentStep === 1 && (
            <StepIdentity
              visitorName={visitorName}
              email={email}
              whatsapp={whatsapp}
              organization={organization}
              errors={errors}
              onVisitorNameChange={setVisitorName}
              onEmailChange={setEmail}
              onWhatsappChange={setWhatsapp}
              onOrganizationChange={setOrganization}
            />
          )}

          {currentStep === 2 && (
            <StepDetails
              purpose={purpose}
              visitorCount={visitorCount}
              donationNotes={donationNotes}
              config={config}
              errors={errors}
              onPurposeChange={setPurpose}
              onVisitorCountChange={setVisitorCount}
              onDonationNotesChange={setDonationNotes}
              onOpenGuidelines={onOpenGuidelines}
            />
          )}

          {currentStep === 3 && (
            <StepSchedule
              config={config}
              existingBookings={existingBookings}
              publicAvailability={publicAvailability}
              selectedDate={selectedDate}
              selectedSlot={selectedSlot}
              consentChecked={consentChecked}
              errors={errors}
              availableSlots={availableSlots}
              dateCapacity={dateCapacity}
              nextDays={nextDays}
              onSelectDate={(dateStr) => {
                setSelectedDate(dateStr);
                setSelectedSlot(null);
              }}
              onSelectSlot={setSelectedSlot}
              onConsentChange={setConsentChecked}
            />
          )}

          {currentStep === 4 && (
            <StepReview
              config={config}
              visitorName={visitorName}
              email={email}
              whatsapp={whatsapp}
              organization={organization}
              selectedDate={selectedDate}
              selectedSlot={selectedSlot}
              visitorCount={visitorCount}
              purpose={purpose}
              donationNotes={donationNotes}
              onEditStep={goToStep}
            />
          )}
        </div>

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
              className="px-6 py-2.5 text-xs font-semibold text-white bg-brand-primary hover:bg-brand-dark rounded-xl transition-[color,background-color,transform] duration-150 active:scale-[var(--scale-press)] inline-flex items-center gap-1.5 shadow-sm"
            >
              {t('wizard.continue')}
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="px-6 py-2.5 text-xs font-bold text-white bg-brand-primary hover:bg-brand-dark rounded-xl transition-[color,background-color,transform] duration-150 active:scale-[var(--scale-press)] inline-flex items-center gap-2 shadow-md disabled:opacity-50 disabled:active:scale-100"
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
