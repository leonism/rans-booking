import React, { useState } from 'react';
import { Check, Loader2, Save } from 'lucide-react';
import type { SystemConfig } from '../../../types/booking';

interface SpreadsheetIdSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<boolean>;
}

type SaveState = 'idle' | 'saving' | 'success' | 'error';

export const SpreadsheetIdSection: React.FC<SpreadsheetIdSectionProps> = ({
  localConfig,
  setLocalConfig,
  onUpdateConfig
}) => {
  const [saveState, setSaveState] = useState<SaveState>('idle');

  // Dedicated Save for Spreadsheet ID
  const handleSaveSheetId = async () => {
    setSaveState('saving');
    const ok = await onUpdateConfig(localConfig);
    setSaveState(ok ? 'success' : 'error');
    if (ok) window.setTimeout(() => setSaveState('idle'), 3000);
  };

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <label className="block text-xs font-semibold text-slate-800">
            Google Spreadsheet ID (Opsional jika Script Standalone)
          </label>
          <span className="text-xs text-slate-500">
            Wajib diisi jika Anda membuat script dari{' '}
            <code className="text-brand-dark">script.google.com</code>. Kosongkan jika dibuat via menu
            Extensions Sheet (Container-bound).
          </span>
        </div>
        {saveState === 'success' && (
          <span
            role="status"
            aria-live="polite"
            className="flex animate-fade items-center gap-1 self-start rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 sm:self-auto"
          >
            <Check className="h-3 w-3" aria-hidden="true" /> ID Spreadsheet tersimpan
          </span>
        )}
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={localConfig.googleSheetId || ''}
          onChange={e => {
            setLocalConfig({ ...localConfig, googleSheetId: e.target.value.trim() });
            if (saveState === 'error' || saveState === 'success') setSaveState('idle');
          }}
          placeholder="Contoh: 1B720VxQYyT5f8aBcDeFgHiJkLmNoPqRsTuVwXyZ"
          className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
        />
        <button
          type="button"
          onClick={handleSaveSheetId}
          disabled={saveState === 'saving'}
          className="flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2 text-xs font-semibold text-white shadow-2xs transition-all hover:bg-brand-dark active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
        >
          {saveState === 'saving' ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : saveState === 'success' ? (
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{saveState === 'saving' ? 'Menyimpan…' : 'Simpan ID Spreadsheet'}</span>
        </button>
      </div>
      {saveState === 'error' && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-800"
        >
          ID Spreadsheet gagal disimpan. Periksa pesan galat di bagian atas, lalu coba lagi.
        </p>
      )}
    </div>
  );
};
