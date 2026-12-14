import React from 'react';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { CONFIG_SELECT_ALIGN_CLASS } from '@/src/components/admin/config/shared/fieldStyles';
import { SectionCard } from '@/src/components/admin/config/shared/SectionCard';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { Switch } from '@/src/components/ui/switch';
import { getDefaultAutomationSettings, normalizeAutomationSettings } from '@/src/data/mockDatabase';
import type { SystemConfig } from '@/src/types/booking';
import { useI18n } from '@/src/i18n/LanguageContext';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

type AutomationSettings = NonNullable<SystemConfig['automationSettings']>;

interface AutomationBehaviorCardProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  automationSettings: AutomationSettings;
  updateAutomation: (patch: Partial<AutomationSettings>) => void;
}

export const AutomationBehaviorCard: React.FC<AutomationBehaviorCardProps> = ({ localConfig, setLocalConfig, automationSettings, updateAutomation }) => {
  const { t } = useI18n();
  const tr = useAdminGlossary();
  return (
  <SectionCard
    id="automation-behavior"
    title={String(t('admin.configSections.automationTitle'))}
    description={String(t('admin.configSections.automationDesc'))}
    hint="Kontrol perilaku pengingat dan ucapan terima kasih. Mode penyelesaian (manual/otomatis) diatur di Alur Reservasi; ambang SLA admin diatur di Notifikasi Admin."
    defaultOpen
  >
    <div className="space-y-4">
      <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/40 px-3 py-2.5">
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 text-xs font-medium text-slate-800 sm:text-[length:var(--text-13)]">
                <span>{tr('Kirim pengingat kunjungan')}</span>
                <InlineInfo label="Kirim pengingat kunjungan" hint="Mengaktifkan pengiriman pengingat sebelum kunjungan. Efektif hanya jika: (1) Pengingat Sebelum (Jam) > 0, (2) event Pengingat kunjungan di Notifikasi Pengunjung aktif, dan (3) otomasi harian GAS berjalan pada mode webhook." />
              </span>
              <span className="block text-xs leading-snug text-slate-500">{tr('Memerlukan lead time > 0 dan event pengingat pengunjung aktif.')}</span>
            </span>
            <Switch
              checked={automationSettings.reminderEnabled}
              onCheckedChange={(checked) => {
  const { t } = useI18n();
                setLocalConfig((prev) => {
                  const currentLead = Number(prev.reminderLeadHours ?? 0);
                  const nextLead = checked ? (currentLead > 0 ? currentLead : 24) : 0;
                  const nextAuto = normalizeAutomationSettings(
                    { ...(prev.automationSettings || {}), reminderEnabled: checked && nextLead > 0 },
                    { ...prev, reminderLeadHours: nextLead }
                  );
                  return { ...prev, reminderLeadHours: nextLead, automationSettings: nextAuto };
                });
              }}
              aria-label={tr('Kirim pengingat kunjungan')}
            />
          </label>
          <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/40 px-3 py-2.5">
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 text-xs font-medium text-slate-800 sm:text-[length:var(--text-13)]">
                <span>{tr('Kirim email ucapan terima kasih')}</span>
                <InlineInfo label="Kirim ucapan email terima kasih" hint="Mengontrol email ucapan terima kasih setelah kunjungan selesai. Sistem tetap mengecek eligibility: tidak dikirim untuk status yang dikecualikan, tidak dikirim ulang jika thankYouSent sudah true, dan mengikuti kebijakan otomasi/mode penyelesaian." />
              </span>
              <span className="block text-xs leading-snug text-slate-500">{tr('Dapat dimatikan untuk menonaktifkan tindak lanjut otomatis/manual.')}</span>
            </span>
            <Switch
              checked={automationSettings.thankYouEnabled}
              onCheckedChange={(checked) => updateAutomation({ thankYouEnabled: checked })}
              aria-label={tr('Kirim ucapan terima kasih')}
            />
          </label>
        </div>
        <div className="mt-3 border-t border-slate-200/80 pt-3">
          <LabelHint label="Jangan kirim email terima kasih untuk status" hint="Centang status/outcome yang tidak boleh menerima email terima kasih. Contoh umum: cancelled atau no_show. Ini mencegah pesan terima kasih terkirim pada kunjungan yang batal/tidak hadir, sambil tetap mengizinkan status lain." />
          <div className="flex flex-wrap gap-2">
            {(['pending', 'approved', 'declined', 'completed', 'cancelled', 'no_show'] as const).map((status) => {
              const checked = automationSettings.thankYouDisabledStatuses.includes(status);
              return (
                <label key={status} className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs ${checked ? 'border-slate-300 bg-slate-100 text-slate-800' : 'border-slate-200 bg-white text-slate-600'}`}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => {
                      const next = e.target.checked
                        ? [...automationSettings.thankYouDisabledStatuses, status]
                        : automationSettings.thankYouDisabledStatuses.filter((s) => s !== status);
                      updateAutomation({ thankYouDisabledStatuses: next });
                    }}
                  />
                  {status}
                </label>
              );
            })}
          </div>
        </div>
        <div className="mt-4 border-t border-slate-200/80 pt-4">
          <div className="mb-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{tr('Pengaturan waktu')}</p>
            <p className="mt-0.5 text-xs text-slate-500">{tr('Tentukan waktu pengingat dan jeda penyelesaian otomatis.')}</p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
            <div>
              <LabelHint label="Pengingat Sebelum Kunjungan" hint="Berapa lama sebelum kunjungan pengingat dikirim. Pilih 0 untuk menonaktifkan. Pastikan toggle 'Kirim pengingat kunjungan' dan event 'Pengingat kunjungan' aktif." />
              <NativeSelect className={CONFIG_SELECT_ALIGN_CLASS}
                value={String(localConfig.reminderLeadHours)}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setLocalConfig((prev) => ({
                    ...prev,
                    reminderLeadHours: v,
                    automationSettings: normalizeAutomationSettings({ ...(prev.automationSettings || {}), reminderEnabled: v > 0 }, { ...prev, reminderLeadHours: v })
                  }));
                }}
              >
                {(() => {
                  const formatDuration = (hours: number) => {
                    if (hours === 0) return '0 (tidak aktif)';
                    const totalMinutes = Math.round(hours * 60);
                    const h = Math.floor(totalMinutes / 60);
                    const m = totalMinutes % 60;
                    if (h === 0) return `${m} menit sebelum kunjungan`;
                    if (m === 0) return `${h} jam sebelum kunjungan`;
                    return `${h} jam ${m} menit sebelum kunjungan`;
                  };
                  const base: number[] = [];
                  for (let m = 0; m <= 24 * 60; m += 15) base.push(m / 60);
                  [36, 48, 72, 168].forEach((h) => base.push(h));
                  const current = Number(localConfig.reminderLeadHours ?? 0);
                  if (Number.isFinite(current)) base.push(current);
                  return Array.from(new Set(base.map((v) => Math.round(v * 4) / 4)))
                    .filter((v) => v >= 0 && v <= 168)
                    .sort((a, b) => a - b)
                    .map((hours) => (
                      <NativeSelectOption key={String(hours)} value={String(hours)}>{formatDuration(hours)}</NativeSelectOption>
                    ));
                })()}
              </NativeSelect>
            </div>
            <div>
              <LabelHint label="Jeda Penyelesaian Otomatis" hint="Jeda setelah kunjungan selesai sebelum reservasi otomatis ditandai Selesai. Jeda ini juga dipakai sebelum mengirim email ucapan terima kasih." />
              <NativeSelect className={CONFIG_SELECT_ALIGN_CLASS}
                value={String(automationSettings.autoCompleteGraceHours)}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setLocalConfig((prev) => ({
                    ...prev,
                    thankYouDelayHours: v,
                    automationSettings: normalizeAutomationSettings({ ...(prev.automationSettings || getDefaultAutomationSettings(prev)), autoCompleteGraceHours: v }, prev)
                  }));
                }}
              >
                {(() => {
                  const formatDuration = (hours: number) => {
                    if (hours === 0) return '0 (langsung)';
                    const totalMinutes = Math.round(hours * 60);
                    const h = Math.floor(totalMinutes / 60);
                    const m = totalMinutes % 60;
                    if (h === 0) return `${m} menit setelah kunjungan`;
                    if (m === 0) return `${h} jam setelah kunjungan`;
                    return `${h} jam ${m} menit setelah kunjungan`;
                  };
                  const base: number[] = [];
                  for (let m = 0; m <= 24 * 60; m += 15) base.push(m / 60);
                  [36, 48, 72, 168].forEach((h) => base.push(h));
                  const current = Number(automationSettings.autoCompleteGraceHours ?? 0);
                  if (Number.isFinite(current)) base.push(current);
                  return Array.from(new Set(base.map((v) => Math.round(v * 4) / 4)))
                    .filter((v) => v >= 0 && v <= 720)
                    .sort((a, b) => a - b)
                    .map((hours) => (
                      <NativeSelectOption key={String(hours)} value={String(hours)}>{formatDuration(hours)}</NativeSelectOption>
                    ));
                })()}
              </NativeSelect>
            </div>
          </div>
        </div>
      </div>
    </div>
  </SectionCard>
  );
};
