import React from 'react';
import { AlertCircle, X } from 'lucide-react';

interface SyncErrorBannerProps {
  message: string;
  onClose: () => void;
}

export const SyncErrorBanner: React.FC<SyncErrorBannerProps> = ({ message, onClose }) => {
  return (
    <div
      role="alert"
      className="mt-4 flex items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"
    >
      <div className="flex min-w-0 items-start gap-2">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
        <div className="min-w-0">
          <p className="font-semibold text-amber-900">Perlu perhatian</p>
          <p className="mt-0.5 break-words leading-relaxed text-amber-800">{message}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup pesan galat"
        className="shrink-0 rounded-md p-1 text-amber-700 transition-colors hover:bg-amber-100 hover:text-amber-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-600"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
};
