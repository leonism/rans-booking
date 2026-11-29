import React, { useState } from 'react';
import { Check, Info, Loader2, Save } from 'lucide-react';
import type { SystemConfig } from '@/src/types/booking';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';

interface SpreadsheetIdSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<SystemConfig | null>;
  readOnly?: boolean;
}

type SaveState = 'idle' | 'saving' | 'success' | 'error';

export const SpreadsheetIdSection: React.FC<SpreadsheetIdSectionProps> = ({
  localConfig,
  setLocalConfig,
  onUpdateConfig,
  readOnly = false
}) => {
  const [saveState, setSaveState] = useState<SaveState>('idle');

  // Dedicated Save for Spreadsheet ID
  const handleSaveSheetId = async () => {
    setSaveState('saving');
    const saved = await onUpdateConfig(localConfig);
    setSaveState(saved ? 'success' : 'error');
    if (saved) {
      setLocalConfig(saved);
      window.setTimeout(() => setSaveState('idle'), 3000);
    }
  };

  return (
    <div className="space-y-3 rounded-xl bg-slate-50/80 p-4 ring-1 ring-slate-200/70">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700 sm:text-[length:var(--text-13)]">
            <label htmlFor="google-sheet-id">
              Google Spreadsheet ID <span className="font-normal text-slate-500">(opsional jika container-bound)</span>
            </label>
            <Tooltip placement="top">
              <TooltipTrigger>
                <button
                  type="button"
                  className="inline-flex h-4 w-4 items-center justify-center rounded-full text-slate-400 transition-colors hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
                  aria-label="Info: Google Spreadsheet ID"
                >
                  <Info className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </TooltipTrigger>
              <TooltipContent showArrow className="max-w-[var(--size-tooltip-max)] text-left font-normal">
                ID Spreadsheet tujuan sinkronisasi data. Wajib untuk Apps Script standalone; kosongkan jika script terikat langsung ke Spreadsheet (container-bound).
              </TooltipContent>
            </Tooltip>
          </span>
          <span className="mt-0.5 block text-xs leading-snug text-slate-500">
            Wajib diisi untuk script standalone dari <code className="font-mono text-brand-dark">script.google.com</code>. Kosongkan jika dari menu Extensions di Sheet.
          </span>
        </div>
        {saveState === 'success' && (
          <span
            role="status"
            aria-live="polite"
            className="inline-flex animate-fade items-center gap-1 self-start rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200/70 sm:self-auto"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" /> Tersimpan
          </span>
        )}
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id="google-sheet-id"
          type="text"
          value={localConfig.googleSheetId || ''}
          onChange={e => {
            setLocalConfig({ ...localConfig, googleSheetId: e.target.value.trim() });
            if (saveState === 'error' || saveState === 'success') setSaveState('idle');
          }}
          placeholder="Contoh: 1B720VxQYyT5f8..."
          className="h-11 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 placeholder:font-sans placeholder:text-slate-500 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[length:var(--text-13)]"
        />
        <button
          type="button"
          onClick={handleSaveSheetId}
          disabled={saveState === 'saving' || readOnly}
          title={readOnly ? 'Akun hanya-baca tidak dapat menyimpan Spreadsheet ID.' : undefined}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark active:scale-[var(--scale-press-xs)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saveState === 'saving' ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : saveState === 'success' ? (
            <Check className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Save className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{saveState === 'saving' ? 'Menyimpan…' : 'Simpan ID'}</span>
        </button>
      </div>
      {saveState === 'error' && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200/70">
          ID Spreadsheet gagal disimpan. Periksa pesan galat di bagian atas, lalu coba lagi.
        </p>
      )}
    </div>
  );
};
