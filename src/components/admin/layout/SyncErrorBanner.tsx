import React from 'react';
import { AlertCircle } from 'lucide-react';

interface SyncErrorBannerProps {
  message: string;
  onClose: () => void;
}

export const SyncErrorBanner: React.FC<SyncErrorBannerProps> = ({ message, onClose }) => {
  return (
    <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start justify-between gap-3">
      <div className="flex items-start gap-2">
        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <span>{message}</span>
      </div>
      <button
        onClick={onClose}
        className="text-amber-700 hover:text-amber-900 font-semibold shrink-0"
      >
        Tutup
      </button>
    </div>
  );
};
