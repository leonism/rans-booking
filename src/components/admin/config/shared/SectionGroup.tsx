import React from 'react';
import { cn } from '@/src/lib/utils';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface SectionGroupProps {
  /** Uppercase group label, e.g. "Pengaturan Default". Omit when the card title already names the group. */
  label?: string;
  /** One-line helper under the label. */
  helper?: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * Flat field group inside a config section: label + helper text on the card
 * body, separated from the previous group by a hairline. Replaces the nested
 * `rounded-xl bg-white ring-1` panels that made settings read card-in-card.
 */
export const SectionGroup: React.FC<SectionGroupProps> = ({ label, helper, className, children }) => {
  const tr = useAdminGlossary();
  return (
    <div className={cn('space-y-3 border-t border-slate-200/70 pt-4 first:border-0 first:pt-0 dark:border-slate-700/70', className)}>
      <div>
        {label ? <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{tr(label)}</p> : null}
        {helper ? <p className={cn('text-xs leading-snug text-slate-500 dark:text-slate-400', label && 'mt-0.5')}>{tr(helper)}</p> : null}
      </div>
      {children}
    </div>
  );
};
