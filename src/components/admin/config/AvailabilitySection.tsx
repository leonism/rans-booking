import React, { useId, useState } from 'react';
import { ChevronDown, Info } from 'lucide-react';
import type { SystemConfig } from '../../../types/booking';
import { normalizeOperatingDays, normalizeOperationPolicies } from '../../../data/mockDatabase';
import { OPERATING_DAY_OPTIONS } from '../constants';
import { BlockedDatesSection } from './BlockedDatesSection';
import { TimeSlotBlockersSection } from './TimeSlotBlockersSection';
import { NativeSelect, NativeSelectOption } from '../../ui/native-select';
import { Switch } from '../../ui/switch';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../ui/tooltip';

interface AvailabilitySectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<SystemConfig | null>;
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

export const AvailabilitySection: React.FC<AvailabilitySectionProps> = ({
  localConfig,
  setLocalConfig,
  onUpdateConfig
}) => {
  const safeDays = normalizeOperatingDays(localConfig.operatingDays);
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
        title="Interval Slot & Jam Operasional"
        description="Atur durasi sesi kunjungan serta jam buka dan tutup."
        hint="Pengaturan yang menentukan kapan slot waktu tersedia dalam hari operasional."
        defaultOpen
      >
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
              label="Jam Buka Kunjungan"
              hint="Waktu mulai operasional kunjungan publik pada hari buka."
            />
            <input
              type="time"
              value={localConfig.operatingHoursStart}
              onChange={(e) =>
                setLocalConfig((prev) => ({ ...prev, operatingHoursStart: e.target.value }))
              }
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
            />
          </div>
          <div className="min-w-0">
            <LabelHint
              label="Jam Selesai Kunjungan"
              hint="Waktu berakhirnya operasional kunjungan publik pada hari buka."
            />
            <input
              type="time"
              value={localConfig.operatingHoursEnd}
              onChange={(e) =>
                setLocalConfig((prev) => ({ ...prev, operatingHoursEnd: e.target.value }))
              }
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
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
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
            />
          </div>
        </div>
        <p className="text-xs leading-snug text-slate-500 sm:text-[13px]">
          Interval slot menentukan opsi waktu yang ditampilkan di formulir booking publik.
        </p>
      </SectionCard>

      <SectionCard
        title="Hari Operasional"
        description="Pilih hari ketika kunjungan publik dibuka."
        hint="Hari-hari dalam seminggu yang dibuka untuk jadwal kunjungan. Hari nonaktif otomatis tertutup di formulir."
        defaultOpen={false}
      >
        <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
          {OPERATING_DAY_OPTIONS.map((day) => {
            const isChecked = safeDays.includes(day.id);
            return (
              <button
                key={day.id}
                type="button"
                onClick={() => {
                  const updated = isChecked
                    ? safeDays.filter((d) => d !== day.id)
                    : [...safeDays, day.id];
                  setLocalConfig((prev) => ({ ...prev, operatingDays: updated }));
                }}
                className={`min-h-11 rounded-lg text-xs font-semibold transition-colors sm:min-h-10 ${
                  isChecked
                    ? 'bg-brand-primary text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {day.label}
              </button>
            );
          })}
        </div>
        <p className="mt-1.5 text-xs leading-snug text-slate-500 sm:text-[13px]">
          Hari yang tidak aktif akan tertutup di formulir publik.
        </p>
      </SectionCard>

      <TimeSlotBlockersSection localConfig={localConfig} setLocalConfig={setLocalConfig} defaultOpen={false} />

      <SectionCard
        title="Kebijakan Waktu Blokir"
        description="Atur apakah slot yang tumpang tindih dengan waktu blokir dapat dipilih, oleh siapa, dan bagaimana kuota diperlakukan."
        hint="Pengecualian untuk waktu blokir slot di atas. Tanggal diblokir, hari non-operasional, dan slot yang sudah lewat tetap tidak dapat dioverride."
        defaultOpen={false}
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

      <BlockedDatesSection
        localConfig={localConfig}
        setLocalConfig={setLocalConfig}
        onUpdateConfig={onUpdateConfig}
        defaultOpen={false}
      />
    </div>
  );
};
