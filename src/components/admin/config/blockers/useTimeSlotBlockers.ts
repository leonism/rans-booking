import { useId, useState } from 'react';
import type { SystemConfig, TimeSlotBlocker } from '@/src/types/booking';
import { DEFAULT_TIME_SLOT_BLOCKERS, normalizeTimeSlotBlockers } from '@/src/data/mockDatabase';
import { timeToMinutes } from '@/src/utils/date';
import { useUndoAction } from '@/src/hooks/useUndoAction';
import { hasTimeOverlap, makeUniqueId, slugifyId } from '@/src/components/admin/config/blockers/shared';

interface UseTimeSlotBlockersArgs {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

export function useTimeSlotBlockers({ localConfig, setLocalConfig }: UseTimeSlotBlockersArgs) {
  const [label, setLabel] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [error, setError] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const { undoAction, showUndoAction, dismissUndoAction, handleUndoAction } = useUndoAction();

  const timeSlotBlockers = normalizeTimeSlotBlockers((localConfig as any).timeSlotBlockers, (localConfig as any).lunchBreakStart, (localConfig as any).lunchBreakEnd);
  const safeTimeSlotBlockers = timeSlotBlockers.length ? timeSlotBlockers : DEFAULT_TIME_SLOT_BLOCKERS;
  const listId = useId();
  const startId = `${listId}-start`;
  const endId = `${listId}-end`;

  const addBlocker = () => {
    const nextLabel = label.trim() || 'Waktu Tidak Tersedia';
    if (!startTime || !endTime) { setError('Pilih waktu mulai dan selesai.'); return; }
    if (timeToMinutes(startTime) >= timeToMinutes(endTime)) { setError('Waktu selesai harus setelah waktu mulai.'); return; }
    const nextStart = timeToMinutes(startTime);
    const nextEnd = timeToMinutes(endTime);
    const overlap = safeTimeSlotBlockers.some((b) => hasTimeOverlap(nextStart, nextEnd, timeToMinutes(b.startTime), timeToMinutes(b.endTime)));
    if (overlap) { setError('Rentang waktu bertabrakan dengan blocker yang sudah ada.'); return; }

    const existingIds = new Set(safeTimeSlotBlockers.map((b) => b.id));
    const id = makeUniqueId(slugifyId(nextLabel) || 'blocker', existingIds);
    const nextBlocker: TimeSlotBlocker = { id, label: nextLabel, startTime, endTime };
    setLocalConfig((prev) => ({ ...prev, timeSlotBlockers: [...safeTimeSlotBlockers, nextBlocker] }));
    setLabel(''); setStartTime(''); setEndTime(''); setError('');
  };

  const removeBlocker = (id: string) => {
    const existing = safeTimeSlotBlockers;
    if (existing.length <= 1) { setError('Minimal satu waktu istirahat harus ada.'); return; }
    const removed = existing.find((b) => b.id === id);
    const removedIndex = existing.findIndex((b) => b.id === id);
    if (!removed || removedIndex < 0) return;
    setLocalConfig((prev) => ({ ...prev, timeSlotBlockers: existing.filter((b) => b.id !== id) }));
    setPendingDeleteId(null);
    setError('');
    showUndoAction('Waktu istirahat dihapus.', () => {
      setLocalConfig((prev) => {
        const current = normalizeTimeSlotBlockers((prev as any).timeSlotBlockers, (prev as any).lunchBreakStart, (prev as any).lunchBreakEnd);
        const base = current.length ? current : DEFAULT_TIME_SLOT_BLOCKERS;
        if (base.some((b) => b.id === removed.id)) return prev;
        const next = [...base];
        next.splice(Math.min(removedIndex, next.length), 0, removed);
        return { ...prev, timeSlotBlockers: next };
      });
    });
  };

  return {
    label, setLabel, startTime, setStartTime, endTime, setEndTime, error, setError,
    pendingDeleteId, setPendingDeleteId, undoAction, dismissUndoAction, handleUndoAction,
    safeTimeSlotBlockers, listId, startId, endId, addBlocker, removeBlocker
  };
}
