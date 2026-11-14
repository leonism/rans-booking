import React, { useState } from 'react';
import { Check, Save } from 'lucide-react';
import type { SystemConfig } from '../../../types/booking';

interface SpreadsheetIdSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<boolean>;
}

export const SpreadsheetIdSection: React.FC<SpreadsheetIdSectionProps> = ({
  localConfig,
  setLocalConfig,
  onUpdateConfig
}) => {
  const [savedSheetIdToast, setSavedSheetIdToast] = useState<boolean>(false);

  // Dedicated Save for Spreadsheet ID
  const handleSaveSheetId = async () => {
    const ok = await onUpdateConfig(localConfig);
    if (!ok) return;
    setSavedSheetIdToast(true);
    setTimeout(() => setSavedSheetIdToast(false), 3000);
  };

  return (
    <div className="space-y-3 p-4 bg-slate-50 border border-slate-200 rounded-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
        <div>
          <label className="text-xs font-semibold text-slate-800 block">
            Google Spreadsheet ID (Opsional jika Script Standalone)
          </label>
          <span className="text-xs text-slate-500">
            Wajib diisi jika Anda membuat script dari <code className="text-[#C2185B]">script.google.com</code>. Kosongkan jika dibuat via menu Extensions Sheet (Container-bound).
          </span>
        </div>
        {savedSheetIdToast && (
          <span role="status" aria-live="polite" className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1 self-start sm:self-auto animate-fade">
            <Check className="w-3 h-3" aria-hidden="true" /> ID Spreadsheet Tersimpan!
          </span>
        )}
      </div>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={localConfig.googleSheetId || ''}
          onChange={e =>
            setLocalConfig({ ...localConfig, googleSheetId: e.target.value.trim() })
          }
          placeholder="Contoh: 1B720VxQYyT5f8aBcDeFgHiJkLmNoPqRsTuVwXyZ"
          className="flex-1 px-3 py-2 text-xs font-mono bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20"
        />
        <button
          type="button"
          onClick={handleSaveSheetId}
          className="px-4 py-2 text-xs font-semibold text-white bg-[#D81B60] hover:bg-[#C2185B] rounded-xl transition-all shadow-2xs flex items-center justify-center gap-1.5 shrink-0 active:scale-95"
        >
          <Save className="w-3.5 h-3.5" />
          <span>Simpan ID Spreadsheet</span>
        </button>
      </div>
    </div>
  );
};
