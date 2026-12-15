import React, { useState } from 'react';
import { Check, Loader2, RefreshCw, Save } from 'lucide-react';
import type { SystemConfig } from '@/src/types/booking';
import type { TestStatus } from '@/src/components/admin/types';
import { pingAppsScript } from '@/src/components/admin/utils/pingAppsScript';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { CONFIG_INPUT_CLASS } from '@/src/components/admin/config/shared/fieldStyles';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface WebhookSettingsProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<SystemConfig | null>;
  readOnly?: boolean;
}

type SaveState = { state: 'idle' | 'saving' } | { state: 'success' | 'error'; message: string };

export const WebhookSettings: React.FC<WebhookSettingsProps> = ({
  localConfig,
  setLocalConfig,
  onUpdateConfig,
  readOnly = false
}) => {
  const tr = useAdminGlossary();
  const [webhookTestStatus, setWebhookTestStatus] = useState<TestStatus>({ testing: false });
  const [saveState, setSaveState] = useState<SaveState>({ state: 'idle' });

  // Test the URL currently typed in the Sheets tab (does not save it).
  const handleTestWebhook = async () => {
    const url = (localConfig.googleSheetWebhookUrl || '').trim();
    setWebhookTestStatus({ testing: true });
    const result = await pingAppsScript(url);
    setWebhookTestStatus({
      testing: false,
      success: result.success,
      message: result.message
    });
  };

  const handleSaveWebhook = async () => {
    setSaveState({ state: 'saving' });
    const saved = await onUpdateConfig(localConfig);
    if (saved) setLocalConfig(saved);
    setSaveState(
      saved
        ? {
            state: 'success',
            message:
              tr('URL webhook disimpan. Gunakan "Uji Koneksi" untuk memastikan deployment aktif menjalankan versi Apps Script terbaru.')
          }
        : {
            state: 'error',
            message:
              tr('URL webhook gagal disimpan. Periksa pesan galat di bagian atas, lalu coba lagi.')
          }
    );
  };

  const isSaving = saveState.state === 'saving';

  return (
    <div className="space-y-3">
      <LabelHint
        htmlFor="gas-webhook-url"
        label="URL Webhook Google Apps Script (Web App Deployment)"
        hint="Tempel URL Web App deployment Google Apps Script yang berakhiran /exec. Setelah update kode, buat deployment versi baru agar URL menjalankan kode terbaru."
      />
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id="gas-webhook-url"
          type="url"
          value={localConfig.googleSheetWebhookUrl}
          onChange={e => {
            setLocalConfig({ ...localConfig, googleSheetWebhookUrl: e.target.value });
            if (saveState.state === 'success' || saveState.state === 'error') {
              setSaveState({ state: 'idle' });
            }
          }}
          placeholder="https://script.google.com/macros/s/.../exec"
          className={`${CONFIG_INPUT_CLASS} h-11 flex-1 font-mono text-xs placeholder:font-sans placeholder:text-slate-500 sm:text-[length:var(--text-13)]`}
        />
        <button
          type="button"
          onClick={handleTestWebhook}
          disabled={webhookTestStatus.testing || isSaving}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-700 ring-1 ring-slate-200 transition-colors hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${webhookTestStatus.testing ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>{webhookTestStatus.testing ? 'Menguji…' : 'Uji Koneksi'}</span>
        </button>
        <button
          type="button"
          onClick={handleSaveWebhook}
          disabled={isSaving || webhookTestStatus.testing || readOnly}
          title={readOnly ? tr('Akun hanya-baca tidak dapat menyimpan URL webhook.') : undefined}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : saveState.state === 'success' ? (
            <Check className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Save className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{isSaving ? tr('Menyimpan…') : tr('Simpan URL')}</span>
        </button>
      </div>

      {(saveState.state === 'success' || saveState.state === 'error') && (
        <p
          role={saveState.state === 'error' ? 'alert' : 'status'}
          className={`rounded-xl p-3 text-sm leading-relaxed ${
            saveState.state === 'success'
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200/70'
              : 'bg-red-50 text-red-800 ring-1 ring-red-200/70'
          }`}
        >
          {saveState.message}
        </p>
      )}

      {webhookTestStatus.message && (
        <p
          role={webhookTestStatus.success ? 'status' : 'alert'}
          className={`rounded-xl p-3 text-sm leading-relaxed ${
            webhookTestStatus.success
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200/70'
              : 'bg-red-50 text-red-800 ring-1 ring-red-200/70'
          }`}
        >
          <span className="font-semibold">
            {webhookTestStatus.success ? 'Hasil uji: ' : 'Uji gagal: '}
          </span>
          {webhookTestStatus.message}
        </p>
      )}
    </div>
  );
};
