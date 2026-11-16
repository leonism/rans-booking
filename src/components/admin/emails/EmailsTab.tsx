import React, { useState } from 'react';
import { Check, CheckCircle2, Mail, Save } from 'lucide-react';
import { DEFAULT_CONFIG } from '../../../data/mockDatabase';
import type { DataMode, SystemConfig } from '../../../types/booking';
import { EmailTemplateSelector } from './EmailTemplateSelector';
import { EmailEditor } from './EmailEditor';
import { EmailPreview } from './EmailPreview';
import { renderEmailPreview, renderEmailPreviewDocument } from '../utils/emailPreview';
import type { EmailEditorMode, EmailTemplateKey } from '../types';

interface EmailsTabProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<boolean>;
  onSendTestEmail: (subject: string, body: string) => Promise<{ ok: boolean; message: string }>;
  hasUnsavedChanges?: boolean;
  dataMode?: DataMode | null;
}

export const EmailsTab: React.FC<EmailsTabProps> = ({
  localConfig,
  setLocalConfig,
  onUpdateConfig,
  onSendTestEmail,
  hasUnsavedChanges = false,
  dataMode = null
}) => {
  const [selectedEmailTab, setSelectedEmailTab] = useState<EmailTemplateKey>('pendingRegistration');
  const [emailEditorMode, setEmailEditorMode] = useState<EmailEditorMode>('preview');
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [copiedEmailToast, setCopiedEmailToast] = useState<boolean>(false);

  const defTemplates = DEFAULT_CONFIG.emailTemplates!;
  const rawTemplates = localConfig.emailTemplates || defTemplates;
  const activeTemplate = {
    ...defTemplates[selectedEmailTab],
    ...(rawTemplates[selectedEmailTab] || {})
  };
  const safeBody = String(activeTemplate.body || '');
  const safeSubject = String(activeTemplate.subject || '');
  const previewHtml = renderEmailPreviewDocument(safeBody, localConfig);

  const handleUpdateSubject = (newSubject: string) => {
    setLocalConfig({
      ...localConfig,
      emailTemplates: {
        ...defTemplates,
        ...rawTemplates,
        [selectedEmailTab]: {
          ...activeTemplate,
          subject: newSubject
        }
      }
    });
  };

  const handleUpdateBody = (newBody: string) => {
    setLocalConfig({
      ...localConfig,
      emailTemplates: {
        ...defTemplates,
        ...rawTemplates,
        [selectedEmailTab]: {
          ...activeTemplate,
          body: newBody
        }
      }
    });
  };

  const handleInsertSnippet = (snippet: string) => {
    handleUpdateBody(safeBody + '\n' + snippet);
  };

  const handleInsertVariable = (varTag: string) => {
    handleUpdateBody(safeBody + ' ' + varTag);
  };

  const handleCopyHtml = () => {
    navigator.clipboard.writeText(safeBody);
    setCopiedEmailToast(true);
    setTimeout(() => setCopiedEmailToast(false), 3000);
  };

  const handleCopyRendered = () => {
    const fullText = `Subject: ${renderEmailPreview(safeSubject, localConfig)}\n\n${renderEmailPreview(safeBody, localConfig)}`;
    navigator.clipboard.writeText(fullText);
    setCopiedEmailToast(true);
    setTimeout(() => setCopiedEmailToast(false), 3000);
  };

  // Dedicated Save for Email Templates
  const handleSaveEmailTemplates = async () => {
    setSaveState('saving');
    const ok = await onUpdateConfig(localConfig);
    setSaveState(ok ? 'success' : 'error');
    if (ok) window.setTimeout(() => setSaveState('idle'), 3000);
  };

  // Reset Email Template to Default (replaces editor content and saves)
  const handleResetEmailTemplate = async (templateKey: EmailTemplateKey) => {
    if (!DEFAULT_CONFIG.emailTemplates) return;
    const confirmed = window.confirm(
      'Kembalikan template ini ke bawaan dan simpan perubahan? Isi template saat ini akan diganti.'
    );
    if (!confirmed) return;

    const defaultTpl = DEFAULT_CONFIG.emailTemplates[templateKey];
    const currentTemplates = localConfig.emailTemplates || DEFAULT_CONFIG.emailTemplates;
    const updated = {
      ...localConfig,
      emailTemplates: {
        ...currentTemplates,
        [templateKey]: defaultTpl
      }
    };
    setLocalConfig(updated);
    setSaveState('saving');
    const ok = await onUpdateConfig(updated);
    setSaveState(ok ? 'success' : 'error');
    if (ok) window.setTimeout(() => setSaveState('idle'), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Mail className="w-4 h-4 text-brand-dark" />
              <span>Kustomisasi Template Email Otomatis</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Sesuaikan teks email untuk 4 tahap: registrasi masuk (pending), persetujuan (approval), penolakan (rejected), dan ucapan terima kasih (post-visit).
            </p>
            {hasUnsavedChanges && saveState !== 'success' && (
              <p className="mt-1.5 text-2xs font-semibold text-amber-700">
                Ada perubahan template yang belum disimpan.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleSaveEmailTemplates}
            disabled={saveState === 'saving'}
            className="flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2 text-xs font-bold text-white shadow-sm transition-[color,background-color,transform] duration-150 hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary active:scale-[var(--scale-press)] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
          >
            {saveState === 'saving' ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" aria-hidden="true" />
            ) : (
              <Save className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{saveState === 'saving' ? 'Menyimpan…' : 'Simpan Perubahan Template'}</span>
          </button>
        </div>

        <div aria-live="polite" className="space-y-2">
          {saveState === 'success' && (
            <div
              role="status"
              className="flex animate-fade items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800"
            >
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              {dataMode === 'webhook'
                ? 'Template email berhasil disimpan ke Google Spreadsheet.'
                : dataMode === 'api'
                ? 'Template email berhasil disimpan ke server lokal.'
                : 'Template email berhasil disimpan secara lokal di browser ini (belum tersimpan ke Google Spreadsheet).'}
            </div>
          )}
          {saveState === 'error' && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-800"
            >
              Gagal menyimpan template. Periksa koneksi, lalu coba lagi.
            </div>
          )}
          {copiedEmailToast && (
            <div
              role="status"
              className="flex animate-fade items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs font-semibold text-blue-800"
            >
              <Check className="h-4 w-4 text-blue-600" aria-hidden="true" />
              Teks tersalin ke clipboard.
            </div>
          )}
        </div>

        <EmailTemplateSelector
          selectedTemplate={selectedEmailTab}
          onSelect={setSelectedEmailTab}
        />

        {/* Active Template Editor & Live Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
          <EmailEditor
            subject={safeSubject}
            body={safeBody}
            editorMode={emailEditorMode}
            previewHtml={previewHtml}
            onEditorModeChange={setEmailEditorMode}
            onSubjectChange={handleUpdateSubject}
            onBodyChange={handleUpdateBody}
            onInsertSnippet={handleInsertSnippet}
            onInsertVariable={handleInsertVariable}
            onReset={() => handleResetEmailTemplate(selectedEmailTab)}
            onCopyHtml={handleCopyHtml}
            onCopyRendered={handleCopyRendered}
          />

          <EmailPreview
            config={localConfig}
            subject={safeSubject}
            body={safeBody}
            previewHtml={previewHtml}
            onSendTestEmail={onSendTestEmail}
          />
        </div>
      </div>
    </div>
  );
};
