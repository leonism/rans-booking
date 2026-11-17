import React from 'react';
import { Info } from 'lucide-react';
import type { SystemConfig } from '../../../types/booking';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../ui/tooltip';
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

export const FormatSection: React.FC<FormatSectionProps> = ({
  localConfig,
  setLocalConfig
}) => {
  const todayStr = todayString();

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
        <div className="min-w-0">
          <LabelHint label="Format Tampilan Tanggal" hint="Mengubah cara tanggal ditampilkan di aplikasi. Data tanggal tetap disimpan sebagai YYYY-MM-DD." />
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

        <div className="min-w-0">
          <LabelHint label="Format Tampilan Jam" hint="Mengubah cara jam ditampilkan (24 jam atau 12 jam). Data waktu tetap disimpan sebagai HH:mm." />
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
      </div>

      <div>
        <LabelHint label="Prefiks Kode Booking" hint="Awalan untuk ID reservasi baru. Gunakan huruf/angka agar kode mudah dikenali." />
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
