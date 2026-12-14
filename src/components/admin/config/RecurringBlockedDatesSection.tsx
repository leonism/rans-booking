import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { RecurringBlockedDate, SystemConfig } from '@/src/types/booking';
import { ConfirmDialog } from '@/src/components/admin/shared/ConfirmDialog';
import { UndoToast } from '@/src/components/admin/shared/UndoToast';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { Switch } from '@/src/components/ui/switch';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { SectionCard } from '@/src/components/admin/config/shared/SectionCard';
import { CONFIG_ERROR_CLASS, CONFIG_INPUT_CLASS, CONFIG_LABEL_CLASS, CONFIG_SELECT_ALIGN_CLASS } from '@/src/components/admin/config/shared/fieldStyles';
import {
  RECORD_ACTIONS_CLASS,
  RECORD_CARD_CLASS,
  RECORD_CARD_ROW_CLASS,
  RECORD_DESC_CLASS,
  RECORD_EMPTY_BOX_CLASS,
  RECORD_ICON_ACTION_CLASS,
  RECORD_LIST_CLASS,
  RECORD_META_CLASS,
  RECORD_TITLE_CLASS,
} from '@/src/components/admin/config/shared/recordCardStyles';
import { MONTH_OPTIONS, NTH_OPTIONS, WEEKDAY_OPTIONS, useRecurringBlockedDates } from '@/src/components/admin/config/blockers/useRecurringBlockedDates';
import { useI18n } from '@/src/i18n/LanguageContext';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface RecurringBlockedDatesSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  defaultOpen?: boolean;
}

function formatRuleSummary(rule: RecurringBlockedDate): string {
  const monthText = !rule.months || rule.months.length === 0 || rule.months.length === 12
    ? 'setiap bulan'
    : `bulan ${rule.months.map((m) => MONTH_OPTIONS.find((o) => o.value === m)?.label || m).join(', ')}`;
  if (rule.type === 'day_of_month') return `Setiap tanggal ${rule.day}, ${monthText}`;
  const nthLabel = NTH_OPTIONS.find((o) => o.value === rule.nth)?.label || String(rule.nth);
  const weekdayLabel = WEEKDAY_OPTIONS.find((o) => o.value === rule.weekday)?.label || String(rule.weekday);
  return `${nthLabel} ${weekdayLabel}, ${monthText}`;
}

function ruleTypeLabel(rule: RecurringBlockedDate): string {
  return rule.type === 'day_of_month' ? 'Tanggal Bulanan' : 'Pola Mingguan';
}

export const RecurringBlockedDatesSection: React.FC<RecurringBlockedDatesSectionProps> = ({ localConfig, setLocalConfig, defaultOpen = true }) => {
  const { t } = useI18n();
  const tr = useAdminGlossary();
  const vm = useRecurringBlockedDates({ localConfig, setLocalConfig });
  const enabled = localConfig.recurringBlockedDatesEnabled !== false;

  return (
    <SectionCard
      id="config-recurring-blocked-dates"
      title={String(t('admin.configSections.recurringTitle'))}
      description={String(t('admin.configSections.recurringDesc'))}
      hint="Jika pola berulang ini aktif, sistem otomatis menganggap tanggal yang cocok sebagai libur. Contoh: 'tanggal 1 setiap bulan' atau 'Jumat pertama setiap bulan'."
      badge={<span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-primary px-1.5 text-[length:var(--text-10)] font-semibold leading-none tabular-nums text-white">{vm.rules.length}</span>}
      defaultOpen={defaultOpen}
    >
      <div className="space-y-5">
        <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
          <div className="flex items-center justify-between gap-4">
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
                <span>{tr('Aktifkan Pola Tanggal Berulang')}</span>
                <InlineInfo label="Aktifkan Pola Tanggal Berulang" hint="Jika nonaktif, semua aturan pola tanggal berulang diabaikan dan tidak memblokir tanggal." />
              </span>
              <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">{tr('Aktifkan/nonaktifkan seluruh aturan pola tanggal berulang.')}</span>
            </span>
            <Switch checked={enabled} onCheckedChange={(checked) => setLocalConfig((prev) => ({ ...prev, recurringBlockedDatesEnabled: checked }))} aria-label={String(t('admin.a11y.activateRecurring'))} />
          </div>
        </div>

        <fieldset disabled={!enabled} className="space-y-5 border-0 p-0 m-0 min-w-0 disabled:opacity-60">
          <div className="rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
            <div className="mb-3 flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-[length:var(--tracking-label)] text-slate-500">{tr('Tambah Aturan')}</span>
              <span className="hidden h-px flex-1 bg-slate-100 sm:block" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="min-w-0">
                <LabelHint htmlFor={vm.patternTypeId} label="Jenis Pola" hint="Pilih pola tanggal tertentu setiap bulan atau pola minggu + hari." />
                <NativeSelect id={vm.patternTypeId} value={vm.patternType} onChange={(e) => { vm.setPatternType(e.target.value as 'day_of_month' | 'nth_weekday'); vm.setError(''); }} wrapperClassName="w-full" className={CONFIG_SELECT_ALIGN_CLASS}>
                  <NativeSelectOption value="day_of_month">{tr('Tanggal tertentu setiap bulan')}</NativeSelectOption>
                  <NativeSelectOption value="nth_weekday">{tr('Pola minggu + hari')}</NativeSelectOption>
                </NativeSelect>
              </div>
              <div className="min-w-0">
                <LabelHint htmlFor={vm.reasonId} label="Alasan" hint="Keterangan singkat aturan berulang." />
                <input id={vm.reasonId} type="text" value={vm.reason} onChange={(e) => vm.setReason(e.target.value)} placeholder={tr('Contoh: Rapat bulanan')} className={CONFIG_INPUT_CLASS} />
              </div>

              {vm.patternType === 'day_of_month' ? (
                <div className="min-w-0">
                  <LabelHint htmlFor={vm.dayOfMonthId} label="Tanggal (1-31)" hint="Jika bulan tidak memiliki tanggal ini (mis. 31), aturan otomatis dilewati pada bulan itu." />
                  <input id={vm.dayOfMonthId} type="number" min={1} max={31} value={vm.dayOfMonth} onChange={(e) => vm.setDayOfMonth(Number(e.target.value || 1))} className={CONFIG_INPUT_CLASS} />
                </div>
              ) : (
                <>
                  <div className="min-w-0">
                    <LabelHint htmlFor={vm.nthId} label="Minggu ke" hint="Pilih minggu keberapa dalam bulan." />
                    <NativeSelect id={vm.nthId} value={String(vm.nth)} onChange={(e) => vm.setNth((Number(e.target.value) as 1 | 2 | 3 | 4 | 5 | -1) || 1)} wrapperClassName="w-full" className={CONFIG_SELECT_ALIGN_CLASS}>
                      {NTH_OPTIONS.map((opt) => <NativeSelectOption key={String(opt.value)} value={String(opt.value)}>{opt.label}</NativeSelectOption>)}
                    </NativeSelect>
                  </div>
                  <div className="min-w-0">
                    <LabelHint htmlFor={vm.weekdayId} label="Hari" hint="Pilih hari yang diblokir." />
                    <NativeSelect id={vm.weekdayId} value={String(vm.weekday)} onChange={(e) => vm.setWeekday(Number(e.target.value || 0))} wrapperClassName="w-full" className={CONFIG_SELECT_ALIGN_CLASS}>
                      {WEEKDAY_OPTIONS.map((opt) => <NativeSelectOption key={opt.value} value={String(opt.value)}>{opt.label}</NativeSelectOption>)}
                    </NativeSelect>
                  </div>
                </>
              )}
            </div>

            <div className="mt-3">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className={CONFIG_LABEL_CLASS}>{tr('Berlaku pada bulan (opsional)')}</span>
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
            <button
              type="button"
              onClick={vm.addRule}
              className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-dark active:scale-[var(--scale-press-xs)] sm:w-auto sm:self-start"
            >
              <Plus className="h-4 w-4" aria-hidden="true" /> Tambah Aturan Berulang
            </button>
          </div>
          {vm.error ? <p className={CONFIG_ERROR_CLASS} role="status">{vm.error}</p> : null}

          <div>
            <p className="mb-2 text-xs font-medium text-slate-700 sm:text-[length:var(--text-13)]">{tr('Aturan Aktif')}</p>
            {vm.rules.length === 0 ? (
              <p className={RECORD_EMPTY_BOX_CLASS}>{tr('Belum ada aturan berulang. Tambahkan pola di atas untuk memblokir tanggal secara otomatis.')}</p>
            ) : (
              <div className={RECORD_LIST_CLASS}>
                {vm.rules.map((rule) => (
                  <article key={rule.id} className={RECORD_CARD_CLASS}>
                    <div className={RECORD_CARD_ROW_CLASS}>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[length:var(--text-11)] font-medium text-slate-600">{ruleTypeLabel(rule)}</span>
                          <p className={RECORD_TITLE_CLASS}>{rule.reason}</p>
                        </div>
                        <p className={RECORD_META_CLASS}>{formatRuleSummary(rule)}</p>
                      </div>
                      <div className={RECORD_ACTIONS_CLASS}>
                        <button type="button" onClick={() => vm.setPendingDeleteId(rule.id)} aria-label={`Hapus aturan ${rule.reason}`} title={String(t('admin.a11y.deleteRecurringRule'))} className={RECORD_ICON_ACTION_CLASS}>
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </fieldset>

        {vm.pendingDeleteId && (() => {
          const target = vm.rules.find((r) => r.id === vm.pendingDeleteId);
          if (!target) return null;
          return (
            <ConfirmDialog
              title={String(t('admin.a11y.deleteRecurringRule'))}
              description={<>{tr('Hapus aturan')} <strong>{target.reason}</strong>{tr('? Tanggal yang cocok dengan pola ini tidak lagi diblokir otomatis (kecuali ada blokir manual).')}</>}
              confirmLabel="Hapus"
              tone="danger"
              onCancel={() => vm.setPendingDeleteId(null)}
              onConfirm={() => vm.removeRule(target.id)}
            />
          );
        })()}

        {vm.undoAction && <UndoToast message={vm.undoAction.message} onUndo={() => void vm.handleUndoAction()} onDismiss={vm.dismissUndoAction} />}
      </div>
    </SectionCard>
  );
};
