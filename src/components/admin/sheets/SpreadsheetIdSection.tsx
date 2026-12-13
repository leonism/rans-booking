import React, { useState } from 'react';
import { Check, Loader2, Save } from 'lucide-react';
import type { SystemConfig } from '@/src/types/booking';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { CONFIG_HELP_CLASS, CONFIG_INPUT_CLASS } from '@/src/components/admin/config/shared/fieldStyles';
import { useI18n } from '@/src/i18n/LanguageContext';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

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
  const { t } = useI18n();
  const tr = useAdminGlossary();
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
          <LabelHint
            htmlFor="google-sheet-id"
            label="Google Spreadsheet ID (opsional jika container-bound)"
            hint="ID Spreadsheet tujuan sinkronisasi data. Wajib untuk Apps Script standalone; kosongkan jika script terikat langsung ke Spreadsheet (container-bound)."
          />
          <p className={CONFIG_HELP_CLASS}>{tr('Wajib diisi untuk script standalone dari')}<code className="font-mono text-brand-dark">script.google.com</code>{tr('. Kosongkan jika dari menu Extensions di Sheet.')}</p>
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
          placeholder={String(t('admin.a11y.sheetsIdPlaceholder'))}
          className={`${CONFIG_INPUT_CLASS} h-11 flex-1 font-mono text-xs placeholder:font-sans placeholder:text-slate-500 sm:text-[length:var(--text-13)]`}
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
