import React from 'react';
import type { ApprovalWorkflowPolicy, SystemConfig } from '@/src/types/booking';
import { normalizeApprovalWorkflow } from '@/src/data/approvalWorkflow';
import { normalizeOperatingDays } from '@/src/data/operatingDays';
import { normalizeVisitPurposes } from '@/src/data/visitPurposes';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { SectionCard } from '@/src/components/admin/config/shared/SectionCard';
import { Switch } from '@/src/components/ui/switch';

interface AutoApproveConditionsCardProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

const DAY_LABELS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export const AutoApproveConditionsCard: React.FC<AutoApproveConditionsCardProps> = ({
  localConfig,
  setLocalConfig
}) => {
  const workflow = normalizeApprovalWorkflow(localConfig.approvalWorkflow);
  const purposes = normalizeVisitPurposes(localConfig.visitPurposes);
  const operatingDays = normalizeOperatingDays(localConfig.operatingDays);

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

  const cond = workflow.autoApproveConditions;
  const togglePurpose = (purposeId: string) => {
    const set = new Set(cond.allowedPurposeIds || []);
    if (set.has(purposeId)) set.delete(purposeId);
    else set.add(purposeId);
    updateWorkflow({ autoApproveConditions: { ...cond, allowedPurposeIds: Array.from(set) } });
  };
  const toggleDay = (day: number) => {
    const set = new Set(cond.allowedDays || []);
    if (set.has(day)) set.delete(day);
    else set.add(day);
    updateWorkflow({ autoApproveConditions: { ...cond, allowedDays: Array.from(set).sort((a, b) => a - b) } });
  };

  return (
    <SectionCard
      id="auto-approve-conditions"
      title="Auto-approve Kondisional"
      description="Setujui otomatis reservasi yang memenuhi semua syarat terpilih, meski mode persetujuan dasar manual."
      hint="Aturan otomatisasi persetujuan berdasarkan jumlah pengunjung, tujuan, dan hari kunjungan. Validasi kuota/slot tetap berlaku."
      defaultOpen={false}
    >
      <div className="space-y-4">
        <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
          <div className="flex items-center justify-between gap-4">
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
                <span>Aktifkan auto-approve kondisional</span>
                <InlineInfo
                  label="Auto-approve Kondisional"
                  hint="Jika aktif, reservasi yang memenuhi semua syarat yang dipilih akan langsung disetujui saat dibuat (termasuk saat mode dasar manual), selama validasi kapasitas/slot terpenuhi."
                />
              </span>
              <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">
                Reservasi yang memenuhi syarat akan langsung disetujui.
              </span>
            </span>
            <Switch
              checked={cond.enabled}
              onCheckedChange={(checked) => updateWorkflow({ autoApproveConditions: { ...cond, enabled: checked } })}
              aria-label="Aktifkan auto-approve kondisional"
            />
          </div>
        </div>

        <div className={`rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4 ${cond.enabled ? '' : 'opacity-60'}`}>
          <div className="mb-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Syarat Auto-approve</p>
            <p className="mt-0.5 text-xs text-slate-500">Semua syarat yang dipilih harus terpenuhi. Kosong/tidak dibatasi berarti syarat tersebut tidak membatasi.</p>
          </div>

          <div className="space-y-4">
            <div className="max-w-xs">
              <LabelHint
                label="Batas Maks. Jumlah Pengunjung (opsional)"
                hint="Jika diisi, hanya reservasi dengan jumlah pengunjung <= nilai ini yang dapat auto-approve. Kosongkan untuk tidak membatasi jumlah."
              />
              <input
                type="number"
                min={1}
                max={1000}
                value={cond.maxVisitorCount ?? ''}
                onChange={(e) => {
                  const v = e.target.value;
                  updateWorkflow({
                    autoApproveConditions: {
                      ...cond,
                      maxVisitorCount: v === '' ? undefined : Math.max(1, Math.floor(Number(v) || 1))
                    }
                  });
                }}
                disabled={!cond.enabled}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[length:var(--text-13)] disabled:bg-slate-50"
                placeholder="Tidak dibatasi"
              />
            </div>

            <div>
              <LabelHint
                label="Batasi Tujuan Kunjungan (opsional)"
                hint="Pilih tujuan yang boleh auto-approve. Jika tidak ada yang dipilih, semua tujuan diperbolehkan (sesuai syarat lain)."
              />
              <div className="flex flex-wrap gap-2">
                {purposes.map((p) => {
                  const active = (cond.allowedPurposeIds || []).includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={!cond.enabled}
                      onClick={() => togglePurpose(p.id)}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? 'border-brand-primary/40 bg-rose-50 text-brand-dark ring-1 ring-brand-primary/20'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      } disabled:cursor-not-allowed`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-1.5 text-[length:var(--text-11)] leading-snug text-slate-500">
                {(cond.allowedPurposeIds || []).length === 0
                  ? 'Semua tujuan diperbolehkan (jika syarat lain terpenuhi).'
                  : `${(cond.allowedPurposeIds || []).length} tujuan dipilih.`}
              </p>
            </div>

            <div>
              <LabelHint
                label="Batasi Hari Kunjungan (opsional)"
                hint="Pilih hari kunjungan yang boleh auto-approve. Jika tidak ada yang dipilih, semua hari diperbolehkan (sesuai syarat lain)."
              />
              <div className="flex flex-wrap gap-2">
                {[0, 1, 2, 3, 4, 5, 6].map((day) => {
                  const active = (cond.allowedDays || []).includes(day);
                  const isOperatingDay = operatingDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      disabled={!cond.enabled}
                      onClick={() => toggleDay(day)}
                      className={`min-w-[2.5rem] rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? 'border-brand-primary/40 bg-rose-50 text-brand-dark ring-1 ring-brand-primary/20'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      } ${!isOperatingDay ? 'opacity-70' : ''} disabled:cursor-not-allowed`}
                      title={!isOperatingDay ? 'Bukan hari operasional (tetap bisa dipilih sebagai syarat)' : undefined}
                    >
                      {DAY_LABELS[day]}
                    </button>
                  );
                })}
              </div>
              <p className="mt-1.5 text-[length:var(--text-11)] leading-snug text-slate-500">
                {(cond.allowedDays || []).length === 0
                  ? 'Semua hari diperbolehkan (jika syarat lain terpenuhi).'
                  : `${(cond.allowedDays || []).length} hari dipilih.`}
              </p>
            </div>
          </div>
        </div>
      </div>
    </SectionCard>
  );
};
