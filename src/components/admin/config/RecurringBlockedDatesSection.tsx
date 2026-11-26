import React, { useId, useMemo, useState } from 'react';
import { ChevronDown, Plus, Trash2 } from 'lucide-react';
import type { RecurringBlockedDate, SystemConfig } from '@/src/types/booking';
import { normalizeRecurringBlockedDates } from '@/src/data/mockDatabase';
import { ConfirmDialog } from '@/src/components/admin/shared/ConfirmDialog';
import { UndoToast } from '@/src/components/admin/shared/UndoToast';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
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
  const [actionError, setActionError] = useState<string>('');
  const { undoAction, showUndoAction, dismissUndoAction, handleUndoAction } = useUndoAction();

  const updateRules = (next: RecurringBlockedDate[]) => {
    setLocalConfig((prev) => ({ ...prev, recurringBlockedDates: next }));
  };

  const toggleMonth = (m: number) => {
    setSelectedMonths((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m].sort((a, b) => a - b)));
  };

  const sameMonths = (a?: number[], b?: number[]) => {
    const aa = Array.isArray(a) ? [...a].sort((x, y) => x - y).join(',') : '';
    const bb = Array.isArray(b) ? [...b].sort((x, y) => x - y).join(',') : '';
    return aa === bb;
  };

  const handleAdd = () => {
    setActionError('');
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

    const ruleMonths = Array.isArray(rule.months) && rule.months.length > 0 ? rule.months : null; // null = all months
    const coveredByExisting = rules.some((r) => {
      if (r.type !== rule.type) return false;
      const samePattern =
        (rule.type === 'day_of_month' && r.type === 'day_of_month' && r.day === rule.day) ||
        (rule.type === 'nth_weekday' && r.type === 'nth_weekday' && r.weekday === rule.weekday && r.nth === rule.nth);
      if (!samePattern) return false;
      const existingMonths = Array.isArray(r.months) && r.months.length > 0 ? r.months : null;
      if (existingMonths === null) return true; // existing covers all months
      if (ruleMonths === null) return existingMonths === null; // only exact all-months duplicate; superset allowed
      return ruleMonths.every((m) => existingMonths.includes(m));
    });
    if (coveredByExisting) {
      setActionError(`Pola berulang "${ruleSummary(rule)}" sudah tercakup oleh pola yang ada. Tambahkan pola yang berbeda.`);
      return;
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
          <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4 space-y-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Tambah Pola Penutupan Berulang</p>
              <p className="mt-0.5 text-xs text-slate-500">Tentukan pola tanggal/hari dan alasan penutupan. Simpan konfigurasi untuk menerapkan.</p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-700">
                  <span>Jenis pola</span>
                  <InlineInfo label="Jenis pola" hint="Pilih pola berdasarkan tanggal tetap setiap bulan, atau hari ke-n dalam bulan (mis. Senin pertama)." />
                </label>
                <NativeSelect
                  value={type}
                  onChange={(e) => setType(e.target.value as 'day_of_month' | 'nth_weekday')}
                >
                  <NativeSelectOption value="day_of_month">Tanggal tertentu setiap bulan</NativeSelectOption>
                  <NativeSelectOption value="nth_weekday">Hari ke-n dalam bulan (mis. Senin pertama)</NativeSelectOption>
                </NativeSelect>
              </div>
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-700">
                  <span>Alasan penutupan</span>
                  <InlineInfo label="Alasan penutupan" hint="Keterangan singkat yang menjelaskan alasan pola penutupan berulang ini." />
                </label>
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
                  <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-700">
                    <span>Tanggal (1-31)</span>
                    <InlineInfo label="Tanggal" hint="Tanggal dalam bulan yang akan ditutup. Jika bulan tidak memiliki tanggal tersebut, pola dilewati pada bulan itu." />
                  </label>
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
                    <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-700">
                      <span>Hari</span>
                      <InlineInfo label="Hari" hint="Hari dalam minggu yang menjadi dasar pola berulang." />
                    </label>
                    <NativeSelect
                      value={weekday}
                      onChange={(e) => setWeekday(Number(e.target.value))}
                    >
                      {WEEKDAY_OPTIONS.map((opt) => (
                        <NativeSelectOption key={opt.value} value={opt.value}>{opt.label}</NativeSelectOption>
                      ))}
                    </NativeSelect>
                  </div>
                  <div>
                    <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-700">
                      <span>Pola minggu</span>
                      <InlineInfo label="Pola minggu" hint="Pilih kemunculan hari ke-berapa dalam bulan, atau terakhir di bulan." />
                    </label>
                    <NativeSelect
                      value={nth}
                      onChange={(e) => setNth(Number(e.target.value) as 1 | 2 | 3 | 4 | 5 | -1)}
                    >
                      {NTH_OPTIONS.map((opt) => (
                        <NativeSelectOption key={opt.value} value={opt.value}>{opt.label}</NativeSelectOption>
                      ))}
                    </NativeSelect>
                  </div>
                </>
              )}
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-700">
                <span>Berlaku pada bulan</span>
                <InlineInfo label="Berlaku pada bulan" hint="Batasi pola ke bulan tertentu, atau biarkan berlaku setiap bulan." />
              </label>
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
              {actionError ? (
                <p role="alert" className="mt-2 rounded-xl bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200/70">{actionError}</p>
              ) : null}
            </div>
          </div>

          <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
            <div className="mb-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Daftar Pola Penutupan Berulang</p>
              <p className="mt-0.5 text-xs text-slate-500">Pola aktif yang otomatis menutup tanggal yang cocok. Simpan konfigurasi setelah mengubah daftar.</p>
            </div>
            {rules.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/60 p-4 text-sm text-slate-500">
                Belum ada pola penutupan berulang.
              </div>
            ) : (
              <div className="space-y-2">
                {rules.map((rule) => (
                  <div key={rule.id} className="flex items-start justify-between gap-3 rounded-lg border border-slate-200/80 bg-slate-50/40 p-3">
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
                ))}
              </div>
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
