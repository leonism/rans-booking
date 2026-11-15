import React, { useState } from 'react';
import { Check, Loader2, RefreshCw, Save } from 'lucide-react';
import type { SystemConfig } from '../../../types/booking';
import type { TestStatus } from '../types';
import { pingAppsScript } from '../utils/pingAppsScript';

interface WebhookSettingsProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<boolean>;
}

type SaveState = { state: 'idle' | 'saving' } | { state: 'success' | 'error'; message: string };

export const WebhookSettings: React.FC<WebhookSettingsProps> = ({
  localConfig,
  setLocalConfig,
  onUpdateConfig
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
        ? `${result.message}${result.version ? ` (versi ${result.version})` : ''}`
        : result.message
    });
  };

  const handleSaveWebhook = async () => {
    setSaveState({ state: 'saving' });
    const ok = await onUpdateConfig(localConfig);
    setSaveState(
      ok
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
      <label className="block text-xs font-semibold text-slate-800">
        URL Webhook Google Apps Script (Web App Deployment URL)
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="url"
          value={localConfig.googleSheetWebhookUrl}
          onChange={e => {
            setLocalConfig({ ...localConfig, googleSheetWebhookUrl: e.target.value });
            if (saveState.state === 'success' || saveState.state === 'error') {
              setSaveState({ state: 'idle' });
            }
          }}
          placeholder="https://script.google.com/macros/s/AKfycbx.../exec"
          className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
        />
        <button
          type="button"
          onClick={handleTestWebhook}
          disabled={webhookTestStatus.testing || isSaving}
          className="flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${webhookTestStatus.testing ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>{webhookTestStatus.testing ? 'Menguji…' : 'Uji Koneksi (Test Ping)'}</span>
        </button>
        <button
          type="button"
          onClick={handleSaveWebhook}
          disabled={isSaving || webhookTestStatus.testing}
          className="flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : saveState.state === 'success' ? (
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{isSaving ? 'Menyimpan…' : 'Simpan URL'}</span>
        </button>
      </div>

      {(saveState.state === 'success' || saveState.state === 'error') && (
        <p
          role={saveState.state === 'error' ? 'alert' : 'status'}
          className={`rounded-lg border p-2.5 text-xs leading-relaxed ${
            saveState.state === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          {saveState.message}
        </p>
      )}

      {webhookTestStatus.message && (
        <p
          role={webhookTestStatus.success ? 'status' : 'alert'}
          className={`rounded-lg border p-2.5 text-xs leading-relaxed ${
            webhookTestStatus.success
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          <span className="font-semibold">
            {webhookTestStatus.success ? 'Hasil uji koneksi: ' : 'Uji koneksi gagal: '}
          </span>
          {webhookTestStatus.message}
        </p>
      )}
    </div>
  );
};
