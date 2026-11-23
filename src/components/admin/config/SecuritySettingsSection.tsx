import React, { useId, useState } from 'react';
import { ChevronDown, Info } from 'lucide-react';
import type { SystemConfig } from '@/src/types/booking';
import { normalizeSecuritySettings } from '@/src/data/mockDatabase';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';

const LabelHint: React.FC<{ label: string; hint: string }> = ({ label, hint }) => (
  <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700 sm:text-[13px]">
    <span>{label}</span>
    <Tooltip placement="top">
      <TooltipTrigger>
        <button type="button" className="inline-flex h-4 w-4 items-center justify-center rounded-full text-slate-400 hover:text-slate-600" aria-label={`Info: ${label}`}>
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent showArrow className="max-w-[18rem] text-left font-normal">{hint}</TooltipContent>
    </Tooltip>
  </span>
);

const SectionCard: React.FC<{ title: string; description?: string; defaultOpen?: boolean; children: React.ReactNode }> = ({ title, description, defaultOpen = true, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();
  return (
    <section className="rounded-xl border border-slate-200/80 bg-slate-50/40">
      <div className="flex items-start gap-2 p-4 sm:p-5 sm:pb-4">
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-slate-900 sm:text-[15px]">{title}</h3>
          {description ? <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[13px]">{description}</p> : null}
        </div>
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls={contentId} className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50">
          <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      </div>
      {open ? <div id={contentId} className="space-y-4 px-4 pb-4 sm:space-y-5 sm:px-5 sm:pb-5">{children}</div> : null}
    </section>
  );
};

interface Props {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

export const SecuritySettingsSection: React.FC<Props> = ({ localConfig, setLocalConfig }) => {
  const security = normalizeSecuritySettings(localConfig.securitySettings);
  const update = (patch: Partial<typeof security>) => {
    setLocalConfig((prev) => ({
      ...prev,
      securitySettings: normalizeSecuritySettings({ ...(prev.securitySettings || {}), ...patch })
    }));
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <SectionCard title="Sesi & Persetujuan" description="Pengaturan dasar sesi admin dan versi persetujuan kunjungan." defaultOpen>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <LabelHint label="Batas waktu sesi admin (jam)" hint="Durasi sesi login admin baru (berlaku pada sesi yang dibuat setelah disimpan, terutama mode webhook/GAS)." />
            <input
              type="number"
              min={1}
              max={168}
              value={security.sessionTimeoutHours}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => update({ sessionTimeoutHours: Number(e.target.value) || 6 })}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
            />
          </div>
          <div>
            <LabelHint label="Versi teks persetujuan (consent)" hint="ID/versi persetujuan yang dicatat pada reservasi baru." />
            <input
              type="text"
              value={security.consentVersion}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => update({ consentVersion: e.target.value })}
              placeholder="v1"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
            />
          </div>
          <div>
            <LabelHint label="Retensi log audit (hari)" hint="Log aktivitas/error yang lebih lama dari ini dihapus oleh otomasi harian. Isi 0 untuk menyimpan selamanya." />
            <input
              type="number"
              min={0}
              max={3650}
              value={security.auditRetentionDays}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => update({ auditRetentionDays: Number(e.target.value) || 0 })}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
            />
          </div>
        </div>
        <p className="text-xs leading-snug text-slate-500">
          Akses baca-saja dapat diberikan melalui kunci viewer terpisah di sisi backend. Log aktivitas dapat
          difilter dan diekspor ke CSV dari tab <strong>Log Aktivitas</strong>.
        </p>
      </SectionCard>
    </div>
  );
};
