import React, { useEffect, useMemo } from 'react';
import type { OperationPolicies, SystemConfig } from '@/src/types/booking';
import { normalizeTimeSlotBlockers } from '@/src/data/mockDatabase';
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
}) => {
  const suggestedMaxVisitorsPerDay = useMemo(() => {
    const toMinutes = (t: string) => {
      const [h, m] = String(t || '').split(':').map(Number);
      return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : NaN;
    };
    const start = toMinutes(localConfig.operatingHoursStart || '09:00');
    const end = toMinutes(localConfig.operatingHoursEnd || '16:30');
    const interval = Number(localConfig.slotIntervalMinutes) || 60;
    if (!Number.isFinite(start) || !Number.isFinite(end) || interval <= 0 || end <= start) return null;

    const blockers = normalizeTimeSlotBlockers(
      localConfig.timeSlotBlockers,
      localConfig.breakStartTime,
      localConfig.breakEndTime
    ).map((b) => ({ start: toMinutes(b.startTime), end: toMinutes(b.endTime) }))
     .filter((b) => Number.isFinite(b.start) && Number.isFinite(b.end) && b.start < b.end);

    let availableSlots = 0;
    for (let t = start; t + interval <= end; t += interval) {
      const slotEnd = t + interval;
      const blocked = blockers.some((b) => t < b.end && slotEnd > b.start);
      if (!blocked) availableSlots += 1;
    }

    const perSlot = Number(localConfig.maxVisitorsPerSlot) || 0;
    if (availableSlots <= 0 || perSlot <= 0) return null;
    return availableSlots * perSlot;
  }, [localConfig.operatingHoursStart, localConfig.operatingHoursEnd, localConfig.slotIntervalMinutes, localConfig.maxVisitorsPerSlot, localConfig.timeSlotBlockers, localConfig.breakStartTime, localConfig.breakEndTime]);

  useEffect(() => {
    if (suggestedMaxVisitorsPerDay === null) return;
    const current = Number(localConfig.maxVisitorsPerDay);
    if (!Number.isFinite(current) || current <= 0) {
      setLocalConfig((prev) => ({ ...prev, maxVisitorsPerDay: suggestedMaxVisitorsPerDay }));
    }
  }, [suggestedMaxVisitorsPerDay, localConfig.maxVisitorsPerDay, setLocalConfig]);

  const availableSlotsCount = useMemo(() => {
    const toMinutes = (t: string) => { const [h, m] = String(t || '').split(':').map(Number); return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : NaN; };
    const start = toMinutes(localConfig.operatingHoursStart || '09:00');
    const end = toMinutes(localConfig.operatingHoursEnd || '16:30');
    const interval = Number(localConfig.slotIntervalMinutes) || 60;
    if (!Number.isFinite(start) || !Number.isFinite(end) || interval <= 0 || end <= start) return 0;
    const blockers = normalizeTimeSlotBlockers(localConfig.timeSlotBlockers, localConfig.breakStartTime, localConfig.breakEndTime)
      .map((b) => ({ start: toMinutes(b.startTime), end: toMinutes(b.endTime) }))
      .filter((b) => Number.isFinite(b.start) && Number.isFinite(b.end) && b.start < b.end);
    let count = 0;
    for (let t = start; t + interval <= end; t += interval) {
      const slotEnd = t + interval;
      if (!blockers.some((b) => t < b.end && slotEnd > b.start)) count += 1;
    }
    return count;
  }, [localConfig.operatingHoursStart, localConfig.operatingHoursEnd, localConfig.slotIntervalMinutes, localConfig.timeSlotBlockers, localConfig.breakStartTime, localConfig.breakEndTime]);

  return (
    <SectionCard
      id="quota-limits"
      title="Batas Waktu & Kuota"
      description="Atur minimal waktu pemesanan dan kuota pengunjung. Pengecualian admin (/buna) tersedia per aturan."
      hint="Nilai batas utama beserta opsi pengecualian untuk admin terautentikasi (/buna). Pengecualian selalu menampilkan peringatan saat digunakan."
      defaultOpen={false}
    >
      <div className="space-y-4">
        <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
          <div className="mb-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Batas Waktu Pemesanan</p>
            <p className="mt-0.5 text-xs text-slate-500">Kontrol seberapa dekat ke waktu kunjungan reservasi masih dapat dibuat.</p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
            <div className="min-w-0">
              <LabelHint
                label="Minimal Waktu Pemesanan (Jam)"
                hint="Reservasi harus dibuat minimal sekian jam sebelum waktu kunjungan. 0 = tanpa batas minimal."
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
            <div
              className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-slate-200/80 bg-slate-50/40 px-3 py-2.5 transition-colors hover:bg-slate-50"
              onClick={(e) => {
                if ((e.target as HTMLElement).closest('button[role="switch"]')) return;
                updatePolicies({ leadTimeOverride: { allowAdmin: !policies.leadTimeOverride.allowAdmin } });
              }}
            >
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 text-xs font-medium text-slate-800 sm:text-[length:var(--text-13)]">
                  <span>Pengecualian admin: lewati batas minimal waktu</span>
                  <InlineInfo
                    label="Pengecualian batas minimal waktu pemesanan"
                    hint="Jika aktif, admin terautentikasi (/buna) dapat membuat/mengubah reservasi meski kurang dari batas minimal waktu. Peringatan akan ditampilkan saat override digunakan."
                  />
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-slate-500">Izinkan admin (/buna) melewati batas minimal waktu pemesanan.</span>
              </span>
              <Switch
                checked={!!policies.leadTimeOverride.allowAdmin}
                onCheckedChange={(checked) => updatePolicies({ leadTimeOverride: { allowAdmin: checked } })}
                aria-label="Izinkan admin melewati batas minimal waktu pemesanan"
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
          <div className="mb-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Kuota Pengunjung</p>
            <p className="mt-0.5 text-xs text-slate-500">Atur kapasitas per slot dan per hari, beserta pengecualian admin.</p>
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
                  onChange={(e) => {
                    const nextPerSlot = Number(e.target.value);
                    setLocalConfig((prev) => {
                      const toMinutes = (t: string) => {
                        const [h, m] = String(t || '').split(':').map(Number);
                        return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : NaN;
                      };
                      const start = toMinutes(prev.operatingHoursStart || '09:00');
                      const end = toMinutes(prev.operatingHoursEnd || '16:30');
                      const interval = Number(prev.slotIntervalMinutes) || 60;
                      let availableSlots = 0;
                      if (Number.isFinite(start) && Number.isFinite(end) && interval > 0 && end > start) {
                        const blockers = normalizeTimeSlotBlockers(prev.timeSlotBlockers, prev.breakStartTime, prev.breakEndTime)
                          .map((b) => ({ start: toMinutes(b.startTime), end: toMinutes(b.endTime) }))
                          .filter((b) => Number.isFinite(b.start) && Number.isFinite(b.end) && b.start < b.end);
                        for (let t = start; t + interval <= end; t += interval) {
                          const slotEnd = t + interval;
                          const blocked = blockers.some((b) => t < b.end && slotEnd > b.start);
                          if (!blocked) availableSlots += 1;
                        }
                      }
                      const oldPerSlot = Number(prev.maxVisitorsPerSlot) || 0;
                      const oldSuggested = availableSlots > 0 && oldPerSlot > 0 ? availableSlots * oldPerSlot : null;
                      const nextSuggested = availableSlots > 0 && nextPerSlot > 0 ? availableSlots * nextPerSlot : null;
                      const shouldAutoUpdateDaily = oldSuggested !== null && Number(prev.maxVisitorsPerDay) === oldSuggested;
                      return {
                        ...prev,
                        maxVisitorsPerSlot: nextPerSlot,
                        ...(shouldAutoUpdateDaily && nextSuggested !== null ? { maxVisitorsPerDay: nextSuggested } : {})
                      };
                    });
                  }}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[length:var(--text-13)]"
                />
                <p className="mt-1.5 text-xs text-slate-500">Batas maksimal tamu yang dapat dipesan dalam satu slot waktu kunjungan.</p>
              </div>
              <div
                className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-slate-200/80 bg-slate-50/40 px-3 py-2.5 transition-colors hover:bg-slate-50"
                onClick={(e) => {
                  if ((e.target as HTMLElement).closest('button[role="switch"]')) return;
                  updatePolicies({ slotCapacityOverride: { allowAdmin: !policies.slotCapacityOverride.allowAdmin } });
                }}
              >
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-slate-800 sm:text-[length:var(--text-13)]">
                    <span>Pengecualian admin: lewati kuota per slot</span>
                    <InlineInfo
                      label="Pengecualian kuota per slot"
                      hint="Jika aktif, admin terautentikasi (/buna) dapat melebihi batas jumlah pengunjung pada satu slot. Peringatan akan ditampilkan saat override digunakan."
                    />
                  </span>
                  <span className="mt-0.5 block text-xs leading-snug text-slate-500">Izinkan admin (/buna) melewati kuota per slot.</span>
                </span>
                <Switch
                  checked={!!policies.slotCapacityOverride.allowAdmin}
                  onCheckedChange={(checked) => updatePolicies({ slotCapacityOverride: { allowAdmin: checked } })}
                  aria-label="Izinkan admin melewati kuota per slot"
                />
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <LabelHint
                  label="Maks. Pengunjung per Hari"
                  hint="Total kuota tamu yang diterima dalam satu hari dari semua slot. Anda dapat mengisi manual atau mengikuti saran otomatis."
                />
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={localConfig.maxVisitorsPerDay}
                  onChange={(e) =>
                    setLocalConfig((prev) => ({ ...prev, maxVisitorsPerDay: Number(e.target.value) }))
                  }
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[length:var(--text-13)]"
                />
                {suggestedMaxVisitorsPerDay !== null && (
                  <p className="mt-1.5 text-xs text-slate-500">
                    Saran: <span className="font-medium text-slate-700">{suggestedMaxVisitorsPerDay}</span> ({availableSlotsCount} slot tersedia × {Number(localConfig.maxVisitorsPerSlot) || 0} pengunjung/slot)
                  </p>
                )}
              </div>
              <div
                className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-slate-200/80 bg-slate-50/40 px-3 py-2.5 transition-colors hover:bg-slate-50"
                onClick={(e) => {
                  if ((e.target as HTMLElement).closest('button[role="switch"]')) return;
                  updatePolicies({ dailyCapacityOverride: { allowAdmin: !policies.dailyCapacityOverride.allowAdmin } });
                }}
              >
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-slate-800 sm:text-[length:var(--text-13)]">
                    <span>Pengecualian admin: lewati kuota harian</span>
                    <InlineInfo
                      label="Pengecualian kuota harian"
                      hint="Jika aktif, admin terautentikasi (/buna) dapat melebihi batas total pengunjung dalam satu hari. Peringatan akan ditampilkan saat override digunakan."
                    />
                  </span>
                  <span className="mt-0.5 block text-xs leading-snug text-slate-500">Izinkan admin (/buna) melewati kuota harian.</span>
                </span>
                <Switch
                  checked={!!policies.dailyCapacityOverride.allowAdmin}
                  onCheckedChange={(checked) => updatePolicies({ dailyCapacityOverride: { allowAdmin: checked } })}
                  aria-label="Izinkan admin melewati kuota harian"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 text-xs leading-snug text-slate-600 sm:p-4">
          Tanggal diblokir, hari non-operasional, dan slot yang sudah lewat tetap tidak dapat dioverride.
        </div>
      </div>
    </SectionCard>
  );
};
