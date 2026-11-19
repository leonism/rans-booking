import React from 'react';
import { Info } from 'lucide-react';
import type { SystemConfig } from '../../../types/booking';
import { NativeSelect, NativeSelectOption } from '../../ui/native-select';
import { Switch } from '../../ui/switch';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../ui/tooltip';
import { VisitPurposesSection } from './VisitPurposesSection';

interface VisitRulesSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

const LabelHint: React.FC<{ label: string; hint: string }> = ({ label, hint }) => (
  <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700 sm:text-[13px]">
    <span>{label}</span>
    <Tooltip placement="top">
      <TooltipTrigger>
        <button
          type="button"
          className="inline-flex h-4 w-4 items-center justify-center rounded-full text-slate-400 transition-colors hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
          aria-label={`Info: ${label}`}
        >
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent showArrow className="max-w-[16rem] text-left font-normal">
        {hint}
      </TooltipContent>
    </Tooltip>
  </span>
);

export const VisitRulesSection: React.FC<VisitRulesSectionProps> = ({
  localConfig,
  setLocalConfig
}) => {
  return (
    <div className="space-y-4 sm:space-y-5">
      <div>
        <LabelHint
          label="Alur Persetujuan Reservasi"
          hint="Manual: setiap reservasi menunggu persetujuan admin. Otomatis: reservasi langsung disetujui jika kuota masih tersedia."
        />
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setLocalConfig({ ...localConfig, approvalMode: 'manual' })}
            className={`min-h-[4.5rem] rounded-xl border p-3 text-left transition-colors ${
              localConfig.approvalMode === 'manual'
                ? 'border-brand-primary/40 bg-rose-50/60 text-brand-dark ring-1 ring-brand-primary/20'
                : 'border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span className="block text-sm font-semibold">Persetujuan Manual</span>
            <span className="mt-0.5 block text-xs leading-snug text-slate-500">Admin harus klik Setujui</span>
          </button>
          <button
            type="button"
            onClick={() => setLocalConfig({ ...localConfig, approvalMode: 'auto_confirm' })}
            className={`min-h-[4.5rem] rounded-xl border p-3 text-left transition-colors ${
              localConfig.approvalMode === 'auto_confirm'
                ? 'border-brand-primary/40 bg-rose-50/60 text-brand-dark ring-1 ring-brand-primary/20'
                : 'border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span className="block text-sm font-semibold">Konfirmasi Otomatis</span>
            <span className="mt-0.5 block text-xs leading-snug text-slate-500">Langsung approved jika kuota ada</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <LabelHint
            label="Durasi Interval Slot Kunjungan"
            hint="Menentukan panjang setiap sesi kunjungan dan pilihan jam yang tampil di formulir publik."
          />
          <NativeSelect
            value={localConfig.slotIntervalMinutes}
            onChange={e =>
              setLocalConfig({ ...localConfig, slotIntervalMinutes: Number(e.target.value) })
            }
          >
            <NativeSelectOption value={30}>30 Menit per sesi</NativeSelectOption>
            <NativeSelectOption value={45}>45 Menit per sesi</NativeSelectOption>
            <NativeSelectOption value={60}>60 Menit (1 jam) per sesi</NativeSelectOption>
            <NativeSelectOption value={90}>90 Menit (1,5 jam) per sesi</NativeSelectOption>
          </NativeSelect>
          <p className="mt-1.5 text-xs leading-snug text-slate-500 sm:text-[13px]">
            Mengubah opsi waktu di formulir booking publik.
          </p>
        </div>

        <div>
          <LabelHint
            label="Minimal Waktu Pemesanan (Jam Sebelum Kunjungan)"
            hint="Slot yang terlalu dekat dari waktu sekarang akan disembunyikan agar pengurus punya waktu persiapan."
          />
          <NativeSelect
            value={localConfig.leadTimeHours}
            onChange={e =>
              setLocalConfig({ ...localConfig, leadTimeHours: Number(e.target.value) })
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
          <p className="mt-1.5 text-xs leading-snug text-slate-500 sm:text-[13px]">
            Slot lebih dekat dari batas ini tidak akan muncul di formulir publik.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
            onChange={e =>
              setLocalConfig({ ...localConfig, maxVisitorsPerSlot: Number(e.target.value) })
            }
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
          />
        </div>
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
            onChange={e =>
              setLocalConfig({ ...localConfig, maxVisitorsPerDay: Number(e.target.value) })
            }
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
          />
        </div>
      </div>

      <div
        className="flex min-w-0 cursor-pointer items-start justify-between gap-4 rounded-xl bg-slate-50/80 p-3 ring-1 ring-slate-200/70 transition-colors hover:bg-slate-50"
        onClick={e => {
          if ((e.target as HTMLElement).closest('button[role="switch"]')) return;
          setLocalConfig({
            ...localConfig,
            allowPendingScheduleEdit: !localConfig.allowPendingScheduleEdit
          });
        }}
      >
        <span className="min-w-0">
          <span className="mb-1 flex items-center gap-1.5 text-sm font-medium text-slate-900">
            <span>Edit Jadwal Reservasi Menunggu</span>
            <Tooltip placement="top">
              <TooltipTrigger>
                <button
                  type="button"
                  className="inline-flex h-4 w-4 items-center justify-center rounded-full text-slate-400 transition-colors hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
                  aria-label="Info: Edit Jadwal Reservasi Menunggu"
                  onClick={e => e.stopPropagation()}
                >
                  <Info className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </TooltipTrigger>
              <TooltipContent showArrow className="max-w-[18rem] text-left font-normal">
                Jika aktif, admin dapat mengubah tanggal dan jam reservasi yang masih berstatus Menunggu sebelum disetujui. Pendaftar akan menerima email pemberitahuan perubahan jadwal.
              </TooltipContent>
            </Tooltip>
          </span>
          <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[13px]">
            Izinkan admin mengubah tanggal & waktu booking berstatus Menunggu (sebelum disetujui).
          </span>
        </span>
        <Switch
          checked={!!localConfig.allowPendingScheduleEdit}
          onCheckedChange={checked =>
            setLocalConfig({ ...localConfig, allowPendingScheduleEdit: checked })
          }
          aria-label="Izinkan edit jadwal reservasi menunggu"
          className="mt-0.5"
        />
      </div>

      <div className="border-t border-slate-100 pt-4 sm:pt-5">
        <VisitPurposesSection localConfig={localConfig} setLocalConfig={setLocalConfig} />
      </div>
    </div>
  );
};
