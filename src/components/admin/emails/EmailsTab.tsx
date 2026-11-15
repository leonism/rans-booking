import React, { useState } from 'react';
import { Check, Mail, Save } from 'lucide-react';
import { DEFAULT_CONFIG } from '../../../data/mockDatabase';
import type { SystemConfig } from '../../../types/booking';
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
}

export const EmailsTab: React.FC<EmailsTabProps> = ({
  localConfig,
  setLocalConfig,
  onUpdateConfig,
  onSendTestEmail,
  hasUnsavedChanges = false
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

          <div className="flex flex-wrap items-center gap-2" aria-live="polite">
            {saveState === 'success' && (
              <span
                role="status"
                className="flex animate-fade items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" /> Template disimpan
              </span>
            )}
            {saveState === 'error' && (
              <span
                role="alert"
                className="rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700"
              >
                Gagal menyimpan template
              </span>
            )}
            {copiedEmailToast && (
              <span
                role="status"
                className="flex animate-fade items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" /> Teks tersalin
              </span>
            )}
            <button
              type="button"
              onClick={handleSaveEmailTemplates}
              disabled={saveState === 'saving'}
              className="flex items-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2 text-xs font-bold text-white shadow-2xs transition-all hover:bg-brand-dark active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
            >
              {saveState === 'saving' ? (
                <span
                  className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white"
                  aria-hidden="true"
                />
              ) : (
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{saveState === 'saving' ? 'Menyimpan…' : 'Simpan Perubahan Template'}</span>
            </button>
          </div>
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
