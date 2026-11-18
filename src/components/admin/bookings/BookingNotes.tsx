import React, { useId, useState } from 'react';
import { MessageSquareText } from 'lucide-react';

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
    <section className="rounded-panel bg-slate-50/70 px-3.5 py-3 ring-1 ring-inset ring-slate-200/60">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.05em] text-slate-500">
        <MessageSquareText className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
        <span>Catatan / Donasi</span>
      </div>
      <p
        id={contentId}
        className={`mt-1.5 break-words text-[13px] leading-relaxed text-slate-700 ${
          needsToggle && !expanded ? 'line-clamp-2' : ''
        }`}
      >
        {trimmed}
      </p>
      {needsToggle && (
        <button
          type="button"
          onClick={() => setExpanded(value => !value)}
          aria-expanded={expanded}
          aria-controls={contentId}
          className="mt-0.5 inline-flex min-h-11 items-center rounded-lg pr-2 text-xs font-semibold text-brand-dark transition-colors duration-150 hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary motion-reduce:transition-none"
        >
          {expanded ? 'Sembunyikan' : 'Selengkapnya'}
        </button>
      )}
    </section>
  );
};
