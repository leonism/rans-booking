import React, { useId, useState } from 'react';
import { ChevronDown, Info } from 'lucide-react';
import type { SystemConfig } from '@/src/types/booking';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import {
  DATE_FORMAT_OPTIONS,
  TIME_FORMAT_OPTIONS,
  formatDisplayDate,
  formatDisplayTimeRange,
  normalizeDateFormat,
  normalizeTimeFormat,
  todayString
} from '@/src/utils/date';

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

const InlineInfo: React.FC<{ label: string; hint: string }> = ({ label, hint }) => (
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
    <TooltipContent showArrow className="max-w-[18rem] text-left font-normal">
      {hint}
    </TooltipContent>
  </Tooltip>
);

export const FormatSection: React.FC<FormatSectionProps> = ({
  localConfig,
  setLocalConfig
}) => {
  const [open, setOpen] = useState(true);
  const contentId = useId();
  const todayStr = todayString();

  return (
    <div className="space-y-4 sm:space-y-5">
      <section className="rounded-xl border border-slate-200/80 bg-slate-50/40">
        <div className="flex items-start gap-2 p-4 sm:p-5 sm:pb-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h3 className="text-sm font-semibold text-slate-900 sm:text-[15px]">Format Tampilan</h3>
              <InlineInfo
                label="Format Tampilan"
                hint="Pengaturan cara tanggal dan jam ditampilkan di aplikasi. Data tetap disimpan dalam format standar."
              />
            </div>
            <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[13px]">
              Atur format tampilan tanggal dan jam. Tidak mengubah data yang tersimpan.
            </p>
          </div>
          <Tooltip placement="top">
            <TooltipTrigger>
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-controls={contentId}
                aria-label={open ? 'Sembunyikan Format Tampilan' : 'Tampilkan Format Tampilan'}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
              >
                <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
            </TooltipTrigger>
            <TooltipContent showArrow>{open ? 'Sembunyikan bagian ini' : 'Tampilkan bagian ini'}</TooltipContent>
          </Tooltip>
        </div>

        {open ? (
          <div id={contentId} className="px-4 pb-4 sm:px-5 sm:pb-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
              <div className="min-w-0">
                <LabelHint
                  label="Format Tampilan Tanggal"
                  hint="Mengubah cara tanggal ditampilkan di aplikasi. Data tanggal tetap disimpan sebagai YYYY-MM-DD."
                />
                <NativeSelect
                  value={normalizeDateFormat(localConfig.dateFormat)}
                  onChange={(e) =>
                    setLocalConfig({ ...localConfig, dateFormat: normalizeDateFormat(e.target.value) })
                  }
                >
                  {DATE_FORMAT_OPTIONS.map((option) => (
                    <NativeSelectOption key={option.value} value={option.value}>
                      {option.label} — {option.example}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
                <p className="mt-1.5 text-xs leading-snug text-slate-500 sm:text-[13px]">
                  Contoh hari ini:{' '}
                  <span className="font-medium text-slate-800">
                    {formatDisplayDate(todayStr, normalizeDateFormat(localConfig.dateFormat))}
                  </span>
                  . Tampilan saja; data tetap YYYY-MM-DD.
                </p>
              </div>

              <div className="min-w-0">
                <LabelHint
                  label="Format Tampilan Jam"
                  hint="Mengubah cara jam ditampilkan (24 jam atau 12 jam). Data waktu tetap disimpan sebagai HH:mm."
                />
                <NativeSelect
                  value={normalizeTimeFormat(localConfig.timeFormat)}
                  onChange={(e) =>
                    setLocalConfig({ ...localConfig, timeFormat: normalizeTimeFormat(e.target.value) })
                  }
                >
                  {TIME_FORMAT_OPTIONS.map((option) => (
                    <NativeSelectOption key={option.value} value={option.value}>
                      {option.label} — {option.example}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
                <p className="mt-1.5 text-xs leading-snug text-slate-500 sm:text-[13px]">
                  Contoh sesi:{' '}
                  <span className="font-mono font-medium text-slate-800">
                    {formatDisplayTimeRange('09:00', '10:00', normalizeTimeFormat(localConfig.timeFormat))} WIB
                  </span>
                  . Tampilan saja; data tetap HH:mm.
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
};
