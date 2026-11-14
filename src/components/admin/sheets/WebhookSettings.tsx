import React, { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import type { SystemConfig } from '../../../types/booking';
import type { TestStatus } from '../types';
import { pingAppsScript } from '../utils/pingAppsScript';

interface WebhookSettingsProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<boolean>;
}

export const WebhookSettings: React.FC<WebhookSettingsProps> = ({
  localConfig,
  setLocalConfig,
  onUpdateConfig
}) => {
  const [webhookTestStatus, setWebhookTestStatus] = useState<TestStatus>({ testing: false });

  // Test the URL currently typed in the Sheets tab.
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
    await onUpdateConfig(localConfig);
  };

  return (
    <div className="space-y-3">
      <label className="block text-xs font-semibold text-slate-800">
        URL Webhook Google Apps Script (Web App Deployment URL)
      </label>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="url"
          value={localConfig.googleSheetWebhookUrl}
          onChange={e =>
            setLocalConfig({ ...localConfig, googleSheetWebhookUrl: e.target.value })
          }
          placeholder="https://script.google.com/macros/s/AKfycbx.../exec"
          className="flex-1 px-3 py-2 text-xs font-mono bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20"
        />
        <button
          type="button"
          onClick={handleTestWebhook}
          disabled={webhookTestStatus.testing}
          className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl transition-colors flex items-center justify-center gap-1.5 shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${webhookTestStatus.testing ? 'animate-spin' : ''}`} />
          <span>Uji Koneksi (Test Ping)</span>
        </button>
        <button
          type="button"
          onClick={handleSaveWebhook}
          className="px-4 py-2 text-xs font-semibold text-white bg-[#D81B60] hover:bg-[#C2185B] rounded-xl transition-colors shrink-0"
        >
          Simpan URL
        </button>
      </div>

      {webhookTestStatus.message && (
        <p
          className={`text-xs p-2.5 rounded-lg border ${
            webhookTestStatus.success
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-red-50 text-red-800 border-red-200'
          }`}
        >
          {webhookTestStatus.message}
        </p>
      )}
    </div>
  );
};
