import React from 'react';
import type { SystemConfig } from '../../../types/booking';
import { Switch } from '../../ui/switch';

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
      <div className="space-y-2">
        <div
          className="flex cursor-pointer items-start justify-between gap-4 rounded-xl bg-slate-50/80 p-3 ring-1 ring-slate-200/70 transition-colors hover:bg-slate-50"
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
          className="flex cursor-pointer items-start justify-between gap-4 rounded-xl bg-slate-50/80 p-3 ring-1 ring-slate-200/70 transition-colors hover:bg-slate-50"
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
          <label className="mb-1.5 block text-xs font-medium text-slate-700 sm:text-[13px]">Pengingat Sebelum (Jam)</label>
          <input
            type="number"
            min={0}
            max={168}
            value={localConfig.reminderLeadHours}
            onChange={e =>
              setLocalConfig({ ...localConfig, reminderLeadHours: Number(e.target.value) })
            }
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700 sm:text-[13px]">Terima Kasih Setelah (Jam)</label>
          <input
            type="number"
            min={0}
            max={168}
            value={localConfig.thankYouDelayHours}
            onChange={e =>
              setLocalConfig({ ...localConfig, thankYouDelayHours: Number(e.target.value) })
            }
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-slate-700 sm:text-[13px]">Email Pengurus</label>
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
