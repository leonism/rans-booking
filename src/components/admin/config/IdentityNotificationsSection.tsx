import React from 'react';
import type { SystemConfig } from '../../../types/booking';

interface IdentityNotificationsSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

export const IdentityNotificationsSection: React.FC<IdentityNotificationsSectionProps> = ({
  localConfig,
  setLocalConfig
}) => {
  return (
    <div className="space-y-4 sm:space-y-5">
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.05em] text-slate-500 sm:text-xs">
        Identitas Panti, Kontak & Notifikasi
      </h3>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 sm:text-[13px]">Nama Yayasan / Panti</label>
            <input
              type="text"
              value={localConfig.organizationName}
              onChange={e =>
                setLocalConfig({ ...localConfig, organizationName: e.target.value })
              }
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 sm:text-[13px]">Alamat Lengkap</label>
            <textarea
              rows={3}
              value={localConfig.location}
              onChange={e =>
                setLocalConfig({ ...localConfig, location: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 sm:text-[13px]">WhatsApp Pengurus</label>
              <input
                type="tel"
                value={localConfig.contactPhone}
                onChange={e =>
                  setLocalConfig({ ...localConfig, contactPhone: e.target.value })
                }
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
              />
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
          </div>
        </div>

        <div className="space-y-4">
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
          <p className="text-xs leading-snug text-slate-500 sm:text-[13px]">
            Pengingat dan ucapan terima kasih dikirim oleh otomasi harian Google Apps Script.
          </p>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-slate-50/80 p-3 ring-1 ring-slate-200/70">
            <input
              type="checkbox"
              checked={localConfig.emailNotificationVisitor}
              onChange={e =>
                setLocalConfig({ ...localConfig, emailNotificationVisitor: e.target.checked })
              }
              className="mt-1 h-4 w-4 rounded border-slate-300 text-brand-primary focus:ring-brand-primary/30"
            />
            <span>
              <span className="block text-sm font-medium text-slate-900">Email ke Pengunjung</span>
              <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[13px]">
                Registrasi, persetujuan, pengingat, dan ucapan terima kasih.
              </span>
            </span>
          </label>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-slate-50/80 p-3 ring-1 ring-slate-200/70">
            <input
              type="checkbox"
              checked={localConfig.emailNotificationAdmin}
              onChange={e =>
                setLocalConfig({ ...localConfig, emailNotificationAdmin: e.target.checked })
              }
              className="mt-1 h-4 w-4 rounded border-slate-300 text-brand-primary focus:ring-brand-primary/30"
            />
            <span>
              <span className="block text-sm font-medium text-slate-900">Notifikasi Admin</span>
              <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[13px]">
                Email ke alamat pengurus setiap ada reservasi baru.
              </span>
            </span>
          </label>
        </div>
      </div>
    </div>
  );
};
