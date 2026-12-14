import React from 'react';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';
import { Plus, Trash2 } from 'lucide-react';
import type { SystemConfig } from '@/src/types/booking';
import { ConfirmDialog } from '@/src/components/admin/shared/ConfirmDialog';
import { UndoToast } from '@/src/components/admin/shared/UndoToast';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { Switch } from '@/src/components/ui/switch';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { SectionCard } from '@/src/components/admin/config/shared/SectionCard';
import { buildConfigTimeOptions } from '@/src/components/admin/config/shared/timeOptions';
import { CONFIG_ERROR_CLASS, CONFIG_INPUT_CLASS, CONFIG_LABEL_CLASS, CONFIG_SELECT_ALIGN_CLASS } from '@/src/components/admin/config/shared/fieldStyles';
import { RECORD_ICON_ACTION_CLASS as ACTION_BTN } from '@/src/components/admin/config/shared/recordCardStyles';
import { useTimeSlotBlockers } from '@/src/components/admin/config/blockers/useTimeSlotBlockers';
import { useI18n } from '@/src/i18n/LanguageContext';

interface TimeSlotBlockersSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  defaultOpen?: boolean;
}

export const TimeSlotBlockersSection: React.FC<TimeSlotBlockersSectionProps> = ({ localConfig, setLocalConfig, defaultOpen = false }) => {
  const { t } = useI18n();
  const tr = useAdminGlossary();
  const vm = useTimeSlotBlockers({ localConfig, setLocalConfig });
  const timeOptions = buildConfigTimeOptions(localConfig);
  const enabled = localConfig.timeSlotBlockersEnabled !== false;

  return (
    <SectionCard
      id="config-time-slot-blockers"
      title={String(t('admin.configSections.timeBlockersTitle'))}
      description={String(t('admin.configSections.timeBlockersDesc'))}
      hint="Waktu istirahat harian adalah jam-jam yang selalu diblokir setiap hari buka (misalnya istirahat siang). Slot pada rentang ini tidak bisa dipesan."
      badge={<span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-primary px-1.5 text-[length:var(--text-10)] font-semibold leading-none tabular-nums text-white">{vm.safeTimeSlotBlockers.length}</span>}
      defaultOpen={defaultOpen}
    >
      <div className="space-y-5">
        <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
          <div className="flex items-center justify-between gap-4">
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
                <span>{tr('Aktifkan Waktu Istirahat')}</span>
                <InlineInfo label={tr('Aktifkan Waktu Istirahat')} hint={tr('Jika nonaktif, semua waktu istirahat harian diabaikan dan slot kembali bisa dipesan.')} />
              </span>
              <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">{tr('Aktifkan/nonaktifkan seluruh aturan waktu istirahat harian.')}</span>
            </span>
            <Switch checked={enabled} onCheckedChange={(checked) => setLocalConfig((prev) => ({ ...prev, timeSlotBlockersEnabled: checked }))} aria-label={String(t('admin.a11y.activateTimeBlocker'))} />
          </div>
        </div>

        <fieldset disabled={!enabled} className="space-y-5 border-0 p-0 m-0 min-w-0 disabled:opacity-60">
          <div className="rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
            <div className="mb-3 flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-[length:var(--tracking-label)] text-slate-500">{tr('Tambah Waktu Istirahat')}</span>
              <span className="hidden h-px flex-1 bg-slate-100 sm:block" />
            </div>
            <div className="grid gap-3 sm:grid-cols-[1fr_9rem_9rem_auto] sm:items-end">
              <div className="min-w-0">
                <LabelHint htmlFor={`${vm.listId}-label`} label="Label" hint="Nama waktu istirahat, misalnya Makan Siang." />
                <input id={`${vm.listId}-label`} type="text" value={vm.label} onChange={(e) => vm.setLabel(e.target.value)} placeholder={String(t('admin.a11y.breakLabelPlaceholder'))} className={CONFIG_INPUT_CLASS} />
              </div>
              <div className="min-w-0">
                <LabelHint htmlFor={vm.startId} label="Mulai" hint="Jam mulai waktu istirahat." />
                <NativeSelect id={vm.startId} value={vm.startTime} onChange={(e) => vm.setStartTime(e.target.value)} wrapperClassName="w-full" className={CONFIG_SELECT_ALIGN_CLASS}>
                  {timeOptions.map((t) => <NativeSelectOption key={`bs-${t}`} value={t}>{t}</NativeSelectOption>)}
                </NativeSelect>
              </div>
              <div className="min-w-0">
                <LabelHint htmlFor={vm.endId} label={tr('Selesai')} hint={tr('Jam selesai waktu istirahat.')} />
                <NativeSelect id={vm.endId} value={vm.endTime} onChange={(e) => vm.setEndTime(e.target.value)} wrapperClassName="w-full" className={CONFIG_SELECT_ALIGN_CLASS}>
                  {timeOptions.map((t) => <NativeSelectOption key={`be-${t}`} value={t}>{t}</NativeSelectOption>)}
                </NativeSelect>
              </div>
              <button
                type="button"
                onClick={vm.addBlocker}
                className="inline-flex min-h-10 w-full shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-dark active:scale-[var(--scale-press-xs)] sm:w-auto"
              >
                <Plus className="h-4 w-4" aria-hidden="true" /> {tr('Tambah')}
              </button>
            </div>
            {vm.error ? <p className={`mt-3 ${CONFIG_ERROR_CLASS}`} role="status">{vm.error}</p> : null}
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-slate-700 sm:text-[length:var(--text-13)]">{tr('Waktu Istirahat Aktif')}</p>
            <div className="overflow-x-auto rounded-xl border border-slate-200/80 bg-white">
              <table className="w-full min-w-[420px] text-left text-sm">
                <thead className="bg-slate-50 text-[length:var(--text-11)] uppercase tracking-[length:var(--tracking-label)] text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">{tr('Label')}</th>
                    <th className="px-4 py-2.5 font-medium">{tr('Waktu')}</th>
                    <th className="px-4 py-2.5 text-right font-medium">{tr('Aksi')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 border-t border-slate-200 dark:divide-slate-700/80 dark:border-slate-700/80">
                  {vm.safeTimeSlotBlockers.map((b) => (
                    <tr key={b.id} className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/45">
                      <td className="px-4 py-2.5 font-medium text-slate-800">{b.label}</td>
                      <td className="px-4 py-2.5 tabular-nums text-slate-600">{b.startTime} - {b.endTime}</td>
                      <td className="px-4 py-2.5 text-right">
                        <button type="button" onClick={() => vm.setPendingDeleteId(b.id)} aria-label={`Hapus ${b.label}`} title={String(t('admin.a11y.delete'))} className={ACTION_BTN}>
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </fieldset>

        {vm.pendingDeleteId && (() => {
          const target = vm.safeTimeSlotBlockers.find((b) => b.id === vm.pendingDeleteId);
          if (!target) return null;
          return (
            <ConfirmDialog
              title={String(t('admin.a11y.deleteTimeBlocker'))}
              description={<>{tr('Hapus waktu istirahat')} <strong>{target.label}</strong> ({target.startTime} - {target.endTime})?</>}
              confirmLabel="Hapus"
              tone="danger"
              onCancel={() => vm.setPendingDeleteId(null)}
              onConfirm={() => vm.removeBlocker(target.id)}
            />
          );
        })()}

        {vm.undoAction && <UndoToast message={vm.undoAction.message} onUndo={() => void vm.handleUndoAction()} onDismiss={vm.dismissUndoAction} />}
      </div>
    </SectionCard>
  );
};
