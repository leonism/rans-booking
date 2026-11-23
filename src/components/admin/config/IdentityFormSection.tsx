import React, { useId, useState } from 'react';
import { ChevronDown, Info } from 'lucide-react';
import type { SystemConfig } from '@/src/types/booking';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import { VisitPurposesSection } from '@/src/components/admin/config/VisitPurposesSection';
import { VisitorFormPolicySection } from '@/src/components/admin/config/VisitorFormPolicySection';

interface IdentityFormSectionProps {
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
      <TooltipContent showArrow className="max-w-[18rem] text-left font-normal">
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

const SectionCard: React.FC<{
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

export const IdentityFormSection: React.FC<IdentityFormSectionProps> = ({
  localConfig,
  setLocalConfig
}) => {
  return (
    <div className="space-y-4 sm:space-y-5">
      <SectionCard
        title="Profil & Kontak"
        description="Informasi organisasi dan saluran kontak yang ditampilkan kepada pengunjung."
        hint="Identitas panti/yayasan serta kontak (WhatsApp dan email pengurus) yang digunakan dalam informasi dan notifikasi."
        defaultOpen
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
          <div className="space-y-4 sm:col-span-2 lg:col-span-1">
            <div>
              <LabelHint
                label="Nama Yayasan / Panti"
                hint="Nama resmi organisasi yang ditampilkan kepada pengunjung dan di dokumen/komunikasi."
              />
              <input
                type="text"
                value={localConfig.organizationName || ''}
                onChange={(e) =>
                  setLocalConfig((prev) => ({ ...prev, organizationName: e.target.value }))
                }
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
              />
            </div>
            <div>
              <LabelHint
                label="Alamat Lengkap"
                hint="Alamat lokasi kunjungan yang ditampilkan ke pengunjung sebagai informasi dan panduan."
              />
              <textarea
                rows={4}
                value={localConfig.location || ''}
                onChange={(e) =>
                  setLocalConfig((prev) => ({ ...prev, location: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <LabelHint
                label="WhatsApp Pengurus"
                hint="Nomor WhatsApp kontak pengurus yang dapat ditampilkan untuk keperluan komunikasi/kunjungan."
              />
              <input
                type="tel"
                value={localConfig.contactPhone || ''}
                onChange={(e) =>
                  setLocalConfig((prev) => ({ ...prev, contactPhone: e.target.value }))
                }
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
              />
            </div>
            <div>
              <LabelHint
                label="Email Pengurus"
                hint="Alamat email pengurus untuk notifikasi admin dan keperluan komunikasi/uji coba email. Pastikan alamat ini aktif."
              />
              <input
                type="email"
                value={localConfig.contactEmail || ''}
                onChange={(e) =>
                  setLocalConfig((prev) => ({ ...prev, contactEmail: e.target.value }))
                }
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
              />
            </div>
          </div>
        </div>
      </SectionCard>

      <VisitorFormPolicySection localConfig={localConfig} setLocalConfig={setLocalConfig} defaultOpen={false} />
      <VisitPurposesSection localConfig={localConfig} setLocalConfig={setLocalConfig} defaultOpen={false} />
    </div>
  );
};
