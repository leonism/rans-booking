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
        Identitas Panti & Kontak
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
              rows={4}
              value={localConfig.location}
              onChange={e =>
                setLocalConfig({ ...localConfig, location: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
            />
          </div>
        </div>

        <div className="space-y-4">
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
        </div>
      </div>
    </div>
  );
};
