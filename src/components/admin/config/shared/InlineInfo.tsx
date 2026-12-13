import React from 'react';
import { Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface InlineInfoProps {
  label: string;
  hint: string;
}

/**
 * Small info icon used next to labels and toggles across the config UI.
 */
export const InlineInfo: React.FC<InlineInfoProps> = ({ label, hint }) => {
  const tr = useAdminGlossary();
  return (
    <Tooltip placement="top">
      <TooltipTrigger>
        <span
          role="button"
          tabIndex={0}
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); } }}
          className="inline-flex h-4 w-4 items-center justify-center rounded-full text-slate-400 transition-colors hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
          aria-label={`Info: ${tr(label)}`}
        >
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </TooltipTrigger>
      <TooltipContent showArrow className="max-w-[var(--size-tooltip-max)] text-left font-normal">
        {tr(hint)}
      </TooltipContent>
    </Tooltip>
  );
};
