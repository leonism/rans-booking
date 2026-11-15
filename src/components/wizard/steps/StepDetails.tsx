import React from 'react';
import { AlertCircle, Check, Gift, Heart, Sparkles, Users } from 'lucide-react';
import type { BookingPurpose, SystemConfig } from '../../../types/booking';
import { useI18n } from '../../../i18n/LanguageContext';

interface StepDetailsProps {
  purpose: BookingPurpose;
  visitorCount: number;
  donationNotes: string;
  config: SystemConfig;
  errors: Record<string, string>;
  onPurposeChange: (p: BookingPurpose) => void;
  onVisitorCountChange: (n: number) => void;
  onDonationNotesChange: (v: string) => void;
  onOpenGuidelines: () => void;
}

export const StepDetails: React.FC<StepDetailsProps> = ({
  purpose,
  visitorCount,
  donationNotes,
  config,
  errors,
  onPurposeChange,
  onVisitorCountChange,
  onDonationNotesChange,
  onOpenGuidelines
}) => {
  const { t } = useI18n();

  const purposeOptions = [
    { id: 'silaturahmi', title: t('wizard.purposeSilaturahmiTitle'), desc: t('wizard.purposeSilaturahmiDesc'), icon: Heart },
    { id: 'donation', title: t('wizard.purposeDonationTitle'), desc: t('wizard.purposeDonationDesc'), icon: Gift },
    { id: 'celebration', title: t('wizard.purposeCelebrationTitle'), desc: t('wizard.purposeCelebrationDesc'), icon: Sparkles },
    { id: 'volunteering', title: t('wizard.purposeVolunteeringTitle'), desc: t('wizard.purposeVolunteeringDesc'), icon: Users }
  ] as const;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-slate-900 mb-1">{t('wizard.step2Title')}</h2>
        <p className="text-xs text-slate-500">{t('wizard.step2Desc')}</p>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-800 mb-2">
          {t('wizard.purposeLabel')} <span className="text-brand-primary">*</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {purposeOptions.map((item) => {
            const Icon = item.icon;
            const isSelected = purpose === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onPurposeChange(item.id as BookingPurpose)}
                className={`p-3.5 text-left rounded-2xl border transition-all cursor-pointer relative ${
                  isSelected
                    ? 'border-brand-primary bg-rose-50/60 ring-2 ring-brand-primary/20 shadow-xs scale-[var(--scale-lift)]'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/60 bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                        isSelected ? 'bg-brand-primary text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span className="font-bold text-xs text-slate-900 block leading-tight">{item.title}</span>
                  </div>
                  {isSelected && (
                    <div className="w-4 h-4 rounded-full bg-brand-primary text-white flex items-center justify-center shrink-0 mt-0.5">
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
          {t('wizard.visitorCountLabel')} <span className="text-brand-primary">*</span>
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 p-1 shadow-2xs">
            <button
              type="button"
              onClick={() => onVisitorCountChange(Math.max(1, visitorCount - 1))}
              className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-700 flex items-center justify-center font-bold text-sm hover:bg-slate-100 transition-colors cursor-pointer active:scale-95"
            >
              -
            </button>
            <span className="w-12 text-center text-sm font-bold text-slate-900 font-mono">{visitorCount}</span>
            <button
              type="button"
              onClick={() => onVisitorCountChange(Math.min(config.maxVisitorsPerSlot, visitorCount + 1))}
              className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-700 flex items-center justify-center font-bold text-sm hover:bg-slate-100 transition-colors cursor-pointer active:scale-95"
            >
              +
            </button>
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
            className="text-xs text-brand-dark hover:underline inline-flex items-center gap-1"
          >
            <Gift className="w-3 h-3" />
            {t('wizard.viewNeeds')}
          </button>
        </div>
        <textarea
          value={donationNotes}
          onChange={(e) => onDonationNotesChange(e.target.value)}
          rows={3}
          placeholder={t('wizard.donationNotesPlaceholder')}
          className="w-full p-3 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-colors"
        />
      </div>
    </div>
  );
};
