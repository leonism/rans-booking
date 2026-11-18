import React, { useId, useState } from 'react';
import { ChevronDown, MessageSquareText } from 'lucide-react';

interface BookingNotesProps {
  note?: string;
}

/**
 * Compact, expandable note block. The full original text is always preserved;
 * only the preview is clamped. Hidden entirely when there is no note.
 */
export const BookingNotes: React.FC<BookingNotesProps> = ({ note }) => {
  const [expanded, setExpanded] = useState(false);
  const contentId = useId();

  const trimmed = (note ?? '').trim();
  if (!trimmed) return null;

  const needsToggle = trimmed.length > 110 || trimmed.includes('\n');

  return (
    <section className="rounded-panel bg-brand-soft/70 px-3.5 py-2.5 ring-1 ring-inset ring-brand-primary/10">
      <div className="flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.09em] text-brand-primary">
          <MessageSquareText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">Catatan</span>
        </span>
        {needsToggle && (
          <button
            type="button"
            onClick={() => setExpanded(value => !value)}
            aria-expanded={expanded}
            aria-controls={contentId}
            aria-label={expanded ? 'Sembunyikan catatan' : 'Selengkapnya catatan'}
            className="-my-1 -mr-1.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-brand-dark transition-[color,background-color,transform] duration-150 hover:bg-brand-light/70 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-200 motion-reduce:transition-none ${
                expanded ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>
        )}
      </div>
      <p
        id={contentId}
        className={`mt-0.5 break-words text-[12.5px] leading-relaxed text-slate-600 ${
          needsToggle && !expanded ? 'line-clamp-2' : ''
        }`}
      >
        {trimmed}
      </p>
    </section>
  );
};
