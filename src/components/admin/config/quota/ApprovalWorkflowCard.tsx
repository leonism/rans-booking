import React from 'react';
import type { ApprovalWorkflowPolicy, SystemConfig } from '@/src/types/booking';
import { normalizeApprovalWorkflow } from '@/src/data/approvalWorkflow';
import { normalizeVisitPurposes } from '@/src/data/visitPurposes';
import { normalizeOperatingDays } from '@/src/data/operatingDays';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { Switch } from '@/src/components/ui/switch';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { SectionCard } from '@/src/components/admin/config/shared/SectionCard';

interface ApprovalWorkflowCardProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

const DAY_LABELS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export const ApprovalWorkflowCard: React.FC<ApprovalWorkflowCardProps> = ({ localConfig, setLocalConfig }) => {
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
    if (set.has(purposeId)) set.delete(purposeId); else set.add(purposeId);
    updateWorkflow({ autoApproveConditions: { ...cond, allowedPurposeIds: Array.from(set) } });
  };
  const toggleDay = (day: number) => {
    const set = new Set(cond.allowedDays || []);
    if (set.has(day)) set.delete(day); else set.add(day);
    updateWorkflow({ autoApproveConditions: { ...cond, allowedDays: Array.from(set).sort((a, b) => a - b) } });
  };

  return (
    <SectionCard
      title="Kebijakan Persetujuan & Status"
      description="Aturan otomatisasi persetujuan, batas transisi status, dan pengingat SLA reservasi menunggu."
      hint="Pengaturan lanjutan alur persetujuan/status (per-tujuan, syarat auto-approve, alasan wajib, dan SLA pending)."
      defaultOpen={false}
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-slate-200 bg-white p-3 sm:p-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <span className="min-w-0">
              <span className="mb-1 flex items-center gap-1.5 text-sm font-medium text-slate-900">
                <span>Auto-approve Kondisional</span>
                <InlineInfo
                  label="Auto-approve Kondisional"
                  hint="Jika aktif, reservasi yang memenuhi semua syarat yang dipilih akan langsung disetujui saat dibuat (termasuk saat mode dasar manual), selama validasi kapasitas/slot terpenuhi."
                />
              </span>
              <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[13px]">
                Setujui otomatis reservasi yang memenuhi syarat tertentu.
              </span>
            </span>
            <Switch
              checked={cond.enabled}
              onCheckedChange={(checked) => updateWorkflow({ autoApproveConditions: { ...cond, enabled: checked } })}
              aria-label="Aktifkan auto-approve kondisional"
              className="mt-0.5"
            />
          </div>

          <div className={cond.enabled ? 'space-y-3' : 'space-y-3 opacity-60'}>
            <div>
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
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px] disabled:bg-slate-50"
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
              <p className="mt-1 text-[11px] leading-snug text-slate-500">
                {(cond.allowedPurposeIds || []).length === 0 ? 'Semua tujuan diperbolehkan (jika syarat lain terpenuhi).' : `${(cond.allowedPurposeIds || []).length} tujuan dipilih.`}
              </p>
            </div>

            <div>
              <LabelHint
                label="Batasi Hari Kunjungan (opsional)"
                hint="Pilih hari kunjungan yang boleh auto-approve. Jika tidak ada yang dipilih, semua hari diperbolehkan (sesuai syarat lain)."
              />
              <div className="flex flex-wrap gap-2">
                {[0,1,2,3,4,5,6].map((day) => {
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
              <p className="mt-1 text-[11px] leading-snug text-slate-500">
                {(cond.allowedDays || []).length === 0 ? 'Semua hari diperbolehkan (jika syarat lain terpenuhi).' : `${(cond.allowedDays || []).length} hari dipilih.`}
              </p>
            </div>
          </div>
        </div>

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
            <Switch checked={workflow.requireDeclineReason} onCheckedChange={(checked) => updateWorkflow({ requireDeclineReason: checked })} aria-label="Wajib alasan saat menolak" className="mt-0.5" />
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
            <Switch checked={workflow.requireCancelReason} onCheckedChange={(checked) => updateWorkflow({ requireCancelReason: checked })} aria-label="Wajib alasan saat membatalkan" className="mt-0.5" />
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
            <Switch checked={workflow.allowCancelApproved} onCheckedChange={(checked) => updateWorkflow({ allowCancelApproved: checked })} aria-label="Izinkan batalkan reservasi disetujui" className="mt-0.5" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
          <LabelHint
            label="Pengingat SLA Reservasi Menunggu (Jam)"
            hint="Kirim notifikasi email ke email pengurus jika ada reservasi berstatus Menunggu melebihi ambang jam ini (diproses saat otomasi harian Google Apps Script). 0 = nonaktif."
          />
          <NativeSelect
            value={String(workflow.pendingSlaNotifyHours || 0)}
            onChange={(e) => updateWorkflow({ pendingSlaNotifyHours: Math.max(0, Math.floor(Number(e.target.value) || 0)) })}
            className="min-h-11 h-11 rounded-xl border-slate-200 text-sm shadow-none"
          >
            {[0, 1, 2, 4, 8, 12, 24, 48, 72, 96, 120, 168].map((h) => (
              <NativeSelectOption key={h} value={h}>
                {h === 0 ? '0 Jam (nonaktif)' : `${h} jam`}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <p className="mt-1 text-[11px] leading-snug text-slate-500">
            Notifikasi SLA dikirim ke alamat email pengurus. Pada mode webhook, pemrosesan mengikuti jadwal otomasi harian Apps Script.
          </p>
        </div>
      </div>
    </SectionCard>
  );
};
