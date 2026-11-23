import React from 'react';
import { RotateCcw, X } from 'lucide-react';

interface UndoToastProps {
  message: string;
  onUndo: () => void | Promise<void>;
  onDismiss: () => void;
  disabled?: boolean;
}

export const UndoToast: React.FC<UndoToastProps> = ({ message, onUndo, onDismiss, disabled = false }) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-24 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-2xl border border-slate-200 bg-white p-3 shadow-lg sm:bottom-6"
    >
      <div className="flex items-center gap-3">
        <p className="min-w-0 flex-1 text-sm text-slate-700">{message}</p>
        <button
          type="button"
          onClick={() => void onUndo()}
          disabled={disabled}
          className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-xl bg-brand-primary px-3 text-xs font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Urungkan
        </button>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Tutup notifikasi urungkan"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};