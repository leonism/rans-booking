import React from 'react';
import { ChevronDown, Plus, Trash2 } from 'lucide-react';
import type { RecurringBlockedDate, SystemConfig } from '@/src/types/booking';
import { ConfirmDialog } from '@/src/components/admin/shared/ConfirmDialog';
import { UndoToast } from '@/src/components/admin/shared/UndoToast';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { Switch } from '@/src/components/ui/switch';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { MONTH_OPTIONS, NTH_OPTIONS, WEEKDAY_OPTIONS, useRecurringBlockedDates } from '@/src/components/admin/config/blockers/useRecurringBlockedDates';

interface RecurringBlockedDatesSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  defaultOpen?: boolean;
}

function formatRuleSummary(rule: RecurringBlockedDate): string {
  const monthText = !rule.months || rule.months.length === 0
    ? 'setiap bulan'
    : `bulan ${rule.months.map((m) => MONTH_OPTIONS.find((o) => o.value === m)?.label || m).join(', ')}`;
  if (rule.type === 'day_of_month') return `Setiap tanggal ${rule.day}, ${monthText}`;
  const weekdayLabel = WEEKDAY_OPTIONS.find((d) => d.value === rule.weekday)?.label || `Hari ${rule.weekday}`;
  const nthLabel = NTH_OPTIONS.find((n) => n.value === rule.nth)?.label || `Minggu ke-${rule.nth}`;
  return `${nthLabel} hari ${weekdayLabel}, ${monthText}`;
}

function ruleTypeLabel(rule: RecurringBlockedDate): string {
  return rule.type === 'day_of_month' ? 'Tanggal Bulanan' : 'Pola Mingguan';
}

export const RecurringBlockedDatesSection: React.FC<RecurringBlockedDatesSectionProps> = ({ localConfig, setLocalConfig, defaultOpen = true }) => {
  const [open, setOpen] = React.useState(defaultOpen);
  const vm = useRecurringBlockedDates({ localConfig, setLocalConfig });
  const enabled = localConfig.recurringBlockedDatesEnabled !== false;

  return (
    <section id="blockers-recurring" data-config-section="blockers-recurring" className="scroll-mt-24 rounded-xl border border-slate-200/80 bg-slate-50/40">
      <div className="flex items-start gap-2 p-4 sm:p-5 sm:pb-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="text-sm font-semibold text-slate-900 sm:text-[length:var(--text-15)]">Pola Tanggal Berulang</h3>
            <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-brand-primary px-1.5 py-px text-[10px] font-semibold leading-none tabular-nums text-white sm:min-w-6 sm:px-2 sm:py-0.5 sm:text-[length:var(--text-11)]">{vm.rules.length}</span>
            <InlineInfo label="Pola Tanggal Berulang" hint="Aturan berulang ini otomatis memblokir tanggal yang cocok (misalnya rapat bulanan). Pengunjung tidak bisa memesan pada tanggal tersebut." />
          </div>
          <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">Aturan otomatis untuk memblokir tanggal yang berulang (rapat bulanan, rutinitas, dll).</p>
        </div>
        <Tooltip placement="top">
          <TooltipTrigger>
            <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label={open ? 'Sembunyikan Pola Tanggal Berulang' : 'Tampilkan Pola Tanggal Berulang'} className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary">
              <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
          </TooltipTrigger>
          <TooltipContent showArrow>{open ? 'Sembunyikan bagian ini' : 'Tampilkan bagian ini'}</TooltipContent>
        </Tooltip>
      </div>
      {open ? (
        <div className="space-y-5 px-4 pb-4 sm:px-5 sm:pb-5">
          <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
            <div className="flex items-center justify-between gap-4">
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
                  <span>Aktifkan Pola Tanggal Berulang</span>
                  <InlineInfo label="Aktifkan Pola Tanggal Berulang" hint="Jika nonaktif, semua aturan pola tanggal berulang diabaikan dan tidak memblokir tanggal." />
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">Aktifkan/nonaktifkan seluruh aturan pola tanggal berulang.</span>
              </span>
              <Switch checked={enabled} onCheckedChange={(checked) => setLocalConfig((prev) => ({ ...prev, recurringBlockedDatesEnabled: checked }))} aria-label="Aktifkan Pola Tanggal Berulang" />
            </div>
          </div>

          <fieldset disabled={!enabled} className="space-y-5 border-0 p-0 m-0 min-w-0 disabled:opacity-60">
          <div className="rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
            <div className="mb-3 flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.04em] text-slate-500">Tambah Aturan</span>
              <span className="hidden h-px flex-1 bg-slate-100 sm:block" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor={vm.patternTypeId} className="mb-1.5 block text-[length:var(--text-11)] font-medium text-slate-600">Jenis Pola</label>
                <NativeSelect id={vm.patternTypeId} value={vm.patternType} onChange={(e) => { vm.setPatternType(e.target.value as 'day_of_month' | 'nth_weekday'); vm.setError(''); }} wrapperClassName="w-full" className="min-h-10 rounded-xl border-slate-200 bg-slate-50">
                  <NativeSelectOption value="day_of_month">Tanggal tertentu setiap bulan</NativeSelectOption>
                  <NativeSelectOption value="nth_weekday">Pola minggu + hari</NativeSelectOption>
                </NativeSelect>
              </div>
              <div>
                <label htmlFor={vm.reasonId} className="mb-1.5 block text-[length:var(--text-11)] font-medium text-slate-600">Alasan</label>
                <input id={vm.reasonId} type="text" value={vm.reason} onChange={(e) => vm.setReason(e.target.value)} placeholder="Contoh: Rapat bulanan" className="min-h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none transition-[border-color,box-shadow] focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20" />
              </div>

              {vm.patternType === 'day_of_month' ? (
                <div>
                  <label htmlFor={vm.dayOfMonthId} className="mb-1.5 block text-[length:var(--text-11)] font-medium text-slate-600">Tanggal (1-31)</label>
                  <input id={vm.dayOfMonthId} type="number" min={1} max={31} value={vm.dayOfMonth} onChange={(e) => vm.setDayOfMonth(Number(e.target.value || 1))} className="min-h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none transition-[border-color,box-shadow] focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20" />
                  <p className="mt-1 text-[length:var(--text-11)] text-slate-500">Jika bulan tidak memiliki tanggal ini (mis. 31), aturan otomatis dilewati pada bulan itu.</p>
                </div>
              ) : (
                <>
                  <div>
                    <label htmlFor={vm.nthId} className="mb-1.5 block text-[length:var(--text-11)] font-medium text-slate-600">Minggu ke</label>
                    <NativeSelect id={vm.nthId} value={String(vm.nth)} onChange={(e) => vm.setNth((Number(e.target.value) as 1 | 2 | 3 | 4 | 5 | -1) || 1)} wrapperClassName="w-full" className="min-h-10 rounded-xl border-slate-200 bg-slate-50">
                      {NTH_OPTIONS.map((opt) => <NativeSelectOption key={String(opt.value)} value={String(opt.value)}>{opt.label}</NativeSelectOption>)}
                    </NativeSelect>
                  </div>
                  <div>
                    <label htmlFor={vm.weekdayId} className="mb-1.5 block text-[length:var(--text-11)] font-medium text-slate-600">Hari</label>
                    <NativeSelect id={vm.weekdayId} value={String(vm.weekday)} onChange={(e) => vm.setWeekday(Number(e.target.value || 0))} wrapperClassName="w-full" className="min-h-10 rounded-xl border-slate-200 bg-slate-50">
                      {WEEKDAY_OPTIONS.map((opt) => <NativeSelectOption key={opt.value} value={String(opt.value)}>{opt.label}</NativeSelectOption>)}
                    </NativeSelect>
                  </div>
                </>
              )}
            </div>

            <div className="mt-3">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="block text-[length:var(--text-11)] font-medium text-slate-600">Berlaku pada bulan (opsional)</span>
                <div className="flex items-center gap-2">
                  <span className="text-[length:var(--text-11)] text-slate-500">{vm.monthsSummary}</span>
                  <button type="button" onClick={() => vm.setMonths([])} className="text-[length:var(--text-11)] font-medium text-slate-500 hover:text-slate-700">Reset bulan</button>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {MONTH_OPTIONS.map((m) => {
                  const active = vm.months.includes(m.value);
                  return (
                    <button key={m.value} type="button" onClick={() => vm.toggleMonth(m.value)} aria-pressed={active} className={`inline-flex min-h-8 items-center rounded-lg px-2.5 text-xs font-medium transition-colors ${active ? 'bg-brand-primary text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={vm.addRule} className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-dark active:scale-[var(--scale-press-xs)] sm:w-auto sm:self-start">
              <Plus className="h-4 w-4" aria-hidden="true" /> Tambah Aturan Berulang
            </button>
            <button type="button" onClick={() => vm.toggleMonth(-1)} className="hidden" />
          </div>
          {vm.error ? <p className="text-xs font-medium text-red-600">{vm.error}</p> : null}

          <div>
            <label className="mb-2 block text-xs font-medium text-slate-700 sm:text-[length:var(--text-13)]">Aturan Aktif</label>
            {vm.rules.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-3 py-4 text-center text-xs text-slate-500">Belum ada aturan berulang. Tambahkan pola di atas untuk memblokir tanggal secara otomatis.</p>
            ) : (
              <div className="space-y-2">
                {vm.rules.map((rule) => (
                  <div key={rule.id} className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-3 py-2.5 sm:px-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[length:var(--text-10)] font-semibold uppercase tracking-[0.03em] text-slate-600">{ruleTypeLabel(rule)}</span>
                        <span className="text-sm font-medium text-slate-800">{rule.reason}</span>
                      </div>
                      <p className="mt-0.5 text-xs leading-snug text-slate-500">{formatRuleSummary(rule)}</p>
                    </div>
                    <button type="button" onClick={() => vm.setPendingDeleteId(rule.id)} aria-label={`Hapus aturan ${rule.reason}`} title="Hapus aturan" className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary">
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          </fieldset>

          {vm.pendingDeleteId && (() => {
            const target = vm.rules.find((r) => r.id === vm.pendingDeleteId);
            if (!target) return null;
            return <ConfirmDialog title="Hapus Aturan Berulang" description={<>Hapus aturan <strong>{target.reason}</strong>? Tanggal yang cocok dengan pola ini tidak lagi diblokir otomatis (kecuali ada blokir manual).</>} confirmLabel="Hapus" tone="danger" onCancel={() => vm.setPendingDeleteId(null)} onConfirm={() => vm.removeRule(target.id)} />;
          })()}

          {vm.undoAction && <UndoToast message={vm.undoAction.message} onUndo={() => void vm.handleUndoAction()} onDismiss={vm.dismissUndoAction} />}
        </div>
      ) : null}
    </section>
  );
};
