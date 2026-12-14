import React from 'react';
import type { ApprovalWorkflowPolicy, SystemConfig } from '@/src/types/booking';
import { normalizeApprovalWorkflow } from '@/src/data/approvalWorkflow';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { SectionCard } from '@/src/components/admin/config/shared/SectionCard';
import { Switch } from '@/src/components/ui/switch';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface StatusTransitionRulesCardProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

export const StatusTransitionRulesCard: React.FC<StatusTransitionRulesCardProps> = ({
  localConfig,
  setLocalConfig
}) => {
  const tr = useAdminGlossary();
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
      id="status-transition-rules"
      title="Aturan Transisi Status"
      description="Aturan alasan wajib dan batas pembatalan saat status reservasi berubah."
      hint="Kebijakan status: alasan wajib saat tolak/batalkan, dan apakah reservasi yang sudah disetujui boleh dibatalkan."
      defaultOpen
    >
      <div className="space-y-4">
        <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
          <div className="mb-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{tr('Kebijakan Status')}</p>
            <p className="mt-0.5 text-xs text-slate-500">{tr('Terapkan aturan audit dan batasan saat admin mengubah status reservasi.')}</p>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div
              className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/40 px-3 py-2.5"
              onClick={(e) => {
                if ((e.target as HTMLElement).closest('button[role="switch"]')) return;
                updateWorkflow({ requireDeclineReason: !workflow.requireDeclineReason });
              }}
            >
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 text-xs font-medium text-slate-800 sm:text-[length:var(--text-13)]">
                  <span>{tr('Wajib Alasan saat Menolak')}</span>
                  <InlineInfo label="Wajib Alasan saat Menolak" hint="Jika aktif, admin harus mengisi catatan/alasan sebelum menolak reservasi. Alasan membantu audit dan dapat disertakan dalam email penolakan." />
                </span>
                <span className="block text-xs leading-snug text-slate-500">{tr('Admin harus mengisi alasan saat menolak.')}</span>
              </span>
              <Switch
                checked={workflow.requireDeclineReason}
                onCheckedChange={(checked) => updateWorkflow({ requireDeclineReason: checked })}
                aria-label={tr('Wajib alasan saat menolak')}
              />
            </div>

            <div
              className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/40 px-3 py-2.5"
              onClick={(e) => {
                if ((e.target as HTMLElement).closest('button[role="switch"]')) return;
                updateWorkflow({ requireCancelReason: !workflow.requireCancelReason });
              }}
            >
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 text-xs font-medium text-slate-800 sm:text-[length:var(--text-13)]">
                  <span>{tr('Wajib Alasan saat Membatalkan')}</span>
                  <InlineInfo label="Wajib Alasan saat Membatalkan" hint="Jika aktif, admin harus mengisi catatan/alasan saat membatalkan reservasi. Berguna untuk jejak operasional dan evaluasi pembatalan." />
                </span>
                <span className="block text-xs leading-snug text-slate-500">{tr('Admin harus mengisi alasan saat membatalkan.')}</span>
              </span>
              <Switch
                checked={workflow.requireCancelReason}
                onCheckedChange={(checked) => updateWorkflow({ requireCancelReason: checked })}
                aria-label={tr('Wajib alasan saat membatalkan')}
              />
            </div>

            <div
              className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/40 px-3 py-2.5 sm:col-span-2"
              onClick={(e) => {
                if ((e.target as HTMLElement).closest('button[role="switch"]')) return;
                updateWorkflow({ allowCancelApproved: !workflow.allowCancelApproved });
              }}
            >
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 text-xs font-medium text-slate-800 sm:text-[length:var(--text-13)]">
                  <span>{tr('Izinkan Batalkan Reservasi Disetujui')}</span>
                  <InlineInfo label="Izinkan Batalkan Reservasi Disetujui" hint="Jika dinonaktifkan, reservasi berstatus Disetujui tidak dapat dibatalkan dari dasbor. Gunakan untuk mencegah pembatalan tidak sengaja pada jadwal yang sudah dikonfirmasi." />
                </span>
                <span className="block text-xs leading-snug text-slate-500">{tr('Jika dinonaktifkan, reservasi Disetujui tidak dapat dibatalkan dari dasbor.')}</span>
              </span>
              <Switch
                checked={workflow.allowCancelApproved}
                onCheckedChange={(checked) => updateWorkflow({ allowCancelApproved: checked })}
                aria-label={tr('Izinkan batalkan reservasi disetujui')}
              />
            </div>
          </div>
        </div>
      </div>
    </SectionCard>
  );
};
