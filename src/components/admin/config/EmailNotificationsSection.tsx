import React, { useId, useState } from 'react';
import { ChevronDown, Info } from 'lucide-react';
import type { SystemConfig } from '../../../types/booking';
import { NativeSelect, NativeSelectOption } from '../../ui/native-select';
import { Switch } from '../../ui/switch';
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

interface EmailNotificationsSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

export const EmailNotificationsSection: React.FC<EmailNotificationsSectionProps> = ({
  localConfig,
  setLocalConfig
}) => {
  return (
    <div className="space-y-4 sm:space-y-5">
      <CollapsibleCard
        title="Email ke Pengunjung"
        description="Kirim email otomatis ke pendaftar/pengunjung untuk status dan tindak lanjut kunjungan."
        hint="Aktifkan/nonaktifkan email otomatis ke pengunjung."
      >
        <div
          className="flex min-w-0 cursor-pointer items-start justify-between gap-4 rounded-xl bg-white p-3 ring-1 ring-slate-200/70 transition-colors hover:bg-slate-50"
          onClick={(e) => {
            if ((e.target as HTMLElement).closest('button[role="switch"]')) return;
            setLocalConfig((prev) => ({
              ...prev,
              emailNotificationVisitor: !prev.emailNotificationVisitor
            }));
          }}
        >
          <span className="min-w-0">
            <span className="block text-sm font-medium text-slate-900">Email ke Pengunjung</span>
            <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[13px]">
              Registrasi, persetujuan, pengingat, dan ucapan terima kasih.
            </span>
          </span>
          <Switch
            checked={!!localConfig.emailNotificationVisitor}
            onCheckedChange={(checked) =>
              setLocalConfig((prev) => ({ ...prev, emailNotificationVisitor: checked }))
            }
            aria-label="Aktifkan email ke pengunjung"
            className="mt-0.5"
          />
        </div>
      </CollapsibleCard>

      <CollapsibleCard
        title="Notifikasi Admin"
        description="Kirim notifikasi email ke pengurus saat ada reservasi baru."
        hint="Aktifkan/nonaktifkan email notifikasi ke admin/pengurus."
      >
        <div
          className="flex min-w-0 cursor-pointer items-start justify-between gap-4 rounded-xl bg-white p-3 ring-1 ring-slate-200/70 transition-colors hover:bg-slate-50"
          onClick={(e) => {
            if ((e.target as HTMLElement).closest('button[role="switch"]')) return;
            setLocalConfig((prev) => ({
              ...prev,
              emailNotificationAdmin: !prev.emailNotificationAdmin
            }));
          }}
        >
          <span className="min-w-0">
            <span className="block text-sm font-medium text-slate-900">Notifikasi Admin</span>
            <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[13px]">
              Email ke alamat pengurus setiap ada reservasi baru.
            </span>
          </span>
          <Switch
            checked={!!localConfig.emailNotificationAdmin}
            onCheckedChange={(checked) =>
              setLocalConfig((prev) => ({ ...prev, emailNotificationAdmin: checked }))
            }
            aria-label="Aktifkan notifikasi admin"
            className="mt-0.5"
          />
        </div>
      </CollapsibleCard>

      <CollapsibleCard
        title="Pengingat & Ucapan Terima Kasih"
        description="Atur waktu pengiriman email pengingat sebelum kunjungan dan ucapan terima kasih setelah kunjungan."
        hint="Jeda waktu (jam) untuk otomasi email pengingat dan ucapan terima kasih."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
          <div>
            <LabelHint
              label="Pengingat Sebelum (Jam)"
              hint="Otomasi mengirim email pengingat ke pengunjung beberapa jam sebelum waktu kunjungan."
            />
            <NativeSelect
              value={localConfig.reminderLeadHours}
              onChange={(e) =>
                setLocalConfig((prev) => ({ ...prev, reminderLeadHours: Number(e.target.value) }))
              }
            >
              {Array.from(
                new Set([0, 1, 2, 3, 6, 12, 24, 48, 72, 168, localConfig.reminderLeadHours ?? 0])
              )
                .filter((v) => v >= 0 && v <= 168)
                .sort((a, b) => a - b)
                .map((hours) => (
                  <NativeSelectOption key={hours} value={hours}>
                    {hours === 0 ? '0 Jam (tidak aktif)' : `${hours} Jam sebelum kunjungan`}
                  </NativeSelectOption>
                ))}
            </NativeSelect>
          </div>
          <div>
            <LabelHint
              label="Terima Kasih Setelah (Jam)"
              hint="Otomasi mengirim ucapan terima kasih ke pengunjung beberapa jam setelah kunjungan selesai."
            />
            <NativeSelect
              value={localConfig.thankYouDelayHours}
              onChange={(e) =>
                setLocalConfig((prev) => ({ ...prev, thankYouDelayHours: Number(e.target.value) }))
              }
            >
              {Array.from(
                new Set([0, 1, 2, 3, 6, 12, 24, 48, 72, 168, localConfig.thankYouDelayHours ?? 0])
              )
                .filter((v) => v >= 0 && v <= 168)
                .sort((a, b) => a - b)
                .map((hours) => (
                  <NativeSelectOption key={hours} value={hours}>
                    {hours === 0 ? '0 Jam (tidak aktif)' : `${hours} Jam setelah kunjungan`}
                  </NativeSelectOption>
                ))}
            </NativeSelect>
          </div>
        </div>
        <p className="text-xs leading-snug text-slate-500 sm:text-[13px]">
          Pengingat dan ucapan terima kasih dikirim oleh otomasi harian Google Apps Script.
        </p>
      </CollapsibleCard>

      <CollapsibleCard
        title="Email Pengurus"
        description="Alamat email tujuan notifikasi admin dan uji coba template."
        hint="Alamat email pengurus yang menerima notifikasi dan digunakan untuk uji coba."
      >
        <div>
          <LabelHint
            label="Email Pengurus"
            hint="Alamat tujuan notifikasi admin dan email uji coba template. Pastikan alamat ini aktif."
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
      </CollapsibleCard>
    </div>
  );
};
