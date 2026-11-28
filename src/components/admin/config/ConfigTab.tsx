import React, { useEffect, useRef, useState } from 'react';
import { Check, CheckCircle2, Loader2, Save, Settings } from 'lucide-react';
import {
  DEFAULT_CONFIG,
  normalizeAutomationSettings,
  normalizeCalendarEventSettings,
  normalizeNotificationSettings,
  normalizeOperationPolicies,
  normalizePublicContent,
  normalizeSecuritySettings,
  normalizeTimeSlotBlockers
} from '@/src/data/mockDatabase';
import type { DataMode, SystemConfig } from '@/src/types/booking';
import { Skeleton } from '@/src/components/ui/skeleton';

import { AvailabilitySection } from '@/src/components/admin/config/AvailabilitySection';
import { EmailNotificationsSection } from '@/src/components/admin/config/EmailNotificationsSection';
import { IdentityFormSection } from '@/src/components/admin/config/IdentityFormSection';
import { PublicContentSection } from '@/src/components/admin/config/PublicContentSection';
import { QuotaLimitsSection } from '@/src/components/admin/config/QuotaLimitsSection';
import { ReservationFlowSection } from '@/src/components/admin/config/ReservationFlowSection';
import { SecurityDisplaySection } from '@/src/components/admin/config/SecurityDisplaySection';
import { Tabs } from '@/src/components/ui/Tabs';

export type ConfigSubTab = 'availability' | 'reservation' | 'quota' | 'identity' | 'notifications' | 'public' | 'security-display';

interface ConfigTabProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<SystemConfig | null>;
  onTestCalendarConnection?: (calendarId?: string) => Promise<{ ok: boolean; message: string; calendarName?: string }>;
  hasUnsavedChanges?: boolean;
  dataMode?: DataMode | null;
  isLoading?: boolean;
  readOnly?: boolean;
  requestedSubTab?: ConfigSubTab | null;
  onRequestedSubTabHandled?: () => void;
}

const SUBTABS: { id: ConfigSubTab; label: string; description: string }[] = [
  {
    id: 'availability',
    label: 'Ketersediaan',
    description: 'Jadwal, interval slot, hari operasional, waktu blokir, dan tanggal tutup'
  },
  {
    id: 'reservation',
    label: 'Alur Reservasi',
    description: 'Persetujuan, perubahan jadwal, layanan mandiri publik, aturan status, auto-approve, dan penyelesaian'
  },
  {
    id: 'quota',
    label: 'Kuota & Batas',
    description: 'Batas waktu pemesanan, kuota slot/harian, pengecualian admin, dan kode reservasi'
  },
  {
    id: 'identity',
    label: 'Formulir & Identitas',
    description: 'Profil panti, kontak, dan pilihan tujuan kunjungan'
  },
  {
    id: 'notifications',
    label: 'Notifikasi & Otomasi',
    description: 'Email pengunjung/admin, pengingat SLA, otomasi waktu, dan sinkronisasi kalender'
  },
  {
    id: 'public',
    label: 'Konten Publik',
    description: 'Banner, pesan sukses, tautan, dan konten informasi publik'
  },
  {
    id: 'security-display',
    label: 'Keamanan & Tampilan',
    description: 'Sesi admin, persetujuan/retensi, serta format tanggal dan jam'
  }
];

export const ConfigTab: React.FC<ConfigTabProps> = ({
  localConfig,
  setLocalConfig,
  onUpdateConfig,
  onTestCalendarConnection,
  hasUnsavedChanges = false,
  dataMode = null,
  isLoading = false,
  readOnly = false,
  requestedSubTab = null,
  onRequestedSubTabHandled
}) => {
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [activeSubTab, setActiveSubTab] = useState<ConfigSubTab>('availability');
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!requestedSubTab) return;
    setActiveSubTab(requestedSubTab);
    onRequestedSubTabHandled?.();
  }, [requestedSubTab, onRequestedSubTabHandled]);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-4 sm:space-y-6" aria-busy="true" aria-label="Memuat konfigurasi">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-surface sm:p-5 md:p-6 space-y-4">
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
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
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
      notificationSettings: normalizeNotificationSettings(localConfig.notificationSettings, localConfig),
      calendarSettings: normalizeCalendarEventSettings(localConfig.calendarSettings, localConfig),
      publicContent: normalizePublicContent(localConfig.publicContent),
      automationSettings: normalizeAutomationSettings(localConfig.automationSettings, localConfig),
      securitySettings: normalizeSecuritySettings(localConfig.securitySettings),
      emailTemplates: {
        pendingRegistration: { ...baseTemplates.pendingRegistration, ...(currentTemplates.pendingRegistration || {}) },
        approvalNotification: { ...baseTemplates.approvalNotification, ...(currentTemplates.approvalNotification || {}) },
        scheduleChange: { ...baseTemplates.scheduleChange, ...(currentTemplates.scheduleChange || {}) },
        cancellation: { ...baseTemplates.cancellation, ...(currentTemplates.cancellation || {}) },
        rejectionNotification: { ...baseTemplates.rejectionNotification, ...(currentTemplates.rejectionNotification || {}) },
        visitReminder: { ...baseTemplates.visitReminder, ...(currentTemplates.visitReminder || {}) },
        thankYouNote: { ...baseTemplates.thankYouNote, ...(currentTemplates.thankYouNote || {}) }
      }
    };
    const saved = await onUpdateConfig(normalized);
    setSaveState(saved ? 'success' : 'error');
    if (saved) {
      setLocalConfig(saved);
      resetTimerRef.current = window.setTimeout(() => {
        setSaveState('idle');
        resetTimerRef.current = null;
      }, 3000);
    }
  };

  const activeMeta = SUBTABS.find(tab => tab.id === activeSubTab);

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-surface sm:p-5 md:p-6">
      <div className="flex flex-col gap-3 pb-3 sm:flex-row sm:items-start sm:justify-between sm:pb-4">
        <div className={`min-w-0 ${!readOnly && !(hasUnsavedChanges && saveState !== 'success') ? 'hidden md:block' : ''}`}>
          <div className="hidden md:block">
            <h2 className="flex items-center gap-2 font-jakarta text-[20px] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900">
              <Settings className="h-4 w-4 text-brand-dark" aria-hidden="true" />
              <span>Konfigurasi Sistem</span>
            </h2>
            <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[13px]">
              Atur ketersediaan, alur reservasi, kuota, identitas, notifikasi, konten publik, keamanan, dan tampilan.
            </p>
          </div>
          {readOnly && (
            <p className="text-xs font-medium text-sky-700 md:mt-1.5">
              Mode hanya-baca: perubahan tidak dapat disimpan.
            </p>
          )}
          {!readOnly && hasUnsavedChanges && saveState !== 'success' && (
            <p className="text-xs font-medium text-amber-700 md:mt-1.5">
              Ada perubahan yang belum disimpan.
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={handleSaveConfig}
          disabled={saveState === 'saving' || readOnly}
          aria-busy={saveState === 'saving' || undefined}
          title={readOnly ? 'Akun hanya-baca tidak dapat menyimpan konfigurasi.' : undefined}
          className={`inline-flex min-h-11 min-w-[11.75rem] shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-[color,background-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-10 sm:text-[13px] motion-reduce:transition-none motion-reduce:active:scale-100 ${
            saveState === 'success'
              ? 'bg-emerald-600 hover:bg-emerald-700 focus-visible:outline-emerald-700'
              : 'bg-brand-primary hover:bg-brand-dark focus-visible:outline-brand-primary'
          }`}
        >
          {saveState === 'saving' ? (
            <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
          ) : saveState === 'success' ? (
            <Check key="success" className="h-4 w-4 shrink-0 animate-pop" aria-hidden="true" />
          ) : (
            <Save className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>
            {saveState === 'saving'
              ? 'Menyimpan…'
              : saveState === 'success'
                ? 'Tersimpan'
                : 'Simpan Perubahan'}
          </span>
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
            indicatorClassName="rounded-lg bg-white shadow-sm ring-2 ring-brand-primary"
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

      <div key={activeSubTab} className="animate-enter pt-1">
        {activeSubTab === 'availability' && (
          <AvailabilitySection
            localConfig={localConfig}
            setLocalConfig={setLocalConfig}
            onUpdateConfig={onUpdateConfig}
          />
        )}
        {activeSubTab === 'reservation' && (
          <ReservationFlowSection localConfig={localConfig} setLocalConfig={setLocalConfig} />
        )}
        {activeSubTab === 'quota' && (
          <QuotaLimitsSection localConfig={localConfig} setLocalConfig={setLocalConfig} />
        )}
        {activeSubTab === 'identity' && (
          <IdentityFormSection localConfig={localConfig} setLocalConfig={setLocalConfig} />
        )}
        {activeSubTab === 'notifications' && (
          <EmailNotificationsSection
            localConfig={localConfig}
            setLocalConfig={setLocalConfig}
            onTestCalendarConnection={onTestCalendarConnection}
          />
        )}
        {activeSubTab === 'public' && (
          <PublicContentSection localConfig={localConfig} setLocalConfig={setLocalConfig} />
        )}
        {activeSubTab === 'security-display' && (
          <SecurityDisplaySection localConfig={localConfig} setLocalConfig={setLocalConfig} />
        )}
      </div>
    </div>
  );
};
