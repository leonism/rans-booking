import React from 'react';
import type { SystemConfig } from '@/src/types/booking';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { SectionCard } from '@/src/components/admin/config/shared/SectionCard';
import { Switch } from '@/src/components/ui/switch';

interface PublicSelfServiceCardProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

export const PublicSelfServiceCard: React.FC<PublicSelfServiceCardProps> = ({
  localConfig,
  setLocalConfig
}) => {
  const workflow = localConfig.approvalWorkflow;
  return (
    <SectionCard
      title="Layanan Mandiri Publik"
      description="Izinkan pengunjung mengelola reservasi sendiri dengan ID reservasi dan kode konfirmasi."
      hint="Kontrol layanan mandiri publik: cek, batalkan, atau ubah jadwal reservasi oleh pengunjung."
      defaultOpen={false}
    >
      <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 space-y-3">
        <div className="flex min-w-0 items-start justify-between gap-4">
          <span className="min-w-0">
            <span className="mb-1 flex items-center gap-1.5 text-sm font-medium text-slate-900">
              <span>Aktifkan layanan mandiri publik</span>
              <InlineInfo
                label="Layanan Mandiri Publik"
                hint="Jika aktif, pengunjung dapat mengecek/membatalkan/mengubah jadwal reservasi sendiri menggunakan ID reservasi + kode konfirmasi."
              />
            </span>
            <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[13px]">
              Pengunjung dapat mengelola reservasi sendiri dengan kode konfirmasi.
            </span>
          </span>
          <Switch
            checked={!!workflow?.publicSelfServiceEnabled}
            onCheckedChange={(checked) =>
              setLocalConfig((prev) => ({
                ...prev,
                approvalWorkflow: {
                  ...prev.approvalWorkflow,
                  publicSelfServiceEnabled: checked
                } as SystemConfig['approvalWorkflow']
              }))
            }
            aria-label="Aktifkan layanan mandiri publik"
            className="mt-0.5"
          />
        </div>
        <div className="flex items-center justify-between gap-3 pl-1">
          <span className="text-xs text-slate-700">Izinkan pembatalan publik</span>
          <Switch
            checked={!!workflow?.publicCancelEnabled}
            onCheckedChange={(checked) =>
              setLocalConfig((prev) => ({
                ...prev,
                approvalWorkflow: {
                  ...prev.approvalWorkflow,
                  publicCancelEnabled: checked
                } as SystemConfig['approvalWorkflow']
              }))
            }
            aria-label="Izinkan pembatalan publik"
            disabled={!workflow?.publicSelfServiceEnabled}
          />
        </div>
        <div className="flex items-center justify-between gap-3 pl-1">
          <span className="text-xs text-slate-700">Izinkan ubah jadwal publik</span>
          <Switch
            checked={!!workflow?.publicRescheduleEnabled}
            onCheckedChange={(checked) =>
              setLocalConfig((prev) => ({
                ...prev,
                approvalWorkflow: {
                  ...prev.approvalWorkflow,
                  publicRescheduleEnabled: checked
                } as SystemConfig['approvalWorkflow']
              }))
            }
            aria-label="Izinkan ubah jadwal publik"
            disabled={!workflow?.publicSelfServiceEnabled}
          />
        </div>
      </div>
    </SectionCard>
  );
};
