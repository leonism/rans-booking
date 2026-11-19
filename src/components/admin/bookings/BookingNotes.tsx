import React, { useId, useState } from 'react';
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
  const [expanded, setExpanded] = useState(false);
  const contentId = useId();

  const trimmed = (note ?? '').trim();
  if (!trimmed) return null;

  const needsToggle = trimmed.length > 110 || trimmed.includes('\n');

  return (
    <section className={`rounded-panel bg-slate-50 ring-1 ring-inset ring-slate-200/70 ${compact ? 'px-2.5 py-1.5' : 'px-3 py-2'}`}>
      <div className="flex items-center justify-between gap-2">
        <span className={`flex min-w-0 items-center gap-1.5 font-bold uppercase tracking-[0.09em] text-slate-500 ${compact ? 'text-[9px]' : 'text-[10px]'}`}>
          <MessageSquare className={compact ? 'h-3 w-3 shrink-0' : 'h-3.5 w-3.5 shrink-0'} aria-hidden="true" />
          <span className="truncate">Catatan / Donasi</span>
        </span>
        {needsToggle && (
          <button
            type="button"
            onClick={() => setExpanded(value => !value)}
            aria-expanded={expanded}
            aria-controls={contentId}
            aria-label={expanded ? 'Sembunyikan catatan' : 'Selengkapnya catatan'}
            className={`-my-1 -mr-1.5 inline-flex shrink-0 items-center justify-center rounded-full text-slate-500 transition-[color,background-color,transform] duration-150 hover:bg-slate-200/70 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100 ${compact ? 'h-8 w-8' : 'h-10 w-10'}`}
          >
            <ChevronDown
              className={`transition-transform duration-200 motion-reduce:transition-none ${compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} ${
                expanded ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>
        )}
      </div>
      <p
        id={contentId}
        className={`mt-1 break-words leading-relaxed text-slate-600 ${compact ? 'text-[11px]' : 'text-[12px] sm:text-[12.5px]'} ${
          needsToggle && !expanded ? 'line-clamp-2' : ''
        }`}
      >
        {trimmed}
      </p>
    </section>
  );
};
