import React from 'react';
import { AlertCircle, X } from 'lucide-react';
import { useI18n } from '@/src/i18n/LanguageContext';

interface SyncErrorBannerProps {
  message: string;
  onClose: () => void;
}

export const SyncErrorBanner: React.FC<SyncErrorBannerProps> = ({ message, onClose }) => {
  const { t } = useI18n();
  return (
    <div
      role="alert"
      className="mt-3 flex items-start justify-between gap-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200/70"
    >
      <div className="flex min-w-0 items-start gap-2.5">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
        <div className="min-w-0">
          <p className="font-semibold text-amber-900">{String(t('admin.common.attention'))}</p>
          <p className="mt-0.5 break-words leading-snug text-amber-800 sm:text-[length:var(--text-13)]">{message}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label={String(t('admin.a11y.closeError'))}
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-amber-700 transition-colors hover:bg-amber-100 hover:text-amber-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-600"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
};
