import React, { useEffect, useRef } from 'react';
import { Code, Copy, Info, RotateCcw } from 'lucide-react';
import { EmailFormattingToolbar } from '@/src/components/admin/emails/EmailFormattingToolbar';
import type { EmailEditorMode } from '@/src/components/admin/types';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import { useI18n } from '@/src/i18n/LanguageContext';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface EmailEditorProps {
  subject: string;
  body: string;
  editorMode: EmailEditorMode;
  previewHtml: string;
  onEditorModeChange: (mode: EmailEditorMode) => void;
  onSubjectChange: (value: string) => void;
  onBodyChange: (value: string) => void;
  onInsertSnippet: (snippet: string) => void;
  onInsertVariable: (variable: string) => void;
  onReset: () => void;
  onCopyHtml: () => void;
  onCopyRendered: () => void;
}

const LabelHint: React.FC<{ label: string; hint: string; htmlFor?: string; right?: React.ReactNode }> = ({ label, hint, htmlFor, right }) => (
  <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
    <span className="flex items-center gap-1.5 text-xs font-medium text-slate-700 sm:text-[length:var(--text-13)]">
      {htmlFor ? <label htmlFor={htmlFor}>{label}</label> : <span>{label}</span>}
      <Tooltip placement="top">
        <TooltipTrigger>
          <button
            type="button"
            className="inline-flex h-4 w-4 items-center justify-center rounded-full text-slate-400 transition-colors hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
            aria-label={`Info: ${label}`}
          >
            <Info className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </TooltipTrigger>
        <TooltipContent showArrow className="max-w-[var(--size-tooltip-max)] text-left font-normal">
          {hint}
        </TooltipContent>
      </Tooltip>
    </span>
    {right}
  </div>
);

function getSmartInsertIndex(body: string): number {
  // Prefer inserting before the rich footer/signature block or before trailing wrapper closings
  const footerHrIdx = body.lastIndexOf('<hr style="border:none;border-top:1px solid #f1c4d6;');
  if (footerHrIdx !== -1) return footerHrIdx;

  const trimmed = body.trimEnd();
  if (!trimmed) return body.length;

  // For our wrapped rich templates, try to insert before the final 3 closing divs
  const tailMatch = trimmed.match(/(\s*<\/div>\s*<\/div>\s*<\/div>\s*)$/i);
  if (tailMatch && tailMatch.index !== undefined) return tailMatch.index;

  // Fallback: before the last closing div if present
  const lastDivClose = trimmed.lastIndexOf('</div>');
  if (lastDivClose !== -1) return lastDivClose;

  return trimmed.length;
}

export const EmailEditor: React.FC<EmailEditorProps> = ({
  subject,
  body,
  editorMode,
  previewHtml: _previewHtml,
  onEditorModeChange,
  onSubjectChange,
  onBodyChange,
  onInsertSnippet: _onInsertSnippet,
  onInsertVariable: _onInsertVariable,
  onReset,
  onCopyHtml,
  onCopyRendered
}) => {
  const { t } = useI18n();
  const tr = useAdminGlossary();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const visualRef = useRef<HTMLDivElement | null>(null);
  const selectionRef = useRef<{ start: number; end: number }>({ start: 0, end: 0 });

  useEffect(() => {
    if (editorMode !== 'preview') return;
    const el = visualRef.current;
    if (!el) return;
    if (document.activeElement !== el && el.innerHTML !== body) {
      el.innerHTML = body || '';
    }
  }, [body, editorMode]);

  const updateSelection = () => {
    const el = textareaRef.current;
    if (!el) return;
    selectionRef.current = {
      start: el.selectionStart ?? 0,
      end: el.selectionEnd ?? el.selectionStart ?? 0
    };
  };

  const insertText = (text: string) => {
    const el = textareaRef.current;
    if (el && editorMode === 'code') {
      const start = selectionRef.current.start ?? el.selectionStart ?? body.length;
      const end = selectionRef.current.end ?? el.selectionEnd ?? start;
      const safeStart = Math.max(0, Math.min(start, body.length));
      const safeEnd = Math.max(safeStart, Math.min(end, body.length));
      const before = body.slice(0, safeStart);
      const after = body.slice(safeEnd);
      const needsLeadingNewline = before.length > 0 && !before.endsWith('\n') && text.startsWith('<') && !before.endsWith('> ');
      const insertValue = (needsLeadingNewline ? '\n' : '') + text;
      const next = before + insertValue + after;
      const caret = before.length + insertValue.length;
      onBodyChange(next);
      selectionRef.current = { start: caret, end: caret };
      requestAnimationFrame(() => {
        el.focus();
        try {
          el.setSelectionRange(caret, caret);
        } catch {
          // ignore
        }
      });
      return;
    }

    if (editorMode === 'preview' && visualRef.current) {
      const visualEl = visualRef.current;
      visualEl.focus();
      const selection = window.getSelection();
      let inserted = false;
      try {
        if (selection && selection.rangeCount > 0) {
          const range = selection.getRangeAt(0);
          if (visualEl.contains(range.commonAncestorContainer)) {
            range.deleteContents();
            const fragment = range.createContextualFragment(text);
            const lastNode = fragment.lastChild;
            range.insertNode(fragment);
            if (lastNode) {
              const newRange = document.createRange();
              newRange.setStartAfter(lastNode);
              newRange.collapse(true);
              selection.removeAllRanges();
              selection.addRange(newRange);
            }
            inserted = true;
          }
        }
      } catch {
        inserted = false;
      }
      if (!inserted) {
        try {
          inserted = document.execCommand('insertHTML', false, text);
        } catch {
          inserted = false;
        }
      }
      if (inserted) {
        onBodyChange(visualEl.innerHTML);
        return;
      }
    }

    // Fallback: insert at a sensible position (before footer/wrapper end)
    const idx = getSmartInsertIndex(body);
    const before = body.slice(0, idx);
    const after = body.slice(idx);
    const prefix = before && !before.endsWith('\n') ? '\n' : '';
    const suffix = after && !after.startsWith('\n') ? '\n' : '';
    onBodyChange(before + prefix + text + suffix + after);
  };

  return (
    <div className="space-y-3">
      <div>
        <LabelHint
          htmlFor="email-template-subject"
          label="Subjek Email"
          hint="Judul/subjek email yang diterima penerima. Anda dapat menyisipkan variabel seperti {{bookingId}} atau {{visitorName}}."
          right={<span className="text-[length:var(--text-11)] text-slate-500 sm:text-xs">Variabel: {'{{bookingId}}'}, {'{{visitorName}}'}</span>}
        />
        <input
          id="email-template-subject"
          type="text"
          value={subject}
          onChange={(e) => onSubjectChange(e.target.value)}
          className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[length:var(--text-13)]"
        />
      </div>

      <EmailFormattingToolbar
        editorMode={editorMode}
        onEditorModeChange={onEditorModeChange}
        onInsertSnippet={insertText}
        onInsertVariable={insertText}
      />

      {/* Email Body: Code Editor or In-place Visual Mode */}
      {editorMode === 'code' ? (
        <div>
          <LabelHint
            htmlFor="email-template-body"
            label="Isi Pesan (HTML & Variabel)"
            hint="Konten utama email. Mendukung HTML dan variabel template (mis. {{visitorName}}). Gunakan toolbar untuk menyisipkan format/variabel."
            right={<span className="text-[length:var(--text-11)] text-slate-500 sm:text-xs">Mendukung tag HTML & {'{{...}}'}</span>}
          />
          <textarea
            id="email-template-body"
            ref={textareaRef}
            rows={13}
            value={body}
            onChange={(e) => {
              onBodyChange(e.target.value);
              selectionRef.current = {
                start: e.target.selectionStart ?? e.target.value.length,
                end: e.target.selectionEnd ?? e.target.selectionStart ?? e.target.value.length
              };
            }}
            onSelect={updateSelection}
            onKeyUp={updateSelection}
            onClick={updateSelection}
            className="w-full rounded-xl border border-slate-200 bg-white p-3 font-mono text-xs leading-relaxed text-slate-800 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[length:var(--text-13)]"
            placeholder={String(t('admin.a11y.emailBodyPlaceholder'))}
          />
        </div>
      ) : (
        <div className="space-y-2 rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2 text-xs">
            <span className="flex items-center gap-1.5 font-medium text-slate-700 sm:text-[length:var(--text-13)]">
              <span>Editor Visual</span>
              <Tooltip placement="top">
                <TooltipTrigger>
                  <button
                    type="button"
                    className="inline-flex h-4 w-4 items-center justify-center rounded-full text-slate-400 transition-colors hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
                    aria-label={String(t('admin.a11y.infoVisualEditor'))}
                  >
                    <Info className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </TooltipTrigger>
                <TooltipContent showArrow className="max-w-[var(--size-tooltip-max)] text-left font-normal">{tr('Edit isi email secara visual (WYSIWYG). Perubahan disimpan sebagai HTML dan variabel template tetap dipertahankan.')}</TooltipContent>
              </Tooltip>
            </span>
            <span className="text-[length:var(--text-11)] text-slate-500 sm:text-xs">{tr('Edit langsung · toolbar untuk format')}</span>
          </div>
          <div
            ref={visualRef}
            contentEditable
            suppressContentEditableWarning
            onInput={(e) => onBodyChange(e.currentTarget.innerHTML)}
            className={[
              'min-h-[var(--size-editor-min-h)] h-[var(--size-editor-h)] w-full overflow-auto rounded-lg border border-slate-100 bg-white p-3',
              'text-sm leading-relaxed text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[length:var(--text-13)]',
            ].join(' ')}
            aria-label={String(t('admin.a11y.visualEditorBody'))}
          />
          <p className="text-[length:var(--text-11)] leading-snug text-slate-500 sm:text-xs">
            Mengedit HTML template secara langsung. Variabel seperti <code className="font-mono">{'{{visitorName}}'}</code> tetap dipertahankan.
          </p>
        </div>
      )}

      {/* Editor Control Buttons */}
      <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-200 sm:text-[length:var(--text-13)]"
        >
          <RotateCcw className="h-4 w-4" />
          <span>{tr('Reset ke Default')}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCopyHtml}
            className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-200 sm:flex-none sm:text-[length:var(--text-13)]"
          >
            <Code className="h-4 w-4" />
            <span>Salin HTML</span>
          </button>
          <button
            type="button"
            onClick={onCopyRendered}
            className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-200 sm:flex-none sm:text-[length:var(--text-13)]"
          >
            <Copy className="h-4 w-4" />
            <span>{tr('Salin Teks')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
