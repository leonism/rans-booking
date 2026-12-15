import React from 'react';
import type { SystemConfig } from '@/src/types/booking';
import { UndoToast } from '@/src/components/admin/shared/UndoToast';
import { Switch } from '@/src/components/ui/switch';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { SectionCard } from '@/src/components/admin/config/shared/SectionCard';
import { SectionGroup } from '@/src/components/admin/config/shared/SectionGroup';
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
  const vm = useDateBlocks({ localConfig, setLocalConfig, onUpdateConfig });
  const enabled = localConfig.blockedDatesEnabled !== false;
  const timeOptions = React.useMemo(() => buildConfigTimeOptions(localConfig), [localConfig.operatingHoursStart, localConfig.operatingHoursEnd, localConfig.slotIntervalMinutes]);

  return (
    <SectionCard
      id="blockers-dates"
      title="Tanggal Libur & Pengecualian"
      description="Blokir tanggal penuh atau jam tertentu pada tanggal spesifik."
      hint="Blokir tanggal tertentu (libur, acara internal, renovasi) agar tidak bisa dipesan pengunjung. Anda juga bisa memblokir jam tertentu pada tanggal tertentu."
      defaultOpen={defaultOpen}
      badge={<span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-primary px-1.5 text-[length:var(--text-10)] font-semibold leading-none tabular-nums text-white">{localConfig.blockedDates.length}</span>}
    >
      <div className="space-y-5">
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

          <SectionGroup
            label="Blokir Waktu pada Tanggal Tertentu"
            helper="Blokir jam tertentu hanya untuk tanggal tertentu (bukan libur sehari penuh)."
          >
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
          </SectionGroup>
        </fieldset>

        {vm.undoAction && <UndoToast message={vm.undoAction.message} onUndo={() => void vm.handleUndoAction()} onDismiss={vm.dismissUndoAction} />}
      </div>
    </SectionCard>
  );
};
