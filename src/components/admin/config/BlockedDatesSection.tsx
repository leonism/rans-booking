import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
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

  // Add Blocked Date
  const handleAddBlockedDate = async () => {
    if (!newBlockDate) return;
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
    setNewBlockDate('');
    setNewBlockReason('');
    await onUpdateConfig(updated);
  };

  const handleRemoveBlockedDate = async (id: string) => {
    const updated = {
      ...localConfig,
      blockedDates: (localConfig.blockedDates || []).filter(b => b.id !== id)
    };
    setLocalConfig(updated);
    await onUpdateConfig(updated);
  };

  return (
    <div className="pt-4 border-t border-slate-200">
      <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
        Daftar Tanggal Ditutup / Libur Agenda Internal
      </h3>
      <div className="flex flex-col sm:flex-row gap-2 mb-3">
        <input
          type="date"
          value={newBlockDate}
          onChange={e => setNewBlockDate(e.target.value)}
          className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl"
        />
        <input
          type="text"
          value={newBlockReason}
          onChange={e => setNewBlockReason(e.target.value)}
          placeholder="Alasan penutupan (misal: Vaksinasi balita / Renovasi)"
          className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl flex-1"
        />
        <button
          type="button"
          onClick={handleAddBlockedDate}
          className="px-3 py-1.5 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-900 rounded-xl flex items-center justify-center gap-1 shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Tambah Blokir
        </button>
      </div>

      <div className="space-y-1.5">
        {(Array.isArray(localConfig.blockedDates) ? localConfig.blockedDates : []).map(b => (
          <div
            key={b.id}
            className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
          >
            <div>
              <span className="font-mono font-bold text-slate-800 mr-2">{formatDisplayDate(b.date, localConfig.dateFormat)}</span>
              <span className="text-slate-600">{b.reason}</span>
            </div>
            <button
              onClick={() => handleRemoveBlockedDate(b.id)}
              className="p-1 text-slate-500 hover:text-red-600 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
