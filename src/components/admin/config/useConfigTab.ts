import { useEffect, useRef, useState } from 'react';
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
import type { SystemConfig } from '@/src/types/booking';

export type ConfigSubTab = 'availability' | 'reservation' | 'quota' | 'identity' | 'notifications' | 'public' | 'security-display';

export const CONFIG_SUBTABS: { id: ConfigSubTab; label: string; description: string }[] = [
  { id: 'availability', label: 'Ketersediaan', description: 'Jadwal, interval slot, hari operasional, waktu blokir, dan tanggal tutup' },
  { id: 'reservation', label: 'Alur Reservasi', description: 'Persetujuan, perubahan jadwal, layanan mandiri publik, aturan status, auto-approve, dan penyelesaian' },
  { id: 'quota', label: 'Kuota & Batas', description: 'Batas waktu pemesanan, kuota slot/harian, pengecualian admin, dan kode reservasi' },
  { id: 'identity', label: 'Formulir', description: 'Pilihan tujuan kunjungan dan kebijakan formulir' },
  { id: 'notifications', label: 'Notifikasi & Otomasi', description: 'Email pengunjung/admin, pengingat SLA, otomasi waktu, dan sinkronisasi kalender' },
  { id: 'public', label: 'Konten Publik', description: 'Banner, pesan sukses, tautan, dan konten informasi publik' },
  { id: 'security-display', label: 'Keamanan & Tampilan', description: 'Sesi admin, persetujuan/retensi, serta format tanggal dan jam' }
];

interface UseConfigTabArgs {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<SystemConfig | null>;
  requestedSubTab?: ConfigSubTab | null;
  onRequestedSubTabHandled?: () => void;
}

export function useConfigTab({ localConfig, setLocalConfig, onUpdateConfig, requestedSubTab, onRequestedSubTabHandled }: UseConfigTabArgs) {
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'slow' | 'success' | 'error' | 'offline'>('idle');
  const [activeSubTab, setActiveSubTab] = useState<ConfigSubTab>('availability');
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!requestedSubTab) return;
    setActiveSubTab(requestedSubTab);
    onRequestedSubTabHandled?.();
  }, [requestedSubTab, onRequestedSubTabHandled]);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current);
    };
  }, []);

  const handleSaveConfig = async () => {
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setSaveState('offline');
      return;
    }
    setSaveState('saving');
    const slowTimer = window.setTimeout(() => setSaveState((s) => (s === 'saving' ? 'slow' : s)), 2500);
    const baseTemplates = (DEFAULT_CONFIG.emailTemplates || {}) as NonNullable<SystemConfig['emailTemplates']>;
    const currentTemplates = localConfig.emailTemplates || baseTemplates;
    const timeSlotBlockers = normalizeTimeSlotBlockers(localConfig.timeSlotBlockers, localConfig.breakStartTime, localConfig.breakEndTime);
    const primaryBlocker = timeSlotBlockers[0];
    const visitPurposes = (Array.isArray(localConfig.visitPurposes) ? localConfig.visitPurposes : []).map((p) => {
      const label = String(p?.label ?? '').trim();
      const id = String(p?.id ?? '').trim();
      return {
        ...p,
        label: label || id || 'Tujuan',
        description: String(p?.description ?? '').trim(),
        extraInstructions: String(p?.extraInstructions ?? '').trim() || undefined
      };
    });
    const normalized: SystemConfig = {
      ...localConfig,
      breakStartTime: primaryBlocker?.startTime || localConfig.breakStartTime || DEFAULT_CONFIG.breakStartTime,
      breakEndTime: primaryBlocker?.endTime || localConfig.breakEndTime || DEFAULT_CONFIG.breakEndTime,
      timeSlotBlockers,
      visitPurposes: visitPurposes.length > 0 ? visitPurposes : localConfig.visitPurposes,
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
    try {
      const saved = await onUpdateConfig(normalized);
      setSaveState(saved ? 'success' : 'error');
      if (saved) {
        setLocalConfig(saved);
        resetTimerRef.current = window.setTimeout(() => { setSaveState('idle'); resetTimerRef.current = null; }, 3000);
      }
    } catch {
      const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
      setSaveState(offline ? 'offline' : 'error');
    } finally {
      window.clearTimeout(slowTimer);
    }
  };

  const resetSaveState = () => {
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
    setSaveState('idle');
  };

  return { saveState, activeSubTab, setActiveSubTab, handleSaveConfig, resetSaveState };
}
