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
    <div className="space-y-4 sm:space-y-5">
      <div>
        <label className="mb-1.5 block text-xs font-medium text-slate-700 sm:text-[13px]">Format Tampilan Tanggal</label>
        <select
          value={normalizeDateFormat(localConfig.dateFormat)}
          onChange={e =>
            setLocalConfig({ ...localConfig, dateFormat: normalizeDateFormat(e.target.value) })
          }
          className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
        >
          {DATE_FORMAT_OPTIONS.map(option => (
            <option key={option.value} value={option.value}>
              {option.label} — {option.example}
            </option>
          ))}
        </select>
        <p className="mt-1.5 text-xs leading-snug text-slate-500 sm:text-[13px]">
          Contoh hari ini:{' '}
          <span className="font-medium text-slate-800">
            {formatDisplayDate(todayStr, normalizeDateFormat(localConfig.dateFormat))}
          </span>
          . Tampilan saja; data tetap YYYY-MM-DD.
        </p>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-slate-700 sm:text-[13px]">Format Tampilan Jam</label>
        <select
          value={normalizeTimeFormat(localConfig.timeFormat)}
          onChange={e =>
            setLocalConfig({ ...localConfig, timeFormat: normalizeTimeFormat(e.target.value) })
          }
          className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
        >
          {TIME_FORMAT_OPTIONS.map(option => (
            <option key={option.value} value={option.value}>
              {option.label} — {option.example}
            </option>
          ))}
        </select>
        <p className="mt-1.5 text-xs leading-snug text-slate-500 sm:text-[13px]">
          Contoh sesi:{' '}
          <span className="font-mono font-medium text-slate-800">
            {formatDisplayTimeRange('09:00', '10:00', normalizeTimeFormat(localConfig.timeFormat))} WIB
          </span>
          . Tampilan saja; data tetap HH:mm.
        </p>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-slate-700 sm:text-[13px]">Prefiks Kode Booking</label>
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
          className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 font-mono text-sm text-slate-900 placeholder:font-sans focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
        />
        <p className="mt-1.5 text-xs leading-snug text-slate-500 sm:text-[13px]">
          Awalan ID booking (contoh:{' '}
          <span className="font-mono font-medium text-slate-800">{(localConfig.bookingCodePrefix || 'RANS')}-202611-123</span>). Huruf/angka saja.
        </p>
      </div>
    </div>
  );
};
