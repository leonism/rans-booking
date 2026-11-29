import { useId, useMemo, useState } from 'react';
import type { RecurringBlockedDate, SystemConfig } from '@/src/types/booking';
import { normalizeRecurringBlockedDates } from '@/src/data/mockDatabase';
import { useUndoAction } from '@/src/hooks/useUndoAction';

interface UseRecurringBlockedDatesArgs {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

export const WEEKDAY_OPTIONS = [
  { value: 0, label: 'Minggu' }, { value: 1, label: 'Senin' }, { value: 2, label: 'Selasa' },
  { value: 3, label: 'Rabu' }, { value: 4, label: 'Kamis' }, { value: 5, label: 'Jumat' }, { value: 6, label: 'Sabtu' }
];

export const NTH_OPTIONS: Array<{ value: 1 | 2 | 3 | 4 | 5 | -1; label: string }> = [
  { value: 1, label: 'Minggu ke-1' }, { value: 2, label: 'Minggu ke-2' }, { value: 3, label: 'Minggu ke-3' },
  { value: 4, label: 'Minggu ke-4' }, { value: 5, label: 'Minggu ke-5' }, { value: -1, label: 'Minggu terakhir' }
];

export const MONTH_OPTIONS = [
  { value: 1, label: 'Jan' }, { value: 2, label: 'Feb' }, { value: 3, label: 'Mar' }, { value: 4, label: 'Apr' },
  { value: 5, label: 'Mei' }, { value: 6, label: 'Jun' }, { value: 7, label: 'Jul' }, { value: 8, label: 'Agu' },
  { value: 9, label: 'Sep' }, { value: 10, label: 'Okt' }, { value: 11, label: 'Nov' }, { value: 12, label: 'Des' }
];

export function useRecurringBlockedDates({ localConfig, setLocalConfig }: UseRecurringBlockedDatesArgs) {
  const [reason, setReason] = useState('');
  const [patternType, setPatternType] = useState<'day_of_month' | 'nth_weekday'>('day_of_month');
  const [dayOfMonth, setDayOfMonth] = useState(1);
  const [weekday, setWeekday] = useState(1);
  const [nth, setNth] = useState<1 | 2 | 3 | 4 | 5 | -1>(1);
  const [months, setMonths] = useState<number[]>([]);
  const [error, setError] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const { undoAction, showUndoAction, dismissUndoAction, handleUndoAction } = useUndoAction();

  const rules = normalizeRecurringBlockedDates(localConfig.recurringBlockedDates);
  const monthsSummary = useMemo(() => {
    if (months.length === 0) return 'Setiap bulan';
    const labels = months.slice().sort((a, b) => a - b).map((m) => MONTH_OPTIONS.find((o) => o.value === m)?.label || String(m));
    return labels.join(', ');
  }, [months]);

  const idBase = useId();
  const reasonId = `${idBase}-reason`;
  const patternTypeId = `${idBase}-pattern-type`;
  const dayOfMonthId = `${idBase}-day-of-month`;
  const weekdayId = `${idBase}-weekday`;
  const nthId = `${idBase}-nth`;

  const toggleMonth = (m: number) => {
    setMonths((prev) => prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m].sort((a, b) => a - b));
  };

  const addRule = () => {
    const nextReason = reason.trim() || 'Agenda internal berulang';
    const nextMonths = months.length > 0 ? [...months].sort((a, b) => a - b) : undefined;
    const nextRuleBase = { id: `recurring-${Date.now()}`, reason: nextReason, ...(nextMonths ? { months: nextMonths } : {}) };

    let nextRule: RecurringBlockedDate | null = null;
    if (patternType === 'day_of_month') {
      if (!Number.isFinite(dayOfMonth) || dayOfMonth < 1 || dayOfMonth > 31) { setError('Tanggal harus antara 1 sampai 31.'); return; }
      nextRule = { ...nextRuleBase, type: 'day_of_month', day: Math.floor(dayOfMonth) };
    } else {
      nextRule = { ...nextRuleBase, type: 'nth_weekday', weekday, nth };
    }

    const isDuplicate = rules.some((r) => {
      if (r.type !== nextRule!.type) return false;
      const sameMonths = JSON.stringify((r.months || []).slice().sort((a, b) => a - b)) === JSON.stringify((nextRule!.months || []).slice().sort((a, b) => a - b));
      if (!sameMonths) return false;
      if (r.type === 'day_of_month' && nextRule!.type === 'day_of_month') return r.day === nextRule!.day;
      if (r.type === 'nth_weekday' && nextRule!.type === 'nth_weekday') return r.weekday === nextRule!.weekday && r.nth === nextRule!.nth;
      return false;
    });
    if (isDuplicate) { setError('Pola berulang ini sudah ada.'); return; }

    setLocalConfig((prev) => ({ ...prev, recurringBlockedDates: [...normalizeRecurringBlockedDates(prev.recurringBlockedDates), nextRule!] }));
    setReason(''); setError('');
  };

  const removeRule = (id: string) => {
    const current = normalizeRecurringBlockedDates(localConfig.recurringBlockedDates);
    const removedIndex = current.findIndex((r) => r.id === id);
    const removed = current[removedIndex];
    if (!removed) return;
    setLocalConfig((prev) => ({ ...prev, recurringBlockedDates: normalizeRecurringBlockedDates(prev.recurringBlockedDates).filter((r) => r.id !== id) }));
    setPendingDeleteId(null);
    showUndoAction('Aturan berulang dihapus.', () => {
      setLocalConfig((prev) => {
        const list = normalizeRecurringBlockedDates(prev.recurringBlockedDates);
        if (list.some((r) => r.id === removed.id)) return prev;
        const next = [...list];
        next.splice(Math.min(removedIndex, next.length), 0, removed);
        return { ...prev, recurringBlockedDates: next };
      });
    });
  };

  return {
    reason, setReason, patternType, setPatternType, dayOfMonth, setDayOfMonth,
    weekday, setWeekday, nth, setNth, months, setMonths, monthsSummary, error, setError,
    pendingDeleteId, setPendingDeleteId, undoAction, dismissUndoAction, handleUndoAction,
    rules, reasonId, patternTypeId, dayOfMonthId, weekdayId, nthId, toggleMonth, addRule, removeRule
  };
}
