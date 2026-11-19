import React, { useState } from 'react';
import { CheckCircle2, Save, Settings } from 'lucide-react';
import { DEFAULT_CONFIG, normalizeOperationPolicies, normalizeTimeSlotBlockers } from '../../../data/mockDatabase';
import type { DataMode, SystemConfig } from '../../../types/booking';
import { Skeleton } from '../../ui/skeleton';

import { FormatSection } from './FormatSection';
import { EmailNotificationsSection } from './EmailNotificationsSection';
import { IdentityNotificationsSection } from './IdentityNotificationsSection';
import { OperatingHoursSection } from './OperatingHoursSection';
import { VisitRulesSection } from './VisitRulesSection';
import { OperationModeSection } from './OperationModeSection';
import { Tabs } from '../../ui/Tabs';

interface ConfigTabProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<SystemConfig | null>;
  hasUnsavedChanges?: boolean;
  dataMode?: DataMode | null;
  isLoading?: boolean;
}

type ConfigSubTab = 'rules' | 'operationMode' | 'hours' | 'identity' | 'emailNotifications' | 'format';

const SUBTABS: { id: ConfigSubTab; label: string; description: string }[] = [
  { id: 'rules', label: 'Aturan Kunjungan', description: 'Durasi slot, kode reservasi, dan tujuan kunjungan' },
  { id: 'operationMode', label: 'Mode Operasi', description: 'Alur, batas pemesanan, dan izin override' },
  { id: 'hours', label: 'Hari/Jam Operasional', description: 'Jam buka, istirahat, hari kunjungan, dan tanggal tutup' },
  { id: 'identity', label: 'Identitas & Kontak', description: 'Profil panti dan kontak' },
  { id: 'emailNotifications', label: 'Email Notifikasi', description: 'Pengaturan email pengunjung, notifikasi admin, dan pengingat' },
  { id: 'format', label: 'Format', description: 'Format tampilan tanggal dan jam' }
];

export const ConfigTab: React.FC<ConfigTabProps> = ({
  localConfig,
  setLocalConfig,
  onUpdateConfig,
  hasUnsavedChanges = false,
  dataMode = null,
  isLoading = false
}) => {
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [activeSubTab, setActiveSubTab] = useState<ConfigSubTab>('rules');

  if (isLoading) {
    return (
      <div className="space-y-4 sm:space-y-6" aria-busy="true" aria-label="Memuat konfigurasi">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-5 md:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-2">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-3 w-64 max-w-full" />
            </div>
            <Skeleton className="h-10 w-28 rounded-xl" />
          </div>
          <div className="flex gap-2 overflow-hidden">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-9 w-28 shrink-0 rounded-lg" />
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 pt-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-11 w-full rounded-xl" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const handleSaveConfig = async () => {
    setSaveState('saving');
    const baseTemplates = (DEFAULT_CONFIG.emailTemplates || {}) as NonNullable<SystemConfig['emailTemplates']>;
    const currentTemplates = localConfig.emailTemplates || baseTemplates;
    const timeSlotBlockers = normalizeTimeSlotBlockers(
      localConfig.timeSlotBlockers,
      localConfig.breakStartTime,
      localConfig.breakEndTime
    );
    const primaryBlocker = timeSlotBlockers[0];
    const normalized: SystemConfig = {
      ...localConfig,
      breakStartTime: primaryBlocker?.startTime || localConfig.breakStartTime || DEFAULT_CONFIG.breakStartTime,
      breakEndTime: primaryBlocker?.endTime || localConfig.breakEndTime || DEFAULT_CONFIG.breakEndTime,
      timeSlotBlockers,
      operationPolicies: normalizeOperationPolicies(localConfig.operationPolicies),
      emailTemplates: {
        pendingRegistration: { ...baseTemplates.pendingRegistration, ...(currentTemplates.pendingRegistration || {}) },
        approvalNotification: { ...baseTemplates.approvalNotification, ...(currentTemplates.approvalNotification || {}) },
        scheduleChange: { ...baseTemplates.scheduleChange, ...(currentTemplates.scheduleChange || {}) },
        rejectionNotification: { ...baseTemplates.rejectionNotification, ...(currentTemplates.rejectionNotification || {}) },
        visitReminder: { ...baseTemplates.visitReminder, ...(currentTemplates.visitReminder || {}) },
        thankYouNote: { ...baseTemplates.thankYouNote, ...(currentTemplates.thankYouNote || {}) }
      }
    };
    const saved = await onUpdateConfig(normalized);
    setSaveState(saved ? 'success' : 'error');
    if (saved) {
      setLocalConfig(saved);
      window.setTimeout(() => setSaveState('idle'), 3000);
    }
  };

  const activeMeta = SUBTABS.find(tab => tab.id === activeSubTab);

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-5 md:p-6">
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-3 sm:flex-row sm:items-start sm:justify-between sm:pb-4">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 font-jakarta text-[20px] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900 md:font-sans md:text-base md:font-semibold md:leading-tight md:tracking-tight">
            <Settings className="h-4 w-4 text-brand-dark" aria-hidden="true" />
            <span>Konfigurasi Sistem</span>
          </h2>
          <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[13px]">
            Atur aturan, mode operasi, hari/jam operasional, identitas, format, dan tanggal tutup.
          </p>
          {hasUnsavedChanges && saveState !== 'success' && (
            <p className="mt-1.5 text-xs font-medium text-amber-700">
              Ada perubahan yang belum disimpan.
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={handleSaveConfig}
          disabled={saveState === 'saving'}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-[color,background-color,transform] duration-150 hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-10 sm:text-[13px]"
        >
          {saveState === 'saving' ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" aria-hidden="true" />
          ) : (
            <Save className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{saveState === 'saving' ? 'Menyimpan…' : 'Simpan Perubahan'}</span>
        </button>
      </div>

      <div aria-live="polite" className="space-y-2">
        {saveState === 'success' && (
          <div
            role="status"
            className="flex animate-fade items-start gap-2 rounded-xl bg-emerald-50 p-3 text-sm font-medium text-emerald-800 ring-1 ring-emerald-200/70"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>
              {dataMode === 'webhook'
                ? 'Konfigurasi tersimpan ke Google Spreadsheet.'
                : dataMode === 'api'
                ? 'Konfigurasi tersimpan ke server lokal.'
                : 'Konfigurasi tersimpan secara lokal di browser ini (belum ke Google Spreadsheet).'}
            </span>
          </div>
        )}
        {saveState === 'error' && (
          <div
            role="alert"
            className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-800 ring-1 ring-red-200/70"
          >
            Konfigurasi gagal disimpan. Periksa pesan galat di bagian atas, lalu coba lagi.
          </div>
        )}
      </div>

      <Tabs selectedKey={activeSubTab} onSelectionChange={(key) => setActiveSubTab(key as ConfigSubTab)}>
        <Tabs.ListContainer className="overflow-x-auto scrollbar-none rounded-xl bg-slate-100/80 p-1">
          <Tabs.List
            aria-label="Kategori konfigurasi"
            className="flex min-w-max flex-nowrap items-center gap-1"
            indicatorClassName="rounded-lg bg-white shadow-sm ring-1 ring-slate-200/60"
          >
            {SUBTABS.map(tab => {
              const isActive = activeSubTab === tab.id;
              return (
                <Tabs.Tab
                  key={tab.id}
                  id={tab.id}
                  className={`whitespace-nowrap rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary ${
                    isActive ? 'text-slate-900' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </Tabs.Tab>
              );
            })}
          </Tabs.List>
        </Tabs.ListContainer>
      </Tabs>

      {activeMeta && <p className="-mt-1 text-xs leading-snug text-slate-500">{activeMeta.description}</p>}

      <div className="pt-1">
        {activeSubTab === 'rules' && <VisitRulesSection localConfig={localConfig} setLocalConfig={setLocalConfig} />}
        {activeSubTab === 'operationMode' && (
          <OperationModeSection localConfig={localConfig} setLocalConfig={setLocalConfig} />
        )}
        {activeSubTab === 'hours' && (
          <OperatingHoursSection
            localConfig={localConfig}
            setLocalConfig={setLocalConfig}
            onUpdateConfig={onUpdateConfig}
          />
        )}
        {activeSubTab === 'identity' && <IdentityNotificationsSection localConfig={localConfig} setLocalConfig={setLocalConfig} />}
        {activeSubTab === 'emailNotifications' && (
          <EmailNotificationsSection localConfig={localConfig} setLocalConfig={setLocalConfig} />
        )}
        {activeSubTab === 'format' && <FormatSection localConfig={localConfig} setLocalConfig={setLocalConfig} />}
      </div>
    </div>
  );
};
