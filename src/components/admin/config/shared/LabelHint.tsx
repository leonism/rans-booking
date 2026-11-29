import React from 'react';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';

interface LabelHintProps {
  label: string;
  hint: string;
  htmlFor?: string;
  className?: string;
}

/**
 * Field label with a tooltip hint. Used across configuration forms.
 */
export const LabelHint: React.FC<LabelHintProps> = ({ label, hint, htmlFor, className }) => (
  <span
    className={`mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700 sm:text-[length:var(--text-13)] ${className || ''}`}
  >
    {htmlFor ? <label htmlFor={htmlFor}>{label}</label> : <span>{label}</span>}
    <InlineInfo label={label} hint={hint} />
  </span>
);
