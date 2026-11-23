import React from 'react';
import type { OperationPolicies } from '@/src/types/booking';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { Switch } from '@/src/components/ui/switch';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { SectionCard } from '@/src/components/admin/config/shared/SectionCard';

interface BlockedSlotPolicyCardProps {
  policies: OperationPolicies;
  updatePolicies: (patch: Partial<OperationPolicies>) => void;
}

export const BlockedSlotPolicyCard: React.FC<BlockedSlotPolicyCardProps> = ({ policies, updatePolicies }) => {
  const blocked = policies.blockedSlotOverride;

  return (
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
  );
};
