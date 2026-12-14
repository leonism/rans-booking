import React from 'react';
import { ChevronDown } from 'lucide-react';
import type { SystemConfig } from '@/src/types/booking';
import { UndoToast } from '@/src/components/admin/shared/UndoToast';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import { Switch } from '@/src/components/ui/switch';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { buildConfigTimeOptions } from '@/src/components/admin/config/shared/timeOptions';
import { useDateBlocks } from '@/src/components/admin/config/blockers/useDateBlocks';
import { FullDayBlocksPanel } from '@/src/components/admin/config/blockers/FullDayBlocksPanel';
import { DateSpecificSlotBlocksPanel } from '@/src/components/admin/config/blockers/DateSpecificSlotBlocksPanel';
import { useI18n } from '@/src/i18n/LanguageContext';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface DateBlocksSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig?: (config: SystemConfig) => void | Promise<unknown>;
  defaultOpen?: boolean;
}

export const DateBlocksSection: React.FC<DateBlocksSectionProps> = ({
  localConfig, setLocalConfig, onUpdateConfig, defaultOpen = true
}) => {
  const { t } = useI18n();
  const tr = useAdminGlossary();
  const [open, setOpen] = React.useState(defaultOpen);
  const vm = useDateBlocks({ localConfig, setLocalConfig, onUpdateConfig });
  const enabled = localConfig.blockedDatesEnabled !== false;
  const timeOptions = React.useMemo(() => buildConfigTimeOptions(localConfig), [localConfig.operatingHoursStart, localConfig.operatingHoursEnd, localConfig.slotIntervalMinutes]);

  return (
    <section id="blockers-dates" data-config-section="blockers-dates" className="scroll-mt-24 rounded-xl border border-slate-200/80 bg-slate-50/40">
      <div className="flex items-start gap-2 p-4 sm:p-5 sm:pb-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="text-sm font-semibold text-slate-900 sm:text-[length:var(--text-15)]">{tr('Tanggal Libur & Pengecualian')}</h3>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-primary px-1.5 text-[length:var(--text-10)] font-semibold leading-none tabular-nums text-white">{localConfig.blockedDates.length}</span>
            <InlineInfo label="Tanggal Libur & Pengecualian" hint="Blokir tanggal tertentu (libur, acara internal, renovasi) agar tidak bisa dipesan pengunjung. Anda juga bisa memblokir jam tertentu pada tanggal tertentu." />
          </div>
          <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">{tr('Blokir tanggal penuh atau jam tertentu pada tanggal spesifik.')}</p>
        </div>
        <Tooltip placement="top">
          <TooltipTrigger>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-label={tr(open ? 'Sembunyikan Tanggal Libur & Pengecualian' : 'Tampilkan Tanggal Libur & Pengecualian')}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
            >
              <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
          </TooltipTrigger>
          <TooltipContent showArrow>{String(t(open ? 'admin.common.hideSection' : 'admin.common.showSection'))}</TooltipContent>
        </Tooltip>
      </div>
      {open ? (
        <div className="space-y-5 px-4 pb-4 sm:px-5 sm:pb-5">
          <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
            <div className="flex items-center justify-between gap-4">
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
                  <span>{tr('Aktifkan Tanggal Libur & Pengecualian')}</span>
                  <InlineInfo label="Aktifkan Tanggal Libur & Pengecualian" hint="Jika nonaktif, blokir tanggal penuh dan blokir jam pada tanggal tertentu diabaikan." />
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">{tr('Aktifkan/nonaktifkan seluruh aturan tanggal libur & pengecualian.')}</span>
              </span>
              <Switch checked={enabled} onCheckedChange={(checked) => setLocalConfig((prev) => ({ ...prev, blockedDatesEnabled: checked }))} aria-label={String(t('admin.a11y.activateBlockedDates'))} />
            </div>
          </div>

          <fieldset disabled={!enabled} className="space-y-5 border-0 p-0 m-0 min-w-0 disabled:opacity-60">
          <FullDayBlocksPanel
            localConfig={localConfig}
            newDate={vm.newDate} setNewDate={vm.setNewDate}
            newReason={vm.newReason} setNewReason={vm.setNewReason}
            blockedDateError={vm.blockedDateError} setBlockedDateError={vm.setBlockedDateError}
            isSavingBlockedDate={vm.isSavingBlockedDate}
            pendingDeleteId={vm.pendingDeleteId} setPendingDeleteId={vm.setPendingDeleteId}
            newDateId={vm.newDateId} newReasonId={vm.newReasonId}
            onAdd={() => void vm.addBlockedDate()} onRemove={(id) => void vm.removeBlockedDate(id)}
          />

          <div className="border-t border-slate-200/80 pt-5">
            <div className="mb-3">
              <div className="flex items-center gap-1.5">
                <h4 className="text-xs font-semibold text-slate-900 sm:text-[length:var(--text-13)]">{tr('Blokir Waktu pada Tanggal Tertentu')}</h4>
                <InlineInfo label="Blokir Waktu pada Tanggal Tertentu" hint="Blokir jam tertentu hanya untuk tanggal tertentu (bukan libur sehari penuh). Tanggal yang sudah diblokir sehari penuh tidak bisa dipakai di sini, dan sebaliknya." />
              </div>
              <p className="mt-0.5 text-[length:var(--text-11)] leading-snug text-slate-500 sm:text-xs">{tr('Blokir jam tertentu hanya untuk tanggal tertentu (bukan libur sehari penuh).')}</p>
            </div>
            <DateSpecificSlotBlocksPanel
              localConfig={localConfig} dateSpecificBlockers={vm.dateSpecificBlockers}
              slotDate={vm.slotDate} setSlotDate={vm.setSlotDate}
              slotStart={vm.slotStart} setSlotStart={vm.setSlotStart}
              slotEnd={vm.slotEnd} setSlotEnd={vm.setSlotEnd}
              slotReason={vm.slotReason} setSlotReason={vm.setSlotReason}
              slotError={vm.slotError}
              pendingDeleteSlotId={vm.pendingDeleteSlotId} setPendingDeleteSlotId={vm.setPendingDeleteSlotId}
              slotDateId={vm.slotDateId} slotStartId={vm.slotStartId} slotEndId={vm.slotEndId} slotReasonId={vm.slotReasonId}
              timeOptions={timeOptions}
              onAdd={vm.addDateSpecificSlot} onRemove={vm.removeDateSpecificSlot}
            />
          </div>
          </fieldset>

          {vm.undoAction && <UndoToast message={vm.undoAction.message} onUndo={() => void vm.handleUndoAction()} onDismiss={vm.dismissUndoAction} />}
        </div>
      ) : null}
    </section>
  );
};
