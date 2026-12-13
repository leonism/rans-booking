import React from 'react';
import { Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface FieldLabelProps {
  label: string;
  hint: string;
  htmlFor?: string;
}

/**
 * Field label with an info tooltip, used by the manual reservation form.
 */
export const FieldLabel: React.FC<FieldLabelProps> = ({ label, hint, htmlFor }) => {
  const tr = useAdminGlossary();
  return (
  <span className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-600">
    {htmlFor ? <label htmlFor={htmlFor}>{tr(label)}</label> : <span>{tr(label)}</span>}
    <Tooltip placement="top">
      <TooltipTrigger>
        <button
          type="button"
          className="inline-flex h-4 w-4 items-center justify-center rounded-full text-slate-400 transition-colors hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
          aria-label={`Info: ${tr(label.replace(' *', ''))}`}
        >
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent showArrow className="max-w-[var(--size-tooltip-max)] text-left font-normal">
        {tr(hint)}
      </TooltipContent>
    </Tooltip>
  </span>
  );
};
