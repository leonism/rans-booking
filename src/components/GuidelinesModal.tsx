import React from 'react';
import { AlertCircle, HeartHandshake, PackageCheck, Sparkles, X } from 'lucide-react';
import { useAnimatedDialog } from '@/src/hooks/useAnimatedDialog';
import { useI18n } from '@/src/i18n/LanguageContext';
import { Typeset } from '@/src/components/ui/Typeset';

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
      className={`fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-start justify-center p-3 sm:items-center sm:p-4 ${closing ? 'animate-fade-out' : 'animate-fade'}`}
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
        className={`my-auto flex max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl outline-none sm:max-h-[calc(100dvh-2rem)] ${closing ? 'animate-pop-out' : 'animate-pop'}`}
      >
        <div className="relative shrink-0 border-b border-slate-100 px-4 py-4 sm:px-6">
          <button
            onClick={requestClose}
            aria-label={t('guidelines.closeAria')}
            className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 sm:right-4 sm:top-4"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-3 pr-12">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand-dark">
              <HeartHandshake className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 id="guidelines-modal-title" className="text-lg font-bold text-slate-900">{t('guidelines.title')}</h3>
              <p className="text-xs text-slate-500">{t('guidelines.subtitle')}</p>
            </div>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6">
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
        </div>

        <div className="shrink-0 border-t border-slate-100 px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex justify-end">
            <button
              onClick={requestClose}
              className="inline-flex min-h-[var(--size-tap-target)] items-center justify-center rounded-lg bg-brand-primary px-5 py-2 text-xs font-semibold text-white transition-[color,background-color,transform] duration-150 hover:bg-brand-dark active:scale-[var(--scale-press)]"
            >
              {t('guidelines.understand')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
