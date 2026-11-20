import React from 'react';
import { AlertCircle, HeartHandshake, PackageCheck, Sparkles, X } from 'lucide-react';
import { useAnimatedDialog } from '../hooks/useAnimatedDialog';
import { useI18n } from '../i18n/LanguageContext';
import { Typeset } from './ui/Typeset';

interface GuidelinesModalProps {
  isOpen: boolean;
  onClose: () => void;
  guidelinesText?: string;
  donationWishlistText?: string;
  visitEtiquetteText?: string;
  faqText?: string;
}

export const GuidelinesModal: React.FC<GuidelinesModalProps> = ({
  isOpen,
  onClose,
  guidelinesText,
  donationWishlistText,
  visitEtiquetteText,
  faqText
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
        aria-labelledby="guidelines-modal-title"
        tabIndex={-1}
        className={`bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl border border-slate-200 relative outline-none ${closing ? 'animate-pop-out' : 'animate-pop'}`}
      >
        <button
          onClick={requestClose}
          aria-label={t('guidelines.closeAria')}
          className="absolute top-4 right-4 p-2 text-slate-500 hover:text-slate-700 rounded-lg transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-brand-light text-brand-dark flex items-center justify-center shrink-0">
            <HeartHandshake className="w-5 h-5" />
          </div>
          <div>
            <h3 id="guidelines-modal-title" className="text-lg font-bold text-slate-900">{t('guidelines.title')}</h3>
            <p className="text-xs text-slate-500">{t('guidelines.subtitle')}</p>
          </div>
        </div>

        <div className="space-y-4 text-sm text-slate-600">
          <div className="p-3.5 bg-rose-50/60 rounded-xl border border-rose-100 text-xs">
            <h4 className="font-semibold text-brand-dark flex items-center gap-2 mb-1.5 text-xs tracking-wider uppercase">
              <AlertCircle className="w-4 h-4" />
              {t('guidelines.protocolTitle')}
            </h4>
            <Typeset preset="compact" className="text-slate-700">
              {guidelinesText?.trim() || visitEtiquetteText?.trim() ? (
                <p className="whitespace-pre-line">{(guidelinesText?.trim() || visitEtiquetteText?.trim() || '')}</p>
              ) : (
                <ul>
                  <li>{t('guidelines.protocol1')}</li>
                  <li>{t('guidelines.protocol2')}</li>
                  <li>{t('guidelines.protocol3')}</li>
                  <li>{t('guidelines.protocol4')}</li>
                </ul>
              )}
            </Typeset>
          </div>

          <div>
            <h4 className="font-semibold flex items-center gap-2 mb-2 text-xs tracking-wider uppercase text-slate-800">
              <PackageCheck className="w-4 h-4 text-emerald-600" />
              {t('guidelines.needsTitle')}
            </h4>
            {donationWishlistText?.trim() ? (
              <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 text-xs">
                <p className="text-slate-700 whitespace-pre-line leading-relaxed">{donationWishlistText}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="p-3 rounded-lg border border-slate-200 bg-slate-50">
                  <span className="font-semibold text-slate-900 block mb-1">{t('guidelines.need1Title')}</span>
                  <p className="text-slate-600">{t('guidelines.need1Desc')}</p>
                </div>
                <div className="p-3 rounded-lg border border-slate-200 bg-slate-50">
                  <span className="font-semibold text-slate-900 block mb-1">{t('guidelines.need2Title')}</span>
                  <p className="text-slate-600">{t('guidelines.need2Desc')}</p>
                </div>
                <div className="p-3 rounded-lg border border-slate-200 bg-slate-50">
                  <span className="font-semibold text-slate-900 block mb-1">{t('guidelines.need3Title')}</span>
                  <p className="text-slate-600">{t('guidelines.need3Desc')}</p>
                </div>
                <div className="p-3 rounded-lg border border-slate-200 bg-slate-50">
                  <span className="font-semibold text-slate-900 block mb-1">{t('guidelines.need4Title')}</span>
                  <p className="text-slate-600">{t('guidelines.need4Desc')}</p>
                </div>
              </div>
            )}
          </div>

          {faqText?.trim() ? (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700">
              <h4 className="font-semibold text-slate-900 mb-1.5 text-xs tracking-wider uppercase">FAQ</h4>
              <p className="whitespace-pre-line leading-relaxed">{faqText}</p>
            </div>
          ) : null}

          <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <Typeset preset="compact">
              <p>{t('guidelines.thanksNote')}</p>
            </Typeset>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={requestClose}
            className="px-5 py-2 text-xs font-semibold text-white bg-brand-primary hover:bg-brand-dark rounded-lg transition-[color,background-color,transform] duration-150 active:scale-[var(--scale-press)]"
          >
            {t('guidelines.understand')}
          </button>
        </div>
      </div>
    </div>
  );
};
