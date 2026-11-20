import React from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

export interface AdminToastState {
  message: string;
  tone: 'success' | 'error';
}

interface AdminToastProps {
  toast: AdminToastState | null;
}

/**
 * Fixed dashboard toast. Kept mounted so the collapse/expand transition can
 * play, and layered above modals.
 */
export const AdminToast: React.FC<AdminToastProps> = ({ toast }) => (
  <div
    className="pointer-events-none fixed left-1/2 top-4 z-[var(--z-toast)] w-full max-w-xl -translate-x-1/2 px-4 sm:top-5"
    aria-hidden={!toast}
  >
    <div
      className={`grid transition-[grid-template-rows,opacity,transform] duration-200 ease-out motion-reduce:transition-none ${
        toast ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'
      }`}
      style={{ gridTemplateRows: toast ? '1fr' : '0fr' }}
    >
      <div className="overflow-hidden">
        <div
          role={toast ? (toast.tone === 'error' ? 'alert' : 'status') : undefined}
          aria-live={toast?.tone === 'error' ? 'assertive' : 'polite'}
          aria-atomic="true"
          className={`pointer-events-auto flex animate-fade items-start gap-2 rounded-xl p-3 text-sm font-medium shadow-lg ring-1 ${
            toast?.tone === 'error'
              ? 'bg-red-50 text-red-800 ring-red-200/70'
              : 'bg-emerald-50 text-emerald-800 ring-emerald-200/70'
          }`}
        >
          {toast?.tone === 'error' ? (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
          )}
          <span>{toast?.message || '\u00A0'}</span>
        </div>
      </div>
    </div>
  </div>
);
