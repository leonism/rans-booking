import React from 'react';
import { Calendar as CalendarIcon, User } from 'lucide-react';
import type { BookingPurpose, SystemConfig, TimeSlotOption } from '@/src/types/booking';
import { formatDisplayDate, formatDisplayTimeRange, normalizeTimezone } from '@/src/utils/date';
import { useI18n } from '@/src/i18n/LanguageContext';
import { purposeLabel } from '@/src/components/wizard/wizardUtils';

interface StepReviewProps {
  config: SystemConfig;
  visitorName: string;
  email: string;
  whatsapp: string;
  organization: string;
  selectedDate: string;
  selectedSlot: TimeSlotOption | null;
  visitorCount: number;
  purpose: BookingPurpose;
  donationNotes: string;
  organizationHidden?: boolean;
  donationNotesHidden?: boolean;
  onEditStep: (step: number) => void;
}

export const StepReview: React.FC<StepReviewProps> = ({
  config,
  visitorName,
  email,
  whatsapp,
  organization,
  selectedDate,
  selectedSlot,
  visitorCount,
  purpose,
  donationNotes,
  organizationHidden = false,
  donationNotesHidden = false,
  onEditStep
}) => {
  const { t } = useI18n();

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-slate-900 mb-1">{t('wizard.step4Title')}</h2>
        <p className="text-xs text-slate-500">{t('wizard.step4Desc')}</p>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-brand-primary" />
            <span className="font-semibold text-xs text-slate-900">{t('wizard.visitorData')}</span>
          </div>
          <button type="button" onClick={() => onEditStep(1)} className="text-xs text-brand-dark hover:underline font-medium">
            {t('wizard.edit')}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <span className="text-slate-500 block">{t('wizard.fullName')}:</span>
            <span className="font-semibold text-slate-900">{visitorName}</span>
          </div>
          {!organizationHidden && (
            <div>
              <span className="text-slate-500 block">{t('wizard.organizationLabel')}</span>
              <span className="font-semibold text-slate-900">{organization || '-'}</span>
            </div>
          )}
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
            <CalendarIcon className="w-4 h-4 text-brand-primary" />
            <span className="font-semibold text-xs text-slate-900">{t('wizard.scheduleAgenda')}</span>
          </div>
          <button type="button" onClick={() => onEditStep(2)} className="text-xs text-brand-dark hover:underline font-medium min-h-[44px] px-2 -mr-2 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary">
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
            <span className="font-semibold text-brand-dark font-mono">
              {selectedSlot
                ? `${formatDisplayTimeRange(selectedSlot.start, selectedSlot.end, config.timeFormat)} ${normalizeTimezone(config.timezone)}`
                : ''}
            </span>
          </div>
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 block">{t('wizard.visitorCountLabelShort')}</span>
              <button type="button" onClick={() => onEditStep(3)} className="text-[length:var(--text-11)] text-brand-dark hover:underline font-medium rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary">
                {t('wizard.edit')}
              </button>
            </div>
            <span className="font-semibold text-slate-900">
              {visitorCount} {t('wizard.people')}
            </span>
          </div>
          <div>
            <span className="text-slate-500 block">{t('wizard.purposeLabelShort')}</span>
            <span className="font-semibold text-slate-900 text-[length:var(--text-11)]">{purposeLabel(t, purpose, config.visitPurposes)}</span>
          </div>
        </div>

        {!donationNotesHidden && donationNotes && (
          <div className="pt-2 text-xs">
            <span className="text-slate-500 block mb-0.5">{t('wizard.donationNotesSummary')}</span>
            <p className="text-slate-700 italic bg-white p-2.5 rounded-lg border border-slate-200">"{donationNotes}"</p>
          </div>
        )}
      </div>

      <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900">
        <p>{t('wizard.submitNote')}</p>
      </div>
    </div>
  );
};
