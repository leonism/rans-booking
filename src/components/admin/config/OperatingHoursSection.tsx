import React from 'react';
import type { SystemConfig } from '../../../types/booking';
import { normalizeOperatingDays } from '../../../data/mockDatabase';
import { OPERATING_DAY_OPTIONS } from '../constants';

interface OperatingHoursSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

export const OperatingHoursSection: React.FC<OperatingHoursSectionProps> = ({
  localConfig,
  setLocalConfig
}) => {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-800 mb-1">
            Jam Buka Kunjungan
          </label>
          <input
            type="time"
            value={localConfig.operatingHoursStart}
            onChange={e =>
              setLocalConfig({ ...localConfig, operatingHoursStart: e.target.value })
            }
            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-800 mb-1">
            Jam Selesai Kunjungan
          </label>
          <input
            type="time"
            value={localConfig.operatingHoursEnd}
            onChange={e =>
              setLocalConfig({ ...localConfig, operatingHoursEnd: e.target.value })
            }
            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-800 mb-1">
            Mulai Istirahat / Makan Siang Balita
          </label>
          <input
            type="time"
            value={localConfig.breakStartTime}
            onChange={e =>
              setLocalConfig({ ...localConfig, breakStartTime: e.target.value })
            }
            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-800 mb-1">
            Selesai Istirahat Balita
          </label>
          <input
            type="time"
            value={localConfig.breakEndTime}
            onChange={e =>
              setLocalConfig({ ...localConfig, breakEndTime: e.target.value })
            }
            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-800 mb-1.5">
          Hari Buka Kunjungan Publik
        </label>
        <div className="grid grid-cols-7 gap-1">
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
                className={`py-2 text-xs font-bold rounded-lg border transition-colors ${
                  isChecked
                    ? 'bg-brand-primary text-white border-brand-primary'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                {day.label}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Hari yang tidak aktif (misal Senin) akan tertutup di formulir publik.
        </p>
      </div>
    </div>
  );
};
