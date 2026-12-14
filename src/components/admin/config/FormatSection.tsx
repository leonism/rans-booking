import React from 'react';
import type { SystemConfig } from '@/src/types/booking';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { CONFIG_SELECT_ALIGN_CLASS } from '@/src/components/admin/config/shared/fieldStyles';
import { SectionCard } from '@/src/components/admin/config/shared/SectionCard';
import {
  DATE_FORMAT_OPTIONS,
  TIME_FORMAT_OPTIONS,
  TIMEZONE_OPTIONS,
  formatDisplayDate,
  formatDisplayTimeRange,
  normalizeDateFormat,
  normalizeTimeFormat,
  normalizeTimezone,
  todayString
} from '@/src/utils/date';
import { useI18n } from '@/src/i18n/LanguageContext';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface FormatSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

export const FormatSection: React.FC<FormatSectionProps> = ({
  localConfig,
  setLocalConfig
}) => {
  const { t } = useI18n();
  const tr = useAdminGlossary();
  const todayStr = todayString();
  const dateFormat = normalizeDateFormat(localConfig.dateFormat);
  const timeFormat = normalizeTimeFormat(localConfig.timeFormat);
  const timezone = normalizeTimezone(localConfig.timezone);

  return (
    <div className="space-y-4 sm:space-y-5">
      <SectionCard
        id="display-format"
        title={String(t('admin.configSections.formatTitle'))}
        description={String(t('admin.configSections.formatDesc'))}
        hint="Pengaturan cara tanggal dan jam ditampilkan di aplikasi. Data tetap disimpan dalam format standar."
        defaultOpen={false}
      >
        <div className="space-y-4">
          <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
            <div className="mb-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{tr('Pengaturan Format')}</p>
              <p className="mt-0.5 text-xs text-slate-500">{tr('Pilih format tampilan yang paling mudah dibaca oleh tim dan pengunjung.')}</p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 sm:gap-3">
              <div className="min-w-0">
                <LabelHint
                  label="Format Tampilan Tanggal"
                  hint="Mengubah cara tanggal ditampilkan di aplikasi. Data tanggal tetap disimpan sebagai YYYY-MM-DD."
                />
                <NativeSelect className={CONFIG_SELECT_ALIGN_CLASS}
                  value={dateFormat}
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
              </div>

              <div className="min-w-0">
                <LabelHint
                  label="Format Tampilan Jam"
                  hint="Mengubah cara jam ditampilkan (24 jam atau 12 jam). Data waktu tetap disimpan sebagai HH:mm."
                />
                <NativeSelect className={CONFIG_SELECT_ALIGN_CLASS}
                  value={timeFormat}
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
              </div>

              <div className="min-w-0">
                <LabelHint
                  label="Zona Waktu"
                  hint="Label zona waktu yang ditampilkan pada jam/sesi di UI, email, dan ekspor. Data waktu tetap disimpan sebagai HH:mm. Default WIB (GMT+7)."
                />
                <NativeSelect className={CONFIG_SELECT_ALIGN_CLASS}
                  value={timezone}
                  onChange={(e) =>
                    setLocalConfig({ ...localConfig, timezone: normalizeTimezone(e.target.value) })
                  }
                >
                  {TIMEZONE_OPTIONS.map((option) => (
                    <NativeSelectOption key={option.value} value={option.value}>
                      {option.label} ({option.offset})
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 sm:p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Pratinjau</p>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <p className="text-xs leading-snug text-slate-600 sm:text-[length:var(--text-13)]">{tr('Tanggal hari ini:')}<span className="font-medium text-slate-800">{formatDisplayDate(todayStr, dateFormat)}</span>
              </p>
              <p className="text-xs leading-snug text-slate-600 sm:text-[length:var(--text-13)]">
                {tr('Contoh sesi:')} <span className="font-mono font-medium text-slate-800">{formatDisplayTimeRange('09:00', '10:00', timeFormat)} {timezone}</span>
              </p>
            </div>
            <p className="mt-2 text-[length:var(--text-11)] leading-snug text-slate-500">{tr('Tampilan saja; data tetap disimpan sebagai YYYY-MM-DD dan HH:mm.')}</p>
          </div>
        </div>
      </SectionCard>
    </div>
  );
};
