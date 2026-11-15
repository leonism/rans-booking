import React, { useEffect, useRef } from 'react';
import { Code, Copy, RotateCcw } from 'lucide-react';
import { EmailFormattingToolbar } from './EmailFormattingToolbar';
import type { EmailEditorMode } from '../types';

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
        <div className="flex items-center justify-between mb-1">
          <label className="text-xs font-bold text-slate-800">Subjek Email</label>
          <span className="text-xs text-slate-500">
            Variabel didukung: {'{{bookingId}}'}, {'{{visitorName}}'}
          </span>
        </div>
        <input
          type="text"
          value={subject}
          onChange={(e) => onSubjectChange(e.target.value)}
          className="w-full px-3 py-2 text-xs font-medium bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary"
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
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-bold text-slate-800">Isi Pesan (Kode HTML & Variabel)</label>
            <span className="text-xs text-slate-500">Mendukung tag HTML & variabel {'{{...}}'}</span>
          </div>
          <textarea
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
            className="w-full p-3 text-xs font-mono bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary leading-relaxed text-slate-800"
            placeholder="Ketik konten email atau gunakan tombol toolbar di atas..."
          />
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 p-4 bg-white space-y-2">
          <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-100">
            <span className="font-semibold text-slate-700">Editor Visual (Langsung Dapat Diedit)</span>
            <span className="text-xs text-slate-500">Edit teks langsung, gunakan toolbar untuk format/variabel</span>
          </div>
          <div
            ref={visualRef}
            contentEditable
            suppressContentEditableWarning
            onInput={(e) => onBodyChange(e.currentTarget.innerHTML)}
            className="w-full min-h-[var(--size-editor-min-h)] h-[var(--size-editor-h)] overflow-auto rounded-lg border border-slate-100 bg-white p-3 text-xs leading-relaxed text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
            aria-label="Editor visual isi email"
          />
          <p className="text-xs text-slate-500">
            Mode visual mengedit isi template secara langsung (HTML). Variabel seperti <code>{'{{visitorName}}'}</code> tetap dipertahankan. Pratinjau hasil render ada di panel kanan.
          </p>
        </div>
      )}

      {/* Editor Control Buttons */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={onReset}
          className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset ke Default</span>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onCopyHtml}
            className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5"
          >
            <Code className="w-3.5 h-3.5" />
            <span>Salin Kode HTML</span>
          </button>
          <button
            type="button"
            onClick={onCopyRendered}
            className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Salin Teks Polos</span>
          </button>
        </div>
      </div>
    </div>
  );
};
