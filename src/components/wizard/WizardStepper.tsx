import React from 'react';
import { Check } from 'lucide-react';
import { useI18n } from '@/src/i18n/LanguageContext';

interface WizardStepperProps {
  currentStep: number;
  onStepClick: (step: number) => void;
}

export const WizardStepper: React.FC<WizardStepperProps> = ({ currentStep, onStepClick }) => {
  const { t } = useI18n();
  const stepLabels = [t('wizard.step1'), t('wizard.step2'), t('wizard.step3'), t('wizard.step4')];

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between relative">
        <div className="absolute top-[var(--size-stepper-track-offset)] left-[var(--size-stepper-track-offset)] right-[var(--size-stepper-track-offset)] h-0.5 bg-slate-200 -translate-y-1/2 z-0" />
        <div
          className="absolute top-[var(--size-stepper-track-offset)] left-[var(--size-stepper-track-offset)] h-0.5 bg-brand-primary -translate-y-1/2 z-0 transition-all duration-300"
          style={{ width: `calc((100% - var(--size-stepper-track-span)) * ${(currentStep - 1) / 3})` }}
        />

        {[1, 2, 3, 4].map((step) => {
          const isCompleted = currentStep > step;
          const isCurrent = currentStep === step;
          const label = stepLabels[step - 1];
          return (
            <div key={step} className="relative z-10 flex flex-col items-center">
              <button
                type="button"
                disabled={!isCompleted}
                onClick={() => {
                  if (isCompleted) onStepClick(step);
                }}
                className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-all shadow-2xs ${
                  isCompleted
                    ? 'bg-brand-dark text-white hover:scale-110 active:scale-95 cursor-pointer ring-2 ring-white'
                    : isCurrent
                    ? 'bg-brand-primary text-white ring-4 ring-rose-200 scale-105'
                    : 'bg-white border border-slate-300 text-slate-400 cursor-not-allowed'
                }`}
                title={isCompleted ? t('wizard.backToStep', { step, label }) : label}
              >
                {isCompleted ? <Check className="w-4 h-4" /> : step}
              </button>
              <span
                className={`text-xs font-medium mt-1.5 whitespace-nowrap hidden sm:block ${
                  isCurrent ? 'text-brand-dark font-bold' : isCompleted ? 'text-slate-700' : 'text-slate-500'
                }`}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
