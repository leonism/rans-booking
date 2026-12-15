import React, { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { useI18n } from '@/src/i18n/LanguageContext';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface SectionCardProps {
  id?: string;
  title: string;
  description?: string;
  hint?: string;
  defaultOpen?: boolean;
  badge?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Collapsible settings card used by the configuration subtabs.
 * One white card per section, fields directly on the card body (same shape as
 * the "Akses & Peran" forms), so a section is never a card inside a card.
 */
export const SectionCard: React.FC<SectionCardProps> = ({
  id,
  title,
  description,
  hint,
  defaultOpen = true,
  badge,
  children
}) => {
  const { t } = useI18n();
  const tr = useAdminGlossary();
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();

  return (
    <section
      id={id}
      data-config-section={id}
      className="scroll-mt-24 rounded-card border border-slate-200/80 bg-white p-4 shadow-surface sm:p-5 dark:border-slate-700/80 dark:bg-slate-900"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{tr(title)}</h3>
            {badge}
            {hint ? <InlineInfo label={title} hint={hint} /> : null}
          </div>
          {description ? (
            <p className="mt-0.5 text-sm leading-snug text-slate-500 dark:text-slate-400">{tr(description)}</p>
          ) : null}
        </div>
        <Tooltip placement="top">
          <TooltipTrigger>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls={contentId}
              aria-label={open ? `Sembunyikan ${title}` : `Tampilkan ${title}`}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary dark:border-slate-600 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-200"
            >
              <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
          </TooltipTrigger>
          <TooltipContent showArrow>{String(t(open ? 'admin.common.hideSection' : 'admin.common.showSection'))}</TooltipContent>
        </Tooltip>
      </div>
      {open ? (
        <div id={contentId} className="mt-4 space-y-4">
          {children}
        </div>
      ) : null}
    </section>
  );
};
