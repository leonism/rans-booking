import React from 'react';
import { AlertCircle, Check, Gift, Heart, Info, Loader2, Sparkles, Tag, Users } from 'lucide-react';
import type { BookingPurpose, SpecialEventDay, SystemConfig } from '@/src/types/booking';
import { DEFAULT_VISIT_PURPOSES, normalizeVisitPurposes } from '@/src/data/mockDatabase';
import { useI18n } from '@/src/i18n/LanguageContext';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';

const PURPOSE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  silaturahmi: Heart,
  donation: Gift,
  celebration: Sparkles,
  volunteering: Users,
  other: Tag
};

const PURPOSE_I18N_KEYS: Record<string, { title: string; description: string }> = {
  silaturahmi: { title: 'wizard.purposeSilaturahmiTitle', description: 'wizard.purposeSilaturahmiDesc' },
  donation: { title: 'wizard.purposeDonationTitle', description: 'wizard.purposeDonationDesc' },
  celebration: { title: 'wizard.purposeCelebrationTitle', description: 'wizard.purposeCelebrationDesc' },
  volunteering: { title: 'wizard.purposeVolunteeringTitle', description: 'wizard.purposeVolunteeringDesc' },
  other: { title: 'wizard.purposeOtherTitle', description: 'wizard.purposeOtherDesc' }
};

interface StepDetailsProps {
  purpose: BookingPurpose;
  visitorCount: number;
  donationNotes: string;
  config: SystemConfig;
  errors: Record<string, string>;
  validatingFields?: Record<string, boolean>;
  minVisitors?: number;
  maxVisitors?: number;
  donationNotesRequired?: boolean;
  donationNotesHidden?: boolean;
  purposeInstructions?: string;
  selectedEventDay?: SpecialEventDay | null;
  isPurposeLocked?: boolean;
  consentChecked: boolean;
  onPurposeChange: (p: BookingPurpose) => void;
  onVisitorCountChange: (n: number) => void;
  onDonationNotesChange: (v: string) => void;
  onOpenGuidelines: () => void;
  onConsentChange: (checked: boolean) => void;
  onFieldBlur?: (field: string) => void;
  onFieldType?: (field: string) => void;
}

const LabelHint: React.FC<{ label: React.ReactNode; hint: string; infoLabel: string }> = ({ label, hint, infoLabel }) => (
  <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-800">
    <span>{label}</span>
    <Tooltip placement="top">
      <TooltipTrigger>
        <button
          type="button"
          className="inline-flex h-4 w-4 items-center justify-center rounded-full text-slate-400 transition-colors hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
          aria-label={infoLabel}
        >
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent showArrow className="max-w-[var(--size-tooltip-max)] text-left font-normal">
        {hint}
      </TooltipContent>
    </Tooltip>
  </span>
);

export const StepDetails: React.FC<StepDetailsProps> = ({
  purpose,
  visitorCount,
  donationNotes,
  config,
  errors,
  validatingFields,
  minVisitors = 1,
  maxVisitors,
  donationNotesRequired = false,
  donationNotesHidden = false,
  purposeInstructions,
  selectedEventDay,
  isPurposeLocked = false,
  consentChecked,
  onPurposeChange,
  onVisitorCountChange,
  onDonationNotesChange,
  onOpenGuidelines,
  onConsentChange,
  onFieldBlur,
  onFieldType
}) => {
  const { t } = useI18n();
  const effectiveMax = Math.max(minVisitors, Math.min(config.maxVisitorsPerSlot, maxVisitors ?? config.maxVisitorsPerSlot));

  const purposeOptions = normalizeVisitPurposes(config.visitPurposes)
    .filter((item) => item.isPublished !== false || (isPurposeLocked && item.id === selectedEventDay?.purposeId))
    .map((item) => {
    const defaultMatch = DEFAULT_VISIT_PURPOSES.find((p) => p.id === item.id);
    const isDefaultUnchanged =
      !!defaultMatch &&
      item.label === defaultMatch.label &&
      (item.description || '') === (defaultMatch.description || '');
    const i18nKeys = PURPOSE_I18N_KEYS[item.id];

    let title = item.label;
    let desc = item.description || '';

    if (isDefaultUnchanged && i18nKeys) {
      const translatedTitle = t(i18nKeys.title);
      const translatedDesc = t(i18nKeys.description);
      if (typeof translatedTitle === 'string' && translatedTitle !== i18nKeys.title) title = translatedTitle;
      if (typeof translatedDesc === 'string' && translatedDesc !== i18nKeys.description) desc = translatedDesc;
    } else if (isDefaultUnchanged) {
      const translated = t(`wizard.purpose_${item.id}`);
      if (typeof translated === 'string' && translated !== `wizard.purpose_${item.id}`) title = translated;
    }

    return {
      id: item.id,
      title,
      desc,
      icon: PURPOSE_ICONS[item.id] || Tag
    };
  });

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-slate-900 mb-1">{t('wizard.step3Title')}</h2>
        <p className="text-xs text-slate-500">{t('wizard.step3Desc')}</p>
      </div>

      {selectedEventDay && (
        <div className={`rounded-xl border px-4 py-3 text-sm ${isPurposeLocked ? 'border-amber-200 bg-amber-50 text-amber-900' : 'border-emerald-200 bg-emerald-50/70 text-emerald-900'}`}>
          <p className="font-semibold">
            {isPurposeLocked ? `Tujuan dikunci untuk acara: ${selectedEventDay.title}` : `Hari acara khusus: ${selectedEventDay.title}`}
          </p>
          <p className={`mt-0.5 text-xs ${isPurposeLocked ? 'text-amber-800' : 'text-emerald-800'}`}>
            {selectedEventDay.coverage === 'time_window' && selectedEventDay.startTime && selectedEventDay.endTime
              ? `Periode ${selectedEventDay.startTime}–${selectedEventDay.endTime} dikhususkan untuk tujuan acara. Di luar periode tersebut, Anda tetap dapat memilih tujuan kunjungan biasa.`
              : 'Tanggal yang dipilih adalah hari acara khusus. Anda tetap dapat mengisi jumlah pengunjung dan catatan.'}
          </p>
        </div>
      )}

      <div>
        <LabelHint
          label={<>{t('wizard.purposeLabel')} <span className="text-brand-primary">*</span></>}
          hint={t('wizard.hintPurpose')}
          infoLabel={t('common.info')}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {purposeOptions.map((item) => {
            const Icon = item.icon;
            const isSelected = purpose === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onPurposeChange(item.id)}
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

      {purposeInstructions ? (
        <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3 text-xs text-blue-900">
          <p className="font-semibold mb-0.5">Catatan tujuan kunjungan</p>
          <p className="leading-relaxed whitespace-pre-wrap">{purposeInstructions}</p>
        </div>
      ) : null}

      <div>
        <LabelHint
          label={<>{t('wizard.visitorCountLabel')} <span className="text-brand-primary">*</span></>}
          hint={`Pilih jumlah pengunjung sesuai tujuan (${minVisitors}-${effectiveMax} orang, batas sistem ${config.maxVisitorsPerSlot}/slot).`}
          infoLabel={t('common.info')}
        />
        <div className="flex flex-wrap items-center gap-3">
          <div
            className="flex items-center border border-slate-200 rounded-xl bg-slate-50 p-1 shadow-2xs"
            role="group"
            aria-label={t('wizard.visitorCountLabel')}
            aria-describedby={errors.visitorCount ? 'visitorCount-error' : undefined}
          >
            <button
              type="button"
              onClick={() => onVisitorCountChange(Math.max(minVisitors, visitorCount - 1))}
              className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-700 flex items-center justify-center font-bold text-sm hover:bg-slate-100 transition-colors cursor-pointer active:scale-95"
              aria-label="Kurangi jumlah pengunjung"
            >
              -
            </button>
            <span className="w-12 text-center text-sm font-bold text-slate-900 font-mono">{visitorCount}</span>
            <button
              type="button"
              onClick={() => onVisitorCountChange(Math.min(effectiveMax, visitorCount + 1))}
              className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-700 flex items-center justify-center font-bold text-sm hover:bg-slate-100 transition-colors cursor-pointer active:scale-95"
              aria-label="Tambah jumlah pengunjung"
            >
              +
            </button>
          </div>

          <span className="text-xs text-slate-500">
            {minVisitors === effectiveMax
              ? `Jumlah wajib ${effectiveMax} orang untuk tujuan ini`
              : `Batas tujuan: ${minVisitors}-${effectiveMax} orang`}
          </span>
        </div>
        {errors.visitorCount && <p id="visitorCount-error" className="text-xs text-red-500 mt-1">{errors.visitorCount}</p>}
        {visitorCount >= 6 && (
          <p className="text-xs text-amber-700 mt-1.5 flex items-center gap-1.5 bg-amber-50 p-2 rounded-lg border border-amber-200">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            {t('wizard.largeGroupNote')}
          </p>
        )}
      </div>

      {!donationNotesHidden && (
        <div>
          <div className="flex items-center justify-between mb-1 gap-2">
            <LabelHint
              label={
                <>
                  {t('wizard.donationNotesLabel')}{' '}
                  {donationNotesRequired ? <span className="text-brand-primary">*</span> : null}
                </>
              }
              hint={t('wizard.hintDonationNotes')}
              infoLabel={t('common.info')}
            />
            <button
              type="button"
              onClick={onOpenGuidelines}
              className="text-xs text-brand-dark hover:underline inline-flex items-center gap-1 shrink-0"
            >
              <Gift className="w-3 h-3" />
              {t('wizard.viewNeeds')}
            </button>
          </div>
          <div className="relative">
            <textarea
              value={donationNotes}
              onChange={(e) => {
                onDonationNotesChange(e.target.value);
                onFieldType?.('donationNotes');
              }}
              onBlur={() => onFieldBlur?.('donationNotes')}
              rows={3}
              placeholder={t('wizard.donationNotesPlaceholder')}
              aria-invalid={!!errors.donationNotes}
              aria-describedby={errors.donationNotes ? 'donationNotes-error' : undefined}
              className={`w-full p-3 pr-10 text-sm bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-colors ${
                errors.donationNotes ? 'border-red-500' : 'border-slate-200'
              }`}
            />
            {validatingFields?.donationNotes && (
              <div className="absolute top-3 right-3 pointer-events-none text-brand-primary" role="status" aria-live="polite">
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span className="sr-only">Memvalidasi...</span>
              </div>
            )}
          </div>
          {errors.donationNotes && <p id="donationNotes-error" className="text-xs text-red-500 mt-1">{errors.donationNotes}</p>}
        </div>
      )}
      <div className="pt-2">
        <span className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-800">
          <span>{t('wizard.consentLabel')} <span className="text-red-500">*</span></span>
          <Tooltip placement="top">
            <TooltipTrigger>
              <button
                type="button"
                className="inline-flex h-4 w-4 items-center justify-center rounded-full text-slate-400 transition-colors hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
                aria-label={`${t('common.info')}: ${t('wizard.consentLabel')}`}
              >
                <Info className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </TooltipTrigger>
            <TooltipContent showArrow className="max-w-[var(--size-tooltip-max)] text-left font-normal">
              {t('wizard.hintConsent')}
            </TooltipContent>
          </Tooltip>
        </span>
        <label className="flex items-start gap-3 p-3 bg-rose-50/50 border border-rose-100 rounded-xl cursor-pointer">
          <input
            type="checkbox"
            checked={consentChecked}
            onChange={(e) => onConsentChange(e.target.checked)}
            onBlur={() => onFieldBlur?.('consentChecked')}
            aria-invalid={!!errors.consentChecked}
            aria-describedby={errors.consentChecked ? 'consentChecked-error' : undefined}
            className="mt-0.5 w-4 h-4 rounded text-brand-primary focus:ring-brand-primary border-slate-300"
          />
          <div className="text-xs text-slate-700 leading-relaxed">
            <span className="font-semibold block text-slate-900 mb-0.5">{t('wizard.consentTitle')}</span>
            {t('wizard.consentText')}
          </div>
        </label>
        {errors.consentChecked && <p id="consentChecked-error" className="text-xs text-red-500 mt-1">{errors.consentChecked}</p>}
      </div>
    </div>
  );
};