import React, { useState } from 'react';
import type { SystemConfig } from '@/src/types/booking';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { SectionCard } from '@/src/components/admin/config/shared/SectionCard';

interface OperatingHoursCardProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

function toMinutes(t: string) {
  const m = String(t || '').match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return NaN;
  return Number(m[1]) * 60 + Number(m[2]);
}

export const OperatingHoursCard: React.FC<OperatingHoursCardProps> = ({ localConfig, setLocalConfig }) => {
  const [timeError, setTimeError] = useState('');

  const updateHours = (patch: { operatingHoursStart?: string; operatingHoursEnd?: string }) => {
    const start = patch.operatingHoursStart ?? localConfig.operatingHoursStart;
    const end = patch.operatingHoursEnd ?? localConfig.operatingHoursEnd;
    const sMin = toMinutes(start);
    const eMin = toMinutes(end);
    if (Number.isFinite(sMin) && Number.isFinite(eMin) && eMin <= sMin) {
      setTimeError(`Jam selesai harus lebih lambat dari jam buka (${start}–${end}).`);
      setLocalConfig((prev) => ({ ...prev, ...patch })); // allow intermediate edits
      return;
    }
    setTimeError('');
    setLocalConfig((prev) => ({ ...prev, ...patch }));
  };

  return (
  <SectionCard
    id="operating-hours"
    title="Interval Slot & Jam Operasional Default"
    description="Atur durasi sesi kunjungan serta jam buka/tutup default untuk hari operasional."
    hint="Jam default digunakan ketika hari tersebut tidak memiliki jam khusus. Atur jam khusus per hari di bagian Hari & Jam Operasional per Hari."
    defaultOpen
  >
    <div className="space-y-4">
      <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
        <div className="mb-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Pengaturan Default</p>
          <p className="mt-0.5 text-xs text-slate-500">Nilai ini menjadi dasar pembuatan slot dan dapat dioverride per hari.</p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 sm:gap-3">
          <div className="min-w-0">
            <LabelHint
              label="Durasi Interval Slot Kunjungan"
              hint="Menentukan panjang setiap sesi kunjungan dan pilihan jam yang tampil di formulir publik."
            />
            <NativeSelect
              value={localConfig.slotIntervalMinutes}
              onChange={(e) =>
                setLocalConfig((prev) => ({ ...prev, slotIntervalMinutes: Number(e.target.value) }))
              }
            >
              <NativeSelectOption value={30}>30 Menit per sesi</NativeSelectOption>
              <NativeSelectOption value={45}>45 Menit per sesi</NativeSelectOption>
              <NativeSelectOption value={60}>60 Menit (1 jam) per sesi</NativeSelectOption>
              <NativeSelectOption value={90}>90 Menit (1,5 jam) per sesi</NativeSelectOption>
            </NativeSelect>
          </div>
          <div className="min-w-0">
            <LabelHint
              label="Jam Buka (Default)"
              hint="Waktu mulai operasional default pada hari buka. Bisa dioverride per hari."
            />
            <input
              type="time"
              value={localConfig.operatingHoursStart}
              onChange={(e) => updateHours({ operatingHoursStart: e.target.value })}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[length:var(--text-13)]"
            />
          </div>
          <div className="min-w-0">
            <LabelHint
              label="Jam Selesai (Default)"
              hint="Waktu selesai operasional default pada hari buka. Bisa dioverride per hari."
            />
            <input
              type="time"
              value={localConfig.operatingHoursEnd}
              onChange={(e) => updateHours({ operatingHoursEnd: e.target.value })}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[length:var(--text-13)]"
            />
          </div>
          <div className="min-w-0">
            <LabelHint
              label="Batas Pilih Tanggal (hari ke depan)"
              hint="Jumlah hari maksimum ke depan yang dapat dipilih pengunjung pada formulir publik (mis. 90 = sekitar 3 bulan)."
            />
            <input
              type="number"
              min={1}
              max={365}
              step={1}
              value={localConfig.maxBookingAdvanceDays}
              onChange={(e) => {
                const raw = Number(e.target.value);
                const next = Number.isFinite(raw) ? Math.min(365, Math.max(1, Math.floor(raw))) : (localConfig.maxBookingAdvanceDays || 90);
                setLocalConfig((prev) => ({ ...prev, maxBookingAdvanceDays: next }));
              }}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[length:var(--text-13)]"
            />
          </div>
        </div>
        {timeError && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200/70">{timeError}</p>}
        <p className="mt-3 text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">
          Interval slot menentukan opsi waktu yang ditampilkan di formulir booking publik.
        </p>
      </div>
    </div>
  </SectionCard>
  );
};
