import React, { useState } from 'react';
import { CheckCircle2, Save, Settings } from 'lucide-react';
import type { SystemConfig } from '../../../types/booking';
import { BlockedDatesSection } from './BlockedDatesSection';
import { IdentityNotificationsSection } from './IdentityNotificationsSection';
import { OperatingHoursSection } from './OperatingHoursSection';
import { VisitRulesSection } from './VisitRulesSection';
import { Tabs } from '../../ui/Tabs';

interface ConfigTabProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<boolean>;
}

type ConfigSubTab = 'rules' | 'hours' | 'identity' | 'blocked';

const SUBTABS: { id: ConfigSubTab; label: string; description: string }[] = [
  { id: 'rules', label: 'Aturan Kunjungan', description: 'Slot, kuota, persetujuan, dan format tanggal' },
  { id: 'hours', label: 'Jam Operasional', description: 'Jam buka, istirahat, dan hari kunjungan' },
  { id: 'identity', label: 'Identitas & Notifikasi', description: 'Profil panti, kontak, dan pengingat otomatis' },
  { id: 'blocked', label: 'Tanggal Tutup', description: 'Blokir tanggal libur atau agenda internal' }
];

export const ConfigTab: React.FC<ConfigTabProps> = ({
  localConfig,
  setLocalConfig,
  onUpdateConfig
}) => {
  const [configSavedToast, setConfigSavedToast] = useState<boolean>(false);
  const [activeSubTab, setActiveSubTab] = useState<ConfigSubTab>('rules');

  const handleSaveConfig = async () => {
    const ok = await onUpdateConfig(localConfig);
    if (!ok) return;
    setConfigSavedToast(true);
    setTimeout(() => setConfigSavedToast(false), 3000);
  };

  const activeMeta = SUBTABS.find(tab => tab.id === activeSubTab);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Settings className="w-4 h-4 text-[#C2185B]" aria-hidden="true" />
            <span>Pengaturan Komponen & Aturan Kunjungan</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Pilih kategori pengaturan, lakukan perubahan, lalu simpan.
          </p>
        </div>
        <button
          onClick={handleSaveConfig}
          className="px-4 py-2 text-xs font-bold text-white bg-[#D81B60] hover:bg-[#C2185B] rounded-xl transition-[color,background-color,transform] duration-150 flex items-center justify-center gap-1.5 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B60] active:scale-[0.98] shrink-0"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          <span>Simpan Perubahan</span>
        </button>
      </div>

      <div aria-live="polite">
        {configSavedToast && (
          <div role="status" className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-semibold flex items-center gap-2 animate-fade">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
            Konfigurasi sistem berhasil disimpan dan diperbarui!
          </div>
        )}
      </div>

      <Tabs
        selectedKey={activeSubTab}
        onSelectionChange={(key) => setActiveSubTab(key as ConfigSubTab)}
      >
        <Tabs.ListContainer className="p-1 bg-slate-100 rounded-xl">
          <Tabs.List
            aria-label="Kategori konfigurasi"
            className="flex flex-wrap gap-1.5"
            indicatorClassName="rounded-lg bg-white shadow-2xs"
          >
            {SUBTABS.map(tab => {
              const isActive = activeSubTab === tab.id;
              return (
                <Tabs.Tab
                  key={tab.id}
                  id={tab.id}
                  className={`px-3 py-2 text-xs font-semibold rounded-lg transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#D81B60] ${
                    isActive
                      ? 'text-[#C2185B]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </Tabs.Tab>
              );
            })}
          </Tabs.List>
        </Tabs.ListContainer>
      </Tabs>

      {activeMeta && (
        <p className="text-xs text-slate-500 -mt-1">{activeMeta.description}</p>
      )}

      <div className="pt-1">
        {activeSubTab === 'rules' && (
          <VisitRulesSection localConfig={localConfig} setLocalConfig={setLocalConfig} />
        )}
        {activeSubTab === 'hours' && (
          <OperatingHoursSection localConfig={localConfig} setLocalConfig={setLocalConfig} />
        )}
        {activeSubTab === 'identity' && (
          <IdentityNotificationsSection localConfig={localConfig} setLocalConfig={setLocalConfig} />
        )}
        {activeSubTab === 'blocked' && (
          <BlockedDatesSection
            localConfig={localConfig}
            setLocalConfig={setLocalConfig}
            onUpdateConfig={onUpdateConfig}
          />
        )}
      </div>
    </div>
  );
};
