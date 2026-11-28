import React from 'react';
import { AlertCircle, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { useI18n } from '@/src/i18n/LanguageContext';
import { WizardStepper } from '@/src/components/wizard/WizardStepper';

interface WizardLayoutProps {
  currentStep: number;
  stepDirection: 'forward' | 'backward';
  submitError: string;
  isSubmitting: boolean;
  heroTitle?: string;
  heroSubtitle?: string;
  onStepClick: (step: number) => void;
  onBack: () => void;
  onNext: () => void;
  onSubmit: () => void;
  onManageBooking?: () => void;
  children: React.ReactNode;
}

/**
 * Chrome around the wizard steps: hero heading, stepper, card, error banner and
 * the Back/Continue/Submit footer. Step bodies are supplied as children.
 */
export const WizardLayout: React.FC<WizardLayoutProps> = ({
  currentStep,
  stepDirection,
  submitError,
  isSubmitting,
  heroTitle,
  heroSubtitle,
  onStepClick,
  onBack,
  onNext,
  onSubmit,
  onManageBooking,
  children
}) => {
  const { t } = useI18n();

  return (
    <div className="max-w-3xl mx-auto py-6 px-4 sm:px-6">
      <div className="text-center mb-6 sm:mb-8">
        <h1 className="font-jakarta font-bold text-[var(--size-hero-mobile)] leading-tight sm:text-4xl md:text-5xl text-slate-900 tracking-tight mb-2 sm:mb-3">
          {heroTitle?.trim() || t('wizard.heroTitle')}
        </h1>
        <p className="text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
          {heroSubtitle?.trim() || t('wizard.heroSubtitle')}
        </p>
        {onManageBooking && (
          <button
            type="button"
            onClick={onManageBooking}
            className="mt-4 inline-flex items-center justify-center rounded-full bg-brand-primary px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
          >
            {t('wizard.manageBookingLink')}
          </button>
        )}
      </div>

      <WizardStepper currentStep={currentStep} onStepClick={onStepClick} />

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
        {/* Keyed by step so the entrance replays, and direction-aware so Back doesn't look like Next. */}
        <div
          key={currentStep}
          className={
            stepDirection === 'backward' ? 'animate-enter-backward' : 'animate-enter-forward'
          }
        >
          {children}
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
              onClick={onBack}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors inline-flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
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
              onClick={onNext}
              className="px-6 py-2.5 text-xs font-semibold text-white bg-brand-primary hover:bg-brand-dark rounded-xl transition-[color,background-color,transform] duration-150 active:scale-[var(--scale-press)] inline-flex items-center gap-1.5 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
            >
              {t('wizard.continue')}
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onSubmit}
              disabled={isSubmitting}
              className="px-6 py-2.5 text-xs font-bold text-white bg-brand-primary hover:bg-brand-dark rounded-xl transition-[color,background-color,transform] duration-150 active:scale-[var(--scale-press)] inline-flex items-center gap-2 shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary disabled:opacity-50 disabled:active:scale-100"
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
