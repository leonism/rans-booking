import React from 'react';
import type { SystemConfig } from '@/src/types/booking';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { SectionCard } from '@/src/components/admin/config/shared/SectionCard';
import { Switch } from '@/src/components/ui/switch';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface PublicSelfServiceCardProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

export const PublicSelfServiceCard: React.FC<PublicSelfServiceCardProps> = ({
  localConfig,
  setLocalConfig
}) => {
  const tr = useAdminGlossary();
  const workflow = localConfig.approvalWorkflow;
  return (
    <SectionCard
      id="public-self-service"
      title="Layanan Mandiri Publik"
      description="Izinkan pengunjung mengelola reservasi sendiri dengan ID reservasi dan kode konfirmasi."
      hint="Kontrol layanan mandiri publik: cek, batalkan, atau ubah jadwal reservasi oleh pengunjung."
      defaultOpen={false}
    >
      <div className="space-y-4">
        <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
          <div className="flex items-center justify-between gap-4">
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
                <span>{tr('Aktifkan layanan mandiri publik')}</span>
                <InlineInfo
                  label="Layanan Mandiri Publik"
                  hint="Jika aktif, pengunjung dapat mengecek/membatalkan/mengubah jadwal reservasi sendiri menggunakan ID reservasi + kode konfirmasi."
                />
              </span>
              <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">{tr('Pengunjung dapat mengelola reservasi sendiri dengan kode konfirmasi.')}</span>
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
              aria-label={tr('Aktifkan layanan mandiri publik')}
            />
          </div>
        </div>

        <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
          <div className="mb-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Izin Aksi Publik</p>
            <p className="mt-0.5 text-xs text-slate-500">{tr('Tentukan aksi apa saja yang boleh dilakukan pengunjung saat self-service aktif.')}</p>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/40 px-3 py-2.5">
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 text-xs font-medium text-slate-800 sm:text-[length:var(--text-13)]">
                  <span>{tr('Izinkan pembatalan publik')}</span>
                  <InlineInfo label="Izinkan pembatalan publik" hint="Jika aktif, pengunjung dapat membatalkan reservasi sendiri selama kebijakan status mengizinkan. Berlaku hanya saat layanan mandiri publik aktif." />
                </span>
                <span className="block text-xs leading-snug text-slate-500">{tr('Pengunjung dapat membatalkan reservasi sendiri.')}</span>
              </span>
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
                aria-label={tr('Izinkan pembatalan publik')}
                disabled={!workflow?.publicSelfServiceEnabled}
              />
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/40 px-3 py-2.5">
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 text-xs font-medium text-slate-800 sm:text-[length:var(--text-13)]">
                  <span>{tr('Izinkan ubah jadwal publik')}</span>
                  <InlineInfo label="Izinkan ubah jadwal publik" hint="Jika aktif, pengunjung dapat mengubah jadwal sendiri ke slot yang tersedia. Validasi kapasitas, lead time, dan aturan publik tetap berlaku." />
                </span>
                <span className="block text-xs leading-snug text-slate-500">{tr('Pengunjung dapat memindahkan jadwal ke slot tersedia.')}</span>
              </span>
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
                aria-label={tr('Izinkan ubah jadwal publik')}
                disabled={!workflow?.publicSelfServiceEnabled}
              />
            </div>
          </div>
        </div>
      </div>
    </SectionCard>
  );
};
