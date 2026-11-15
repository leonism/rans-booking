import React, { useState } from 'react';
import {
  Bold,
  Italic,
  Heading,
  FileText,
  List,
  Sparkles,
  Link as LinkIcon,
  Code,
  ChevronDown
} from 'lucide-react';
import { EMAIL_VARIABLE_OPTIONS } from '../constants';
import type { EmailEditorMode } from '../types';

interface EmailFormattingToolbarProps {
  editorMode: EmailEditorMode;
  onEditorModeChange: (mode: EmailEditorMode) => void;
  onInsertSnippet: (snippet: string) => void;
  onInsertVariable: (variable: string) => void;
}

export const EmailFormattingToolbar: React.FC<EmailFormattingToolbarProps> = ({
  editorMode,
  onEditorModeChange,
  onInsertSnippet,
  onInsertVariable
}) => {
  const [showVariables, setShowVariables] = useState(false);

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-2 space-y-2">
      <div className="flex items-center justify-between border-b border-slate-200/80 pb-1.5">
        <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
          <Code className="w-3.5 h-3.5 text-brand-dark" />
          <span>Toolbar Format HTML Sederhana</span>
        </span>
        <div className="flex items-center gap-1 text-xs">
          <button
            type="button"
            onClick={() => onEditorModeChange('preview')}
            className={`px-2 py-0.5 rounded font-semibold transition-colors ${
              editorMode === 'preview'
                ? 'bg-brand-primary text-white'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            Visual
          </button>
          <button
            type="button"
            onClick={() => onEditorModeChange('code')}
            className={`px-2 py-0.5 rounded font-semibold transition-colors ${
              editorMode === 'code'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            Kode HTML
          </button>
        </div>
      </div>

      {/* Formatting Action Buttons */}
      <div className="flex flex-wrap items-center gap-1">
        <button
          type="button"
          onClick={() => onInsertSnippet('<strong>Teks Tebal</strong>')}
          className="px-2 py-1 text-xs font-bold bg-white hover:bg-rose-50 hover:text-brand-dark border border-slate-200 rounded-lg text-slate-700 transition-colors flex items-center gap-1 shadow-2xs"
          title="Sisipkan Teks Tebal (strong)"
        >
          <Bold className="w-3 h-3" />
          <span>Tebal</span>
        </button>

        <button
          type="button"
          onClick={() => onInsertSnippet('<em>Teks Miring</em>')}
          className="px-2 py-1 text-xs italic bg-white hover:bg-rose-50 hover:text-brand-dark border border-slate-200 rounded-lg text-slate-700 transition-colors flex items-center gap-1 shadow-2xs"
          title="Sisipkan Teks Miring (em)"
        >
          <Italic className="w-3 h-3" />
          <span>Miring</span>
        </button>

        <button
          type="button"
          onClick={() => onInsertSnippet('<h3 style="color: #C2185B; margin-top: 14px; margin-bottom: 6px; font-weight: bold;">Judul Bagian</h3>')}
          className="px-2 py-1 text-xs font-semibold bg-white hover:bg-rose-50 hover:text-brand-dark border border-slate-200 rounded-lg text-slate-700 transition-colors flex items-center gap-1 shadow-2xs"
          title="Sisipkan Judul Bagian (H3)"
        >
          <Heading className="w-3 h-3" />
          <span>Judul</span>
        </button>

        <button
          type="button"
          onClick={() => onInsertSnippet('<p style="margin-bottom: 12px; line-height: 1.6;">Paragraf penjelasan di sini...</p>')}
          className="px-2 py-1 text-xs font-semibold bg-white hover:bg-rose-50 hover:text-brand-dark border border-slate-200 rounded-lg text-slate-700 transition-colors flex items-center gap-1 shadow-2xs"
          title="Sisipkan Paragraf"
        >
          <FileText className="w-3 h-3" />
          <span>Paragraf</span>
        </button>

        <button
          type="button"
          onClick={() => onInsertSnippet('<ul style="margin: 8px 0; padding-left: 20px; line-height: 1.6;">\n  <li>Poin 1</li>\n  <li>Poin 2</li>\n</ul>')}
          className="px-2 py-1 text-xs font-semibold bg-white hover:bg-rose-50 hover:text-brand-dark border border-slate-200 rounded-lg text-slate-700 transition-colors flex items-center gap-1 shadow-2xs"
          title="Sisipkan Daftar Poin"
        >
          <List className="w-3 h-3" />
          <span>Daftar Poin</span>
        </button>

        <button
          type="button"
          onClick={() => onInsertSnippet('<div style="background-color: #FFF0F5; border-left: 4px solid #D81B60; padding: 12px 16px; border-radius: 6px; margin: 14px 0;">\n  <strong style="color: #C2185B;">Catatan Penting:</strong>\n  <p style="margin: 4px 0 0 0; color: #475569;">Mohon konfirmasi kedatangan minimal 1 jam sebelum sesi.</p>\n</div>')}
          className="px-2 py-1 text-xs font-semibold bg-white hover:bg-rose-50 hover:text-brand-dark border border-slate-200 rounded-lg text-slate-700 transition-colors flex items-center gap-1 shadow-2xs"
          title="Sisipkan Kotak Catatan / Highlight"
        >
          <Sparkles className="w-3 h-3 text-brand-dark" />
          <span>Kotak Catatan</span>
        </button>

        <button
          type="button"
          onClick={() => onInsertSnippet('<a href="https://wa.me/{{orgPhone}}" title="Hubungi Pengurus WhatsApp" style="display: inline-block; background-color: #D81B60; color: #ffffff; padding: 10px 18px; border-radius: 8px; text-decoration: none; font-weight: bold; margin: 12px 0;">Hubungi Pengurus WhatsApp</a>')}
          className="px-2 py-1 text-xs font-semibold bg-white hover:bg-rose-50 hover:text-brand-dark border border-slate-200 rounded-lg text-slate-700 transition-colors flex items-center gap-1 shadow-2xs"
          title="Sisipkan Tombol Aksi"
        >
          <LinkIcon className="w-3 h-3" />
          <span>Tombol Link</span>
        </button>

        <button
          type="button"
          onClick={() => onInsertSnippet('<hr style="border: none; border-top: 1px solid #e2e8f0; margin: 16px 0;" />')}
          className="px-2 py-1 text-xs font-semibold bg-white hover:bg-rose-50 hover:text-brand-dark border border-slate-200 rounded-lg text-slate-700 transition-colors flex items-center gap-1 shadow-2xs"
          title="Sisipkan Garis Pembatas"
        >
          <span>— Garis</span>
        </button>
      </div>

      {/* Quick Variable Chips */}
      <div className="pt-1.5 border-t border-slate-200/80">
        <button
          type="button"
          onClick={() => setShowVariables(v => !v)}
          className="flex w-full items-center justify-between gap-2 text-left"
          aria-expanded={showVariables}
          aria-controls="email-dynamic-variables"
        >
          <span className="text-2xs font-bold text-slate-500 uppercase tracking-wider">
            Sisipkan Variabel Dinamis:
          </span>
          <ChevronDown
            className={`h-3.5 w-3.5 text-slate-500 transition-transform duration-150 ${showVariables ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
        {showVariables && (
          <div id="email-dynamic-variables" className="mt-1.5 flex flex-wrap gap-1">
            {EMAIL_VARIABLE_OPTIONS.map(item => (
              <button
                key={item.tag}
                type="button"
                onClick={() => onInsertVariable(item.tag)}
                className="px-1.5 py-0.5 text-xs font-mono font-medium rounded bg-white hover:bg-rose-50 hover:text-brand-dark text-slate-700 border border-slate-200 transition-colors cursor-pointer"
                title={`Sisipkan ${item.desc}`}
              >
                + {item.tag}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
