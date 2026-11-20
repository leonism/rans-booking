import React from 'react';
import { HeartHandshake, MapPin, Phone } from 'lucide-react';
import { useI18n } from '../../i18n/LanguageContext';

interface PublicInfoStripProps {
  location: string;
  contactPhone: string;
  whatsappNumber: string;
  onOpenLocation: () => void;
  onOpenGuidelines: () => void;
  mapUrl?: string;
  donationLinkUrl?: string;
  contactHoursText?: string;
}

export const PublicInfoStrip: React.FC<PublicInfoStripProps> = ({
  location,
  contactPhone,
  whatsappNumber,
  onOpenLocation,
  onOpenGuidelines,
  mapUrl,
  donationLinkUrl,
  contactHoursText
}) => {
  const { t } = useI18n();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pb-12 mt-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 bg-white rounded-2xl shadow-sm border border-slate-200 shadow-2xs overflow-hidden">
        {mapUrl ? (
          <a
            href={mapUrl}
            target="_blank"
            rel="noreferrer"
            className="group flex items-start gap-3 p-4 text-left transition-colors hover:bg-slate-50 active:bg-slate-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-primary"
          >
            <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-brand-dark" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-2xs font-semibold uppercase tracking-wider text-slate-500">
                {t('publicInfo.locationLabel')}
              </span>
              <span className="block text-xs text-slate-600 leading-relaxed mt-1">
                {location}
              </span>
              <span className="block text-xs font-semibold text-brand-dark mt-1">Buka peta</span>
            </span>
          </a>
        ) : (
          <button
            type="button"
            onClick={onOpenLocation}
            className="group flex items-start gap-3 p-4 text-left transition-colors hover:bg-slate-50 active:bg-slate-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-primary"
          >
            <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-brand-dark" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-2xs font-semibold uppercase tracking-wider text-slate-500">
                {t('publicInfo.locationLabel')}
              </span>
              <span className="block text-xs text-slate-600 leading-relaxed mt-1">
                {location}
              </span>
            </span>
          </button>
        )}

        {donationLinkUrl ? (
          <a
            href={donationLinkUrl}
            target="_blank"
            rel="noreferrer"
            className="group flex items-start gap-3 p-4 text-left transition-colors hover:bg-slate-50 active:bg-slate-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-primary"
          >
            <HeartHandshake className="w-4 h-4 mt-0.5 shrink-0 text-brand-dark" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-2xs font-semibold uppercase tracking-wider text-slate-500">
                {t('publicInfo.donationLabel')}
              </span>
              <span className="block text-xs text-slate-600 leading-relaxed mt-1">
                {t('publicInfo.donationText')}
              </span>
              <span className="block text-xs font-semibold text-brand-dark mt-1">Lihat info donasi</span>
            </span>
          </a>
        ) : (
          <button
            type="button"
            onClick={onOpenGuidelines}
            className="group flex items-start gap-3 p-4 text-left transition-colors hover:bg-slate-50 active:bg-slate-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-primary"
          >
            <HeartHandshake className="w-4 h-4 mt-0.5 shrink-0 text-brand-dark" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-2xs font-semibold uppercase tracking-wider text-slate-500">
                {t('publicInfo.donationLabel')}
              </span>
              <span className="block text-xs text-slate-600 leading-relaxed mt-1">
                {t('publicInfo.donationText')}
              </span>
            </span>
          </button>
        )}

        <div className="flex items-start gap-3 p-4">
          <Phone className="w-4 h-4 mt-0.5 shrink-0 text-brand-dark" aria-hidden="true" />
          <div className="min-w-0">
            <span className="block text-2xs font-semibold uppercase tracking-wider text-slate-500">
              {t('publicInfo.whatsappLabel')}
            </span>
            {whatsappNumber ? (
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                title={t('common.whatsappAdmin')}
                className="block text-xs font-mono font-semibold text-emerald-700 hover:underline mt-1"
              >
                {contactPhone}
              </a>
            ) : (
              <span className="block text-xs text-slate-500 mt-1">{t('common.notSet')}</span>
            )}
            <span className="block text-xs text-slate-500 leading-relaxed mt-0.5">
              {contactHoursText?.trim() || t('publicInfo.whatsappHint')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
