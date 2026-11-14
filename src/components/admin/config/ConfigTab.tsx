import React, { useState } from 'react';
import { CheckCircle2, Save } from 'lucide-react';
import type { SystemConfig } from '../../../types/booking';
import { VisitRulesSection } from './VisitRulesSection';
import { OperatingHoursSection } from './OperatingHoursSection';
import { IdentityNotificationsSection } from './IdentityNotificationsSection';
import { BlockedDatesSection } from './BlockedDatesSection';

interface ConfigTabProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<boolean>;
}

export const ConfigTab: React.FC<ConfigTabProps> = ({
  localConfig,
  setLocalConfig,
  onUpdateConfig
}) => {
  const [configSavedToast, setConfigSavedToast] = useState<boolean>(false);

  // Handle Save Configuration
  const handleSaveConfig = async () => {
    const ok = await onUpdateConfig(localConfig);
    if (!ok) return;
    setConfigSavedToast(true);
    setTimeout(() => setConfigSavedToast(false), 3000);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Pengaturan Komponen & Aturan Kunjungan
          </h2>
          <p className="text-xs text-slate-500">
            Seluruh pengaturan di bawah ini dapat diubah sewaktu-waktu tanpa hardcode.
          </p>
        </div>
        <button
          onClick={handleSaveConfig}
          className="px-4 py-2 text-xs font-bold text-white bg-[#D81B60] hover:bg-[#C2185B] rounded-xl transition-colors flex items-center gap-1.5 shadow-sm"
        >
          <Save className="w-4 h-4" />
          <span>Simpan Perubahan</span>
        </button>
      </div>

      {configSavedToast && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          Konfigurasi sistem berhasil disimpan dan diperbarui!
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <VisitRulesSection localConfig={localConfig} setLocalConfig={setLocalConfig} />
        <OperatingHoursSection localConfig={localConfig} setLocalConfig={setLocalConfig} />
      </div>

      <IdentityNotificationsSection localConfig={localConfig} setLocalConfig={setLocalConfig} />

      <BlockedDatesSection
        localConfig={localConfig}
        setLocalConfig={setLocalConfig}
        onUpdateConfig={onUpdateConfig}
      />
    </div>
  );
};
