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
    <div className="pt-4 border-t border-slate-200">
      <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
        Identitas Panti, Kontak & Notifikasi Otomatis
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Nama Yayasan / Panti
            </label>
            <input
              type="text"
              value={localConfig.organizationName}
              onChange={e =>
                setLocalConfig({ ...localConfig, organizationName: e.target.value })
              }
              className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Alamat Lengkap
            </label>
            <textarea
              rows={2}
              value={localConfig.location}
              onChange={e =>
                setLocalConfig({ ...localConfig, location: e.target.value })
              }
              className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                WhatsApp Pengurus
              </label>
              <input
                type="tel"
                value={localConfig.contactPhone}
                onChange={e =>
                  setLocalConfig({ ...localConfig, contactPhone: e.target.value })
                }
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Email Pengurus
              </label>
              <input
                type="email"
                value={localConfig.contactEmail}
                onChange={e =>
                  setLocalConfig({ ...localConfig, contactEmail: e.target.value })
                }
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Pengingat Sebelum Kunjungan (Jam)
              </label>
              <input
                type="number"
                min={0}
                max={168}
                value={localConfig.reminderLeadHours}
                onChange={e =>
                  setLocalConfig({ ...localConfig, reminderLeadHours: Number(e.target.value) })
                }
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Ucapan Terima Kasih Setelah (Jam)
              </label>
              <input
                type="number"
                min={0}
                max={168}
                value={localConfig.thankYouDelayHours}
                onChange={e =>
                  setLocalConfig({ ...localConfig, thankYouDelayHours: Number(e.target.value) })
                }
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
              />
            </div>
          </div>
          <p className="text-[11px] text-slate-500">
            Pengingat dan ucapan terima kasih dikirim oleh otomasi harian Google Apps Script.
          </p>

          <label className="flex items-start gap-2 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
            <input
              type="checkbox"
              checked={localConfig.emailNotificationVisitor}
              onChange={e =>
                setLocalConfig({ ...localConfig, emailNotificationVisitor: e.target.checked })
              }
              className="mt-0.5"
            />
            <span className="text-xs">
              <span className="font-semibold text-slate-800 block">Email ke Pengunjung</span>
              <span className="text-[11px] text-slate-500">
                Registrasi, persetujuan, pengingat, dan ucapan terima kasih.
              </span>
            </span>
          </label>

          <label className="flex items-start gap-2 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
            <input
              type="checkbox"
              checked={localConfig.emailNotificationAdmin}
              onChange={e =>
                setLocalConfig({ ...localConfig, emailNotificationAdmin: e.target.checked })
              }
              className="mt-0.5"
            />
            <span className="text-xs">
              <span className="font-semibold text-slate-800 block">Notifikasi Admin</span>
              <span className="text-[11px] text-slate-500">
                Email ke alamat pengurus setiap ada reservasi baru.
              </span>
            </span>
          </label>
        </div>
      </div>
    </div>
  );
};
