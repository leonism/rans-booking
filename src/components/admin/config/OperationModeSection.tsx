import React, { useId, useState } from 'react';
import { ChevronDown, Info } from 'lucide-react';
import type { SystemConfig } from '../../../types/booking';
import { normalizeOperationPolicies } from '../../../data/mockDatabase';
import { NativeSelect, NativeSelectOption } from '../../ui/native-select';
import { Switch } from '../../ui/switch';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../ui/tooltip';

interface OperationModeSectionProps {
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

export const OperationModeSection: React.FC<OperationModeSectionProps> = ({
  localConfig,
  setLocalConfig
}) => {
  const policies = normalizeOperationPolicies(localConfig.operationPolicies);
  const blocked = policies.blockedSlotOverride;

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
        title="Alur & Perubahan Jadwal"
        description="Atur persetujuan reservasi dan izin perubahan jadwal oleh admin."
        hint="Pengaturan alur persetujuan dan izin ubah jadwal reservasi yang masih menunggu."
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
        title="Batas Pemesanan & Kuota"
        description="Atur batas minimal waktu, kuota pengunjung, dan izin override admin (/buna)."
        hint="Batas lead time dan kuota pengunjung, termasuk opsi override khusus admin terautentikasi."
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
                  <span>Izinkan admin (/buna) melewati batas minimal waktu pemesanan</span>
                  <InlineInfo
                    label="Override batas minimal waktu pemesanan"
                    hint="Jika aktif, admin terautentikasi (/buna) dapat membuat/mengubah reservasi meski kurang dari batas minimal waktu. Peringatan akan ditampilkan saat override digunakan."
                  />
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-slate-500">
                  Jika aktif, admin dapat membuat/mengubah reservasi meski kurang dari batas minimal waktu.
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
                  <span>Izinkan admin (/buna) melewati kuota per slot</span>
                  <InlineInfo
                    label="Override kuota per slot"
                    hint="Jika aktif, admin terautentikasi (/buna) dapat melebihi batas jumlah pengunjung pada satu slot. Peringatan akan ditampilkan saat override digunakan."
                  />
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-slate-500">
                  Jika aktif, admin dapat melebihi batas jumlah pengunjung pada satu slot.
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
                  <span>Izinkan admin (/buna) melewati kuota harian</span>
                  <InlineInfo
                    label="Override kuota harian"
                    hint="Jika aktif, admin terautentikasi (/buna) dapat melebihi batas total pengunjung dalam satu hari. Peringatan akan ditampilkan saat override digunakan."
                  />
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-slate-500">
                  Jika aktif, admin dapat melebihi batas total pengunjung dalam satu hari.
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
      </SectionCard>

      <SectionCard
        title="Waktu Blokir Slot Kunjungan"
        description="Kebijakan pemilihan slot yang tumpang tindih dengan waktu blokir (daftar & jam diatur di Hari/Jam Operasional)."
        hint="Atur apakah slot yang tumpang tindih dengan waktu blokir dapat dipilih, oleh siapa, dan bagaimana kuota diperlakukan."
      >
        <div
          className="flex min-w-0 cursor-pointer items-start justify-between gap-4 rounded-xl bg-white p-3 ring-1 ring-slate-200/70 transition-colors hover:bg-slate-50"
          onClick={(e) => {
            if ((e.target as HTMLElement).closest('button[role="switch"]')) return;
            updatePolicies({
              blockedSlotOverride: { ...blocked, enabled: !blocked.enabled }
            });
          }}
        >
          <span className="min-w-0">
            <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
              <span>Izinkan reservasi pada waktu blokir slot</span>
              <InlineInfo
                label="Izinkan reservasi pada waktu blokir slot"
                hint="Jika aktif, slot yang tumpang tindih dengan Waktu Blokir Slot Kunjungan dapat dipilih sesuai pengaturan aktor di bawah. Tidak berlaku untuk tanggal diblokir, hari non-operasional, atau slot yang sudah lewat."
              />
            </span>
            <span className="mt-0.5 block text-xs leading-snug text-slate-500">
              Izinkan pemilihan slot yang tumpang tindih dengan "Waktu Blokir Slot Kunjungan" (bukan tanggal diblokir, hari non-operasional, atau slot lewat).
            </span>
          </span>
          <Switch
            checked={!!blocked.enabled}
            onCheckedChange={(checked) =>
              updatePolicies({ blockedSlotOverride: { ...blocked, enabled: checked } })
            }
            aria-label="Izinkan reservasi pada waktu blokir slot"
            className="mt-0.5"
          />
        </div>

        <div className={!blocked.enabled ? 'opacity-60' : ''}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
            <div className="min-w-0">
              <LabelHint
                label="Siapa yang boleh override waktu blokir"
                hint="Menentukan aktor yang dapat memilih slot pada waktu blokir saat opsi di atas aktif. Hanya admin (/buna) terautentikasi yang dapat melakukan override sisi admin."
              />
              <NativeSelect
                value={blocked.allow}
                disabled={!blocked.enabled}
                onChange={(e) =>
                  updatePolicies({
                    blockedSlotOverride: {
                      ...blocked,
                      allow: e.target.value as typeof blocked.allow
                    }
                  })
                }
              >
                <NativeSelectOption value="none">Tidak ada</NativeSelectOption>
                <NativeSelectOption value="public">Publik saja</NativeSelectOption>
                <NativeSelectOption value="admin">Admin (/buna) saja</NativeSelectOption>
                <NativeSelectOption value="both">Publik &amp; Admin</NativeSelectOption>
              </NativeSelect>
              <p className="mt-1.5 flex items-center gap-1.5 text-xs leading-snug text-slate-500">
                <span>Hanya berlaku jika "Izinkan reservasi pada waktu blokir slot" aktif.</span>
                <InlineInfo
                  label="Ketentuan aktor override"
                  hint="Publik = form reservasi di halaman utama. Admin (/buna) = aksi dari dashboard admin terautentikasi (mis. Tambah Reservasi Manual, Ubah Jadwal)."
                />
              </p>
            </div>

            <div className="min-w-0 rounded-xl bg-white p-3 ring-1 ring-slate-200/70">
              <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
                <span>Peringatan slot waktu blokir</span>
                <InlineInfo
                  label="Peringatan slot waktu blokir"
                  hint="Saat slot waktu blokir dapat dipilih karena override, peringatan kontekstual (mis. nama waktu blokir) selalu ditampilkan agar pengguna/admin tetap mengetahui kondisinya."
                />
              </span>
              <span className="mt-0.5 block text-xs leading-snug text-slate-500">
                Peringatan selalu ditampilkan saat slot waktu blokir dipilih karena override (mis. "Masuk waktu blokir: &lt;nama blokir&gt;").
              </span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div
              className={`flex cursor-pointer items-start justify-between gap-3 rounded-xl bg-white p-3 ring-1 ring-slate-200/70 transition-colors hover:bg-slate-50 ${
                !blocked.enabled ? 'pointer-events-none' : ''
              }`}
              onClick={(e) => {
                if (!blocked.enabled) return;
                if ((e.target as HTMLElement).closest('button[role="switch"]')) return;
                updatePolicies({
                  blockedSlotOverride: { ...blocked, enforceSlotCapacity: !blocked.enforceSlotCapacity }
                });
              }}
            >
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
                  <span>Tetap terapkan kuota per slot saat override waktu blokir</span>
                  <InlineInfo
                    label="Kuota per slot saat override waktu blokir"
                    hint="Jika nonaktif (default), pemeriksaan kuota per slot diabaikan saat reservasi dibuat pada slot waktu blokir yang dioverride. Jika aktif, kuota per slot tetap diperiksa (kecuali override kuota admin lain yang berlaku)."
                  />
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-slate-500">
                  Jika nonaktif, pemeriksaan kuota per slot diabaikan saat reservasi dibuat pada slot waktu blokir yang dioverride.
                </span>
              </span>
              <Switch
                checked={!!blocked.enforceSlotCapacity}
                disabled={!blocked.enabled}
                onCheckedChange={(checked) =>
                  updatePolicies({ blockedSlotOverride: { ...blocked, enforceSlotCapacity: checked } })
                }
                aria-label="Tetap terapkan kuota per slot saat override waktu blokir"
                className="mt-0.5"
              />
            </div>

            <div
              className={`flex cursor-pointer items-start justify-between gap-3 rounded-xl bg-white p-3 ring-1 ring-slate-200/70 transition-colors hover:bg-slate-50 ${
                !blocked.enabled ? 'pointer-events-none' : ''
              }`}
              onClick={(e) => {
                if (!blocked.enabled) return;
                if ((e.target as HTMLElement).closest('button[role="switch"]')) return;
                updatePolicies({
                  blockedSlotOverride: { ...blocked, enforceDailyCapacity: !blocked.enforceDailyCapacity }
                });
              }}
            >
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
                  <span>Tetap terapkan kuota harian saat override waktu blokir</span>
                  <InlineInfo
                    label="Kuota harian saat override waktu blokir"
                    hint="Jika nonaktif (default), pemeriksaan kuota harian diabaikan saat reservasi dibuat pada slot waktu blokir yang dioverride. Jika aktif, kuota harian tetap diperiksa (kecuali override kuota admin lain yang berlaku)."
                  />
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-slate-500">
                  Jika nonaktif, pemeriksaan kuota harian diabaikan saat reservasi dibuat pada slot waktu blokir yang dioverride.
                </span>
              </span>
              <Switch
                checked={!!blocked.enforceDailyCapacity}
                disabled={!blocked.enabled}
                onCheckedChange={(checked) =>
                  updatePolicies({ blockedSlotOverride: { ...blocked, enforceDailyCapacity: checked } })
                }
                aria-label="Tetap terapkan kuota harian saat override waktu blokir"
                className="mt-0.5"
              />
            </div>
          </div>

          <p className="mt-3 flex items-center gap-1.5 text-xs leading-snug text-slate-500">
            <span>Tanggal diblokir, hari non-operasional, dan slot yang sudah lewat tetap tidak dapat dioverride.</span>
            <InlineInfo
              label="Batasan yang tidak dapat dioverride"
              hint="Kebijakan override di atas tidak berlaku untuk tanggal yang ditutup/diblokir, hari di luar operasional, atau slot yang waktunya sudah lewat."
            />
          </p>
        </div>
      </SectionCard>
    </div>
  );
};
