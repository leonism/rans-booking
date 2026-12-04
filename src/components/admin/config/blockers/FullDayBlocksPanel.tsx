import React from 'react';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import type { BlockedDate, SystemConfig } from '@/src/types/booking';
import { formatDisplayDate } from '@/src/utils/date';
import { ConfirmDialog } from '@/src/components/admin/shared/ConfirmDialog';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';

const ACTION_BTN =
  'inline-flex h-10 w-10 items-center justify-center rounded-xl border border-brand-primary bg-brand-primary text-white transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary';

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
}) => (
  <>
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-[length:var(--tracking-label)] text-slate-500">Tambah Libur Sehari Penuh</span>
        <span className="hidden h-px flex-1 bg-slate-100 sm:block" />
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1">
          <LabelHint htmlFor={newDateId} label="Tanggal" hint="Pilih tanggal yang ingin ditutup untuk kunjungan." />
          <input id={newDateId} type="date" value={newDate} onChange={(e) => { setNewDate(e.target.value); if (blockedDateError) setBlockedDateError(''); }} className="min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition-[border-color,box-shadow] focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20" />
        </div>
        <div className="min-w-0 flex-1">
          <LabelHint htmlFor={newReasonId} label="Alasan" hint="Contoh: Libur Nasional, Renovasi, Agenda Internal." />
          <input id={newReasonId} type="text" value={newReason} onChange={(e) => setNewReason(e.target.value)} placeholder="Contoh: Libur Nasional" className="min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition-[border-color,box-shadow] focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20" />
        </div>
        <button type="button" onClick={onAdd} disabled={isSavingBlockedDate} aria-busy={isSavingBlockedDate} className="inline-flex min-h-10 w-full shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-dark active:scale-[var(--scale-press-xs)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
          {isSavingBlockedDate ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
          {isSavingBlockedDate ? 'Menyimpan...' : 'Tambah'}
        </button>
      </div>
      {blockedDateError ? <p className="text-xs font-medium text-red-600">{blockedDateError}</p> : null}
    </div>

    <div>
      <label className="mb-2 block text-xs font-medium text-slate-700 sm:text-[length:var(--text-13)]">Daftar Tanggal Libur</label>
      <div className="space-y-2">
        {localConfig.blockedDates.length === 0 ? (
          <p className="text-xs text-slate-500">Belum ada tanggal libur khusus.</p>
        ) : localConfig.blockedDates.map((bd: BlockedDate) => {
          const dateLabel = formatDisplayDate(bd.date, localConfig.dateFormat);
          return (
            <div key={bd.id} className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900">{dateLabel}</p>
                  <p className="text-xs text-slate-600">Libur sehari penuh</p>
                  {bd.reason ? <p className="mt-1 text-xs text-slate-500">{bd.reason}</p> : null}
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setPendingDeleteId(bd.id)} className={ACTION_BTN} aria-label={`Hapus tanggal libur ${dateLabel}`} title="Hapus tanggal libur">
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>

    {pendingDeleteId && (() => {
      const target = localConfig.blockedDates.find((bd) => bd.id === pendingDeleteId);
      if (!target) return null;
      return <ConfirmDialog title="Hapus Tanggal Libur" description={<>Hapus blokir <strong>{formatDisplayDate(target.date, localConfig.dateFormat)}</strong>? Tanggal ini akan kembali tersedia untuk pemesanan.</>} confirmLabel="Hapus" tone="danger" onCancel={() => setPendingDeleteId(null)} onConfirm={() => onRemove(target.id)} />;
    })()}
  </>
);
