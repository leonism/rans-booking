import React, { useState } from 'react';
import { CheckCircle2, Save, Settings } from 'lucide-react';
import type { DataMode, SystemConfig } from '../../../types/booking';
import { BlockedDatesSection } from './BlockedDatesSection';
import { FormatSection } from './FormatSection';
import { IdentityNotificationsSection } from './IdentityNotificationsSection';
import { OperatingHoursSection } from './OperatingHoursSection';
import { VisitRulesSection } from './VisitRulesSection';
import { Tabs } from '../../ui/Tabs';

interface ConfigTabProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<boolean>;
  hasUnsavedChanges?: boolean;
  dataMode?: DataMode | null;
}

type ConfigSubTab = 'rules' | 'hours' | 'identity' | 'format' | 'blocked';

const SUBTABS: { id: ConfigSubTab; label: string; description: string }[] = [
  { id: 'rules', label: 'Aturan Kunjungan', description: 'Slot, kuota, dan alur persetujuan' },
  { id: 'hours', label: 'Jam Operasional', description: 'Jam buka, istirahat, dan hari kunjungan' },
  { id: 'identity', label: 'Identitas & Notifikasi', description: 'Profil panti, kontak, dan pengingat otomatis' },
  { id: 'format', label: 'Format', description: 'Format tampilan tanggal, jam, dan prefiks kode booking' },
  { id: 'blocked', label: 'Tanggal Tutup', description: 'Blokir tanggal libur atau agenda internal' }
];

export const ConfigTab: React.FC<ConfigTabProps> = ({
  localConfig,
  setLocalConfig,
  onUpdateConfig,
  hasUnsavedChanges = false,
  dataMode = null
}) => {
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [activeSubTab, setActiveSubTab] = useState<ConfigSubTab>('rules');

  const handleSaveConfig = async () => {
    setSaveState('saving');
    const ok = await onUpdateConfig(localConfig);
    setSaveState(ok ? 'success' : 'error');
    if (ok) window.setTimeout(() => setSaveState('idle'), 3000);
  };

  const activeMeta = SUBTABS.find(tab => tab.id === activeSubTab);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Settings className="w-4 h-4 text-brand-dark" aria-hidden="true" />
            <span>Pengaturan Komponen & Aturan Kunjungan</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Pilih kategori pengaturan, lakukan perubahan, lalu simpan.
          </p>
          {hasUnsavedChanges && saveState !== 'success' && (
            <p className="mt-1.5 text-2xs font-semibold text-amber-700">
              Ada perubahan yang belum disimpan.
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={handleSaveConfig}
          disabled={saveState === 'saving'}
          className="flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2 text-xs font-bold text-white shadow-sm transition-[color,background-color,transform] duration-150 hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary active:scale-[var(--scale-press)] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
        >
          {saveState === 'saving' ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" aria-hidden="true" />
          ) : (
            <Save className="w-4 h-4" aria-hidden="true" />
          )}
          <span>{saveState === 'saving' ? 'Menyimpan…' : 'Simpan Perubahan'}</span>
        </button>
      </div>

      <div aria-live="polite" className="space-y-2">
        {saveState === 'success' && (
          <div
            role="status"
            className="flex animate-fade items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            {dataMode === 'webhook'
              ? 'Konfigurasi sistem berhasil disimpan ke Google Spreadsheet.'
              : dataMode === 'api'
              ? 'Konfigurasi sistem berhasil disimpan ke server lokal.'
              : 'Konfigurasi sistem berhasil disimpan secara lokal di browser ini (belum tersimpan ke Google Spreadsheet).'}
          </div>
        )}
        {saveState === 'error' && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-800"
          >
            Konfigurasi gagal disimpan. Periksa pesan galat di bagian atas, lalu coba lagi.
          </div>
        )}
      </div>

      <Tabs
        selectedKey={activeSubTab}
        onSelectionChange={(key) => setActiveSubTab(key as ConfigSubTab)}
      >
        <Tabs.ListContainer className="overflow-x-auto scrollbar-none p-1 bg-slate-100 rounded-xl">
          <Tabs.List
            aria-label="Kategori konfigurasi"
            className="flex min-w-max flex-nowrap items-center gap-1.5"
            indicatorClassName="rounded-lg bg-white shadow-2xs"
          >
            {SUBTABS.map(tab => {
              const isActive = activeSubTab === tab.id;
              return (
                <Tabs.Tab
                  key={tab.id}
                  id={tab.id}
                  className={`px-3 py-2 text-xs font-semibold rounded-lg transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary ${
                    isActive
                      ? 'text-brand-dark'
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
        {activeSubTab === 'format' && (
          <FormatSection localConfig={localConfig} setLocalConfig={setLocalConfig} />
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
