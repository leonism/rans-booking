import React from 'react';
import { ChevronDown, Info, Plus, Trash2 } from 'lucide-react';
import type { SystemConfig } from '@/src/types/booking';
import { ConfirmDialog } from '@/src/components/admin/shared/ConfirmDialog';
import { UndoToast } from '@/src/components/admin/shared/UndoToast';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { Switch } from '@/src/components/ui/switch';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { buildConfigTimeOptions } from '@/src/components/admin/config/shared/timeOptions';
import { useTimeSlotBlockers } from '@/src/components/admin/config/blockers/useTimeSlotBlockers';

const ACTION_BTN =
  'inline-flex h-10 w-10 items-center justify-center rounded-xl border border-brand-primary bg-brand-primary text-white transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary';

interface TimeSlotBlockersSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  defaultOpen?: boolean;
}

export const TimeSlotBlockersSection: React.FC<TimeSlotBlockersSectionProps> = ({
  localConfig,
  setLocalConfig,
  defaultOpen = true
}) => {
  const [open, setOpen] = React.useState(defaultOpen);
  const vm = useTimeSlotBlockers({ localConfig, setLocalConfig });
  const enabled = localConfig.timeSlotBlockersEnabled !== false;
  const timeOptions = React.useMemo(() => buildConfigTimeOptions(localConfig), [localConfig.operatingHoursStart, localConfig.operatingHoursEnd, localConfig.slotIntervalMinutes]);

  return (
    <section id="blockers-daily" data-config-section="blockers-daily" className="scroll-mt-24 rounded-xl border border-slate-200/80 bg-slate-50/40">
      <div className="flex items-start gap-2 p-4 sm:p-5 sm:pb-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="text-sm font-semibold text-slate-900 sm:text-[length:var(--text-15)]">Waktu Istirahat Harian</h3>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-primary px-1.5 text-[length:var(--text-10)] font-semibold leading-none tabular-nums text-white">
              {vm.safeTimeSlotBlockers.length}
            </span>
            <Tooltip placement="top" delay={120}>
              <TooltipTrigger>
                <span tabIndex={0} aria-label="Info waktu istirahat" className="inline-flex h-5 w-5 cursor-help items-center justify-center rounded-full text-slate-400 hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary">
                  <Info className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </TooltipTrigger>
              <TooltipContent showArrow className="max-w-xs text-xs leading-relaxed">
                Atur rentang waktu yang tidak bisa dipesan setiap hari (misalnya makan siang atau istirahat). Pengunjung tidak akan melihat slot di jam ini. Minimal 1 waktu istirahat wajib ada.
              </TooltipContent>
            </Tooltip>
          </div>
          <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">
            Rentang waktu yang tidak dapat dipesan setiap hari.
          </p>
        </div>
        <Tooltip placement="top">
          <TooltipTrigger>
            <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label={open ? 'Sembunyikan Waktu Istirahat Harian' : 'Tampilkan Waktu Istirahat Harian'} className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary">
              <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
          </TooltipTrigger>
          <TooltipContent showArrow>{open ? 'Sembunyikan bagian ini' : 'Tampilkan bagian ini'}</TooltipContent>
        </Tooltip>
      </div>
      {open ? (
        <div className="space-y-5 px-4 pb-4 sm:px-5 sm:pb-5">
          <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
            <div className="flex items-center justify-between gap-4">
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
                  <span>Aktifkan Waktu Istirahat Harian</span>
                  <InlineInfo label="Aktifkan Waktu Istirahat Harian" hint="Jika nonaktif, semua waktu istirahat harian diabaikan dan slot tidak diblokir oleh aturan ini." />
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">Aktifkan/nonaktifkan seluruh waktu istirahat harian.</span>
              </span>
              <Switch checked={enabled} onCheckedChange={(checked) => setLocalConfig((prev) => ({ ...prev, timeSlotBlockersEnabled: checked }))} aria-label="Aktifkan Waktu Istirahat Harian" />
            </div>
          </div>

          <fieldset disabled={!enabled} className="space-y-5 border-0 p-0 m-0 min-w-0 disabled:opacity-60">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700 sm:text-[length:var(--text-13)]">Tambah Waktu Istirahat</label>
            <div className="flex flex-wrap gap-2 sm:flex-nowrap sm:items-end">
              <input type="text" value={vm.label} onChange={(e) => vm.setLabel(e.target.value)} placeholder="Label (cth: Istirahat Sore)" aria-label="Label waktu istirahat" className="min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition-[border-color,box-shadow] focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 sm:min-w-0 sm:flex-[1_1_12rem]" />
              <div className="flex w-full items-end gap-2 sm:w-auto sm:shrink-0">
                <div className="min-w-0 flex-1 sm:w-[7.5rem] sm:flex-none">
                  <label htmlFor={vm.startId} className="mb-1 block text-[length:var(--text-11)] font-medium text-slate-500 sm:hidden">Mulai</label>
                  <NativeSelect id={vm.startId} value={vm.startTime} onChange={(e) => vm.setStartTime(e.target.value)} aria-label="Waktu mulai istirahat">
                    <NativeSelectOption value="">Mulai...</NativeSelectOption>
                    {timeOptions.map((t) => <NativeSelectOption key={`sb-start-${t}`} value={t}>{t}</NativeSelectOption>)}
                  </NativeSelect>
                </div>
                <span className="shrink-0 pb-2.5 text-sm text-slate-400 sm:pb-2.5">–</span>
                <div className="min-w-0 flex-1 sm:w-[7.5rem] sm:flex-none">
                  <label htmlFor={vm.endId} className="mb-1 block text-[length:var(--text-11)] font-medium text-slate-500 sm:hidden">Selesai</label>
                  <NativeSelect id={vm.endId} value={vm.endTime} onChange={(e) => vm.setEndTime(e.target.value)} aria-label="Waktu selesai istirahat">
                    <NativeSelectOption value="">Selesai...</NativeSelectOption>
                    {timeOptions.map((t) => <NativeSelectOption key={`sb-end-${t}`} value={t}>{t}</NativeSelectOption>)}
                  </NativeSelect>
                </div>
              </div>
              <button type="button" onClick={vm.addBlocker} className="inline-flex min-h-10 w-full shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-dark active:scale-[var(--scale-press-xs)] sm:w-auto">
                <Plus className="h-4 w-4" aria-hidden="true" /> Tambah
              </button>
            </div>
            {vm.error ? <p className="text-xs font-medium text-red-600">{vm.error}</p> : null}
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-slate-700 sm:text-[length:var(--text-13)]">Waktu Istirahat Aktif</label>
            <div className="overflow-x-auto rounded-xl border border-slate-200/80 bg-white">
              <table className="w-full min-w-[420px] text-left text-sm">
                <thead className="bg-slate-50 text-[length:var(--text-11)] uppercase tracking-[length:var(--tracking-label)] text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Label</th>
                    <th className="px-4 py-2.5 font-medium">Waktu</th>
                    <th className="px-4 py-2.5 text-right font-medium">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {vm.safeTimeSlotBlockers.map((b) => (
                    <tr key={b.id} className="transition-colors hover:bg-slate-50/70">
                      <td className="px-4 py-2.5 font-medium text-slate-800">{b.label}</td>
                      <td className="px-4 py-2.5 tabular-nums text-slate-600">{b.startTime} - {b.endTime}</td>
                      <td className="px-4 py-2.5 text-right">
                        <button type="button" onClick={() => vm.setPendingDeleteId(b.id)} aria-label={`Hapus ${b.label}`} title="Hapus" className={ACTION_BTN}>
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
              <ConfirmDialog title="Hapus Waktu Istirahat" description={<>Hapus waktu istirahat <strong>{target.label}</strong> ({target.startTime} - {target.endTime})?</>} confirmLabel="Hapus" tone="danger" onCancel={() => vm.setPendingDeleteId(null)} onConfirm={() => vm.removeBlocker(target.id)} />
            );
          })()}

          {vm.undoAction && <UndoToast message={vm.undoAction.message} onUndo={() => void vm.handleUndoAction()} onDismiss={vm.dismissUndoAction} />}
        </div>
      ) : null}
    </section>
  );
};
