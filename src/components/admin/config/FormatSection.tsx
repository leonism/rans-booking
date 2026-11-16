import React from 'react';
import type { SystemConfig } from '../../../types/booking';
import {
  DATE_FORMAT_OPTIONS,
  TIME_FORMAT_OPTIONS,
  formatDisplayDate,
  formatDisplayTimeRange,
  normalizeDateFormat,
  normalizeTimeFormat,
  todayString
} from '../../../utils/date';

interface FormatSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

export const FormatSection: React.FC<FormatSectionProps> = ({
  localConfig,
  setLocalConfig
}) => {
  const todayStr = todayString();

  return (
    <div className="space-y-4">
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
          Format Tampilan Jam
        </label>
        <select
          value={normalizeTimeFormat(localConfig.timeFormat)}
          onChange={e =>
            setLocalConfig({ ...localConfig, timeFormat: normalizeTimeFormat(e.target.value) })
          }
          className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
        >
          {TIME_FORMAT_OPTIONS.map(option => (
            <option key={option.value} value={option.value}>
              {option.label} — {option.example}
            </option>
          ))}
        </select>
        <p className="text-xs text-slate-500 mt-1">
          Contoh sesi kunjungan:{' '}
          <span className="font-semibold text-slate-800 font-mono">
            {formatDisplayTimeRange('09:00', '10:00', normalizeTimeFormat(localConfig.timeFormat))} WIB
          </span>
          . Hanya mengubah tampilan; jam tetap disimpan sebagai HH:mm (24 jam).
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
