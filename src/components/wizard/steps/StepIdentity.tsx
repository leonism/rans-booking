import React from 'react';
import { Building, Mail, Phone, User } from 'lucide-react';
import { useI18n } from '../../../i18n/LanguageContext';

interface StepIdentityProps {
  visitorName: string;
  email: string;
  whatsapp: string;
  organization: string;
  errors: Record<string, string>;
  onVisitorNameChange: (v: string) => void;
  onEmailChange: (v: string) => void;
  onWhatsappChange: (v: string) => void;
  onOrganizationChange: (v: string) => void;
}

export const StepIdentity: React.FC<StepIdentityProps> = ({
  visitorName,
  email,
  whatsapp,
  organization,
  errors,
  onVisitorNameChange,
  onEmailChange,
  onWhatsappChange,
  onOrganizationChange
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
          <label className="block text-xs font-semibold text-slate-800 mb-1">
            {t('wizard.fullName')} <span className="text-brand-primary">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <User className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={visitorName}
              onChange={(e) => onVisitorNameChange(e.target.value)}
              placeholder={t('wizard.fullNamePlaceholder')}
              className={`w-full pl-9 pr-3 py-2 text-sm bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-colors ${
                errors.visitorName ? 'border-red-500' : 'border-slate-200'
              }`}
            />
          </div>
          {errors.visitorName && <p className="text-xs text-red-500 mt-1">{errors.visitorName}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              {t('wizard.email')} <span className="text-brand-primary">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => onEmailChange(e.target.value)}
                placeholder={t('wizard.emailPlaceholder')}
                className={`w-full pl-9 pr-3 py-2 text-sm bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-colors ${
                  errors.email ? 'border-red-500' : 'border-slate-200'
                }`}
              />
            </div>
            {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              {t('wizard.whatsappNumber')} <span className="text-brand-primary">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Phone className="w-4 h-4" />
              </div>
              <input
                type="tel"
                value={whatsapp}
                onChange={(e) => onWhatsappChange(e.target.value)}
                placeholder={t('wizard.whatsappPlaceholder')}
                className={`w-full pl-9 pr-3 py-2 text-sm bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-colors ${
                  errors.whatsapp ? 'border-red-500' : 'border-slate-200'
                }`}
              />
            </div>
            {errors.whatsapp && <p className="text-xs text-red-500 mt-1">{errors.whatsapp}</p>}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-800 mb-1">
            {t('wizard.organization')} <span className="text-slate-500 font-normal">{t('wizard.optional')}</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Building className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={organization}
              onChange={(e) => onOrganizationChange(e.target.value)}
              placeholder={t('wizard.organizationPlaceholder')}
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-colors"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
