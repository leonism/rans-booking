import React from 'react';
import { Info } from 'lucide-react';
import type { SystemConfig } from '../../../types/booking';
import { normalizeOperatingDays } from '../../../data/mockDatabase';
import { OPERATING_DAY_OPTIONS } from '../constants';
import { BlockedDatesSection } from './BlockedDatesSection';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../ui/tooltip';

const LabelHint: React.FC<{ label: string; hint: string }> = ({ label, hint }) => (
  <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700 sm:text-[13px]">
    <span>{label}</span>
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
      <TooltipContent showArrow className="max-w-[16rem] text-left font-normal">
        {hint}
      </TooltipContent>
    </Tooltip>
  </span>
);

interface OperatingHoursSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<SystemConfig | null>;
}

export const OperatingHoursSection: React.FC<OperatingHoursSectionProps> = ({
  localConfig,
  setLocalConfig,
  onUpdateConfig
}) => {
  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <LabelHint label="Jam Buka Kunjungan" hint="Waktu mulai operasional kunjungan publik pada hari buka." />
          <input
            type="time"
            value={localConfig.operatingHoursStart}
            onChange={e =>
              setLocalConfig({ ...localConfig, operatingHoursStart: e.target.value })
            }
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
          />
        </div>
        <div>
          <LabelHint label="Jam Selesai Kunjungan" hint="Waktu berakhirnya operasional kunjungan publik pada hari buka." />
          <input
            type="time"
            value={localConfig.operatingHoursEnd}
            onChange={e =>
              setLocalConfig({ ...localConfig, operatingHoursEnd: e.target.value })
            }
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <LabelHint label="Mulai Istirahat Balita" hint="Awal rentang istirahat; slot di jam ini tidak tersedia untuk kunjungan." />
          <input
            type="time"
            value={localConfig.breakStartTime}
            onChange={e =>
              setLocalConfig({ ...localConfig, breakStartTime: e.target.value })
            }
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
          />
        </div>
        <div>
          <LabelHint label="Selesai Istirahat Balita" hint="Akhir rentang istirahat; slot kembali tersedia setelah waktu ini." />
          <input
            type="time"
            value={localConfig.breakEndTime}
            onChange={e =>
              setLocalConfig({ ...localConfig, breakEndTime: e.target.value })
            }
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
          />
        </div>
      </div>

      <div>
        <LabelHint label="Hari Buka Kunjungan Publik" hint="Pilih hari ketika kunjungan publik dibuka. Hari nonaktif otomatis tertutup di formulir." />
        <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
          {OPERATING_DAY_OPTIONS.map(day => {
            const safeDays = normalizeOperatingDays(localConfig.operatingDays);
            const isChecked = safeDays.includes(day.id);
            return (
              <button
                key={day.id}
                type="button"
                onClick={() => {
                  const updated = isChecked
                    ? safeDays.filter(d => d !== day.id)
                    : [...safeDays, day.id];
                  setLocalConfig({ ...localConfig, operatingDays: updated });
                }}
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
        <p className="mt-1.5 text-xs leading-snug text-slate-500 sm:text-[13px]">
          Hari yang tidak aktif akan tertutup di formulir publik.
        </p>
      </div>

      <div className="border-t border-slate-200/70 pt-4 sm:pt-5">
        <BlockedDatesSection
          localConfig={localConfig}
          setLocalConfig={setLocalConfig}
          onUpdateConfig={onUpdateConfig}
        />
      </div>
    </div>
  );
};
