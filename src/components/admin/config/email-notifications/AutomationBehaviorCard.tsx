import React from 'react';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { CONFIG_SELECT_ALIGN_CLASS } from '@/src/components/admin/config/shared/fieldStyles';
import { SectionCard } from '@/src/components/admin/config/shared/SectionCard';
import { SectionGroup } from '@/src/components/admin/config/shared/SectionGroup';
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
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/40 px-3 py-3 dark:border-slate-700/80 dark:bg-slate-800/30">
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900 dark:text-slate-100">
                <span>{tr('Kirim pengingat kunjungan')}</span>
                <InlineInfo label="Kirim pengingat kunjungan" hint="Mengirim pengingat sebelum kunjungan. Aktif hanya jika lead time > 0, event pengingat pengunjung aktif, dan otomasi harian berjalan." />
              </span>
              <span className="mt-0.5 block text-xs leading-snug text-slate-500 dark:text-slate-400">{tr('Butuh lead time & event pengingat aktif.')}</span>
            </span>
            <Switch
              checked={automationSettings.reminderEnabled}
              onCheckedChange={(checked) => {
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
          <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/40 px-3 py-3 dark:border-slate-700/80 dark:bg-slate-800/30">
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900 dark:text-slate-100">
                <span>{tr('Kirim email ucapan terima kasih')}</span>
                <InlineInfo label="Kirim email ucapan terima kasih" hint="Mengirim ucapan terima kasih setelah kunjungan selesai. Tidak dikirim untuk status yang dikecualikan atau jika sudah pernah terkirim." />
              </span>
              <span className="mt-0.5 block text-xs leading-snug text-slate-500 dark:text-slate-400">{tr('Bisa dimatikan kapan saja.')}</span>
            </span>
            <Switch
              checked={automationSettings.thankYouEnabled}
              onCheckedChange={(checked) => updateAutomation({ thankYouEnabled: checked })}
              aria-label={tr('Kirim ucapan terima kasih')}
            />
          </label>
        </div>
        <div className="mt-4 border-t border-slate-200/80 pt-4 dark:border-slate-700/70">
          <LabelHint label="Jangan kirim ucapan terima kasih untuk status" hint="Status yang dicentang tidak akan menerima email ucapan terima kasih (mis. dibatalkan / tidak hadir)." />
          <div className="mt-1 flex flex-wrap gap-2">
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
      <SectionGroup label={tr('Pengaturan waktu')} helper={tr('Tentukan waktu pengingat dan jeda penyelesaian otomatis.')}>
            <div>
              <LabelHint label={tr('Pengingat Sebelum Kunjungan')} hint={tr("Berapa lama sebelum kunjungan pengingat dikirim. Pilih 0 untuk menonaktifkan. Pastikan toggle 'Kirim pengingat kunjungan' dan event 'Pengingat kunjungan' aktif.")} />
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
                    if (hours === 0) return tr('0 (tidak aktif)');
                    const totalMinutes = Math.round(hours * 60);
                    const h = Math.floor(totalMinutes / 60);
                    const m = totalMinutes % 60;
                    if (h === 0) return `${m} ${tr('menit sebelum kunjungan')}`;
                    if (m === 0) return `${h} ${tr('jam sebelum kunjungan')}`;
                    return `${h} ${tr('jam')} ${m} ${tr('menit sebelum kunjungan')}`;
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
              <LabelHint label={tr('Jeda Penyelesaian Otomatis')} hint={tr('Jeda setelah kunjungan selesai sebelum reservasi otomatis ditandai Selesai. Jeda ini juga dipakai sebelum mengirim email ucapan terima kasih.')} />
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
                    if (hours === 0) return tr('0 (langsung)');
                    const totalMinutes = Math.round(hours * 60);
                    const h = Math.floor(totalMinutes / 60);
                    const m = totalMinutes % 60;
                    if (h === 0) return `${m} ${tr('menit setelah kunjungan')}`;
                    if (m === 0) return `${h} ${tr('jam setelah kunjungan')}`;
                    return `${h} ${tr('jam')} ${m} ${tr('menit setelah kunjungan')}`;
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
        </SectionGroup>
    </div>
  </SectionCard>
  );
};
