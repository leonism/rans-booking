import React, { useId, useMemo, useState } from 'react';
import { ChevronDown, Info, Plus, Trash2 } from 'lucide-react';
import type { RecurringBlockedDate, SystemConfig } from '@/src/types/booking';
import { normalizeRecurringBlockedDates } from '@/src/data/mockDatabase';
import { ConfirmDialog } from '@/src/components/admin/shared/ConfirmDialog';
import { UndoToast } from '@/src/components/admin/shared/UndoToast';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import { useUndoAction } from '@/src/hooks/useUndoAction';

interface RecurringBlockedDatesSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  defaultOpen?: boolean;
}

const WEEKDAY_OPTIONS = [
  { value: 0, label: 'Minggu' },
  { value: 1, label: 'Senin' },
  { value: 2, label: 'Selasa' },
  { value: 3, label: 'Rabu' },
  { value: 4, label: 'Kamis' },
  { value: 5, label: 'Jumat' },
  { value: 6, label: 'Sabtu' }
];

const NTH_OPTIONS = [
  { value: 1, label: 'Minggu/hari ke-1' },
  { value: 2, label: 'Minggu/hari ke-2' },
  { value: 3, label: 'Minggu/hari ke-3' },
  { value: 4, label: 'Minggu/hari ke-4' },
  { value: 5, label: 'Minggu/hari ke-5' },
  { value: -1, label: 'Terakhir di bulan' }
];

const MONTH_OPTIONS = [
  { value: 1, label: 'Jan' }, { value: 2, label: 'Feb' }, { value: 3, label: 'Mar' }, { value: 4, label: 'Apr' },
  { value: 5, label: 'Mei' }, { value: 6, label: 'Jun' }, { value: 7, label: 'Jul' }, { value: 8, label: 'Agu' },
  { value: 9, label: 'Sep' }, { value: 10, label: 'Okt' }, { value: 11, label: 'Nov' }, { value: 12, label: 'Des' }
];

const InlineInfo: React.FC<{ label: string; hint: string }> = ({ label, hint }) => (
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
);

function ruleSummary(rule: RecurringBlockedDate): string {
  const monthsLabel = Array.isArray(rule.months) && rule.months.length > 0
    ? ` (${rule.months.map((m) => MONTH_OPTIONS.find((o) => o.value === m)?.label || m).join(', ')})`
    : ' (setiap bulan)';
  if (rule.type === 'day_of_month') {
    return `Setiap tanggal ${rule.day}${monthsLabel}`;
  }
  const weekday = WEEKDAY_OPTIONS.find((w) => w.value === rule.weekday)?.label || `Hari ${rule.weekday}`;
  const nth = rule.nth === -1 ? 'terakhir' : `ke-${rule.nth}`;
  return `${weekday} ${nth} setiap bulan${monthsLabel}`;
}

function makeId(): string {
  return `rec-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

export const RecurringBlockedDatesSection: React.FC<RecurringBlockedDatesSectionProps> = ({
  localConfig,
  setLocalConfig,
  defaultOpen = false
}) => {
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();
  const rules = useMemo(
    () => normalizeRecurringBlockedDates(localConfig.recurringBlockedDates),
    [localConfig.recurringBlockedDates]
  );

  const [type, setType] = useState<'day_of_month' | 'nth_weekday'>('day_of_month');
  const [dayOfMonth, setDayOfMonth] = useState<number>(1);
  const [weekday, setWeekday] = useState<number>(1);
  const [nth, setNth] = useState<1 | 2 | 3 | 4 | 5 | -1>(1);
  const [reason, setReason] = useState('');
  const [allMonths, setAllMonths] = useState(true);
  const [selectedMonths, setSelectedMonths] = useState<number[]>([]);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const { undoAction, showUndoAction, dismissUndoAction, handleUndoAction } = useUndoAction();

  const updateRules = (next: RecurringBlockedDate[]) => {
    setLocalConfig((prev) => ({ ...prev, recurringBlockedDates: next }));
  };

  const toggleMonth = (m: number) => {
    setSelectedMonths((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m].sort((a, b) => a - b)));
  };

  const handleAdd = () => {
    const trimmedReason = reason.trim() || 'Agenda internal berulang';
    const months = allMonths ? undefined : selectedMonths;
    let rule: RecurringBlockedDate;
    if (type === 'day_of_month') {
      const day = Math.min(31, Math.max(1, Math.floor(Number(dayOfMonth) || 1)));
      rule = { id: makeId(), type: 'day_of_month', day, reason: trimmedReason, ...(months && months.length ? { months } : {}) };
    } else {
      rule = {
        id: makeId(),
        type: 'nth_weekday',
        weekday: Math.min(6, Math.max(0, Math.floor(Number(weekday) || 0))),
        nth,
        reason: trimmedReason,
        ...(months && months.length ? { months } : {})
      };
    }
    updateRules([...rules, rule]);
    setReason('');
    setSelectedMonths([]);
    setAllMonths(true);
  };

  const handleRemove = (id: string) => {
    const index = rules.findIndex((r) => r.id === id);
    const removed = rules[index];
    if (!removed) return;
    const next = rules.filter((r) => r.id !== id);
    updateRules(next);
    showUndoAction(`Pola berulang "${removed.reason}" dihapus.`, () => {
      setLocalConfig((prev) => {
        const current = normalizeRecurringBlockedDates(prev.recurringBlockedDates);
        if (current.some((r) => r.id === removed.id)) return prev;
        const restored = [...current];
        restored.splice(Math.min(index, restored.length), 0, removed);
        return { ...prev, recurringBlockedDates: restored };
      });
    });
  };

  const requestRemove = (id: string) => {
    setConfirmRemoveId(id);
  };

  const confirmRemoveTarget = confirmRemoveId ? rules.find((r) => r.id === confirmRemoveId) ?? null : null;

  return (
    <section className="rounded-xl border border-slate-200/80 bg-slate-50/40">
      <div className="flex items-start gap-2 p-4 sm:p-5 sm:pb-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="text-sm font-semibold text-slate-900 sm:text-[15px]">Penutupan Berulang (Recurring)</h3>
            <InlineInfo
              label="Penutupan Berulang"
              hint="Atur pola tanggal tutup yang berulang (mis. setiap tanggal 25, setiap Senin pertama, atau Jumat terakhir setiap bulan) tanpa menambah satu per satu di tanggal diblokir."
            />
          </div>
          <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[13px]">
            Cocok untuk agenda rutin/pola libur berulang. Tanggal yang cocok dengan pola akan otomatis ditutup.
          </p>
        </div>
        <Tooltip placement="top">
          <TooltipTrigger>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls={contentId}
              aria-label={open ? 'Sembunyikan Penutupan Berulang' : 'Tampilkan Penutupan Berulang'}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
            >
              <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
          </TooltipTrigger>
          <TooltipContent showArrow>{open ? 'Sembunyikan bagian ini' : 'Tampilkan bagian ini'}</TooltipContent>
        </Tooltip>
      </div>

      {open ? (
        <div id={contentId} className="space-y-4 px-4 pb-4 sm:px-5 sm:pb-5">
          <div className="rounded-xl border border-slate-200 bg-white p-3 sm:p-4 space-y-3">
            <p className="text-sm font-semibold text-slate-900">Tambah pola penutupan berulang</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Jenis pola</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as 'day_of_month' | 'nth_weekday')}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
                >
                  <option value="day_of_month">Tanggal tertentu setiap bulan</option>
                  <option value="nth_weekday">Hari ke-n dalam bulan (mis. Senin pertama)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Alasan penutupan</label>
                <input
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Contoh: Rapat rutin pengurus"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
                />
              </div>

              {type === 'day_of_month' ? (
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Tanggal (1-31)</label>
                  <input
                    type="number"
                    min={1}
                    max={31}
                    value={dayOfMonth}
                    onChange={(e) => setDayOfMonth(Math.min(31, Math.max(1, Number(e.target.value) || 1)))}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
                  />
                  <p className="mt-1 text-xs text-slate-500">Jika bulan tidak memiliki tanggal tersebut, pola dilewati pada bulan itu.</p>
                </div>
              ) : (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">Hari</label>
                    <select
                      value={weekday}
                      onChange={(e) => setWeekday(Number(e.target.value))}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
                    >
                      {WEEKDAY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">Pola minggu</label>
                    <select
                      value={nth}
                      onChange={(e) => setNth(Number(e.target.value) as 1 | 2 | 3 | 4 | 5 | -1)}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
                    >
                      {NTH_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>
                </>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Berlaku pada bulan</label>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => { setAllMonths(true); setSelectedMonths([]); }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium border ${allMonths ? 'bg-brand-light text-brand-dark border-brand-primary/30' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
                >
                  Setiap bulan
                </button>
                <button
                  type="button"
                  onClick={() => setAllMonths(false)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium border ${!allMonths ? 'bg-brand-light text-brand-dark border-brand-primary/30' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
                >
                  Bulan tertentu
                </button>
              </div>
              {!allMonths ? (
                <div className="mt-2 grid grid-cols-4 gap-1.5 sm:grid-cols-6">
                  {MONTH_OPTIONS.map((m) => {
                    const active = selectedMonths.includes(m.value);
                    return (
                      <button
                        key={m.value}
                        type="button"
                        onClick={() => toggleMonth(m.value)}
                        className={`rounded-lg px-2 py-1.5 text-xs font-medium border ${active ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
                      >
                        {m.label}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>

            <div>
              <button
                type="button"
                onClick={handleAdd}
                disabled={!allMonths && selectedMonths.length === 0}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-brand-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Tambah Pola Berulang
              </button>
              {!allMonths && selectedMonths.length === 0 ? (
                <p className="mt-1 text-xs text-amber-700">Pilih minimal satu bulan atau gunakan "Setiap bulan".</p>
              ) : null}
            </div>
          </div>

          <div className="space-y-2">
            {rules.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-white p-4 text-sm text-slate-500">
                Belum ada pola penutupan berulang.
              </div>
            ) : (
              rules.map((rule) => (
                <div key={rule.id} className="flex items-start justify-between gap-3 rounded-xl bg-white p-3 ring-1 ring-slate-200/70">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">{rule.reason}</p>
                    <p className="text-xs text-slate-600">{ruleSummary(rule)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => requestRemove(rule.id)}
                    aria-label={`Hapus pola ${rule.reason}`}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      ) : null}

      {confirmRemoveTarget && (
        <ConfirmDialog
          title="Hapus Pola Penutupan Berulang"
          description={
            <>
              Hapus pola <strong>{confirmRemoveTarget.reason}</strong> ({ruleSummary(confirmRemoveTarget)})? Perubahan diterapkan ke draf konfigurasi dan baru tersimpan saat Anda menyimpan konfigurasi.
            </>
          }
          confirmLabel="Hapus Pola"
          tone="danger"
          onCancel={() => setConfirmRemoveId(null)}
          onConfirm={() => {
            const id = confirmRemoveTarget.id;
            setConfirmRemoveId(null);
            handleRemove(id);
          }}
        />
      )}
      {undoAction && (
        <UndoToast
          message={undoAction.message}
          onUndo={handleUndoAction}
          onDismiss={dismissUndoAction}
        />
      )}
    </section>
  );
};
