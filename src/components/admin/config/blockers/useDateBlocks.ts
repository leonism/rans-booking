import { useId, useState } from 'react';
import type { BlockedDate, DateSpecificTimeSlotBlocker, SystemConfig } from '@/src/types/booking';
import { formatDisplayDate } from '@/src/utils/date';
import { findRecurringBlockedDate } from '@/src/data/recurringBlockedDates';
import { normalizeDateSpecificTimeSlotBlockers } from '@/src/data/dateSpecificTimeSlotBlockers';
import { normalizeSpecialEventDays } from '@/src/data/specialEventDays';
import { normalizeTimeSlotBlockers } from '@/src/data/timeSlotBlockers';
import { timeToMinutes } from '@/src/utils/date';
import { useUndoAction } from '@/src/hooks/useUndoAction';
import { hasTimeOverlap, makeUniqueId, slugifyId } from '@/src/components/admin/config/blockers/shared';

interface UseDateBlocksArgs {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig?: (config: SystemConfig) => void | Promise<unknown>;
}

export function useDateBlocks({ localConfig, setLocalConfig, onUpdateConfig }: UseDateBlocksArgs) {
  const [newDate, setNewDate] = useState('');
  const [newReason, setNewReason] = useState('');
  const [blockedDateError, setBlockedDateError] = useState('');
  const [isSavingBlockedDate, setIsSavingBlockedDate] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const { undoAction, showUndoAction, dismissUndoAction, handleUndoAction } = useUndoAction();

  const [slotDate, setSlotDate] = useState('');
  const [slotStart, setSlotStart] = useState('');
  const [slotEnd, setSlotEnd] = useState('');
  const [slotReason, setSlotReason] = useState('');
  const [slotError, setSlotError] = useState('');
  const [pendingDeleteSlotId, setPendingDeleteSlotId] = useState<string | null>(null);

  const uid = useId();
  const newDateId = `${uid}-new-date`;
  const newReasonId = `${uid}-new-reason`;
  const slotDateId = `${uid}-slot-date`;
  const slotStartId = `${uid}-slot-start`;
  const slotEndId = `${uid}-slot-end`;
  const slotReasonId = `${uid}-slot-reason`;

  const dateSpecificBlockers = normalizeDateSpecificTimeSlotBlockers((localConfig as any).dateSpecificTimeSlotBlockers);
  const specialEventDays = normalizeSpecialEventDays((localConfig as any).specialEventDays);

  const addBlockedDate = async () => {
    if (isSavingBlockedDate) return;
    if (!newDate) { setBlockedDateError('Pilih tanggal terlebih dahulu.'); return; }
    if (localConfig.blockedDates.some((bd) => bd.date === newDate)) { setBlockedDateError('Tanggal ini sudah diblokir.'); return; }
    if (dateSpecificBlockers.some((b) => b.date === newDate)) { setBlockedDateError('Tanggal ini sudah punya blokir waktu tertentu. Hapus blokir waktu di tanggal tersebut dulu.'); return; }
    if (specialEventDays.some((e) => e.date === newDate)) { setBlockedDateError('Tanggal ini sudah dipakai Hari Acara Khusus. Hapus/ubah acara tersebut dulu.'); return; }
    const recurringMatch = findRecurringBlockedDate(newDate, localConfig.recurringBlockedDates);
    if (recurringMatch) {
      setBlockedDateError(`Tanggal ini sudah tertutup oleh pola berulang: "${recurringMatch.reason}".`);
      return;
    }
    const blockedDate: BlockedDate = { id: `custom-${Date.now()}`, date: newDate, reason: newReason || 'Agenda internal' };
    const previousConfig = localConfig;
    const nextConfig = { ...localConfig, blockedDates: [...localConfig.blockedDates, blockedDate] };
    setLocalConfig(nextConfig);
    setNewDate(''); setNewReason(''); setBlockedDateError('');

    if (onUpdateConfig) {
      setIsSavingBlockedDate(true);
      try {
        await onUpdateConfig(nextConfig);
      } catch {
        setLocalConfig(previousConfig);
        setBlockedDateError('Gagal menyimpan tanggal. Coba lagi.');
      } finally {
        setIsSavingBlockedDate(false);
      }
    }
  };

  const removeBlockedDate = async (id: string) => {
    const removed = localConfig.blockedDates.find((bd) => bd.id === id);
    const removedIndex = localConfig.blockedDates.findIndex((bd) => bd.id === id);
    if (!removed) return;
    const previousConfig = localConfig;
    const nextConfig = { ...localConfig, blockedDates: localConfig.blockedDates.filter((bd) => bd.id !== id) };
    setLocalConfig(nextConfig);
    setPendingDeleteId(null);

    if (onUpdateConfig) {
      try { await onUpdateConfig(nextConfig); }
      catch { setLocalConfig(previousConfig); setBlockedDateError('Gagal menghapus tanggal. Coba lagi.'); return; }
    }

    showUndoAction('Tanggal libur dihapus.', async () => {
      setLocalConfig((prev) => {
        if (prev.blockedDates.some((bd) => bd.id === removed.id)) return prev;
        const next = [...prev.blockedDates];
        next.splice(Math.min(removedIndex, next.length), 0, removed);
        return { ...prev, blockedDates: next };
      });
      if (onUpdateConfig) {
        const restoreConfig = { ...nextConfig, blockedDates: [...nextConfig.blockedDates.slice(0, Math.min(removedIndex, nextConfig.blockedDates.length)), removed, ...nextConfig.blockedDates.slice(Math.min(removedIndex, nextConfig.blockedDates.length))] };
        try { await onUpdateConfig(restoreConfig); } catch { /* undo best-effort */ }
      }
    });
  };

  const addDateSpecificSlot = () => {
    if (!slotDate) { setSlotError('Pilih tanggal terlebih dahulu.'); return; }
    if (localConfig.blockedDates.some((bd) => bd.date === slotDate)) { setSlotError('Tanggal ini sudah diblokir sehari penuh. Hapus tanggal libur tersebut dulu.'); return; }
    const recurringMatch = findRecurringBlockedDate(slotDate, localConfig.recurringBlockedDates);
    if (recurringMatch) { setSlotError(`Tanggal ini sudah tertutup oleh pola berulang: "${recurringMatch.reason}".`); return; }
    const fullDayEvent = specialEventDays.find((e) => e.date === slotDate && e.coverage !== 'time_window');
    if (fullDayEvent) { setSlotError('Tanggal ini sudah dipakai Hari Acara Khusus (sepenuh hari). Hapus/ubah acara tersebut dulu.'); return; }
    if (!slotStart || !slotEnd) { setSlotError('Pilih waktu mulai dan selesai.'); return; }
    if (timeToMinutes(slotStart) >= timeToMinutes(slotEnd)) { setSlotError('Waktu selesai harus setelah waktu mulai.'); return; }
    const nextStart = timeToMinutes(slotStart);
    const nextEnd = timeToMinutes(slotEnd);
    const sameDateBlockers = dateSpecificBlockers.filter((b) => b.date === slotDate);
    const dailyBlockers = normalizeTimeSlotBlockers((localConfig as any).timeSlotBlockers, (localConfig as any).lunchBreakStart, (localConfig as any).lunchBreakEnd);
    const overlapDateSpecific = sameDateBlockers.some((b) => hasTimeOverlap(nextStart, nextEnd, timeToMinutes(b.startTime), timeToMinutes(b.endTime)));
    if (overlapDateSpecific) { setSlotError('Rentang waktu bertabrakan dengan blocker tanggal ini.'); return; }
    const overlapDaily = dailyBlockers.some((b) => hasTimeOverlap(nextStart, nextEnd, timeToMinutes(b.startTime), timeToMinutes(b.endTime)));
    if (overlapDaily) { setSlotError('Rentang waktu sudah tertutup oleh waktu istirahat harian.'); return; }

    const existingIds = new Set(dateSpecificBlockers.map((b) => b.id));
    const id = makeUniqueId(slugifyId(`${slotDate}-${slotStart}-${slotEnd}`) || 'date-slot', existingIds);
    const next: DateSpecificTimeSlotBlocker = { id, date: slotDate, startTime: slotStart, endTime: slotEnd, reason: slotReason.trim() || 'Waktu tidak tersedia' };
    setLocalConfig((prev) => ({ ...prev, dateSpecificTimeSlotBlockers: [...normalizeDateSpecificTimeSlotBlockers((prev as any).dateSpecificTimeSlotBlockers), next] }));
    setSlotStart(''); setSlotEnd(''); setSlotReason(''); setSlotError('');
  };

  const removeDateSpecificSlot = (id: string) => {
    const current = normalizeDateSpecificTimeSlotBlockers((localConfig as any).dateSpecificTimeSlotBlockers);
    const removedIndex = current.findIndex((b) => b.id === id);
    const removed = current[removedIndex];
    if (!removed) return;
    setLocalConfig((prev) => ({ ...prev, dateSpecificTimeSlotBlockers: normalizeDateSpecificTimeSlotBlockers((prev as any).dateSpecificTimeSlotBlockers).filter((b) => b.id !== id) }));
    setPendingDeleteSlotId(null);
    showUndoAction('Blokir waktu tanggal tertentu dihapus.', () => {
      setLocalConfig((prev) => {
        const list = normalizeDateSpecificTimeSlotBlockers((prev as any).dateSpecificTimeSlotBlockers);
        if (list.some((b) => b.id === removed.id)) return prev;
        const next = [...list];
        next.splice(Math.min(removedIndex, next.length), 0, removed);
        return { ...prev, dateSpecificTimeSlotBlockers: next };
      });
    });
  };

  const setNewDateChecked = (v: string) => {
    setNewDate(v);
    if (!v) { setBlockedDateError(''); return; }
    if (localConfig.blockedDates.some((bd) => bd.date === v)) { setBlockedDateError('Tanggal ini sudah diblokir.'); return; }
    if (dateSpecificBlockers.some((b) => b.date === v)) { setBlockedDateError('Tanggal ini sudah punya blokir waktu tertentu. Hapus blokir waktu di tanggal tersebut dulu.'); return; }
    if (specialEventDays.some((e) => e.date === v)) { setBlockedDateError('Tanggal ini sudah dipakai Hari Acara Khusus. Hapus/ubah acara tersebut dulu.'); return; }
    const recurringMatch = findRecurringBlockedDate(v, localConfig.recurringBlockedDates);
    if (recurringMatch) { setBlockedDateError(`Tanggal ini sudah tertutup oleh pola berulang: "${recurringMatch.reason}".`); return; }
    setBlockedDateError('');
  };

  const setSlotDateChecked = (v: string) => {
    setSlotDate(v);
    if (!v) { setSlotError(''); return; }
    if (localConfig.blockedDates.some((bd) => bd.date === v)) { setSlotError('Tanggal ini sudah diblokir sehari penuh. Hapus tanggal libur tersebut dulu.'); return; }
    const recurringMatch = findRecurringBlockedDate(v, localConfig.recurringBlockedDates);
    if (recurringMatch) { setSlotError(`Tanggal ini sudah tertutup oleh pola berulang: "${recurringMatch.reason}".`); return; }
    const fullDayEvent = specialEventDays.find((e) => e.date === v && e.coverage !== 'time_window');
    if (fullDayEvent) { setSlotError('Tanggal ini sudah dipakai Hari Acara Khusus (sepenuh hari). Hapus/ubah acara tersebut dulu.'); return; }
    setSlotError('');
  };

  return {
    newDate, setNewDate: setNewDateChecked, newReason, setNewReason, blockedDateError, setBlockedDateError, isSavingBlockedDate,
    pendingDeleteId, setPendingDeleteId, undoAction, showUndoAction, dismissUndoAction, handleUndoAction,
    slotDate, setSlotDate: setSlotDateChecked, slotStart, setSlotStart, slotEnd, setSlotEnd, slotReason, setSlotReason,
    slotError, setSlotError, pendingDeleteSlotId, setPendingDeleteSlotId,
    newDateId, newReasonId, slotDateId, slotStartId, slotEndId, slotReasonId,
    dateSpecificBlockers, addBlockedDate, removeBlockedDate, addDateSpecificSlot, removeDateSpecificSlot,
    formatDisplayDate
  };
}
