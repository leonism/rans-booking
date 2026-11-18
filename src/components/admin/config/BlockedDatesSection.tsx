import React, { useState } from 'react';
import { Info, Loader2, Plus, Trash2 } from 'lucide-react';
import type { BlockedDate, SystemConfig } from '../../../types/booking';
import { formatDisplayDate } from '../../../utils/date';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../ui/tooltip';

interface BlockedDatesSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<SystemConfig | null>;
}

const LabelHint: React.FC<{ label: string; hint: string; htmlFor?: string }> = ({ label, hint, htmlFor }) => (
  <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700 sm:text-[13px]">
    <label htmlFor={htmlFor}>{label}</label>
    <Tooltip placement="top">
      <TooltipTrigger>
        <button
          type="button"
          className="inline-flex h-4 w-4 items-center justify-center rounded-full text-slate-400 transition-colors hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
          aria-label={`Info: ${label}`}
        >
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent showArrow className="max-w-[18rem] text-left font-normal">
        {hint}
      </TooltipContent>
    </Tooltip>
  </span>
);

export const BlockedDatesSection: React.FC<BlockedDatesSectionProps> = ({
  localConfig,
  setLocalConfig,
  onUpdateConfig
}) => {
  const [newBlockDate, setNewBlockDate] = useState<string>('');
  const [newBlockReason, setNewBlockReason] = useState<string>('');
  const [pendingAction, setPendingAction] = useState<'add' | string | null>(null);
  const [actionError, setActionError] = useState<string>('');

  // Add Blocked Date (saves immediately)
  const handleAddBlockedDate = async () => {
    if (!newBlockDate || pendingAction) return;
    setActionError('');
    const newBlocked: BlockedDate = {
      id: 'block-' + Date.now(),
      date: newBlockDate,
      reason: newBlockReason || 'Agenda Internal Panti'
    };
    const updated = {
      ...localConfig,
      blockedDates: [...(localConfig.blockedDates || []), newBlocked]
    };
    setLocalConfig(updated);
    setPendingAction('add');
    const saved = await onUpdateConfig(updated);
    setPendingAction(null);
    if (saved) {
      setLocalConfig(saved);
      setNewBlockDate('');
      setNewBlockReason('');
    } else {
      setActionError('Tanggal libur gagal disimpan. Coba lagi.');
    }
  };

  const handleRemoveBlockedDate = async (id: string) => {
    if (pendingAction) return;
    setActionError('');
    const updated = {
      ...localConfig,
      blockedDates: (localConfig.blockedDates || []).filter(b => b.id !== id)
    };
    setLocalConfig(updated);
    setPendingAction(id);
    const saved = await onUpdateConfig(updated);
    setPendingAction(null);
    if (saved) {
      setLocalConfig(saved);
    } else {
      setActionError('Tanggal libur gagal diperbarui. Coba lagi.');
    }
  };

  const isAdding = pendingAction === 'add';

  return (
    <div className="space-y-3 sm:space-y-4">
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.05em] text-slate-500 sm:text-xs">
        Tanggal Ditutup / Libur Agenda Internal
      </h3>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <div className="sm:w-[12rem]">
          <LabelHint
            htmlFor="blocked-date"
            label="Tanggal Ditutup"
            hint="Pilih tanggal yang tidak menerima kunjungan (libur/agenda internal)."
          />
          <input
            id="blocked-date"
            type="date"
            value={newBlockDate}
            onChange={e => setNewBlockDate(e.target.value)}
            disabled={pendingAction !== null}
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 disabled:opacity-60 sm:text-[13px]"
          />
        </div>
        <div className="flex-1">
          <LabelHint
            htmlFor="blocked-reason"
            label="Alasan Penutupan"
            hint="Keterangan singkat alasan penutupan (mis. vaksinasi, renovasi, agenda internal)."
          />
          <input
            id="blocked-reason"
            type="text"
            value={newBlockReason}
            onChange={e => setNewBlockReason(e.target.value)}
            disabled={pendingAction !== null}
            placeholder="Alasan (misal: Vaksinasi / Renovasi)"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 disabled:opacity-60 sm:text-[13px]"
          />
        </div>
        <button
          type="button"
          onClick={handleAddBlockedDate}
          disabled={!newBlockDate || pendingAction !== null}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 sm:text-[13px]"
        >
          {isAdding ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Plus className="h-4 w-4" aria-hidden="true" />
          )}
          {isAdding ? 'Menyimpan…' : 'Tambah Blokir'}
        </button>
      </div>

      {actionError && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200/70">
          {actionError}
        </p>
      )}

      <div className="space-y-2">
        {(Array.isArray(localConfig.blockedDates) ? localConfig.blockedDates : []).map(b => {
          const isRemoving = pendingAction === b.id;
          return (
            <div
              key={b.id}
              className="flex items-center justify-between gap-3 rounded-xl bg-slate-50/80 p-3 ring-1 ring-slate-200/70"
            >
              <div className="min-w-0">
                <span className="mr-2 font-mono text-sm font-semibold text-slate-900">
                  {formatDisplayDate(b.date, localConfig.dateFormat)}
                </span>
                <span className="text-sm text-slate-600">{b.reason}</span>
              </div>
              <button
                type="button"
                onClick={() => handleRemoveBlockedDate(b.id)}
                disabled={pendingAction !== null}
                aria-label={`Hapus blokir tanggal ${formatDisplayDate(b.date, localConfig.dateFormat)}`}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isRemoving ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
