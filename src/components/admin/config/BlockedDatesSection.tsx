import React, { useState } from 'react';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import type { BlockedDate, SystemConfig } from '../../../types/booking';
import { formatDisplayDate } from '../../../utils/date';

interface BlockedDatesSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<boolean>;
}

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
    const ok = await onUpdateConfig(updated);
    setPendingAction(null);
    if (ok) {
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
    const ok = await onUpdateConfig(updated);
    setPendingAction(null);
    if (!ok) {
      setActionError('Tanggal libur gagal diperbarui. Coba lagi.');
    }
  };

  const isAdding = pendingAction === 'add';

  return (
    <div className="space-y-3">
      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
        Daftar Tanggal Ditutup / Libur Agenda Internal
      </h3>
      <div className="mb-3 flex flex-col gap-2 sm:flex-row">
        <input
          type="date"
          value={newBlockDate}
          onChange={e => setNewBlockDate(e.target.value)}
          disabled={pendingAction !== null}
          className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs disabled:opacity-60"
        />
        <input
          type="text"
          value={newBlockReason}
          onChange={e => setNewBlockReason(e.target.value)}
          disabled={pendingAction !== null}
          placeholder="Alasan penutupan (misal: Vaksinasi balita / Renovasi)"
          className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs disabled:opacity-60"
        />
        <button
          type="button"
          onClick={handleAddBlockedDate}
          disabled={!newBlockDate || pendingAction !== null}
          className="flex shrink-0 items-center justify-center gap-1 rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isAdding ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {isAdding ? 'Menyimpan…' : 'Tambah Blokir'}
        </button>
      </div>

      {actionError && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-800"
        >
          {actionError}
        </p>
      )}

      <div className="space-y-1.5">
        {(Array.isArray(localConfig.blockedDates) ? localConfig.blockedDates : []).map(b => {
          const isRemoving = pendingAction === b.id;
          return (
            <div
              key={b.id}
              className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-2 text-xs"
            >
              <div>
                <span className="mr-2 font-mono font-bold text-slate-800">
                  {formatDisplayDate(b.date, localConfig.dateFormat)}
                </span>
                <span className="text-slate-600">{b.reason}</span>
              </div>
              <button
                type="button"
                onClick={() => handleRemoveBlockedDate(b.id)}
                disabled={pendingAction !== null}
                aria-label={`Hapus blokir tanggal ${formatDisplayDate(b.date, localConfig.dateFormat)}`}
                className="rounded p-1 text-slate-500 transition-colors hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isRemoving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
