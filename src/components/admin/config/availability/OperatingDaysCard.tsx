import React, { useState } from 'react';
import type { SystemConfig } from '@/src/types/booking';
import { normalizeOperatingDays, normalizeOperatingHoursByDay } from '@/src/data/mockDatabase';
import { OPERATING_DAY_OPTIONS } from '@/src/components/admin/constants';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { SectionCard } from '@/src/components/admin/config/shared/SectionCard';
import { CONFIG_INPUT_CLASS, CONFIG_LABEL_CLASS } from '@/src/components/admin/config/shared/fieldStyles';
import { useI18n } from '@/src/i18n/LanguageContext';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface OperatingDaysCardProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

const DAY_FULL_KEYS: Record<number, string> = {
  0: 'Minggu', 1: 'Senin', 2: 'Selasa', 3: 'Rabu', 4: 'Kamis', 5: 'Jumat', 6: 'Sabtu'
};

function normalizeHHmmLocal(value: unknown): string {
  const text = String(value ?? '').trim();
  const match = text.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return '';
  const hh = Math.min(23, Math.max(0, Number(match[1])));
  const mm = Math.min(59, Math.max(0, Number(match[2])));
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

function toMinutes(t: string) {
  const m = String(t || '').match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return NaN;
  return Number(m[1]) * 60 + Number(m[2]);
}

export const OperatingDaysCard: React.FC<OperatingDaysCardProps> = ({ localConfig, setLocalConfig }) => {
  const { t } = useI18n();
  const tr = useAdminGlossary();
  const [dayErrors, setDayErrors] = useState<Record<number, string>>({});
  const safeDays = normalizeOperatingDays(localConfig.operatingDays);
  const byDay = normalizeOperatingHoursByDay(localConfig.operatingHoursByDay);
  const globalStart = String(localConfig.operatingHoursStart || '09:00');
  const globalEnd = String(localConfig.operatingHoursEnd || '16:30');

  const toggleDay = (dayId: number, isChecked: boolean) => {
    const updatedDays = isChecked
      ? safeDays.filter((d) => d !== dayId)
      : [...safeDays, dayId].sort((a, b) => a - b);
    setLocalConfig((prev) => {
      const prevByDay = normalizeOperatingHoursByDay(prev.operatingHoursByDay);
      const nextByDay = { ...prevByDay };
      if (isChecked) delete nextByDay[String(dayId)];
      return { ...prev, operatingDays: updatedDays, operatingHoursByDay: nextByDay };
    });
  };

  const updateDayHours = (dayId: number, patch: { start?: string; end?: string }) => {
    const key = String(dayId);
    const current = byDay[key] || { start: globalStart, end: globalEnd };
    const nextStart = patch.start !== undefined ? patch.start : current.start;
    const nextEnd = patch.end !== undefined ? patch.end : current.end;
    const sMin = toMinutes(nextStart);
    const eMin = toMinutes(nextEnd);
    if (Number.isFinite(sMin) && Number.isFinite(eMin) && eMin <= sMin) {
      setDayErrors((prev) => ({ ...prev, [dayId]: `Jam selesai harus lebih lambat dari jam buka (${nextStart}–${nextEnd}).` }));
      setLocalConfig((prev) => {
        const prevByDay = normalizeOperatingHoursByDay(prev.operatingHoursByDay);
        const prevCurrent = prevByDay[key] || { start: String(prev.operatingHoursStart || '09:00'), end: String(prev.operatingHoursEnd || '16:30') };
        const next = {
          start: patch.start !== undefined ? patch.start : prevCurrent.start,
          end: patch.end !== undefined ? patch.end : prevCurrent.end
        };
        return { ...prev, operatingHoursByDay: { ...prevByDay, [key]: next } };
      }); // allow intermediate edits
      return;
    }
    setDayErrors((prev) => {
      if (!prev[dayId]) return prev;
      const { [dayId]: _removed, ...rest } = prev;
      return rest;
    });
    setLocalConfig((prev) => {
      const prevByDay = normalizeOperatingHoursByDay(prev.operatingHoursByDay);
      const prevCurrent = prevByDay[key] || { start: String(prev.operatingHoursStart || '09:00'), end: String(prev.operatingHoursEnd || '16:30') };
      const next = {
        start: patch.start !== undefined ? patch.start : prevCurrent.start,
        end: patch.end !== undefined ? patch.end : prevCurrent.end
      };
      return { ...prev, operatingHoursByDay: { ...prevByDay, [key]: next } };
    });
  };

  const resetDayToDefault = (dayId: number) => {
    setLocalConfig((prev) => {
      const prevByDay = normalizeOperatingHoursByDay(prev.operatingHoursByDay);
      const nextByDay = { ...prevByDay };
      delete nextByDay[String(dayId)];
      return { ...prev, operatingHoursByDay: nextByDay };
    });
  };

  const applyGlobalToAllOpenDays = () => {
    setLocalConfig((prev) => {
      const prevByDay = normalizeOperatingHoursByDay(prev.operatingHoursByDay);
      const nextByDay = { ...prevByDay };
      for (const d of normalizeOperatingDays(prev.operatingDays)) {
        delete nextByDay[String(d)];
      }
      return { ...prev, operatingHoursByDay: nextByDay };
    });
  };

  return (
    <SectionCard
      id="operating-days"
      title={String(t('admin.configSections.operatingDaysTitle'))}
      description={String(t('admin.configSections.operatingDaysDesc'))}
      hint="Hari yang tidak aktif tertutup untuk kunjungan publik. Jika jam per hari tidak diisi khusus, sistem memakai jam operasional default."
      defaultOpen={false}
    >
      <div className="space-y-4">
        <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
          <div className="mb-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{tr('Hari Buka')}</p>
            <p className="mt-0.5 text-xs text-slate-500">{tr('Pilih hari yang menerima kunjungan. Hari nonaktif tidak dapat dipilih di formulir publik.')}</p>
          </div>
          <div className="flex items-center gap-1.5 mb-2">
            <p className="text-xs font-medium text-slate-700">{tr('Hari buka kunjungan')}</p>
            <InlineInfo label={tr('Hari buka kunjungan')} hint={tr('Klik hari untuk mengaktifkan/nonaktifkan. Hari nonaktif dianggap tutup dan tidak tersedia untuk reservasi baru.')} />
          </div>
          <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
            {OPERATING_DAY_OPTIONS.map((day) => {
              const isChecked = safeDays.includes(day.id);
              return (
                <button
                  key={day.id}
                  type="button"
                  onClick={() => toggleDay(day.id, isChecked)}
                  className={`min-h-11 rounded-lg text-xs font-semibold transition-colors sm:min-h-10 ${
                    isChecked
                      ? 'bg-brand-primary text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {day.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
          <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{tr('Jam Khusus per Hari')}</p>
              <p className="mt-0.5 text-xs text-slate-500">
                Default: <span className="font-mono text-slate-700">{globalStart} - {globalEnd}</span>. Hari tanpa jam khusus mengikuti default.
              </p>
            </div>
            <button
              type="button"
              onClick={applyGlobalToAllOpenDays}
              className="inline-flex min-h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >{tr('Reset semua ke jam default')}</button>
          </div>

          {safeDays.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/60 p-4 text-sm text-slate-500">{tr('Pilih minimal satu hari operasional untuk mengatur jam per hari.')}</div>
          ) : (
            <div className="grid gap-2 lg:grid-cols-2">
              {OPERATING_DAY_OPTIONS.filter((d) => safeDays.includes(d.id)).map((day) => {
                const key = String(day.id);
                const custom = byDay[key];
                const effectiveStart = custom?.start || globalStart;
                const effectiveEnd = custom?.end || globalEnd;
                const isCustom = Boolean(custom);
                return (
                  <div key={day.id} className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-3">
                    <div className="grid gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900">{tr(DAY_FULL_KEYS[day.id] ?? '')}</p>
                        <p className="text-xs text-slate-500">
                          {isCustom ? tr('Jam khusus untuk hari ini') : tr('Mengikuti jam default')}
                        </p>
                      </div>
                      <div className="min-w-0">
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end">
                          <div>
                            <label className={CONFIG_LABEL_CLASS}>{tr('Jam buka')}</label>
                            <input
                              type="time"
                              value={normalizeHHmmLocal(effectiveStart) || effectiveStart}
                              onChange={(e) => updateDayHours(day.id, { start: e.target.value })}
                              className={CONFIG_INPUT_CLASS}
                            />
                          </div>
                          <div>
                            <label className={CONFIG_LABEL_CLASS}>{tr('Jam selesai')}</label>
                            <input
                              type="time"
                              value={normalizeHHmmLocal(effectiveEnd) || effectiveEnd}
                              onChange={(e) => updateDayHours(day.id, { end: e.target.value })}
                              className={CONFIG_INPUT_CLASS}
                            />
                          </div>
                          <div className="col-span-2 sm:col-span-1 sm:pb-0.5">
                            <button
                              type="button"
                              onClick={() => resetDayToDefault(day.id)}
                              disabled={!isCustom}
                              className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                            >
                              Pakai default
                            </button>
                          </div>
                        </div>
                        {dayErrors[day.id] ? (
                          <p role="alert" className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-800 ring-1 ring-red-200/70">{dayErrors[day.id]}</p>
                        ) : null}
                        {!isCustom ? (
                          <p className="mt-2 text-center text-xs text-slate-500">{tr('Ubah jam di atas untuk membuat jadwal khusus hari ini.')}</p>
                        ) : null}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </SectionCard>
  );
};
