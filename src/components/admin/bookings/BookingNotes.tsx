import React, { useId, useState } from 'react';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';
import { ChevronDown, MessageSquare } from 'lucide-react';

interface BookingNotesProps {
  note?: string;
  compact?: boolean;
}

/**
 * Compact, expandable note block.
 *
 * Uses a neutral slate surface to avoid visual competition with the
 * brand-tinted schedule panel directly above. Full original text is always
 * preserved; only the preview is clamped to 2 lines. Hidden when empty.
 */
export const BookingNotes: React.FC<BookingNotesProps> = ({ note, compact = false }) => {
  const tr = useAdminGlossary();
  const [expanded, setExpanded] = useState(false);
  const contentId = useId();

  const trimmed = (note ?? '').trim();
  if (!trimmed) return null;

  const needsToggle = trimmed.length > 110 || trimmed.includes('\n');

  return (
    <section className={`rounded-xl bg-slate-100/80 ring-1 ring-inset ring-slate-200/60 ${compact ? 'px-3 py-2.5' : 'p-3'}`}>
      <div className="flex items-center justify-between gap-2">
        <span className={`flex min-w-0 items-center gap-1.5 font-semibold uppercase tracking-[length:var(--tracking-caps)] text-slate-500 ${compact ? 'text-[length:var(--text-11)]' : 'text-[length:var(--text-12)]'}`}>
          <MessageSquare className={compact ? 'h-3.5 w-3.5 shrink-0' : 'h-4 w-4 shrink-0'} aria-hidden="true" />
          <span className="truncate">{tr('Catatan / Donasi')}</span>
        </span>
        {needsToggle && (
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            aria-expanded={expanded}
            aria-controls={contentId}
            aria-label={tr(expanded ? 'Sembunyikan catatan' : 'Selengkapnya catatan')}
            className={[
              '-my-1 -mr-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-500',
              'transition-[color,background-color,transform] duration-150 hover:bg-slate-200/70',
              'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary',
              'active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100',
            ].join(' ')}
          >
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-200 motion-reduce:transition-none ${expanded ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
        )}
      </div>
      <p
        id={contentId}
        className={`mt-1.5 break-words leading-[1.5] text-slate-600 text-[length:var(--text-12)] ${
          needsToggle && !expanded ? 'line-clamp-2' : ''
        }`}
      >
        {trimmed}
      </p>
    </section>
  );
};
