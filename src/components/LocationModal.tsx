import React from 'react';
import { ExternalLink, Mail, MapPin, Navigation, Phone, X } from 'lucide-react';
import { useAnimatedDialog } from '@/src/hooks/useAnimatedDialog';
import { useI18n } from '@/src/i18n/LanguageContext';

interface LocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  address?: string;
  contactPhone?: string;
  contactEmail?: string;
  mapUrl?: string;
  contactHoursText?: string;
}

export const LocationModal: React.FC<LocationModalProps> = ({
  isOpen,
  onClose,
  address,
  contactPhone,
  contactEmail,
  mapUrl,
  contactHoursText
}) => {
  const { t } = useI18n();
  const { dialogRef, mounted, closing, requestClose } = useAnimatedDialog<HTMLDivElement>(isOpen, onClose);

  if (!mounted) return null;

  return (
    <div
      className={`fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 ${closing ? 'animate-fade-out' : 'animate-fade'}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) requestClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="location-modal-title"
        tabIndex={-1}
        className={`bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 relative outline-none ${closing ? 'animate-pop-out' : 'animate-pop'}`}
      >
        <button
          onClick={requestClose}
          aria-label={t('locationModal.closeAria')}
          className="absolute top-4 right-4 p-2 text-slate-500 hover:text-slate-700 rounded-lg transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-brand-light text-brand-dark flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <h3 id="location-modal-title" className="text-lg font-bold text-slate-900">{t('locationModal.title')}</h3>
            <p className="text-xs text-slate-500">{t('locationModal.subtitle')}</p>
          </div>
        </div>

        <div className="space-y-4 text-sm text-slate-700">
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-xs text-slate-900 block">{t('locationModal.addressLabel')}</span>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                  {address?.trim() || t('locationModal.addressValue')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-2 border-t border-slate-200/60">
              <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
              <div>
                <span className="font-semibold text-xs text-slate-900 block">{t('locationModal.whatsappLabel')}</span>
                {contactPhone?.trim() ? (
                  <a
                    href={`https://wa.me/${String(contactPhone).replace(/\D/g, '').replace(/^0/, '62')}`}
                    target="_blank"
                    rel="noreferrer"
                    title={t('locationModal.whatsappLabel')}
                    className="text-xs text-emerald-700 hover:underline font-mono inline-flex items-center gap-1"
                  >
                    {contactPhone} <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <a
                    href="https://wa.me/6281226057151"
                    target="_blank"
                    rel="noreferrer"
                    title={t('locationModal.whatsappLabel')}
                    className="text-xs text-emerald-700 hover:underline font-mono inline-flex items-center gap-1"
                  >
                    0812-2605-7151 <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-2 border-t border-slate-200/60">
              <Mail className="w-4 h-4 text-sky-600 shrink-0" />
              <div>
                <span className="font-semibold text-xs text-slate-900 block">{t('locationModal.emailLabel')}</span>
                <a
                  href={`mailto:${contactEmail?.trim() || 'rans@rumahanaksurga.com'}`}
                  title={t('locationModal.emailLabel')}
                  className="text-xs text-sky-700 hover:underline font-mono"
                >
                  {contactEmail?.trim() || 'rans@rumahanaksurga.com'}
                </a>
              </div>
            </div>
          </div>

          <div className="p-3 bg-rose-50/50 border border-rose-100 rounded-xl text-xs text-slate-600">
            <span className="font-semibold text-brand-dark block mb-1">{t('locationModal.directionsTitle')}</span>
            <p>{contactHoursText?.trim() || t('locationModal.directionsText')}</p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <a
            href={mapUrl?.trim() || "https://maps.google.com/?q=Rumah+Anak+Surga+Semarang+Bangetayu+Wetan"}
            target="_blank"
            rel="noreferrer"
            title={t('locationModal.openMaps')}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors inline-flex items-center gap-1.5 border border-slate-200"
          >
            <Navigation className="w-4 h-4 text-brand-primary" />
            {t('locationModal.openMaps')}
          </a>
          <button
            onClick={requestClose}
            className="px-5 py-2 text-xs font-semibold text-white bg-brand-primary hover:bg-brand-dark rounded-lg transition-[color,background-color,transform] duration-150 active:scale-[var(--scale-press)]"
          >
            {t('common.close')}
          </button>
        </div>
      </div>
    </div>
  );
};
