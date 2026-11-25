import React from 'react';
import type { ApprovalWorkflowPolicy, SystemConfig } from '@/src/types/booking';
import { normalizeApprovalWorkflow } from '@/src/data/approvalWorkflow';
import { SectionCard } from '@/src/components/admin/config/shared/SectionCard';
import { Switch } from '@/src/components/ui/switch';

interface StatusTransitionRulesCardProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

export const StatusTransitionRulesCard: React.FC<StatusTransitionRulesCardProps> = ({
  localConfig,
  setLocalConfig
}) => {
  const workflow = normalizeApprovalWorkflow(localConfig.approvalWorkflow);

  const updateWorkflow = (patch: Partial<ApprovalWorkflowPolicy>) => {
    setLocalConfig((prev) => {
      const current = normalizeApprovalWorkflow(prev.approvalWorkflow);
      return {
        ...prev,
        approvalWorkflow: {
          ...current,
          ...patch,
          autoApproveConditions: {
            ...current.autoApproveConditions,
            ...(patch.autoApproveConditions || {})
          }
        }
      };
    });
  };

  return (
    <SectionCard
      title="Aturan Transisi Status"
      description="Aturan alasan wajib dan batas pembatalan saat status reservasi berubah."
      hint="Kebijakan status: alasan wajib saat tolak/batalkan, dan apakah reservasi yang sudah disetujui boleh dibatalkan."
      defaultOpen={false}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div
          className="flex min-w-0 cursor-pointer items-start justify-between gap-4 rounded-xl bg-white p-3 ring-1 ring-slate-200/70 transition-colors hover:bg-slate-50"
          onClick={(e) => {
            if ((e.target as HTMLElement).closest('button[role="switch"]')) return;
            updateWorkflow({ requireDeclineReason: !workflow.requireDeclineReason });
          }}
        >
          <span className="min-w-0">
            <span className="block text-sm font-medium text-slate-900">Wajib Alasan saat Menolak</span>
            <span className="mt-0.5 block text-xs leading-snug text-slate-500">Admin harus mengisi catatan/alasan saat menolak reservasi.</span>
          </span>
          <Switch
            checked={workflow.requireDeclineReason}
            onCheckedChange={(checked) => updateWorkflow({ requireDeclineReason: checked })}
            aria-label="Wajib alasan saat menolak"
            className="mt-0.5"
          />
        </div>

        <div
          className="flex min-w-0 cursor-pointer items-start justify-between gap-4 rounded-xl bg-white p-3 ring-1 ring-slate-200/70 transition-colors hover:bg-slate-50"
          onClick={(e) => {
            if ((e.target as HTMLElement).closest('button[role="switch"]')) return;
            updateWorkflow({ requireCancelReason: !workflow.requireCancelReason });
          }}
        >
          <span className="min-w-0">
            <span className="block text-sm font-medium text-slate-900">Wajib Alasan saat Membatalkan</span>
            <span className="mt-0.5 block text-xs leading-snug text-slate-500">Admin harus mengisi catatan/alasan saat membatalkan reservasi.</span>
          </span>
          <Switch
            checked={workflow.requireCancelReason}
            onCheckedChange={(checked) => updateWorkflow({ requireCancelReason: checked })}
            aria-label="Wajib alasan saat membatalkan"
            className="mt-0.5"
          />
        </div>

        <div
          className="flex min-w-0 cursor-pointer items-start justify-between gap-4 rounded-xl bg-white p-3 ring-1 ring-slate-200/70 transition-colors hover:bg-slate-50 sm:col-span-2"
          onClick={(e) => {
            if ((e.target as HTMLElement).closest('button[role="switch"]')) return;
            updateWorkflow({ allowCancelApproved: !workflow.allowCancelApproved });
          }}
        >
          <span className="min-w-0">
            <span className="block text-sm font-medium text-slate-900">Izinkan Batalkan Reservasi Disetujui</span>
            <span className="mt-0.5 block text-xs leading-snug text-slate-500">Jika dinonaktifkan, reservasi berstatus Disetujui tidak dapat dibatalkan dari dasbor (admin tetap dapat menolak/menyelesaikan sesuai alur lain).</span>
          </span>
          <Switch
            checked={workflow.allowCancelApproved}
            onCheckedChange={(checked) => updateWorkflow({ allowCancelApproved: checked })}
            aria-label="Izinkan batalkan reservasi disetujui"
            className="mt-0.5"
          />
        </div>
      </div>
    </SectionCard>
  );
};
