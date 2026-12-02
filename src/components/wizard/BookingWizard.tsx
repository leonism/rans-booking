import React, { useState } from 'react';
import type { Booking, NewBookingInput, SubmitBookingResult, SystemConfig } from '@/src/types/booking';
import { WizardSuccess } from '@/src/components/wizard/WizardSuccess';
import { WizardLayout } from '@/src/components/wizard/WizardLayout';
import { StepIdentity } from '@/src/components/wizard/steps/StepIdentity';
import { StepDetails } from '@/src/components/wizard/steps/StepDetails';
import { StepSchedule } from '@/src/components/wizard/steps/StepSchedule';
import { StepReview } from '@/src/components/wizard/steps/StepReview';
import type { PublicAvailabilityMap } from '@/src/components/wizard/availability';
import { useBookingWizard } from '@/src/components/wizard/useBookingWizard';
import { ManageBookingModal } from '@/src/components/wizard/ManageBookingModal';
import type { PublicBookingPermissions, PublicManagedBooking } from '@/src/hooks/rans/usePublicBookingActions';

interface BookingWizardProps {
  config: SystemConfig;
  existingBookings: Booking[];
  publicAvailability?: PublicAvailabilityMap;
  onSubmitBooking: (data: NewBookingInput) => Promise<SubmitBookingResult>;
  onOpenGuidelines: () => void;
  onLookupPublicBooking?: (bookingId: string, confirmationCode: string) => Promise<{ ok: boolean; booking?: PublicManagedBooking; permissions?: PublicBookingPermissions; error?: string }>;
  onPublicCancelBooking?: (bookingId: string, confirmationCode: string, reason?: string) => Promise<{ ok: boolean; booking?: PublicManagedBooking; error?: string; message?: string }>;
  onPublicRescheduleBooking?: (bookingId: string, confirmationCode: string, visitDate: string, timeSlotStart: string) => Promise<{ ok: boolean; booking?: PublicManagedBooking; error?: string; message?: string }>;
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
  onOpenGuidelines,
  onLookupPublicBooking,
  onPublicCancelBooking,
  onPublicRescheduleBooking
}) => {
  const wizard = useBookingWizard({
    config,
    existingBookings,
    publicAvailability,
    onSubmitBooking
  });
  const [manageOpen, setManageOpen] = useState(false);

  const canManage =
    !!(onLookupPublicBooking && onPublicCancelBooking && onPublicRescheduleBooking) &&
    config.approvalWorkflow?.publicSelfServiceEnabled === true;

  if (wizard.submittedBooking) {
    return (
      <>
        <WizardSuccess
          booking={wizard.submittedBooking}
          config={config}
          onCreateNew={wizard.handleCreateNew}
          onManageBooking={canManage ? () => setManageOpen(true) : undefined}
        />
        {manageOpen && canManage && (
          <ManageBookingModal
            config={config}
            existingBookings={existingBookings}
            onClose={() => setManageOpen(false)}
            onLookup={onLookupPublicBooking!}
            onCancel={onPublicCancelBooking!}
            onReschedule={onPublicRescheduleBooking!}
            onCreateNew={() => { setManageOpen(false); wizard.handleCreateNew(); }}
          />
        )}
      </>
    );
  }

  return (
    <>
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
      onManageBooking={canManage ? () => setManageOpen(true) : undefined}
    >
      <input
        type="text"
        name="website"
        value={wizard.honeypot}
        onChange={(event) => wizard.setHoneypot(event.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />
      {wizard.currentStep === 1 && (
        <StepIdentity
          visitorName={wizard.visitorName}
          email={wizard.email}
          whatsapp={wizard.whatsapp}
          organization={wizard.organization}
          errors={wizard.errors}
          validatingFields={wizard.validatingFields}
          organizationRequired={wizard.organizationRequired}
          organizationHidden={wizard.organizationHidden}
          onVisitorNameChange={wizard.setVisitorName}
          onEmailChange={wizard.setEmail}
          onWhatsappChange={wizard.setWhatsapp}
          onOrganizationChange={wizard.setOrganization}
          onFieldBlur={wizard.validateField}
          onFieldType={wizard.validateFieldOnType}
        />
      )}

      {wizard.currentStep === 2 && (
        <StepSchedule
          config={config}
          existingBookings={existingBookings}
          publicAvailability={publicAvailability}
          selectedDate={wizard.selectedDate}
          selectedSlot={wizard.selectedSlot}
          errors={wizard.errors}
          availableSlots={wizard.availableSlots}
          dateCapacity={wizard.dateCapacity}
          nextDays={wizard.nextDays}
          selectedEventDay={wizard.selectedEventDay}
          onSelectDate={(dateStr) => {
            wizard.setSelectedDate(dateStr);
            wizard.setSelectedSlot(null);
          }}
          onSelectSlot={wizard.setSelectedSlot}
          onFieldBlur={wizard.validateField}
        />
      )}

      {wizard.currentStep === 3 && (
        <StepDetails
          purpose={wizard.purpose}
          visitorCount={wizard.visitorCount}
          donationNotes={wizard.donationNotes}
          config={config}
          errors={wizard.errors}
          validatingFields={wizard.validatingFields}
          minVisitors={wizard.effectiveVisitorMin}
          maxVisitors={wizard.effectiveVisitorMax}
          donationNotesRequired={wizard.donationNotesRequired}
          donationNotesHidden={wizard.donationNotesHidden}
          purposeInstructions={wizard.selectedPurpose?.extraInstructions}
          selectedEventDay={wizard.selectedEventDay}
          isPurposeLocked={wizard.isPurposeLocked}
          consentChecked={wizard.consentChecked}
          onPurposeChange={wizard.setPurpose}
          onVisitorCountChange={wizard.setVisitorCount}
          onDonationNotesChange={wizard.setDonationNotes}
          onOpenGuidelines={onOpenGuidelines}
          onConsentChange={wizard.setConsentChecked}
          onFieldBlur={wizard.validateField}
          onFieldType={wizard.validateFieldOnType}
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
      {manageOpen && canManage && (
        <ManageBookingModal
          config={config}
          existingBookings={existingBookings}
          onClose={() => setManageOpen(false)}
          onLookup={onLookupPublicBooking!}
          onCancel={onPublicCancelBooking!}
          onReschedule={onPublicRescheduleBooking!}
          onCreateNew={() => { setManageOpen(false); wizard.handleCreateNew(); }}
        />
      )}
    </>
  );
};
