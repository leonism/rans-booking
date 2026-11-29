import React from 'react';
import { Building, Info, Loader2, Mail, Phone, User } from 'lucide-react';
import { useI18n } from '@/src/i18n/LanguageContext';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';

interface StepIdentityProps {
  visitorName: string;
  email: string;
  whatsapp: string;
  organization: string;
  errors: Record<string, string>;
  validatingFields?: Record<string, boolean>;
  organizationRequired?: boolean;
  organizationHidden?: boolean;
  onVisitorNameChange: (v: string) => void;
  onEmailChange: (v: string) => void;
  onWhatsappChange: (v: string) => void;
  onOrganizationChange: (v: string) => void;
  onFieldBlur?: (field: string) => void;
  onFieldType?: (field: string) => void;
}

const LabelHint: React.FC<{ label: React.ReactNode; hint: string; infoLabel: string }> = ({ label, hint, infoLabel }) => (
  <span className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-800">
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

export const StepIdentity: React.FC<StepIdentityProps> = ({
  visitorName,
  email,
  whatsapp,
  organization,
  errors,
  validatingFields,
  organizationRequired = false,
  organizationHidden = false,
  onVisitorNameChange,
  onEmailChange,
  onWhatsappChange,
  onOrganizationChange,
  onFieldBlur,
  onFieldType
}) => {
  const { t } = useI18n();

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-slate-900 mb-0.1">{t('wizard.step1Title')}</h2>
        <p className="text-xs text-slate-500">{t('wizard.step1Desc')}</p>
      </div>

      <div className="space-y-4">
        <div>
          <LabelHint
            label={<>{t('wizard.fullName')} <span className="text-brand-primary">*</span></>}
            hint={t('wizard.hintFullName')}
            infoLabel={t('common.info')}
          />
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <User className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={visitorName}
              onChange={(e) => {
                onVisitorNameChange(e.target.value);
                onFieldType?.('visitorName');
              }}
              onBlur={() => onFieldBlur?.('visitorName')}
              placeholder={t('wizard.fullNamePlaceholder')}
              aria-invalid={!!errors.visitorName}
              aria-describedby={errors.visitorName ? 'visitorName-error' : undefined}
              className={`w-full pl-9 pr-9 py-2 text-sm bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-colors ${
                errors.visitorName ? 'border-red-500' : 'border-slate-200'
              }`}
            />
            {validatingFields?.visitorName && (
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-brand-primary" role="status" aria-live="polite">
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span className="sr-only">Memvalidasi...</span>
              </div>
            )}
          </div>
          {errors.visitorName && <p id="visitorName-error" className="text-xs text-red-500 mt-1">{errors.visitorName}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <LabelHint
              label={<>{t('wizard.email')} <span className="text-brand-primary">*</span></>}
              hint={t('wizard.hintEmail')}
              infoLabel={t('common.info')}
            />
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  onEmailChange(e.target.value);
                  onFieldType?.('email');
                }}
                onBlur={() => onFieldBlur?.('email')}
                placeholder={t('wizard.emailPlaceholder')}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? 'email-error' : undefined}
                className={`w-full pl-9 pr-9 py-2 text-sm bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-colors ${
                  errors.email ? 'border-red-500' : 'border-slate-200'
                }`}
              />
              {validatingFields?.email && (
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-brand-primary" role="status" aria-live="polite">
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span className="sr-only">Memvalidasi...</span>
              </div>
              )}
            </div>
            {errors.email && <p id="email-error" className="text-xs text-red-500 mt-1">{errors.email}</p>}
          </div>

          <div>
            <LabelHint
              label={<>{t('wizard.whatsappNumber')} <span className="text-brand-primary">*</span></>}
              hint={t('wizard.hintWhatsapp')}
              infoLabel={t('common.info')}
            />
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Phone className="w-4 h-4" />
              </div>
              <input
                type="tel"
                value={whatsapp}
                onChange={(e) => {
                  onWhatsappChange(e.target.value);
                  onFieldType?.('whatsapp');
                }}
                onBlur={() => onFieldBlur?.('whatsapp')}
                placeholder={t('wizard.whatsappPlaceholder')}
                aria-invalid={!!errors.whatsapp}
                aria-describedby={errors.whatsapp ? 'whatsapp-error' : undefined}
                className={`w-full pl-9 pr-9 py-2 text-sm bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-colors ${
                  errors.whatsapp ? 'border-red-500' : 'border-slate-200'
                }`}
              />
              {validatingFields?.whatsapp && (
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-brand-primary" role="status" aria-live="polite">
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span className="sr-only">Memvalidasi...</span>
              </div>
              )}
            </div>
            {errors.whatsapp && <p id="whatsapp-error" className="text-xs text-red-500 mt-1">{errors.whatsapp}</p>}
          </div>
        </div>

        {!organizationHidden && (
          <div>
            <LabelHint
              label={
                <>
                  {t('wizard.organization')}{' '}
                  {organizationRequired ? (
                    <span className="text-brand-primary">*</span>
                  ) : (
                    <span className="text-slate-500 font-normal">{t('wizard.optional')}</span>
                  )}
                </>
              }
              hint={t('wizard.hintOrganization')}
              infoLabel={t('common.info')}
            />
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Building className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={organization}
                onChange={(e) => {
                  onOrganizationChange(e.target.value);
                  onFieldType?.('organization');
                }}
                onBlur={() => onFieldBlur?.('organization')}
                placeholder={t('wizard.organizationPlaceholder')}
                aria-invalid={!!errors.organization}
                aria-describedby={errors.organization ? 'organization-error' : undefined}
                className={`w-full pl-9 pr-9 py-2 text-sm bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-colors ${
                  errors.organization ? 'border-red-500' : 'border-slate-200'
                }`}
              />
              {validatingFields?.organization && (
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-brand-primary" role="status" aria-live="polite">
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span className="sr-only">Memvalidasi...</span>
              </div>
              )}
            </div>
            {errors.organization && <p id="organization-error" className="text-xs text-red-500 mt-1">{errors.organization}</p>}
          </div>
        )}
      </div>
    </div>
  );
};
