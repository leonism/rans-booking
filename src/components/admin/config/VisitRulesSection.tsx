import React from 'react';
import type { SystemConfig } from '../../../types/booking';
import {
  DATE_FORMAT_OPTIONS,
  formatDisplayDate,
  normalizeDateFormat,
  todayString
} from '../../../utils/date';

interface VisitRulesSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

export const VisitRulesSection: React.FC<VisitRulesSectionProps> = ({
  localConfig,
  setLocalConfig
}) => {
  const todayStr = todayString();

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-semibold text-slate-800 mb-1">
          Durasi Interval Slot Waktu Kunjungan
        </label>
        <select
          value={localConfig.slotIntervalMinutes}
          onChange={e =>
            setLocalConfig({ ...localConfig, slotIntervalMinutes: Number(e.target.value) })
          }
          className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
        >
          <option value={30}>30 Menit per Sesi Kunjungan</option>
          <option value={45}>45 Menit per Sesi Kunjungan</option>
          <option value={60}>60 Menit (1 Jam) per Sesi Kunjungan</option>
          <option value={90}>90 Menit (1.5 Jam) per Sesi Kunjungan</option>
        </select>
        <p className="text-xs text-slate-500 mt-1">
          Perubahan interval slot otomatis mengubah opsi waktu di formulir booking publik.
        </p>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-800 mb-1">
          Alur Persetujuan Reservasi
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setLocalConfig({ ...localConfig, approvalMode: 'manual' })}
            className={`p-2.5 text-left rounded-xl border text-xs font-medium transition-all ${
              localConfig.approvalMode === 'manual'
                ? 'border-brand-primary bg-rose-50/50 text-brand-dark'
                : 'border-slate-200 text-slate-600'
            }`}
          >
            <span className="font-bold block">Persetujuan Manual</span>
            <span className="text-xs text-slate-500">Admin harus klik Setujui</span>
          </button>
          <button
            type="button"
            onClick={() => setLocalConfig({ ...localConfig, approvalMode: 'auto_confirm' })}
            className={`p-2.5 text-left rounded-xl border text-xs font-medium transition-all ${
              localConfig.approvalMode === 'auto_confirm'
                ? 'border-brand-primary bg-rose-50/50 text-brand-dark'
                : 'border-slate-200 text-slate-600'
            }`}
          >
            <span className="font-bold block">Konfirmasi Otomatis</span>
            <span className="text-xs text-slate-500">Langsung approved jika kuota ada</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-800 mb-1">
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
            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-800 mb-1">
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
            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-800 mb-1">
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
          className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
        />
        <p className="text-xs text-slate-500 mt-1">
          Slot yang lebih dekat dari batas ini tidak akan muncul di formulir publik.
        </p>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-800 mb-1">
          Format Tampilan Tanggal
        </label>
        <select
          value={normalizeDateFormat(localConfig.dateFormat)}
          onChange={e =>
            setLocalConfig({ ...localConfig, dateFormat: normalizeDateFormat(e.target.value) })
          }
          className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
        >
          {DATE_FORMAT_OPTIONS.map(option => (
            <option key={option.value} value={option.value}>
              {option.label} — {option.example}
            </option>
          ))}
        </select>
        <p className="text-xs text-slate-500 mt-1">
          Contoh hari ini:{' '}
          <span className="font-semibold text-slate-800">
            {formatDisplayDate(todayStr, normalizeDateFormat(localConfig.dateFormat))}
          </span>
          . Hanya mengubah tampilan; data tanggal tetap disimpan sebagai YYYY-MM-DD.
        </p>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-800 mb-1">
          Prefiks Kode Booking
        </label>
        <input
          type="text"
          value={localConfig.bookingCodePrefix}
          onChange={e =>
            setLocalConfig({
              ...localConfig,
              bookingCodePrefix: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '')
            })
          }
          placeholder="RANS"
          className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl font-mono"
        />
        <p className="text-xs text-slate-500 mt-1">
          Digunakan sebagai awalan ID/kode booking (contoh: <span className="font-mono font-semibold">{(localConfig.bookingCodePrefix || 'RANS')}-202611-123</span>). Hanya huruf/angka; jika kosong akan kembali ke RANS.
        </p>
      </div>
    </div>
  );
};
