import React from 'react';
import type { SystemConfig } from '../../../types/booking';
import { normalizeOperatingDays } from '../../../data/mockDatabase';
import { OPERATING_DAY_OPTIONS } from '../constants';
import { BlockedDatesSection } from './BlockedDatesSection';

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
          <label className="mb-1.5 block text-xs font-medium text-slate-700 sm:text-[13px]">Jam Buka Kunjungan</label>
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
          <label className="mb-1.5 block text-xs font-medium text-slate-700 sm:text-[13px]">Jam Selesai Kunjungan</label>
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
          <label className="mb-1.5 block text-xs font-medium text-slate-700 sm:text-[13px]">Mulai Istirahat Balita</label>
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
          <label className="mb-1.5 block text-xs font-medium text-slate-700 sm:text-[13px]">Selesai Istirahat Balita</label>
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
        <label className="mb-1.5 block text-xs font-medium text-slate-700 sm:text-[13px]">
          Hari Buka Kunjungan Publik
        </label>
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
