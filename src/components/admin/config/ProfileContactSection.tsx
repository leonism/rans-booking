import React from 'react';
import type { SystemConfig } from '@/src/types/booking';
import { SectionCard } from '@/src/components/admin/config/shared/SectionCard';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { CONFIG_INPUT_CLASS, CONFIG_TEXTAREA_CLASS } from '@/src/components/admin/config/shared/fieldStyles';
import { useI18n } from '@/src/i18n/LanguageContext';

interface ProfileContactSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  defaultOpen?: boolean;
}

export const ProfileContactSection: React.FC<ProfileContactSectionProps> = ({
  localConfig,
  setLocalConfig,
  defaultOpen = false,
}) => {
  const { t } = useI18n();
  return (
    <SectionCard
      id="profile-contact"
      title={String(t('admin.configSections.profileContactTitle'))}
      description={String(t('admin.configSections.profileContactDesc'))}
      hint="Identitas panti/yayasan serta kontak (WhatsApp dan email pengurus) yang digunakan dalam informasi dan notifikasi."
      defaultOpen={defaultOpen}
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
              onChange={(e) => setLocalConfig((prev) => ({ ...prev, organizationName: e.target.value }))}
              className={CONFIG_INPUT_CLASS}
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
              onChange={(e) => setLocalConfig((prev) => ({ ...prev, location: e.target.value }))}
              className={CONFIG_TEXTAREA_CLASS}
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
              onChange={(e) => setLocalConfig((prev) => ({ ...prev, contactPhone: e.target.value }))}
              className={CONFIG_INPUT_CLASS}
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
              onChange={(e) => setLocalConfig((prev) => ({ ...prev, contactEmail: e.target.value }))}
              className={CONFIG_INPUT_CLASS}
            />
          </div>
        </div>
      </div>
    </SectionCard>
  );
};
