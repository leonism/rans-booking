import { useState } from 'react';
import { DEFAULT_CONFIG } from '@/src/data/mockDatabase';
import type { SystemConfig } from '@/src/types/booking';
import { useUndoAction } from '@/src/hooks/useUndoAction';
import { renderEmailPreview, renderEmailPreviewDocument } from '@/src/components/admin/utils/emailPreview';
import type { EmailEditorMode, EmailTemplateKey } from '@/src/components/admin/types';

interface Args {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<SystemConfig | null>;
  readOnly?: boolean;
}

export function useEmailsTab({ localConfig, setLocalConfig, onUpdateConfig, readOnly = false }: Args) {
  const [selectedEmailTab, setSelectedEmailTab] = useState<EmailTemplateKey>('pendingRegistration');
  const [emailEditorMode, setEmailEditorMode] = useState<EmailEditorMode>('preview');
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [copiedEmailToast, setCopiedEmailToast] = useState<boolean>(false);
  const [resetConfirmTemplate, setResetConfirmTemplate] = useState<EmailTemplateKey | null>(null);
  const { undoAction, showUndoAction, dismissUndoAction, handleUndoAction } = useUndoAction();

  const defTemplates = DEFAULT_CONFIG.emailTemplates!;
  const rawTemplates = localConfig.emailTemplates || defTemplates;
  const activeTemplate = { ...defTemplates[selectedEmailTab], ...(rawTemplates[selectedEmailTab] || {}) };
  const safeBody = String(activeTemplate.body || '');
  const safeSubject = String(activeTemplate.subject || '');
  const previewHtml = renderEmailPreviewDocument(safeBody, localConfig);

  const mergeAllTemplates = (prev: SystemConfig) => {
    const prevTemplates = prev.emailTemplates || defTemplates;
    return {
      pendingRegistration: { ...defTemplates.pendingRegistration, ...(prevTemplates.pendingRegistration || {}) },
      approvalNotification: { ...defTemplates.approvalNotification, ...(prevTemplates.approvalNotification || {}) },
      scheduleChange: { ...defTemplates.scheduleChange, ...(prevTemplates.scheduleChange || {}) },
      cancellation: { ...defTemplates.cancellation, ...(prevTemplates.cancellation || {}) },
      rejectionNotification: { ...defTemplates.rejectionNotification, ...(prevTemplates.rejectionNotification || {}) },
      visitReminder: { ...defTemplates.visitReminder, ...(prevTemplates.visitReminder || {}) },
      thankYouNote: { ...defTemplates.thankYouNote, ...(prevTemplates.thankYouNote || {}) }
    };
  };

  const updateActive = (patch: Partial<{ subject: string; body: string }>) => {
    setLocalConfig(prev => {
      const prevTemplates = prev.emailTemplates || defTemplates;
      const prevActive = { ...defTemplates[selectedEmailTab], ...(prevTemplates[selectedEmailTab] || {}) };
      return { ...prev, emailTemplates: { ...mergeAllTemplates(prev), [selectedEmailTab]: { ...prevActive, ...patch } } };
    });
  };

  const buildSaveConfig = (): SystemConfig => ({ ...localConfig, emailTemplates: mergeAllTemplates(localConfig) });

  const handleSaveEmailTemplates = async () => {
    setSaveState('saving');
    const saved = await onUpdateConfig(buildSaveConfig());
    setSaveState(saved ? 'success' : 'error');
    if (saved) { setLocalConfig(saved); window.setTimeout(() => setSaveState('idle'), 3000); }
  };

  const handleResetEmailTemplate = (templateKey: EmailTemplateKey) => {
    if (!DEFAULT_CONFIG.emailTemplates || readOnly) return;
    setResetConfirmTemplate(templateKey);
  };

  const confirmResetEmailTemplate = async (templateKey: EmailTemplateKey) => {
    if (!DEFAULT_CONFIG.emailTemplates) return;
    const defaultTpl = DEFAULT_CONFIG.emailTemplates[templateKey];
    const base = buildSaveConfig();
    const previousTpl = base.emailTemplates?.[templateKey] ? { ...base.emailTemplates[templateKey] } : null;
    const updated: SystemConfig = { ...base, emailTemplates: { ...base.emailTemplates!, [templateKey]: { ...defaultTpl } } };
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
            restored = { ...prev, emailTemplates: { ...prev.emailTemplates!, [templateKey]: { ...previousTpl } } };
            return restored;
          });
          const toSave = restored;
          if (!toSave) return;
          setSaveState('saving');
          const restoredSaved = await onUpdateConfig(toSave);
          setSaveState(restoredSaved ? 'success' : 'error');
          if (restoredSaved) { setLocalConfig(restoredSaved); window.setTimeout(() => setSaveState('idle'), 3000); }
        });
      }
    }
  };

  const copyToast = () => { setCopiedEmailToast(true); setTimeout(() => setCopiedEmailToast(false), 3000); };

  return {
    selectedEmailTab, setSelectedEmailTab, emailEditorMode, setEmailEditorMode,
    saveState, copiedEmailToast, resetConfirmTemplate, setResetConfirmTemplate,
    undoAction, dismissUndoAction, handleUndoAction,
    safeSubject, safeBody, previewHtml,
    resetSaveState: () => setSaveState('idle'),
    handleUpdateSubject: (v: string) => updateActive({ subject: v }),
    handleUpdateBody: (v: string) => updateActive({ body: v }),
    handleInsertSnippet: (snippet: string) => updateActive({ body: safeBody + '\n' + snippet }),
    handleInsertVariable: (varTag: string) => updateActive({ body: safeBody + ' ' + varTag }),
    handleCopyHtml: () => { navigator.clipboard.writeText(safeBody); copyToast(); },
    handleCopyRendered: () => { navigator.clipboard.writeText(`Subject: ${renderEmailPreview(safeSubject, localConfig)}\n\n${renderEmailPreview(safeBody, localConfig)}`); copyToast(); },
    handleSaveEmailTemplates, handleResetEmailTemplate, confirmResetEmailTemplate
  };
}
