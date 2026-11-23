import React, { useState } from 'react';
import { Check, Info, Loader2, RefreshCw, Save } from 'lucide-react';
import type { SystemConfig } from '@/src/types/booking';
import type { TestStatus } from '@/src/components/admin/types';
import { pingAppsScript } from '@/src/components/admin/utils/pingAppsScript';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';

interface WebhookSettingsProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<SystemConfig | null>;
  readOnly?: boolean;
}

type SaveState = { state: 'idle' | 'saving' } | { state: 'success' | 'error'; message: string };

const LabelHint: React.FC<{ label: string; hint: string; htmlFor?: string }> = ({ label, hint, htmlFor }) => (
  <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700 sm:text-[13px]">
    <label htmlFor={htmlFor}>{label}</label>
    <Tooltip placement="top">
      <TooltipTrigger>
        <button
          type="button"
          className="inline-flex h-4 w-4 items-center justify-center rounded-full text-slate-400 transition-colors hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
          aria-label={`Info: ${label}`}
        >
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent showArrow className="max-w-[18rem] text-left font-normal">
        {hint}
      </TooltipContent>
    </Tooltip>
  </span>
);

export const WebhookSettings: React.FC<WebhookSettingsProps> = ({
  localConfig,
  setLocalConfig,
  onUpdateConfig,
  readOnly = false
}) => {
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
      message: result.success
        ? `${result.message}${result.version ? ` (versi ${result.version}${result.buildId ? ` · build ${result.buildId}` : ''})` : ''}`
        : result.message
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
              'URL webhook disimpan. Gunakan "Uji Koneksi" untuk memastikan deployment aktif menjalankan versi Apps Script terbaru.'
          }
        : {
            state: 'error',
            message:
              'URL webhook gagal disimpan. Periksa pesan galat di bagian atas, lalu coba lagi.'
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
          className="h-11 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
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
          title={readOnly ? 'Akun hanya-baca tidak dapat menyimpan URL webhook.' : undefined}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : saveState.state === 'success' ? (
            <Check className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Save className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{isSaving ? 'Menyimpan…' : 'Simpan URL'}</span>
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
