import React from 'react';
import type { SystemConfig } from '@/src/types/booking';
import { Switch } from '@/src/components/ui/switch';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { SectionCard } from '@/src/components/admin/config/shared/SectionCard';

interface ApprovalFlowCardProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

export const ApprovalFlowCard: React.FC<ApprovalFlowCardProps> = ({ localConfig, setLocalConfig }) => (
  <SectionCard
    title="Alur Persetujuan & Perubahan Jadwal"
    description="Tentukan cara reservasi disetujui dan apakah jadwal pending dapat diubah."
    hint="Pengaturan alur persetujuan reservasi dan izin ubah jadwal reservasi yang masih menunggu."
    defaultOpen
  >
    <div>
      <LabelHint
        label="Alur Persetujuan Reservasi"
        hint="Manual: setiap reservasi menunggu persetujuan admin. Otomatis: reservasi langsung disetujui jika kuota masih tersedia."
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
            <span>Persetujuan Manual</span>
            <InlineInfo label="Persetujuan Manual" hint="Setiap reservasi baru berstatus menunggu dan harus disetujui/ditolak oleh admin." />
          </span>
          <span className="mt-0.5 block text-xs leading-snug text-slate-500">Admin harus klik Setujui</span>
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
            <span>Konfirmasi Otomatis</span>
            <InlineInfo label="Konfirmasi Otomatis" hint="Reservasi langsung disetujui secara otomatis selama slot/kuota dan aturan lainnya terpenuhi." />
          </span>
          <span className="mt-0.5 block text-xs leading-snug text-slate-500">Langsung approved jika kuota ada</span>
        </button>
      </div>
    </div>

    <div
      className="flex min-w-0 cursor-pointer items-start justify-between gap-4 rounded-xl bg-white p-3 ring-1 ring-slate-200/70 transition-colors hover:bg-slate-50"
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('button[role="switch"]')) return;
        setLocalConfig((prev) => ({
          ...prev,
          allowPendingScheduleEdit: !prev.allowPendingScheduleEdit
        }));
      }}
    >
      <span className="min-w-0">
        <span className="mb-1 flex items-center gap-1.5 text-sm font-medium text-slate-900">
          <span>Izin Ubah Jadwal saat Pending</span>
          <InlineInfo
            label="Izin Ubah Jadwal saat Pending"
            hint="Jika aktif, admin dapat mengubah tanggal dan jam reservasi yang masih berstatus Menunggu sebelum disetujui. Pendaftar akan menerima email pemberitahuan perubahan jadwal."
          />
        </span>
        <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[13px]">
          Izinkan admin mengubah tanggal &amp; waktu booking berstatus Menunggu (sebelum disetujui).
        </span>
      </span>
      <Switch
        checked={!!localConfig.allowPendingScheduleEdit}
        onCheckedChange={(checked) =>
          setLocalConfig((prev) => ({ ...prev, allowPendingScheduleEdit: checked }))
        }
        aria-label="Izinkan edit jadwal reservasi menunggu"
        className="mt-0.5"
      />
    </div>

    <div
      className="flex min-w-0 cursor-pointer items-start justify-between gap-4 rounded-xl bg-white p-3 ring-1 ring-slate-200/70 transition-colors hover:bg-slate-50"
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('button[role="switch"]')) return;
        setLocalConfig((prev) => ({
          ...prev,
          allowApprovedScheduleEdit: !prev.allowApprovedScheduleEdit
        }));
      }}
    >
      <span className="min-w-0">
        <span className="mb-1 flex items-center gap-1.5 text-sm font-medium text-slate-900">
          <span>Izin Ubah Jadwal saat Disetujui</span>
          <InlineInfo
            label="Izin Ubah Jadwal saat Disetujui"
            hint="Jika aktif, admin dapat mengubah tanggal dan jam reservasi yang sudah Disetujui. Pendaftar akan menerima email perubahan jadwal, dan event Google Calendar akan diperbarui otomatis jika sinkronisasi aktif."
          />
        </span>
        <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[13px]">
          Izinkan admin mengubah jadwal booking berstatus Disetujui; kalender tersinkron akan diperbarui.
        </span>
      </span>
      <Switch
        checked={!!localConfig.allowApprovedScheduleEdit}
        onCheckedChange={(checked) =>
          setLocalConfig((prev) => ({ ...prev, allowApprovedScheduleEdit: checked }))
        }
        aria-label="Izinkan edit jadwal reservasi disetujui"
        className="mt-0.5"
      />
    </div>

    <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 space-y-3">
      <div className="flex min-w-0 items-start justify-between gap-4">
        <span className="min-w-0">
          <span className="mb-1 flex items-center gap-1.5 text-sm font-medium text-slate-900">
            <span>Layanan Mandiri Publik</span>
            <InlineInfo
              label="Layanan Mandiri Publik"
              hint="Jika aktif, pengunjung dapat mengecek/membatalkan/mengubah jadwal reservasi sendiri menggunakan ID reservasi + kode konfirmasi."
            />
          </span>
          <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[13px]">
            Izinkan pengunjung mengelola reservasi sendiri dengan kode konfirmasi.
          </span>
        </span>
        <Switch
          checked={!!localConfig.approvalWorkflow?.publicSelfServiceEnabled}
          onCheckedChange={(checked) =>
            setLocalConfig((prev) => ({
              ...prev,
              approvalWorkflow: { ...prev.approvalWorkflow, publicSelfServiceEnabled: checked } as SystemConfig['approvalWorkflow']
            }))
          }
          aria-label="Aktifkan layanan mandiri publik"
          className="mt-0.5"
        />
      </div>
      <div className="flex items-center justify-between gap-3 pl-1">
        <span className="text-xs text-slate-700">Izinkan pembatalan publik</span>
        <Switch
          checked={!!localConfig.approvalWorkflow?.publicCancelEnabled}
          onCheckedChange={(checked) =>
            setLocalConfig((prev) => ({
              ...prev,
              approvalWorkflow: { ...prev.approvalWorkflow, publicCancelEnabled: checked } as SystemConfig['approvalWorkflow']
            }))
          }
          aria-label="Izinkan pembatalan publik"
          disabled={!localConfig.approvalWorkflow?.publicSelfServiceEnabled}
        />
      </div>
      <div className="flex items-center justify-between gap-3 pl-1">
        <span className="text-xs text-slate-700">Izinkan ubah jadwal publik</span>
        <Switch
          checked={!!localConfig.approvalWorkflow?.publicRescheduleEnabled}
          onCheckedChange={(checked) =>
            setLocalConfig((prev) => ({
              ...prev,
              approvalWorkflow: { ...prev.approvalWorkflow, publicRescheduleEnabled: checked } as SystemConfig['approvalWorkflow']
            }))
          }
          aria-label="Izinkan ubah jadwal publik"
          disabled={!localConfig.approvalWorkflow?.publicSelfServiceEnabled}
        />
      </div>
    </div>
  </SectionCard>
);
