import React, { useId, useState } from 'react';
import { ChevronDown, Info } from 'lucide-react';
import type { SystemConfig } from '../../../types/booking';
import { normalizeOperationPolicies } from '../../../data/mockDatabase';
import { NativeSelect, NativeSelectOption } from '../../ui/native-select';
import { Switch } from '../../ui/switch';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../ui/tooltip';

interface ReservationQuotaSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

const LabelHint: React.FC<{ label: string; hint: string; className?: string }> = ({ label, hint, className }) => (
  <span className={`mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700 sm:text-[13px] ${className || ''}`}>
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
      <TooltipContent showArrow className="max-w-[18rem] text-left font-normal">
        {hint}
      </TooltipContent>
    </Tooltip>
  </span>
);

const InlineInfo: React.FC<{ label: string; hint: string }> = ({ label, hint }) => (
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
    <TooltipContent showArrow className="max-w-[18rem] text-left font-normal">
      {hint}
    </TooltipContent>
  </Tooltip>
);

const SectionCard: React.FC<{
  title: string;
  description?: string;
  hint?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}> = ({ title, description, hint, defaultOpen = true, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();

  return (
    <section className="rounded-xl border border-slate-200/80 bg-slate-50/40">
      <div className="flex items-start gap-2 p-4 sm:p-5 sm:pb-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="text-sm font-semibold text-slate-900 sm:text-[15px]">{title}</h3>
            {hint ? <InlineInfo label={title} hint={hint} /> : null}
          </div>
          {description ? (
            <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[13px]">{description}</p>
          ) : null}
        </div>
        <Tooltip placement="top">
          <TooltipTrigger>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls={contentId}
              aria-label={open ? `Sembunyikan ${title}` : `Tampilkan ${title}`}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
            >
              <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
          </TooltipTrigger>
          <TooltipContent showArrow>{open ? 'Sembunyikan bagian ini' : 'Tampilkan bagian ini'}</TooltipContent>
        </Tooltip>
      </div>
      {open ? (
        <div id={contentId} className="space-y-4 px-4 pb-4 sm:space-y-5 sm:px-5 sm:pb-5">
          {children}
        </div>
      ) : null}
    </section>
  );
};

export const ReservationQuotaSection: React.FC<ReservationQuotaSectionProps> = ({
  localConfig,
  setLocalConfig
}) => {
  const policies = normalizeOperationPolicies(localConfig.operationPolicies);

  const updatePolicies = (patch: Partial<typeof policies>) => {
    setLocalConfig((prev) => {
      const current = normalizeOperationPolicies(prev.operationPolicies);
      return {
        ...prev,
        operationPolicies: {
          ...current,
          ...patch,
          blockedSlotOverride: {
            ...current.blockedSlotOverride,
            ...(patch.blockedSlotOverride || {})
          },
          leadTimeOverride: {
            ...current.leadTimeOverride,
            ...(patch.leadTimeOverride || {})
          },
          slotCapacityOverride: {
            ...current.slotCapacityOverride,
            ...(patch.slotCapacityOverride || {})
          },
          dailyCapacityOverride: {
            ...current.dailyCapacityOverride,
            ...(patch.dailyCapacityOverride || {})
          }
        }
      };
    });
  };

  return (
    <div className="space-y-4 sm:space-y-5">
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
      </SectionCard>

      <SectionCard
        title="Penyelesaian Reservasi"
        description="Tentukan kapan reservasi yang disetujui berubah menjadi Selesai dan kapan ucapan terima kasih dikirim."
        hint="Pengaturan penyelesaian kunjungan disetujui. Reservasi pending/ditolak/dibatalkan tidak akan diselesaikan otomatis."
        defaultOpen={false}
      >
        <div>
          <LabelHint
            label="Mode Penyelesaian Kunjungan"
            hint="Manual: admin menandai Selesai. Otomatis: reservasi disetujui berubah menjadi Selesai setelah waktu kunjungan berakhir + jeda terima kasih."
          />
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setLocalConfig((prev) => ({ ...prev, completionMode: 'manual' }))}
              className={`min-h-[4.5rem] rounded-xl border p-3 text-left transition-colors ${
                localConfig.completionMode === 'manual'
                  ? 'border-brand-primary/40 bg-rose-50/60 text-brand-dark ring-1 ring-brand-primary/20'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span className="flex items-center gap-1.5 text-sm font-semibold">
                <span>Penyelesaian Manual</span>
                <InlineInfo
                  label="Penyelesaian Manual"
                  hint="Admin harus mengubah status menjadi Selesai dari antarmuka. Email ucapan terima kasih dikirim saat status diubah menjadi Selesai."
                />
              </span>
              <span className="mt-0.5 block text-xs leading-snug text-slate-500">Admin klik Selesai, lalu email terima kasih dikirim</span>
            </button>
            <button
              type="button"
              onClick={() => setLocalConfig((prev) => ({ ...prev, completionMode: 'automatic' }))}
              className={`min-h-[4.5rem] rounded-xl border p-3 text-left transition-colors ${
                localConfig.completionMode === 'automatic'
                  ? 'border-brand-primary/40 bg-rose-50/60 text-brand-dark ring-1 ring-brand-primary/20'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span className="flex items-center gap-1.5 text-sm font-semibold">
                <span>Penyelesaian Otomatis</span>
                <InlineInfo
                  label="Penyelesaian Otomatis"
                  hint="Reservasi berstatus Disetujui otomatis menjadi Selesai setelah waktu kunjungan berakhir ditambah jeda 'Terima Kasih Setelah (Jam)'. Email ucapan terima kasih dikirim saat itu."
                />
              </span>
              <span className="mt-0.5 block text-xs leading-snug text-slate-500">Otomatis setelah kunjungan + jeda terima kasih</span>
            </button>
          </div>
        </div>
        <p className="text-xs leading-snug text-slate-500">
          Hanya reservasi <span className="font-medium text-slate-700">Disetujui</span> yang dapat diselesaikan otomatis. Reservasi{' '}
          <span className="font-medium text-slate-700">Menunggu</span>, <span className="font-medium text-slate-700">Ditolak</span>, atau{' '}
          <span className="font-medium text-slate-700">Dibatalkan</span> tidak akan berubah. Admin tetap dapat menandai Selesai lebih awal pada mode apa pun.
        </p>
      </SectionCard>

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

      <SectionCard
        title="Kode Reservasi"
        description="Awalan yang digunakan pada ID/kode booking."
        hint="Prefiks identitas kode reservasi. Diubah jarang; pastikan konsisten bila perlu membedakan periode."
        defaultOpen={false}
      >
        <div className="max-w-xs">
          <LabelHint
            label="Awalan Kode Reservasi"
            hint="Prefiks pada ID booking, mis. RANS2026000001. Ubah hanya jika perlu membedakan periode."
          />
          <input
            type="text"
            maxLength={6}
            value={localConfig.bookingCodePrefix || ''}
            onChange={(e) =>
              setLocalConfig((prev) => ({ ...prev, bookingCodePrefix: e.target.value.toUpperCase() }))
            }
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 font-mono text-sm uppercase text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
          />
        </div>
      </SectionCard>
    </div>
  );
};
