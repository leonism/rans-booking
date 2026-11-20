import React from 'react';
import type { SystemConfig } from '../../../../types/booking';
import { normalizeOperatingDays } from '../../../../data/mockDatabase';
import { OPERATING_DAY_OPTIONS } from '../../constants';
import { SectionCard } from '../shared/SectionCard';

interface OperatingDaysCardProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

export const OperatingDaysCard: React.FC<OperatingDaysCardProps> = ({ localConfig, setLocalConfig }) => {
  const safeDays = normalizeOperatingDays(localConfig.operatingDays);

  return (
    <SectionCard
      title="Hari Operasional"
      description="Pilih hari ketika kunjungan publik dibuka."
      hint="Hari-hari dalam seminggu yang dibuka untuk jadwal kunjungan. Hari nonaktif otomatis tertutup di formulir."
      defaultOpen={false}
    >
      <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
        {OPERATING_DAY_OPTIONS.map((day) => {
          const isChecked = safeDays.includes(day.id);
          return (
            <button
              key={day.id}
              type="button"
              onClick={() => {
                const updated = isChecked
                  ? safeDays.filter((d) => d !== day.id)
                  : [...safeDays, day.id];
                setLocalConfig((prev) => ({ ...prev, operatingDays: updated }));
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
    </SectionCard>
  );
};
