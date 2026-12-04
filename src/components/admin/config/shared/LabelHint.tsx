import React from 'react';
import { cn } from '@/src/lib/utils';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';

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
  const resolvedInfoLabel = infoLabel ?? (typeof label === 'string' ? label : 'Info');
  return (
    <span
      className={cn('mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700 sm:text-[length:var(--text-13)]', className)}
    >
      {htmlFor ? <label htmlFor={htmlFor}>{label}</label> : <span>{label}</span>}
      <InlineInfo label={resolvedInfoLabel} hint={hint} />
    </span>
  );
};
