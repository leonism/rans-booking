import React from 'react';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import type { BlockedDate, SystemConfig } from '@/src/types/booking';
import { formatDisplayDate } from '@/src/utils/date';
import { ConfirmDialog } from '@/src/components/admin/shared/ConfirmDialog';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { CONFIG_ERROR_CLASS, CONFIG_INPUT_CLASS } from '@/src/components/admin/config/shared/fieldStyles';
import {
  RECORD_ACTIONS_CLASS,
  RECORD_CARD_CLASS,
  RECORD_CARD_ROW_CLASS,
  RECORD_DESC_CLASS,
  RECORD_EMPTY_BOX_CLASS,
  RECORD_ICON_ACTION_CLASS as ACTION_BTN,
  RECORD_LIST_CLASS,
  RECORD_META_CLASS,
  RECORD_TITLE_CLASS,
} from '@/src/components/admin/config/shared/recordCardStyles';
import { useI18n } from '@/src/i18n/LanguageContext';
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
  const { t } = useI18n();
  const tr = useAdminGlossary();
  return (
  <>
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-[length:var(--tracking-label)] text-slate-500">{tr('Tambah Libur Sehari Penuh')}</span>
        <span className="hidden h-px flex-1 bg-slate-100 sm:block" />
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1">
          <LabelHint htmlFor={newDateId} label="Tanggal" hint="Pilih tanggal yang ingin ditutup untuk kunjungan." />
          <input id={newDateId} type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} className={CONFIG_INPUT_CLASS} />
        </div>
        <div className="min-w-0 flex-1">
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
          {isSavingBlockedDate ? 'Menyimpan...' : 'Tambah'}
        </button>
      </div>
      {blockedDateError ? <p className={CONFIG_ERROR_CLASS} role="status">{tr(blockedDateError)}</p> : null}
    </div>

    <div>
      <p className="mb-2 text-xs font-medium text-slate-700 sm:text-[length:var(--text-13)]">{tr('Daftar Tanggal Libur')}</p>
      <div className={RECORD_LIST_CLASS}>
        {localConfig.blockedDates.length === 0 ? (
          <p className={RECORD_EMPTY_BOX_CLASS}>{tr('Belum ada tanggal libur khusus.')}</p>
        ) : localConfig.blockedDates.map((bd: BlockedDate) => {
          const dateLabel = formatDisplayDate(bd.date, localConfig.dateFormat);
          return (
            <article key={bd.id} className={RECORD_CARD_CLASS}>
              <div className={RECORD_CARD_ROW_CLASS}>
                <div className="min-w-0 flex-1">
                  <p className={RECORD_TITLE_CLASS}>{dateLabel}</p>
                  <p className={RECORD_META_CLASS}>Libur sehari penuh</p>
                  {bd.reason ? <p className={RECORD_DESC_CLASS}>{bd.reason}</p> : null}
                </div>
                <div className={RECORD_ACTIONS_CLASS}>
                  <button type="button" onClick={() => setPendingDeleteId(bd.id)} className={ACTION_BTN} aria-label={`Hapus tanggal libur ${dateLabel}`} title="Hapus tanggal libur">
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>

    {pendingDeleteId && (() => {
      const target = localConfig.blockedDates.find((bd) => bd.id === pendingDeleteId);
      if (!target) return null;
      return <ConfirmDialog title="Hapus Tanggal Libur" description={<>{tr('Hapus blokir')} <strong>{formatDisplayDate(target.date, localConfig.dateFormat)}</strong>{tr('? Tanggal ini akan kembali tersedia untuk pemesanan.')}</>} confirmLabel="Hapus" tone="danger" onCancel={() => setPendingDeleteId(null)} onConfirm={() => onRemove(target.id)} />;
    })()}
  </>
  );
};
