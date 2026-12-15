import React from 'react';
import type { SystemConfig } from '@/src/types/booking';
import { Switch } from '@/src/components/ui/switch';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { SectionCard } from '@/src/components/admin/config/shared/SectionCard';
import { SectionGroup } from '@/src/components/admin/config/shared/SectionGroup';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface ApprovalFlowCardProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

export const ApprovalFlowCard: React.FC<ApprovalFlowCardProps> = ({ localConfig, setLocalConfig }) => {
  const tr = useAdminGlossary();
  return (
  <SectionCard
    id="approval-flow"
    title="Alur Persetujuan & Perubahan Jadwal"
    description="Tentukan cara reservasi disetujui dan apakah jadwal dapat diubah."
    hint="Pengaturan alur persetujuan reservasi dan izin ubah jadwal untuk reservasi pending/disetujui."
    defaultOpen
  >
    <div className="space-y-4">
      <SectionGroup label="Mode Persetujuan" helper="Pilih bagaimana reservasi baru diproses setelah dikirim.">
        <LabelHint
          label="Alur Persetujuan Reservasi"
          hint="Manual: setiap reservasi menunggu persetujuan admin. Otomatis: reservasi langsung disetujui jika kuota/slot dan aturan lainnya terpenuhi."
        />
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setLocalConfig((prev) => ({ ...prev, approvalMode: 'manual' }))}
            className={`min-h-[4.5rem] rounded-xl border p-3 text-left transition-colors ${
              localConfig.approvalMode === 'manual'
                ? 'border-brand-primary/40 bg-rose-50/60 text-brand-dark ring-1 ring-brand-primary/20'
                : 'border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span className="flex items-center gap-1.5 text-sm font-semibold">
              <span>{tr('Persetujuan Manual')}</span>
              <InlineInfo label="Persetujuan Manual" hint="Setiap reservasi baru berstatus menunggu dan harus disetujui/ditolak oleh admin." />
            </span>
            <span className="mt-0.5 block text-xs leading-snug text-slate-500">{tr('Admin harus klik Setujui')}</span>
          </button>
          <button
            type="button"
            onClick={() => setLocalConfig((prev) => ({ ...prev, approvalMode: 'auto_confirm' }))}
            className={`min-h-[4.5rem] rounded-xl border p-3 text-left transition-colors ${
              localConfig.approvalMode === 'auto_confirm'
                ? 'border-brand-primary/40 bg-rose-50/60 text-brand-dark ring-1 ring-brand-primary/20'
                : 'border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span className="flex items-center gap-1.5 text-sm font-semibold">
              <span>{tr('Konfirmasi Otomatis')}</span>
              <InlineInfo label="Konfirmasi Otomatis" hint="Reservasi langsung disetujui secara otomatis selama slot/kuota dan aturan lainnya terpenuhi." />
            </span>
            <span className="mt-0.5 block text-xs leading-snug text-slate-500">{tr('Langsung approved jika kuota ada')}</span>
          </button>
        </div>
      </SectionGroup>

      <SectionGroup label="Perubahan Jadwal" helper="Tentukan kapan admin boleh mengubah jadwal reservasi.">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div
            className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-slate-200/80 px-3 py-2.5"
            onClick={(e) => {
              if ((e.target as HTMLElement).closest('button[role="switch"]')) return;
              setLocalConfig((prev) => ({ ...prev, allowPendingScheduleEdit: !prev.allowPendingScheduleEdit }));
            }}
          >
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 text-xs font-medium text-slate-800 sm:text-[length:var(--text-13)]">
                <span>{tr('Izin Ubah Jadwal saat Pending')}</span>
                <InlineInfo label="Izin Ubah Jadwal saat Pending" hint="Jika aktif, admin dapat mengubah tanggal dan jam reservasi berstatus Menunggu. Pendaftar menerima email perubahan jadwal jika jadwal benar-benar berubah." />
              </span>
              <span className="block text-xs leading-snug text-slate-500">{tr('Admin dapat mengubah jadwal booking Menunggu.')}</span>
            </span>
            <Switch
              checked={!!localConfig.allowPendingScheduleEdit}
              onCheckedChange={(checked) => setLocalConfig((prev) => ({ ...prev, allowPendingScheduleEdit: checked }))}
              aria-label={tr('Izinkan edit jadwal reservasi menunggu')}
            />
          </div>

          <div
            className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-slate-200/80 px-3 py-2.5"
            onClick={(e) => {
              if ((e.target as HTMLElement).closest('button[role="switch"]')) return;
              setLocalConfig((prev) => ({ ...prev, allowApprovedScheduleEdit: !prev.allowApprovedScheduleEdit }));
            }}
          >
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 text-xs font-medium text-slate-800 sm:text-[length:var(--text-13)]">
                <span>{tr('Izin Ubah Jadwal saat Disetujui')}</span>
                <InlineInfo label="Izin Ubah Jadwal saat Disetujui" hint="Jika aktif, admin dapat mengubah jadwal reservasi Disetujui. Pendaftar menerima email perubahan jadwal, dan event Google Calendar diperbarui jika sinkron aktif." />
              </span>
              <span className="block text-xs leading-snug text-slate-500">{tr('Admin dapat mengubah jadwal booking Disetujui.')}</span>
            </span>
            <Switch
              checked={!!localConfig.allowApprovedScheduleEdit}
              onCheckedChange={(checked) => setLocalConfig((prev) => ({ ...prev, allowApprovedScheduleEdit: checked }))}
              aria-label={tr('Izinkan edit jadwal reservasi disetujui')}
            />
          </div>
        </div>
      </SectionGroup>
    </div>
  </SectionCard>
  );
};
