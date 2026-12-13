import React from 'react';
import { cn } from '@/src/lib/utils';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface LabelHintProps {
  label: React.ReactNode;
  hint: string;
  /** Accessible label for the info button when `label` is not a plain string. */
  infoLabel?: string;
  htmlFor?: string;
  className?: string;
}

/**
 * Field label with a tooltip hint. Used across admin/public forms.
 */
export const LabelHint: React.FC<LabelHintProps> = ({ label, hint, infoLabel, htmlFor, className }) => {
  const tr = useAdminGlossary();
  const text = typeof label === 'string' ? tr(label) : label;
  const resolvedInfoLabel = infoLabel ?? (typeof label === 'string' ? tr(label) : 'Info');
  return (
    <span
      className={cn('mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700 sm:text-[length:var(--text-13)]', className)}
    >
      {htmlFor ? <label htmlFor={htmlFor}>{text}</label> : <span>{text}</span>}
      <InlineInfo label={resolvedInfoLabel} hint={hint} />
    </span>
  );
};
