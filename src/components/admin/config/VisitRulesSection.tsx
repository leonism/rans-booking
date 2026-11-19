import React, { useId, useState } from 'react';
import { ChevronDown, Info } from 'lucide-react';
import type { SystemConfig } from '../../../types/booking';
import { NativeSelect, NativeSelectOption } from '../../ui/native-select';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../ui/tooltip';
import { VisitPurposesSection } from './VisitPurposesSection';

interface VisitRulesSectionProps {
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

export const VisitRulesSection: React.FC<VisitRulesSectionProps> = ({
  localConfig,
  setLocalConfig
}) => {
  return (
    <div className="space-y-4 sm:space-y-5">
      <CollapsibleCard
        title="Durasi Slot & Kode Reservasi"
        description="Atur interval waktu kunjungan dan awalan kode booking."
        hint="Pengaturan durasi tiap sesi kunjungan dan prefiks kode/ID reservasi."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
          <div className="min-w-0">
            <LabelHint
              label="Durasi Interval Slot Kunjungan"
              hint="Menentukan panjang setiap sesi kunjungan dan pilihan jam yang tampil di formulir publik."
            />
            <NativeSelect
              value={localConfig.slotIntervalMinutes}
              onChange={(e) =>
                setLocalConfig((prev) => ({ ...prev, slotIntervalMinutes: Number(e.target.value) }))
              }
            >
              <NativeSelectOption value={30}>30 Menit per sesi</NativeSelectOption>
              <NativeSelectOption value={45}>45 Menit per sesi</NativeSelectOption>
              <NativeSelectOption value={60}>60 Menit (1 jam) per sesi</NativeSelectOption>
              <NativeSelectOption value={90}>90 Menit (1,5 jam) per sesi</NativeSelectOption>
            </NativeSelect>
            <p className="mt-1.5 text-xs leading-snug text-slate-500 sm:text-[13px]">
              Mengubah opsi waktu di formulir booking publik.
            </p>
          </div>
          <div className="min-w-0">
            <LabelHint
              label="Awalan Kode Reservasi"
              hint="Prefiks pada ID booking, mis. RANS2026000001. Ubah hanya jika perlu membedakan periode."
            />
            <input
              type="text"
              maxLength={6}
              value={localConfig.bookingCodePrefix || ''}
              onChange={(e) =>
                setLocalConfig((prev) => ({ ...prev, bookingCodePrefix: e.target.value.toUpperCase() }))
              }
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 font-mono text-sm uppercase text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
            />
          </div>
        </div>
      </CollapsibleCard>

      <VisitPurposesSection localConfig={localConfig} setLocalConfig={setLocalConfig} />
    </div>
  );
};
