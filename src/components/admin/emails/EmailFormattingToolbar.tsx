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
import { EMAIL_VARIABLE_OPTIONS } from '@/src/components/admin/constants';
import type { EmailEditorMode } from '@/src/components/admin/types';
import { useI18n } from '@/src/i18n/LanguageContext';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

const NOTE_SNIPPET = [
  '<div style="background-color: #FFF0F5; border-left: 4px solid #D81B60; padding: 12px 16px; border-radius: 6px; margin: 14px 0;">',
  '  <strong style="color: #C2185B;">Catatan Penting:</strong>',
  '  <p style="margin: 4px 0 0 0; color: #475569;">Mohon konfirmasi kedatangan minimal 1 jam sebelum sesi.</p>',
  '</div>',
].join('\n');

const BUTTON_SNIPPET =
  '<a href="https://wa.me/{{orgPhone}}" title="Hubungi Pengurus WhatsApp" ' +
  'style="display: inline-block; background-color: #D81B60; color: #ffffff; padding: 10px 18px; border-radius: 8px; text-decoration: none; font-weight: bold; margin: 12px 0;">' +
  'Hubungi Pengurus WhatsApp</a>';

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
  const { t } = useI18n();
  const tr = useAdminGlossary();
  const [showVariables, setShowVariables] = useState(false);

  return (
    <div className="space-y-2 rounded-xl bg-slate-50/80 p-2.5 ring-1 ring-slate-200/70 sm:p-3">
      <div className="flex items-center justify-between gap-2 border-b border-slate-200/70 pb-2">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 sm:text-[length:var(--text-13)]">
          <Code className="h-3.5 w-3.5 text-brand-dark" />
          <span>{tr('Format & Sisipkan')}</span>
        </span>
        <div className="flex items-center gap-1 rounded-lg bg-slate-200/60 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => onEditorModeChange('preview')}
            className={`rounded-md px-2.5 py-1.5 font-medium transition-colors ${
              editorMode === 'preview'
                ? 'bg-brand-primary text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tr('Visual')}
          </button>
          <button
            type="button"
            onClick={() => onEditorModeChange('code')}
            className={`rounded-md px-2.5 py-1.5 font-medium transition-colors ${
              editorMode === 'code'
                ? 'bg-brand-primary text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tr('Kode')}
          </button>
        </div>
      </div>

      {/* Formatting Action Buttons */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => onInsertSnippet('<strong>Teks Tebal</strong>')}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 ring-1 ring-slate-200 transition-colors hover:bg-rose-50 hover:text-brand-dark"
          title={String(t('admin.emails.fmt.bold'))}
        >
          <Bold className="h-3.5 w-3.5" />
          <span>{String(t('admin.emails.fmt.bold'))}</span>
        </button>

        <button
          type="button"
          onClick={() => onInsertSnippet('<em>Teks Miring</em>')}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium italic text-slate-700 ring-1 ring-slate-200 transition-colors hover:bg-rose-50 hover:text-brand-dark"
          title={String(t('admin.emails.fmt.italic'))}
        >
          <Italic className="h-3.5 w-3.5" />
          <span>{String(t('admin.emails.fmt.italic'))}</span>
        </button>

        <button
          type="button"
          onClick={() => onInsertSnippet('<h3 style="color: #C2185B; margin-top: 14px; margin-bottom: 6px; font-weight: bold;">Judul Bagian</h3>')}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 ring-1 ring-slate-200 transition-colors hover:bg-rose-50 hover:text-brand-dark"
          title={String(t('admin.emails.fmt.heading'))}
        >
          <Heading className="h-3.5 w-3.5" />
          <span>{String(t('admin.emails.fmt.heading'))}</span>
        </button>

        <button
          type="button"
          onClick={() => onInsertSnippet('<p style="margin-bottom: 12px; line-height: 1.6;">Paragraf penjelasan di sini...</p>')}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 ring-1 ring-slate-200 transition-colors hover:bg-rose-50 hover:text-brand-dark"
          title={String(t('admin.emails.fmt.paragraph'))}
        >
          <FileText className="h-3.5 w-3.5" />
          <span>{String(t('admin.emails.fmt.paragraph'))}</span>
        </button>

        <button
          type="button"
          onClick={() => onInsertSnippet('<ul style="margin: 8px 0; padding-left: 20px; line-height: 1.6;">\n  <li>Poin 1</li>\n  <li>Poin 2</li>\n</ul>')}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 ring-1 ring-slate-200 transition-colors hover:bg-rose-50 hover:text-brand-dark"
          title={String(t('admin.emails.fmt.list'))}
        >
          <List className="h-3.5 w-3.5" />
          <span>{tr('Daftar')}</span>
        </button>

        <button
          type="button"
          onClick={() => onInsertSnippet(NOTE_SNIPPET)}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 ring-1 ring-slate-200 transition-colors hover:bg-rose-50 hover:text-brand-dark"
          title={String(t('admin.emails.fmt.note'))}
        >
          <Sparkles className="h-3.5 w-3.5 text-brand-dark" />
          <span>{String(t('admin.emails.fmt.note'))}</span>
        </button>

        <button
          type="button"
          onClick={() => onInsertSnippet(BUTTON_SNIPPET)}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 ring-1 ring-slate-200 transition-colors hover:bg-rose-50 hover:text-brand-dark"
          title={String(t('admin.emails.fmt.link'))}
        >
          <LinkIcon className="h-3.5 w-3.5" />
          <span>{tr('Tombol')}</span>
        </button>

        <button
          type="button"
          onClick={() => onInsertSnippet('<hr style="border: none; border-top: 1px solid #e2e8f0; margin: 16px 0;" />')}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 ring-1 ring-slate-200 transition-colors hover:bg-rose-50 hover:text-brand-dark"
          title={String(t('admin.emails.fmt.divider'))}
        >
          <span>— {tr('Garis')}</span>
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
          <span className="text-[length:var(--text-11)] font-semibold uppercase tracking-[length:var(--tracking-label)] text-slate-500">
            {tr('Sisipkan Variabel Dinamis:')}
          </span>
          <ChevronDown
            className={`h-3.5 w-3.5 text-slate-500 transition-transform duration-150 ${showVariables ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
        {showVariables && (
          <div id="email-dynamic-variables" className="mt-2 flex flex-wrap gap-1.5">
            {EMAIL_VARIABLE_OPTIONS.map(item => (
              <button
                key={item.tag}
                type="button"
                onClick={() => onInsertVariable(item.tag)}
                className="inline-flex min-h-8 items-center rounded-lg bg-white px-2 py-1 text-xs font-mono font-medium text-slate-700 ring-1 ring-slate-200 transition-colors hover:bg-rose-50 hover:text-brand-dark"
                title={`${tr('Sisipkan')} ${item.desc}`}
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
