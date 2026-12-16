import React from 'react';
import { Plus } from 'lucide-react';
import { Skeleton } from '@/src/components/ui/skeleton';
import { useI18n } from '@/src/i18n/LanguageContext';

interface AdminFabProps {
  ready: boolean;
  onClick: () => void;
  disabled?: boolean;
}

/**
 * Floating manual-booking action for the whole dashboard. Shows a skeleton
 * while admin data is still loading. When disabled (e.g. viewer role), it
 * stays visible but muted and non-interactive.
 */
export const AdminFab: React.FC<AdminFabProps> = ({ ready, onClick, disabled = false }) => {
  const { t } = useI18n();
  if (!ready) {
    return (
      <Skeleton
        className="fixed right-4 z-30 hidden h-14 w-14 rounded-full sm:right-6 md:bottom-safe-fab md:block"
        aria-label={String(t('admin.a11y.fabLoading'))}
      />
    );
  }

  return (
    <button
      type="button"
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      aria-label={String(t(disabled ? 'admin.a11y.fabDisabled' : 'admin.a11y.fabCreate'))}
      aria-keyshortcuts={disabled ? undefined : 'N'}
      title={String(t(disabled ? 'admin.a11y.fabNoPermission' : 'admin.a11y.fabCreateShortcut'))}
      className={`fixed right-4 z-30 hidden h-14 w-14 items-center justify-center rounded-full ring-1 sm:right-6 md:bottom-safe-fab md:flex motion-reduce:transition-none ${
        disabled
          ? 'cursor-not-allowed bg-slate-200 text-slate-400 shadow-none ring-slate-300/60'
          : 'bg-brand-primary text-white shadow-fab ring-white/20 transition-[transform,background-color,box-shadow] duration-150 hover:bg-brand-dark hover:shadow-fab-hover active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary'
      }`}
    >
      <Plus className="h-6 w-6" aria-hidden="true" />
    </button>
  );
};
