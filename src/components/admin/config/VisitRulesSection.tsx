import React from 'react';
import type { SystemConfig } from '../../../types/booking';

interface VisitRulesSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

export const VisitRulesSection: React.FC<VisitRulesSectionProps> = ({
  localConfig,
  setLocalConfig
}) => {
  return (
    <div className="space-y-4 sm:space-y-5">
      <div>
        <label className="mb-1.5 block text-xs font-medium text-slate-700 sm:text-[13px]">
          Alur Persetujuan Reservasi
        </label>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setLocalConfig({ ...localConfig, approvalMode: 'manual' })}
            className={`min-h-[4.5rem] rounded-xl border p-3 text-left transition-colors ${
              localConfig.approvalMode === 'manual'
                ? 'border-brand-primary/40 bg-rose-50/60 text-brand-dark ring-1 ring-brand-primary/20'
                : 'border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span className="block text-sm font-semibold">Persetujuan Manual</span>
            <span className="mt-0.5 block text-xs leading-snug text-slate-500">Admin harus klik Setujui</span>
          </button>
          <button
            type="button"
            onClick={() => setLocalConfig({ ...localConfig, approvalMode: 'auto_confirm' })}
            className={`min-h-[4.5rem] rounded-xl border p-3 text-left transition-colors ${
              localConfig.approvalMode === 'auto_confirm'
                ? 'border-brand-primary/40 bg-rose-50/60 text-brand-dark ring-1 ring-brand-primary/20'
                : 'border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span className="block text-sm font-semibold">Konfirmasi Otomatis</span>
            <span className="mt-0.5 block text-xs leading-snug text-slate-500">Langsung approved jika kuota ada</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700 sm:text-[13px]">
            Durasi Interval Slot Kunjungan
          </label>
          <select
            value={localConfig.slotIntervalMinutes}
            onChange={e =>
              setLocalConfig({ ...localConfig, slotIntervalMinutes: Number(e.target.value) })
            }
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
          >
            <option value={30}>30 Menit per sesi</option>
            <option value={45}>45 Menit per sesi</option>
            <option value={60}>60 Menit (1 jam) per sesi</option>
            <option value={90}>90 Menit (1,5 jam) per sesi</option>
          </select>
          <p className="mt-1.5 text-xs leading-snug text-slate-500 sm:text-[13px]">
            Mengubah opsi waktu di formulir booking publik.
          </p>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700 sm:text-[13px]">
            Minimal Waktu Pemesanan (Jam Sebelum Kunjungan)
          </label>
          <input
            type="number"
            min={0}
            max={168}
            value={localConfig.leadTimeHours}
            onChange={e =>
              setLocalConfig({ ...localConfig, leadTimeHours: Number(e.target.value) })
            }
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
          />
          <p className="mt-1.5 text-xs leading-snug text-slate-500 sm:text-[13px]">
            Slot lebih dekat dari batas ini tidak akan muncul di formulir publik.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700 sm:text-[13px]">
            Maks. Pengunjung per Slot
          </label>
          <input
            type="number"
            min={1}
            max={50}
            value={localConfig.maxVisitorsPerSlot}
            onChange={e =>
              setLocalConfig({ ...localConfig, maxVisitorsPerSlot: Number(e.target.value) })
            }
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700 sm:text-[13px]">
            Maks. Pengunjung per Hari
          </label>
          <input
            type="number"
            min={1}
            max={100}
            value={localConfig.maxVisitorsPerDay}
            onChange={e =>
              setLocalConfig({ ...localConfig, maxVisitorsPerDay: Number(e.target.value) })
            }
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
          />
        </div>
      </div>
    </div>
  );
};
