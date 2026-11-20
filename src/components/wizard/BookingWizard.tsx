import React from 'react';
import type { Booking, NewBookingInput, SubmitBookingResult, SystemConfig } from '../../types/booking';
import { WizardSuccess } from './WizardSuccess';
import { WizardLayout } from './WizardLayout';
import { StepIdentity } from './steps/StepIdentity';
import { StepDetails } from './steps/StepDetails';
import { StepSchedule } from './steps/StepSchedule';
import { StepReview } from './steps/StepReview';
import type { PublicAvailabilityMap } from './availability';
import { useBookingWizard } from './useBookingWizard';

interface BookingWizardProps {
  config: SystemConfig;
  existingBookings: Booking[];
  publicAvailability?: PublicAvailabilityMap;
  onSubmitBooking: (data: NewBookingInput) => Promise<SubmitBookingResult>;
  onOpenGuidelines: () => void;
}

/**
 * Public reservation wizard. State and validation live in `useBookingWizard`,
 * the surrounding chrome in `WizardLayout`, and each step in `steps/`.
 */
export const BookingWizard: React.FC<BookingWizardProps> = ({
  config,
  existingBookings,
  publicAvailability,
  onSubmitBooking,
  onOpenGuidelines
}) => {
  const wizard = useBookingWizard({
    config,
    existingBookings,
    publicAvailability,
    onSubmitBooking
  });

  if (wizard.submittedBooking) {
    return (
      <WizardSuccess
        booking={wizard.submittedBooking}
        config={config}
        onCreateNew={wizard.handleCreateNew}
      />
    );
  }

  return (
    <WizardLayout
      currentStep={wizard.currentStep}
      stepDirection={wizard.stepDirection}
      submitError={wizard.submitError}
      isSubmitting={wizard.isSubmitting}
      heroTitle={config.publicContent?.heroTitle}
      heroSubtitle={config.publicContent?.heroSubtitle}
      onStepClick={wizard.goToStep}
      onBack={wizard.handleBack}
      onNext={wizard.handleNext}
      onSubmit={wizard.handleSubmit}
    >
      {wizard.currentStep === 1 && (
        <StepIdentity
          visitorName={wizard.visitorName}
          email={wizard.email}
          whatsapp={wizard.whatsapp}
          organization={wizard.organization}
          errors={wizard.errors}
          organizationRequired={wizard.organizationRequired}
          organizationHidden={wizard.organizationHidden}
          onVisitorNameChange={wizard.setVisitorName}
          onEmailChange={wizard.setEmail}
          onWhatsappChange={wizard.setWhatsapp}
          onOrganizationChange={wizard.setOrganization}
        />
      )}

      {wizard.currentStep === 2 && (
        <StepDetails
          purpose={wizard.purpose}
          visitorCount={wizard.visitorCount}
          donationNotes={wizard.donationNotes}
          config={config}
          errors={wizard.errors}
          minVisitors={wizard.effectiveVisitorMin}
          maxVisitors={wizard.effectiveVisitorMax}
          donationNotesRequired={wizard.donationNotesRequired}
          donationNotesHidden={wizard.donationNotesHidden}
          purposeInstructions={wizard.selectedPurpose?.extraInstructions}
          onPurposeChange={wizard.setPurpose}
          onVisitorCountChange={wizard.setVisitorCount}
          onDonationNotesChange={wizard.setDonationNotes}
          onOpenGuidelines={onOpenGuidelines}
        />
      )}

      {wizard.currentStep === 3 && (
        <StepSchedule
          config={config}
          existingBookings={existingBookings}
          publicAvailability={publicAvailability}
          selectedDate={wizard.selectedDate}
          selectedSlot={wizard.selectedSlot}
          consentChecked={wizard.consentChecked}
          errors={wizard.errors}
          availableSlots={wizard.availableSlots}
          dateCapacity={wizard.dateCapacity}
          nextDays={wizard.nextDays}
          onSelectDate={(dateStr) => {
            wizard.setSelectedDate(dateStr);
            wizard.setSelectedSlot(null);
          }}
          onSelectSlot={wizard.setSelectedSlot}
          onConsentChange={wizard.setConsentChecked}
        />
      )}

      {wizard.currentStep === 4 && (
        <StepReview
          config={config}
          visitorName={wizard.visitorName}
          email={wizard.email}
          whatsapp={wizard.whatsapp}
          organization={wizard.organization}
          selectedDate={wizard.selectedDate}
          selectedSlot={wizard.selectedSlot}
          visitorCount={wizard.visitorCount}
          purpose={wizard.purpose}
          donationNotes={wizard.donationNotes}
          organizationHidden={wizard.organizationHidden}
          donationNotesHidden={wizard.donationNotesHidden}
          onEditStep={wizard.goToStep}
        />
      )}
    </WizardLayout>
  );
};
