import React from 'react';
import { Info } from 'lucide-react';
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
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div
          className="flex min-w-0 cursor-pointer items-start justify-between gap-4 rounded-xl bg-slate-50/80 p-3 ring-1 ring-slate-200/70 transition-colors hover:bg-slate-50"
          onClick={e => {
            if ((e.target as HTMLElement).closest('button[role="switch"]')) return;
            setLocalConfig({
              ...localConfig,
              emailNotificationVisitor: !localConfig.emailNotificationVisitor
            });
          }}
        >
          <span className="min-w-0">
            <span className="block text-sm font-medium text-slate-900">Email ke Pengunjung</span>
            <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[13px]">
              Registrasi, persetujuan, pengingat, dan ucapan terima kasih.
            </span>
          </span>
          <Switch
            checked={localConfig.emailNotificationVisitor}
            onCheckedChange={checked =>
              setLocalConfig({ ...localConfig, emailNotificationVisitor: checked })
            }
            aria-label="Aktifkan email ke pengunjung"
            className="mt-0.5"
          />
        </div>

        <div
          className="flex min-w-0 cursor-pointer items-start justify-between gap-4 rounded-xl bg-slate-50/80 p-3 ring-1 ring-slate-200/70 transition-colors hover:bg-slate-50"
          onClick={e => {
            if ((e.target as HTMLElement).closest('button[role="switch"]')) return;
            setLocalConfig({
              ...localConfig,
              emailNotificationAdmin: !localConfig.emailNotificationAdmin
            });
          }}
        >
          <span className="min-w-0">
            <span className="block text-sm font-medium text-slate-900">Notifikasi Admin</span>
            <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[13px]">
              Email ke alamat pengurus setiap ada reservasi baru.
            </span>
          </span>
          <Switch
            checked={localConfig.emailNotificationAdmin}
            onCheckedChange={checked =>
              setLocalConfig({ ...localConfig, emailNotificationAdmin: checked })
            }
            aria-label="Aktifkan notifikasi admin"
            className="mt-0.5"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <LabelHint
            label="Pengingat Sebelum (Jam)"
            hint="Otomasi mengirim email pengingat ke pengunjung beberapa jam sebelum waktu kunjungan."
          />
          <NativeSelect
            value={localConfig.reminderLeadHours}
            onChange={e =>
              setLocalConfig({ ...localConfig, reminderLeadHours: Number(e.target.value) })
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
            onChange={e =>
              setLocalConfig({ ...localConfig, thankYouDelayHours: Number(e.target.value) })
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

      <div>
        <LabelHint
          label="Email Pengurus"
          hint="Alamat tujuan notifikasi admin dan email uji coba template. Pastikan alamat ini aktif."
        />
        <input
          type="email"
          value={localConfig.contactEmail}
          onChange={e =>
            setLocalConfig({ ...localConfig, contactEmail: e.target.value })
          }
          className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
        />
      </div>

      <p className="text-xs leading-snug text-slate-500 sm:text-[13px]">
        Pengingat dan ucapan terima kasih dikirim oleh otomasi harian Google Apps Script.
      </p>
    </div>
  );
};
