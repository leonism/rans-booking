import React from 'react';
import { X } from 'lucide-react';
import { ADMIN_SHORTCUTS } from '@/src/components/admin/hooks/useAdminKeyboardShortcuts';
import { useAnimatedDialog } from '@/src/hooks/useAnimatedDialog';
import { useI18n } from '@/src/i18n/LanguageContext';

export const AdminShortcutsDialog: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { t } = useI18n();
  const { dialogRef, mounted, closing, requestClose } = useAnimatedDialog<HTMLDivElement>(
    true,
    onClose,
    { controlled: false }
  );

  if (!mounted) return null;

  return (
    <div
      className={`fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/40 p-4 ${closing ? 'animate-fade-out' : 'animate-fade'}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) requestClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={String(t('admin.a11y.shortcuts'))}
        tabIndex={-1}
        className={`w-full max-w-md rounded-2xl bg-white p-5 shadow-xl ring-1 ring-slate-200/80 outline-none ${closing ? 'animate-pop-out' : 'animate-pop'}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">{String(t('admin.a11y.shortcuts'))}</h2>
            <p className="mt-0.5 text-sm text-slate-500">{String(t('admin.a11y.shortcutsDesc'))}</p>
          </div>
          <button
            type="button"
            onClick={() => requestClose()}
            aria-label={String(t('admin.a11y.closeShortcuts'))}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <ul className="mt-4 space-y-2">
          {ADMIN_SHORTCUTS.map((s) => (
            <li key={s.keys} className="flex items-center justify-between gap-3 text-sm">
              <span className="text-slate-700">{s.description}</span>
              <kbd className="shrink-0 rounded-md bg-slate-100 px-2 py-1 font-mono text-[length:var(--text-11)] text-slate-700 ring-1 ring-slate-200">{s.keys}</kbd>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
