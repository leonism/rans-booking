import React from 'react';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import type { BlockedDate, SystemConfig } from '@/src/types/booking';
import { formatDisplayDate } from '@/src/utils/date';
import { ConfirmDialog } from '@/src/components/admin/shared/ConfirmDialog';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { CONFIG_ERROR_CLASS, CONFIG_INPUT_CLASS } from '@/src/components/admin/config/shared/fieldStyles';
import { RECORD_ICON_ACTION_CLASS as ACTION_BTN } from '@/src/components/admin/config/shared/recordCardStyles';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface FullDayBlocksPanelProps {
  localConfig: SystemConfig;
  newDate: string;
  setNewDate: (v: string) => void;
  newReason: string;
  setNewReason: (v: string) => void;
  blockedDateError: string;
  setBlockedDateError: (v: string) => void;
  isSavingBlockedDate: boolean;
  pendingDeleteId: string | null;
  setPendingDeleteId: (v: string | null) => void;
  newDateId: string;
  newReasonId: string;
  onAdd: () => void;
  onRemove: (id: string) => void;
}

export const FullDayBlocksPanel: React.FC<FullDayBlocksPanelProps> = ({
  localConfig, newDate, setNewDate, newReason, setNewReason, blockedDateError, setBlockedDateError,
  isSavingBlockedDate, pendingDeleteId, setPendingDeleteId, newDateId, newReasonId, onAdd, onRemove
}) => {
  const tr = useAdminGlossary();
  return (
  <>
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)_auto] sm:items-end">
        <div className="min-w-0">
          <LabelHint htmlFor={newDateId} label="Tanggal" hint="Pilih tanggal yang ingin ditutup untuk kunjungan." />
          <input id={newDateId} type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} className={CONFIG_INPUT_CLASS} />
        </div>
        <div className="min-w-0">
          <LabelHint htmlFor={newReasonId} label="Alasan" hint="Contoh: Libur Nasional, Renovasi, Agenda Internal." />
          <input id={newReasonId} type="text" value={newReason} onChange={(e) => setNewReason(e.target.value)} placeholder={tr('Contoh: Libur Nasional')} className={CONFIG_INPUT_CLASS} />
        </div>
        <button
          type="button"
          onClick={onAdd}
          disabled={isSavingBlockedDate}
          aria-busy={isSavingBlockedDate}
          className="inline-flex min-h-10 w-full shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-dark active:scale-[var(--scale-press-xs)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {isSavingBlockedDate ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
          {isSavingBlockedDate ? tr('Menyimpan...') : tr('Tambah')}
        </button>
      </div>
      {blockedDateError ? <p className={CONFIG_ERROR_CLASS} role="status">{tr(blockedDateError)}</p> : null}
    </div>

    <div className="mt-4">
      <p className="mb-2 text-xs font-medium text-slate-500">{tr('Daftar Tanggal Libur')}</p>
      {localConfig.blockedDates.length === 0 ? (
        <p className="text-sm text-slate-500">{tr('Belum ada tanggal libur khusus.')}</p>
      ) : (
        <div className="divide-y divide-slate-200/80 dark:divide-slate-700/80">
          {localConfig.blockedDates.map((bd: BlockedDate) => {
            const dateLabel = formatDisplayDate(bd.date, localConfig.dateFormat);
            return (
              <div key={bd.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{dateLabel}</p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {tr('Libur sehari penuh')}{bd.reason ? <span className="text-slate-400 dark:text-slate-500"> · {bd.reason}</span> : null}
                  </p>
                </div>
                <button type="button" onClick={() => setPendingDeleteId(bd.id)} className={ACTION_BTN} aria-label={`Hapus tanggal libur ${dateLabel}`} title={tr('Hapus tanggal libur')}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>

    {pendingDeleteId && (() => {
      const target = localConfig.blockedDates.find((bd) => bd.id === pendingDeleteId);
      if (!target) return null;
      return <ConfirmDialog title="Hapus Tanggal Libur" description={<>{tr('Hapus blokir')} <strong>{formatDisplayDate(target.date, localConfig.dateFormat)}</strong>{tr('? Tanggal ini akan kembali tersedia untuk pemesanan.')}</>} confirmLabel="Hapus" tone="danger" onCancel={() => setPendingDeleteId(null)} onConfirm={() => onRemove(target.id)} />;
    })()}
  </>
  );
};
