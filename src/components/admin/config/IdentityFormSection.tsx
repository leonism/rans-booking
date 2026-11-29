import React from 'react';
import type { SystemConfig } from '@/src/types/booking';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { SectionCard } from '@/src/components/admin/config/shared/SectionCard';
import { VisitPurposesSection } from '@/src/components/admin/config/VisitPurposesSection';
import { VisitorFormPolicySection } from '@/src/components/admin/config/VisitorFormPolicySection';

interface IdentityFormSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

export const IdentityFormSection: React.FC<IdentityFormSectionProps> = ({
  localConfig,
  setLocalConfig
}) => {
  return (
    <div className="space-y-4 sm:space-y-5">
      <SectionCard
        id="profile-contact"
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
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[length:var(--text-13)]"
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
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[length:var(--text-13)]"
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
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[length:var(--text-13)]"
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
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[length:var(--text-13)]"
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
