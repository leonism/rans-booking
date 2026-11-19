import React, { useId, useState } from 'react';
import { ChevronDown, Info } from 'lucide-react';
import type { SystemConfig } from '../../../types/booking';
import { normalizeOperatingDays } from '../../../data/mockDatabase';
import { OPERATING_DAY_OPTIONS } from '../constants';
import { BlockedDatesSection } from './BlockedDatesSection';
import { TimeSlotBlockersSection } from './TimeSlotBlockersSection';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../ui/tooltip';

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

const CollapsibleCard: React.FC<{
  title: string;
  description?: string;
  hint?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}> = ({ title, description, hint, defaultOpen = true, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();

  return (
    <section className="rounded-xl border border-slate-200/80 bg-slate-50/40">
      <div className="flex items-start gap-2 p-4 sm:p-5 sm:pb-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="text-sm font-semibold text-slate-900 sm:text-[15px]">{title}</h3>
            {hint ? <InlineInfo label={title} hint={hint} /> : null}
          </div>
          {description ? (
            <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[13px]">{description}</p>
          ) : null}
        </div>
        <Tooltip placement="top">
          <TooltipTrigger>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls={contentId}
              aria-label={open ? `Sembunyikan ${title}` : `Tampilkan ${title}`}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
            >
              <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
          </TooltipTrigger>
          <TooltipContent showArrow>{open ? 'Sembunyikan bagian ini' : 'Tampilkan bagian ini'}</TooltipContent>
        </Tooltip>
      </div>
      {open ? (
        <div id={contentId} className="space-y-4 px-4 pb-4 sm:space-y-5 sm:px-5 sm:pb-5">
          {children}
        </div>
      ) : null}
    </section>
  );
};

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
  const safeDays = normalizeOperatingDays(localConfig.operatingDays);

  return (
    <div className="space-y-4 sm:space-y-5">
      <CollapsibleCard
        title="Jam Operasional"
        description="Atur jam buka dan tutup kunjungan."
        hint="Rentang jam operasional harian untuk menerima kunjungan."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
          <div className="min-w-0">
            <LabelHint
              label="Jam Buka Kunjungan"
              hint="Waktu mulai operasional kunjungan publik pada hari buka."
            />
            <input
              type="time"
              value={localConfig.operatingHoursStart}
              onChange={(e) =>
                setLocalConfig((prev) => ({ ...prev, operatingHoursStart: e.target.value }))
              }
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
            />
          </div>
          <div className="min-w-0">
            <LabelHint
              label="Jam Selesai Kunjungan"
              hint="Waktu berakhirnya operasional kunjungan publik pada hari buka."
            />
            <input
              type="time"
              value={localConfig.operatingHoursEnd}
              onChange={(e) =>
                setLocalConfig((prev) => ({ ...prev, operatingHoursEnd: e.target.value }))
              }
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
            />
          </div>
        </div>
      </CollapsibleCard>

      <TimeSlotBlockersSection localConfig={localConfig} setLocalConfig={setLocalConfig} />

      <CollapsibleCard
        title="Hari Operasional"
        description="Pilih hari ketika kunjungan publik dibuka."
        hint="Hari-hari dalam seminggu yang dibuka untuk jadwal kunjungan. Hari nonaktif otomatis tertutup di formulir."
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
      </CollapsibleCard>

      <BlockedDatesSection
        localConfig={localConfig}
        setLocalConfig={setLocalConfig}
        onUpdateConfig={onUpdateConfig}
      />
    </div>
  );
};
