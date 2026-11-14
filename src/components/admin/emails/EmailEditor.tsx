import React from 'react';
import { Code, RotateCcw, Copy } from 'lucide-react';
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

export const EmailEditor: React.FC<EmailEditorProps> = ({
  subject,
  body,
  editorMode,
  previewHtml,
  onEditorModeChange,
  onSubjectChange,
  onBodyChange,
  onInsertSnippet,
  onInsertVariable,
  onReset,
  onCopyHtml,
  onCopyRendered
}) => {
  return (
    <div className="space-y-3">
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-xs font-bold text-slate-800">
            Subjek Email
          </label>
          <span className="text-[10px] text-slate-400">
            Variabel didukung: {'{{bookingId}}'}, {'{{visitorName}}'}
          </span>
        </div>
        <input
          type="text"
          value={subject}
          onChange={e => onSubjectChange(e.target.value)}
          className="w-full px-3 py-2 text-xs font-medium bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60]"
        />
      </div>

      <EmailFormattingToolbar
        editorMode={editorMode}
        onEditorModeChange={onEditorModeChange}
        onInsertSnippet={onInsertSnippet}
        onInsertVariable={onInsertVariable}
      />

      {/* Email Body: Code Editor or In-place Visual Mode */}
      {editorMode === 'code' ? (
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-bold text-slate-800">
              Isi Pesan (Kode HTML & Variabel)
            </label>
            <span className="text-[10px] text-slate-400">
              Mendukung tag HTML & variabel {'{{...}}'}
            </span>
          </div>
          <textarea
            rows={13}
            value={body}
            onChange={e => onBodyChange(e.target.value)}
            className="w-full p-3 text-xs font-mono bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60] leading-relaxed text-slate-800"
            placeholder="Ketik konten email atau gunakan tombol toolbar di atas..."
          />
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 p-4 bg-white space-y-2">
          <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-100">
            <span className="font-semibold text-slate-700">Editor Visual (Pratinjau Nyata)</span>
            <span className="text-[10px] text-slate-400">Gunakan toolbar di atas untuk menambah elemen</span>
          </div>
          <div
            className="min-h-[260px] max-h-[340px] overflow-y-auto text-xs text-slate-700 leading-relaxed font-sans"
            dangerouslySetInnerHTML={{ __html: previewHtml }}
          />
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
