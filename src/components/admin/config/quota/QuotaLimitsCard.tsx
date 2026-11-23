import React from 'react';
import type { OperationPolicies, SystemConfig } from '@/src/types/booking';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { Switch } from '@/src/components/ui/switch';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { SectionCard } from '@/src/components/admin/config/shared/SectionCard';

interface QuotaLimitsCardProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  policies: OperationPolicies;
  updatePolicies: (patch: Partial<OperationPolicies>) => void;
}

export const QuotaLimitsCard: React.FC<QuotaLimitsCardProps> = ({
  localConfig,
  setLocalConfig,
  policies,
  updatePolicies
}) => (
  <SectionCard
    title="Batas Waktu & Kuota"
    description="Atur minimal waktu pemesanan dan kuota pengunjung. Pengecualian admin (/buna) tersedia per aturan."
    hint="Nilai batas utama beserta opsi pengecualian untuk admin terautentikasi (/buna). Pengecualian selalu menampilkan peringatan saat digunakan."
    defaultOpen={false}
  >
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
      <div className="min-w-0">
        <LabelHint
          label="Minimal Waktu Pemesanan (Jam)"
          hint="Reservasi harus dibuat minimal sekian jam sebelum waktu kunjungan."
        />
        <NativeSelect
          value={localConfig.leadTimeHours}
          onChange={(e) =>
            setLocalConfig((prev) => ({ ...prev, leadTimeHours: Number(e.target.value) }))
          }
        >
          {Array.from(
            new Set([0, 1, 2, 3, 4, 6, 8, 12, 24, 48, 72, 168, localConfig.leadTimeHours ?? 0])
          )
            .filter((v) => v >= 0 && v <= 168)
            .sort((a, b) => a - b)
            .map((hours) => (
              <NativeSelectOption key={hours} value={hours}>
                {hours === 0 ? '0 Jam (tanpa batas minimal)' : `${hours} Jam`}
              </NativeSelectOption>
            ))}
        </NativeSelect>
      </div>
      <div className="flex min-w-0 items-end">
        <div
          className="flex w-full cursor-pointer items-start justify-between gap-3 rounded-xl bg-white p-3 ring-1 ring-slate-200/70 transition-colors hover:bg-slate-50"
          onClick={(e) => {
            if ((e.target as HTMLElement).closest('button[role="switch"]')) return;
            updatePolicies({ leadTimeOverride: { allowAdmin: !policies.leadTimeOverride.allowAdmin } });
          }}
        >
          <span className="min-w-0">
            <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
              <span>Pengecualian admin: lewati batas minimal waktu</span>
              <InlineInfo
                label="Pengecualian batas minimal waktu pemesanan"
                hint="Jika aktif, admin terautentikasi (/buna) dapat membuat/mengubah reservasi meski kurang dari batas minimal waktu. Peringatan akan ditampilkan saat override digunakan."
              />
            </span>
            <span className="mt-0.5 block text-xs leading-snug text-slate-500">
              Izinkan admin (/buna) melewati batas minimal waktu pemesanan.
            </span>
          </span>
          <Switch
            checked={!!policies.leadTimeOverride.allowAdmin}
            onCheckedChange={(checked) => updatePolicies({ leadTimeOverride: { allowAdmin: checked } })}
            aria-label="Izinkan admin melewati batas minimal waktu pemesanan"
            className="mt-0.5"
          />
        </div>
      </div>
    </div>

    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
      <div className="space-y-3">
        <div>
          <LabelHint
            label="Maks. Pengunjung per Slot"
            hint="Batas jumlah tamu dalam satu sesi/slot waktu kunjungan."
          />
          <input
            type="number"
            min={1}
            max={50}
            value={localConfig.maxVisitorsPerSlot}
            onChange={(e) =>
              setLocalConfig((prev) => ({ ...prev, maxVisitorsPerSlot: Number(e.target.value) }))
            }
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
          />
        </div>
        <div
          className="flex cursor-pointer items-start justify-between gap-3 rounded-xl bg-white p-3 ring-1 ring-slate-200/70 transition-colors hover:bg-slate-50"
          onClick={(e) => {
            if ((e.target as HTMLElement).closest('button[role="switch"]')) return;
            updatePolicies({ slotCapacityOverride: { allowAdmin: !policies.slotCapacityOverride.allowAdmin } });
          }}
        >
          <span className="min-w-0">
            <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
              <span>Pengecualian admin: lewati kuota per slot</span>
              <InlineInfo
                label="Pengecualian kuota per slot"
                hint="Jika aktif, admin terautentikasi (/buna) dapat melebihi batas jumlah pengunjung pada satu slot. Peringatan akan ditampilkan saat override digunakan."
              />
            </span>
            <span className="mt-0.5 block text-xs leading-snug text-slate-500">
              Izinkan admin (/buna) melewati kuota per slot.
            </span>
          </span>
          <Switch
            checked={!!policies.slotCapacityOverride.allowAdmin}
            onCheckedChange={(checked) => updatePolicies({ slotCapacityOverride: { allowAdmin: checked } })}
            aria-label="Izinkan admin melewati kuota per slot"
            className="mt-0.5"
          />
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <LabelHint
            label="Maks. Pengunjung per Hari"
            hint="Total kuota tamu yang diterima dalam satu hari dari semua slot."
          />
          <input
            type="number"
            min={1}
            max={100}
            value={localConfig.maxVisitorsPerDay}
            onChange={(e) =>
              setLocalConfig((prev) => ({ ...prev, maxVisitorsPerDay: Number(e.target.value) }))
            }
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
          />
        </div>
        <div
          className="flex cursor-pointer items-start justify-between gap-3 rounded-xl bg-white p-3 ring-1 ring-slate-200/70 transition-colors hover:bg-slate-50"
          onClick={(e) => {
            if ((e.target as HTMLElement).closest('button[role="switch"]')) return;
            updatePolicies({ dailyCapacityOverride: { allowAdmin: !policies.dailyCapacityOverride.allowAdmin } });
          }}
        >
          <span className="min-w-0">
            <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
              <span>Pengecualian admin: lewati kuota harian</span>
              <InlineInfo
                label="Pengecualian kuota harian"
                hint="Jika aktif, admin terautentikasi (/buna) dapat melebihi batas total pengunjung dalam satu hari. Peringatan akan ditampilkan saat override digunakan."
              />
            </span>
            <span className="mt-0.5 block text-xs leading-snug text-slate-500">
              Izinkan admin (/buna) melewati kuota harian.
            </span>
          </span>
          <Switch
            checked={!!policies.dailyCapacityOverride.allowAdmin}
            onCheckedChange={(checked) => updatePolicies({ dailyCapacityOverride: { allowAdmin: checked } })}
            aria-label="Izinkan admin melewati kuota harian"
            className="mt-0.5"
          />
        </div>
      </div>
    </div>
    <p className="text-xs leading-snug text-slate-500">
      Tanggal diblokir, hari non-operasional, dan slot yang sudah lewat tetap tidak dapat dioverride.
    </p>
  </SectionCard>
);
