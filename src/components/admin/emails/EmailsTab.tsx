import React, { useState } from 'react';
import { Check, CheckCircle2, Mail, Save } from 'lucide-react';
import { DEFAULT_CONFIG } from '@/src/data/mockDatabase';
import type { DataMode, SystemConfig } from '@/src/types/booking';
import { Skeleton } from '@/src/components/ui/skeleton';
import { ConfirmDialog } from '@/src/components/admin/shared/ConfirmDialog';
import { UndoToast } from '@/src/components/admin/shared/UndoToast';
import { useUndoAction } from '@/src/hooks/useUndoAction';
import { EmailTemplateSelector } from '@/src/components/admin/emails/EmailTemplateSelector';
import { EmailEditor } from '@/src/components/admin/emails/EmailEditor';
import { EmailPreview } from '@/src/components/admin/emails/EmailPreview';
import { renderEmailPreview, renderEmailPreviewDocument } from '@/src/components/admin/utils/emailPreview';
import type { EmailEditorMode, EmailTemplateKey } from '@/src/components/admin/types';

interface EmailsTabProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<SystemConfig | null>;
  onSendTestEmail: (subject: string, body: string) => Promise<{ ok: boolean; message: string }>;
  hasUnsavedChanges?: boolean;
  dataMode?: DataMode | null;
  isLoading?: boolean;
  readOnly?: boolean;
  canSendTest?: boolean;
}

export const EmailsTab: React.FC<EmailsTabProps> = ({
  localConfig,
  setLocalConfig,
  onUpdateConfig,
  onSendTestEmail,
  hasUnsavedChanges = false,
  dataMode = null,
  isLoading = false,
  readOnly = false,
  canSendTest = true
}) => {
  const [selectedEmailTab, setSelectedEmailTab] = useState<EmailTemplateKey>('pendingRegistration');
  const [emailEditorMode, setEmailEditorMode] = useState<EmailEditorMode>('preview');
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [copiedEmailToast, setCopiedEmailToast] = useState<boolean>(false);
  const [resetConfirmTemplate, setResetConfirmTemplate] = useState<EmailTemplateKey | null>(null);
  const { undoAction, showUndoAction, dismissUndoAction, handleUndoAction } = useUndoAction();

  if (isLoading) {
    return (
      <div className="space-y-4 sm:space-y-6" aria-busy="true" aria-label="Memuat template email">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-surface sm:p-5 md:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-2">
              <Skeleton className="h-5 w-56" />
              <Skeleton className="h-3 w-72 max-w-full" />
            </div>
            <Skeleton className="h-10 w-28 rounded-xl" />
          </div>
          <div className="grid gap-4 lg:grid-cols-[280px,1fr]">
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full rounded-xl" />
              ))}
            </div>
            <div className="space-y-3">
              <Skeleton className="h-10 w-full rounded-xl" />
              <Skeleton className="h-10 w-2/3 rounded-xl" />
              <Skeleton className="h-72 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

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
    setLocalConfig(prev => {
      const prevTemplates = prev.emailTemplates || defTemplates;
      const prevActive = {
        ...defTemplates[selectedEmailTab],
        ...(prevTemplates[selectedEmailTab] || {})
      };
      return {
        ...prev,
        emailTemplates: {
          pendingRegistration: { ...defTemplates.pendingRegistration, ...(prevTemplates.pendingRegistration || {}) },
          approvalNotification: { ...defTemplates.approvalNotification, ...(prevTemplates.approvalNotification || {}) },
          scheduleChange: { ...defTemplates.scheduleChange, ...(prevTemplates.scheduleChange || {}) },
          cancellation: { ...defTemplates.cancellation, ...(prevTemplates.cancellation || {}) },
          rejectionNotification: { ...defTemplates.rejectionNotification, ...(prevTemplates.rejectionNotification || {}) },
          visitReminder: { ...defTemplates.visitReminder, ...(prevTemplates.visitReminder || {}) },
          thankYouNote: { ...defTemplates.thankYouNote, ...(prevTemplates.thankYouNote || {}) },
          [selectedEmailTab]: {
            ...prevActive,
            subject: newSubject
          }
        }
      };
    });
  };

  const handleUpdateBody = (newBody: string) => {
    setLocalConfig(prev => {
      const prevTemplates = prev.emailTemplates || defTemplates;
      const prevActive = {
        ...defTemplates[selectedEmailTab],
        ...(prevTemplates[selectedEmailTab] || {})
      };
      return {
        ...prev,
        emailTemplates: {
          pendingRegistration: { ...defTemplates.pendingRegistration, ...(prevTemplates.pendingRegistration || {}) },
          approvalNotification: { ...defTemplates.approvalNotification, ...(prevTemplates.approvalNotification || {}) },
          scheduleChange: { ...defTemplates.scheduleChange, ...(prevTemplates.scheduleChange || {}) },
          cancellation: { ...defTemplates.cancellation, ...(prevTemplates.cancellation || {}) },
          rejectionNotification: { ...defTemplates.rejectionNotification, ...(prevTemplates.rejectionNotification || {}) },
          visitReminder: { ...defTemplates.visitReminder, ...(prevTemplates.visitReminder || {}) },
          thankYouNote: { ...defTemplates.thankYouNote, ...(prevTemplates.thankYouNote || {}) },
          [selectedEmailTab]: {
            ...prevActive,
            body: newBody
          }
        }
      };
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

  const buildSaveConfig = (): SystemConfig => {
    const currentTemplates = localConfig.emailTemplates || defTemplates;
    return {
      ...localConfig,
      emailTemplates: {
        pendingRegistration: { ...defTemplates.pendingRegistration, ...(currentTemplates.pendingRegistration || {}) },
        approvalNotification: { ...defTemplates.approvalNotification, ...(currentTemplates.approvalNotification || {}) },
        scheduleChange: { ...defTemplates.scheduleChange, ...(currentTemplates.scheduleChange || {}) },
        cancellation: { ...defTemplates.cancellation, ...(currentTemplates.cancellation || {}) },
        rejectionNotification: { ...defTemplates.rejectionNotification, ...(currentTemplates.rejectionNotification || {}) },
        visitReminder: { ...defTemplates.visitReminder, ...(currentTemplates.visitReminder || {}) },
        thankYouNote: { ...defTemplates.thankYouNote, ...(currentTemplates.thankYouNote || {}) }
      }
    };
  };

  // Dedicated Save for Email Templates
  const handleSaveEmailTemplates = async () => {
    setSaveState('saving');
    const saved = await onUpdateConfig(buildSaveConfig());
    setSaveState(saved ? 'success' : 'error');
    if (saved) {
      setLocalConfig(saved);
      window.setTimeout(() => setSaveState('idle'), 3000);
    }
  };

  // Reset Email Template to Default (replaces editor content and saves)
  const handleResetEmailTemplate = (templateKey: EmailTemplateKey) => {
    if (!DEFAULT_CONFIG.emailTemplates || readOnly) return;
    setResetConfirmTemplate(templateKey);
  };

  const confirmResetEmailTemplate = async (templateKey: EmailTemplateKey) => {
    if (!DEFAULT_CONFIG.emailTemplates) return;

    const defaultTpl = DEFAULT_CONFIG.emailTemplates[templateKey];
    const base = buildSaveConfig();
    const previousTpl = base.emailTemplates?.[templateKey] ? { ...base.emailTemplates[templateKey] } : null;
    const updated: SystemConfig = {
      ...base,
      emailTemplates: {
        ...base.emailTemplates!,
        [templateKey]: { ...defaultTpl }
      }
    };
    setLocalConfig(updated);
    setSaveState('saving');
    const saved = await onUpdateConfig(updated);
    setSaveState(saved ? 'success' : 'error');
    if (saved) {
      setLocalConfig(saved);
      window.setTimeout(() => setSaveState('idle'), 3000);
      if (previousTpl) {
        showUndoAction('Template email dikembalikan ke bawaan.', async () => {
          let restored: SystemConfig | null = null;
          setLocalConfig((prev) => {
            restored = {
              ...prev,
              emailTemplates: {
                ...prev.emailTemplates!,
                [templateKey]: { ...previousTpl }
              }
            };
            return restored;
          });
          const toSave = restored;
          if (!toSave) return;
          setSaveState('saving');
          const restoredSaved = await onUpdateConfig(toSave);
          setSaveState(restoredSaved ? 'success' : 'error');
          if (restoredSaved) {
            setLocalConfig(restoredSaved);
            window.setTimeout(() => setSaveState('idle'), 3000);
          }
        });
      }
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-surface sm:p-5 md:space-y-5 md:p-6">
        <div className="flex flex-col gap-3 pb-3 sm:flex-row sm:items-start sm:justify-between sm:pb-4">
          <div className={`min-w-0 ${!readOnly && !(hasUnsavedChanges && saveState !== 'success') ? 'hidden md:block' : ''}`}>
            <div className="hidden md:block">
              <h2 className="flex items-center gap-2 font-jakarta text-[20px] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900">
                <Mail className="h-4 w-4 text-brand-dark" aria-hidden="true" />
                <span>Template Email Notifikasi</span>
              </h2>
              <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[13px]">
                Sesuaikan email untuk pending, persetujuan, penolakan, dan ucapan terima kasih.
              </p>
            </div>
            {readOnly && (
              <p className="text-xs font-medium text-sky-700 md:mt-1.5">Mode hanya-baca: template tidak dapat disimpan.</p>
            )}
            {!readOnly && hasUnsavedChanges && saveState !== 'success' && (
              <p className="text-xs font-medium text-amber-700 md:mt-1.5">Ada perubahan template yang belum disimpan.</p>
            )}
          </div>

          <button
            type="button"
            onClick={handleSaveEmailTemplates}
            disabled={saveState === 'saving' || readOnly}
            title={readOnly ? 'Akun hanya-baca tidak dapat menyimpan template.' : undefined}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-[color,background-color,transform] duration-150 hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-10 sm:text-[13px]"
          >
            {saveState === 'saving' ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{saveState === 'saving' ? 'Menyimpan…' : 'Simpan Template'}</span>
          </button>
        </div>

        <div aria-live="polite" className="space-y-2">
          {saveState === 'success' && (
            <div
              role="status"
              className="flex animate-fade items-start gap-2 rounded-xl bg-emerald-50 p-3 text-sm font-medium text-emerald-800 ring-1 ring-emerald-200/70"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              <span>
                {dataMode === 'webhook'
                  ? 'Template email tersimpan ke Google Spreadsheet.'
                  : dataMode === 'api'
                  ? 'Template email tersimpan ke server lokal.'
                  : 'Template email tersimpan secara lokal di browser ini (belum ke Google Spreadsheet).'}
              </span>
            </div>
          )}
          {saveState === 'error' && (
            <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-800 ring-1 ring-red-200/70">
              Gagal menyimpan template. Periksa koneksi, lalu coba lagi.
            </div>
          )}
          {copiedEmailToast && (
            <div role="status" className="flex animate-fade items-center gap-2 rounded-xl bg-blue-50 p-3 text-sm font-medium text-blue-800 ring-1 ring-blue-200/70">
              <Check className="h-4 w-4 text-blue-600" aria-hidden="true" />
              Teks tersalin ke clipboard.
            </div>
          )}
        </div>

        <EmailTemplateSelector selectedTemplate={selectedEmailTab} onSelect={setSelectedEmailTab} />

        <div className="grid grid-cols-1 gap-4 pt-1 lg:grid-cols-2 lg:gap-6">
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

          <div className="hidden md:block">
            <EmailPreview
              config={localConfig}
              subject={safeSubject}
              body={safeBody}
              previewHtml={previewHtml}
              onSendTestEmail={onSendTestEmail}
              canSendTest={canSendTest && !readOnly}
            />
          </div>
        </div>
      </div>

      {resetConfirmTemplate && (
        <ConfirmDialog
          title="Kembalikan Template ke Bawaan"
          description="Kembalikan template ini ke bawaan dan simpan perubahan? Isi template saat ini akan diganti."
          confirmLabel="Kembalikan & Simpan"
          tone="danger"
          busy={saveState === 'saving'}
          onCancel={() => setResetConfirmTemplate(null)}
          onConfirm={() => {
            const key = resetConfirmTemplate;
            setResetConfirmTemplate(null);
            if (key) void confirmResetEmailTemplate(key);
          }}
        />
      )}
      {undoAction && (
        <UndoToast
          message={undoAction.message}
          onUndo={handleUndoAction}
          onDismiss={dismissUndoAction}
          disabled={saveState === 'saving'}
        />
      )}
    </div>
  );
};
