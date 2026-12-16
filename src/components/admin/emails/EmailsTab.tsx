import React from 'react';
import { useI18n } from '@/src/i18n/LanguageContext';
import { Check, CheckCircle2, Loader2, Mail, RotateCcw, Save } from 'lucide-react';
import type { DataMode, SystemConfig } from '@/src/types/booking';
import { Skeleton } from '@/src/components/ui/skeleton';
import { ConfirmDialog } from '@/src/components/admin/shared/ConfirmDialog';
import { UndoToast } from '@/src/components/admin/shared/UndoToast';
import { EmailTemplateSelector } from '@/src/components/admin/emails/EmailTemplateSelector';
import { EmailEditor } from '@/src/components/admin/emails/EmailEditor';
import { EmailPreview } from '@/src/components/admin/emails/EmailPreview';
import { useEmailsTab } from '@/src/components/admin/emails/useEmailsTab';

interface EmailsTabProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<SystemConfig | null>;
  onSendTestEmail: (subject: string, body: string, additionalRecipients?: string[]) => Promise<{ ok: boolean; message: string }>;
  onCancelChanges?: () => void;
  hasUnsavedChanges?: boolean;
  dataMode?: DataMode | null;
  isLoading?: boolean;
  readOnly?: boolean;
  canSendTest?: boolean;
  /** Render only the editor body; the parent shell owns the card, header, and save controls. */
  embedded?: boolean;
}

export const EmailsTab: React.FC<EmailsTabProps> = ({
  localConfig, setLocalConfig, onUpdateConfig, onSendTestEmail, onCancelChanges,
  hasUnsavedChanges = false, dataMode = null, isLoading = false, readOnly = false, canSendTest = true,
  embedded = false
}) => {
  const { t } = useI18n();
  const vm = useEmailsTab({ localConfig, setLocalConfig, onUpdateConfig, readOnly });

  const handleCancel = () => {
    onCancelChanges?.();
    vm.resetSaveState();
  };

  if (isLoading && !embedded) {
    return (
      <div className="space-y-4 sm:space-y-6" aria-busy="true" aria-label={String(t('admin.emails.loading'))}>
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-surface sm:p-5 md:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-2"><Skeleton className="h-5 w-56" /><Skeleton className="h-3 w-72 max-w-full" /></div>
            <Skeleton className="h-10 w-28 rounded-xl" />
          </div>
          <div className="grid gap-4 lg:grid-cols-[280px,1fr]">
            <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-14 w-full rounded-xl" />)}</div>
            <div className="space-y-3"><Skeleton className="h-10 w-full rounded-xl" /><Skeleton className="h-10 w-2/3 rounded-xl" /><Skeleton className="h-72 w-full rounded-xl" /></div>
          </div>
        </div>
      </div>
    );
  }

  const editor = (
    <>
      {embedded && (
        <div aria-live="polite" className="space-y-2">
          {vm.copiedEmailToast && <div role="status" className="flex animate-fade items-center gap-2 rounded-xl bg-blue-50 p-3 text-sm font-medium text-blue-800 ring-1 ring-blue-200/70"><Check className="h-4 w-4 text-blue-600" aria-hidden="true" />{String(t('admin.emails.copied'))}</div>}
          {vm.saveState === 'error' && <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-800 ring-1 ring-red-200/70">{String(t('admin.emails.saveFailed'))}</div>}
        </div>
      )}

      <EmailTemplateSelector selectedTemplate={vm.selectedEmailTab} onSelect={vm.setSelectedEmailTab} />

      <div className="grid grid-cols-1 gap-4 pt-1 lg:grid-cols-2 lg:gap-6">
        <EmailEditor
          subject={vm.safeSubject}
          body={vm.safeBody}
          editorMode={vm.emailEditorMode}
          previewHtml={vm.previewHtml}
          onEditorModeChange={vm.setEmailEditorMode}
          onSubjectChange={vm.handleUpdateSubject}
          onBodyChange={vm.handleUpdateBody}
          onInsertSnippet={vm.handleInsertSnippet}
          onInsertVariable={vm.handleInsertVariable}
          onReset={() => vm.handleResetEmailTemplate(vm.selectedEmailTab)}
          onCopyHtml={vm.handleCopyHtml}
          onCopyRendered={vm.handleCopyRendered}
        />
        <div className="hidden md:block">
          <EmailPreview
            config={localConfig}
            subject={vm.safeSubject}
            body={vm.safeBody}
            previewHtml={vm.previewHtml}
            onSendTestEmail={onSendTestEmail}
            canSendTest={canSendTest && !readOnly}
            onChangeAdditionalRecipients={readOnly ? undefined : (recipients) => setLocalConfig((prev): SystemConfig => ({ ...prev, notificationSettings: { ...prev.notificationSettings, adminRecipients: recipients } as SystemConfig['notificationSettings'] }))}
          />
        </div>
      </div>

      {vm.resetConfirmTemplate && (
        <ConfirmDialog
          title={String(t('admin.emails.resetTitle'))}
          description={String(t('admin.emails.resetDescription'))}
          confirmLabel={String(t('admin.emails.resetConfirm'))}
          tone="danger"
          busy={vm.saveState === 'saving'}
          onCancel={() => vm.setResetConfirmTemplate(null)}
          onConfirm={() => { const key = vm.resetConfirmTemplate; vm.setResetConfirmTemplate(null); if (key) void vm.confirmResetEmailTemplate(key); }}
        />
      )}
      {vm.undoAction && <UndoToast message={vm.undoAction.message} onUndo={() => void vm.handleUndoAction()} onDismiss={vm.dismissUndoAction} disabled={vm.saveState === 'saving'} />}
    </>
  );

  if (embedded) {
    return <div className="space-y-4 sm:space-y-5">{editor}</div>;
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-surface sm:p-5 md:space-y-5 md:p-6">
        <div className="flex flex-col gap-3 pb-3 sm:flex-row sm:items-start sm:justify-between sm:pb-4">
          <div className={`min-w-0 ${!readOnly && !(hasUnsavedChanges && vm.saveState !== 'success') ? 'hidden md:block' : ''}`}>
            <div className="hidden md:block">
              <h2 className="flex items-center gap-2 font-jakarta text-[length:var(--text-20)] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900">
                <Mail className="h-4 w-4 text-brand-dark" aria-hidden="true" />
                <span>{String(t('admin.nav.emails'))}</span>
              </h2>
              <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">{String(t('admin.emails.subtitle'))}</p>
            </div>
            {readOnly && <p className="text-xs font-medium text-sky-700 md:mt-1.5">{String(t('admin.emails.readOnly'))}</p>}
            {!readOnly && hasUnsavedChanges && vm.saveState !== 'success' && <p className="text-xs font-medium text-amber-700 md:mt-1.5">{String(t('admin.emails.unsaved'))}</p>}
          </div>
          <div className="flex w-full shrink-0 items-center gap-2 sm:w-auto">
            <button
              type="button"
              onClick={handleCancel}
              disabled={readOnly || vm.saveState === 'saving' || !hasUnsavedChanges}
              title={readOnly ? String(t('admin.emails.cancelReadOnly')) : !hasUnsavedChanges ? String(t('admin.config.cancelNothing')) : String(t('admin.emails.cancelHint'))}
              className={[
                'inline-flex min-h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-2.5',
                'text-sm font-semibold text-white shadow-sm transition-[color,background-color,transform] duration-150',
                'hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary',
                'active:scale-[var(--scale-press-xs)] disabled:cursor-not-allowed disabled:opacity-60',
                'sm:min-h-10 sm:w-[11.75rem] sm:flex-none sm:text-[length:var(--text-13)] motion-reduce:transition-none motion-reduce:active:scale-100',
              ].join(' ')}
            >
              <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{String(t('admin.config.cancel'))}</span>
            </button>
            <button
              type="button"
              onClick={() => void vm.handleSaveEmailTemplates()}
              disabled={vm.saveState === 'saving' || readOnly}
              aria-busy={vm.saveState === 'saving' || undefined}
              title={readOnly ? String(t('admin.emails.saveReadOnly')) : undefined}
              className={[
                'inline-flex min-h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5',
                'text-sm font-semibold text-white shadow-sm transition-[color,background-color,transform] duration-150',
                'focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[var(--scale-press-xs)] disabled:cursor-not-allowed disabled:opacity-60',
                'sm:min-h-10 sm:w-[11.75rem] sm:flex-none sm:text-[length:var(--text-13)] motion-reduce:transition-none motion-reduce:active:scale-100',
                vm.saveState === 'success' ? 'bg-emerald-600 hover:bg-emerald-700 focus-visible:outline-emerald-700' : 'bg-brand-primary hover:bg-brand-dark focus-visible:outline-brand-primary',
              ].join(' ')}
            >
              {vm.saveState === 'saving' ? <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" /> : vm.saveState === 'success' ? <Check className="h-4 w-4 shrink-0 animate-pop" aria-hidden="true" /> : <Save className="h-4 w-4 shrink-0" aria-hidden="true" />}
              <span>{vm.saveState === 'saving' ? String(t('admin.config.saving')) : vm.saveState === 'success' ? String(t('admin.config.saved')) : String(t('admin.config.save'))}</span>
            </button>
          </div>
        </div>

        <div aria-live="polite" className="space-y-2">
          {vm.saveState === 'success' && (
            <div role="status" className="flex animate-fade items-start gap-2 rounded-xl bg-emerald-50 p-3 text-sm font-medium text-emerald-800 ring-1 ring-emerald-200/70">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              <span>{String(t(dataMode === 'webhook' ? 'admin.emails.savedWebhook' : dataMode === 'api' ? 'admin.emails.savedApi' : 'admin.emails.savedLocal'))}</span>
            </div>
          )}
          {vm.saveState === 'error' && <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-800 ring-1 ring-red-200/70">{String(t('admin.emails.saveFailed'))}</div>}
          {vm.copiedEmailToast && <div role="status" className="flex animate-fade items-center gap-2 rounded-xl bg-blue-50 p-3 text-sm font-medium text-blue-800 ring-1 ring-blue-200/70"><Check className="h-4 w-4 text-blue-600" aria-hidden="true" />{String(t('admin.emails.copied'))}</div>}
        </div>

        {editor}
      </div>
    </div>
  );
};
